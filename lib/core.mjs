// My Mehngai Index — Vercel Function core.
// Pure handler factory (store + env injected) so tests run production logic
// against an in-memory store and pg-mem; deployed function wires Postgres.
//
// Freshness rules (same as the fixed original app):
//  - Source label is COMPUTED from the latest week row, never hardcoded.
//  - Freshness age/stale flag/message computed on every response; the UI
//    shows a visible banner when data is >10 days old.
//  - Admin fails CLOSED when ADMIN_CODE unset/<16 chars (503, public works).
//  - Admin-code throttling is DB-backed; only a salted IP hash is stored.
//  - Personal baskets stay in browser localStorage — never sent here.
import crypto from 'node:crypto';

export const CITIES = ['Lahore', 'Sargodha', 'Islamabad', 'Faisalabad', 'Rawalpindi',
  'Sialkot', 'Gujranwala', 'Multan', 'Sukkur', 'Karachi', 'Larkana', 'Peshawar',
  'Bahawalpur', 'Hyderabad', 'Bannu', 'Quetta', 'Khuzdar'];
export const STALE_AFTER_DAYS = 10;
export const ADMIN_FAIL_LIMIT = 10;
export const ADMIN_FAIL_GLOBAL_LIMIT = 100;
const MAX_BODY = 500000;

export function sourceLabel(weekEnded) {
  if (!weekEnded) return 'PBS SPI (no week loaded yet)';
  const [y, m, d] = String(weekEnded).slice(0, 10).split('-');
  return 'PBS SPI, week ended ' + d + '-' + m + '-' + y;
}
export function freshness(weekEnded, todayIso) {
  if (!weekEnded) {
    return { age_days: null, is_stale: true, stale_weeks: null,
      message: 'No SPI week is loaded yet.' };
  }
  const week = String(weekEnded).slice(0, 10);
  const today = todayIso || new Date().toISOString().slice(0, 10);
  const age = Math.round((Date.parse(today + 'T00:00:00Z') -
    Date.parse(week + 'T00:00:00Z')) / 86400000);
  const isStale = age > STALE_AFTER_DAYS;
  return { age_days: age, is_stale: isStale, stale_weeks: isStale ? Math.floor(age / 7) : 0,
    message: isStale
      ? '⚠️ This data is ' + age + ' days old (latest week ended ' + week +
        '). PBS publishes every week — a newer release exists but has not been entered here yet. Treat these prices as out of date.'
      : 'Latest PBS week ended ' + week + ' (' + age + ' day' + (age === 1 ? '' : 's') + ' ago).' };
}
export function addDays(iso, days) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
function validDate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const d = new Date(iso + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
}
function numOrNull(v) {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
const normWeek = (w) => w ? {
  week_ended: String(w.week_ended).slice(0, 10),
  combined_spi: Number(w.combined_spi),
  wow_pct: w.wow_pct === null || w.wow_pct === undefined ? null : Number(w.wow_pct),
  yoy_pct: w.yoy_pct === null || w.yoy_pct === undefined ? null : Number(w.yoy_pct),
} : null;

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
};
function json(status, obj, extraHeaders) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY_HEADERS, ...(extraHeaders || {}) },
  });
}

export function createHandler({ store, env }) {
  const adminCode = env.ADMIN_CODE || '';
  const adminConfigured = adminCode.length >= 16;

  function clientIp(req) {
    const xff = req.headers.get('x-forwarded-for');
    if (xff) return xff.split(',')[0].trim();
    return 'unknown';
  }
  function ipHash(req) {
    const salt = env.THROTTLE_SALT || adminCode || 'unconfigured';
    return crypto.createHmac('sha256', salt).update(clientIp(req)).digest('hex');
  }
  function adminOk(code) {
    if (!adminConfigured || typeof code !== 'string' || !code) return false;
    const a = crypto.createHash('sha256').update(code).digest();
    const b = crypto.createHash('sha256').update(adminCode).digest();
    return crypto.timingSafeEqual(a, b);
  }
  async function adminGate(req, code) {
    if (!adminConfigured) {
      return json(503, { error: 'admin is not configured on this deployment (ADMIN_CODE unset or too short)' });
    }
    const now = Date.now();
    const hash = ipHash(req);
    const fails = await store.throttleCount('admin_fail', hash, now - 15 * 60 * 1000);
    const globalFails = await store.throttleGlobalCount('admin_fail', now - 15 * 60 * 1000);
    if (fails >= ADMIN_FAIL_LIMIT || globalFails >= ADMIN_FAIL_GLOBAL_LIMIT) {
      return json(429, { error: 'too many failed admin attempts — try again in 15 minutes' },
        { 'Retry-After': '900' });
    }
    if (!adminOk(code)) {
      await store.throttleRecord('admin_fail', hash, now);
      await store.throttlePrune(now - 24 * 3600 * 1000);
      return json(403, { error: 'bad admin code' });
    }
    return null;
  }
  async function spiPayload() {
    const latest = normWeek(await store.latestWeek());
    if (!latest) {
      return { latest: null, weeks: [], quintiles: [], items: [], movers_up: [],
        movers_down: [], source: sourceLabel(null), freshness: freshness(null) };
    }
    const prev = addDays(latest.week_ended, -7);
    const year = addDays(latest.week_ended, -364);
    const rawItems = await store.itemsFor(latest.week_ended, prev, year);
    const items = rawItems.map((r) => {
      const now = r.price_now === null ? null : Number(r.price_now);
      const prevP = r.price_prev_week === null ? null : Number(r.price_prev_week);
      const yearP = r.price_year_ago === null ? null : Number(r.price_year_ago);
      return { name: r.name, unit: r.unit, price_now: now, price_prev_week: prevP,
        price_year_ago: yearP,
        wow_pct: now !== null && prevP !== null && prevP !== 0
          ? Math.round(((now - prevP) / prevP) * 10000) / 100 : null,
        yoy_pct: now !== null && yearP !== null && yearP !== 0
          ? Math.round(((now - yearP) / yearP) * 10000) / 100 : null };
    });
    const withWow = items.filter((i) => i.wow_pct !== null);
    const quintiles = (await store.quintilesFor(latest.week_ended)).map((q) => ({
      label: q.label, band: q.band,
      spi: q.spi === null ? null : Number(q.spi),
      wow_pct: q.wow_pct === null ? null : Number(q.wow_pct),
      yoy_pct: q.yoy_pct === null ? null : Number(q.yoy_pct),
    }));
    return {
      latest,
      weeks: (await store.weeks()).map(normWeek),
      quintiles, items,
      movers_up: [...withWow].sort((a, b) => b.wow_pct - a.wow_pct).slice(0, 5),
      movers_down: [...withWow].sort((a, b) => a.wow_pct - b.wow_pct).slice(0, 5),
      source: sourceLabel(latest.week_ended),
      freshness: freshness(latest.week_ended),
      prev_week_ended: prev, year_ago_ended: year,
    };
  }

  return async function handler(req) {
    try {
      const url = new URL(req.url);
      const p = url.pathname;
      if (p === '/api/spi' && req.method === 'GET') return json(200, await spiPayload());
      if (p === '/api/cities' && req.method === 'GET') return json(200, { cities: CITIES });
      if (p === '/health' && req.method === 'GET') {
        const l = normWeek(await store.latestWeek());
        return json(200, { ok: true, latest_week_ended: l ? l.week_ended : null,
          combined_spi: l ? l.combined_spi : null,
          source: sourceLabel(l ? l.week_ended : null),
          freshness: freshness(l ? l.week_ended : null),
          admin_configured: adminConfigured });
      }
      if (p === '/api/admin/spi-week' && req.method === 'POST') {
        const text = await req.text();
        if (text.length > MAX_BODY) return json(413, { error: 'request body too large' });
        let body;
        try { body = text ? JSON.parse(text) : {}; }
        catch { return json(400, { error: 'body must be JSON' }); }
        const stop = await adminGate(req, body.code);
        if (stop) return stop;
        const week = String(body.week_ended || '');
        if (!validDate(week)) return json(400, { error: 'week_ended must be a real date (YYYY-MM-DD)' });
        if (week > addDays(new Date().toISOString().slice(0, 10), 1)) {
          return json(400, { error: 'week_ended cannot be in the future' });
        }
        const spi = Number(body.combined_spi);
        if (!Number.isFinite(spi) || spi <= 0 || spi >= 10000) {
          return json(400, { error: 'combined_spi must be a number above 0 and under 10000' });
        }
        for (const k of ['wow_pct', 'yoy_pct']) {
          const v = numOrNull(body[k]);
          if (v !== null && (v <= -100 || v >= 1000)) return json(400, { error: k + ' is out of range' });
        }
        if (body.quintiles !== undefined && (!Array.isArray(body.quintiles) || body.quintiles.length > 20)) {
          return json(400, { error: 'quintiles must be an array of at most 20 rows' });
        }
        if (body.items !== undefined && (!Array.isArray(body.items) || body.items.length > 200)) {
          return json(400, { error: 'items must be an array of at most 200 rows' });
        }
        const prevLatest = normWeek(await store.latestWeek());
        const warnings = [];
        if (prevLatest && week > prevLatest.week_ended) {
          const gapDays = Math.round((Date.parse(week) - Date.parse(prevLatest.week_ended)) / 86400000);
          if (gapDays !== 7) {
            warnings.push('Gap warning: previous latest week ended ' + prevLatest.week_ended +
              ', this week is ' + gapDays + ' days later (expected 7). A week may be missing; ' +
              'week-on-week item changes compare against ' + addDays(week, -7) +
              ' and will be blank where that week has no prices.');
          }
        }
        const prev = addDays(week, -7);
        const year = addDays(week, -364);
        await store.upsertWeek(week, spi, numOrNull(body.wow_pct), numOrNull(body.yoy_pct));
        if (Array.isArray(body.quintiles)) {
          for (const q of body.quintiles) {
            if (q && q.label) {
              await store.upsertQuintile(week, String(q.label).slice(0, 40),
                String(q.band || '').slice(0, 80), numOrNull(q.spi),
                numOrNull(q.wow_pct), numOrNull(q.yoy_pct));
            }
          }
        }
        let itemCount = 0;
        if (Array.isArray(body.items)) {
          for (const it of body.items) {
            if (!it || !it.name) continue;
            const name = String(it.name).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 120);
            if (!name) continue;
            const unit = String(it.unit || '').slice(0, 40);
            for (const [field, wk] of [['price_now', week], ['price_prev_week', prev], ['price_year_ago', year]]) {
              if (it[field] !== undefined && it[field] !== null && it[field] !== '') {
                const price = Number(it[field]);
                if (Number.isFinite(price) && price >= 0 && price < 10000000) {
                  await store.upsertItemPrice(name, unit, wk, price);
                } else {
                  warnings.push('Skipped invalid ' + field + ' for ' + name + '.');
                }
              }
            }
            itemCount++;
          }
        }
        return json(200, { ok: true, week_ended: week, items: itemCount, warnings,
          source: sourceLabel(week), freshness: freshness(week) });
      }
      return json(404, { error: 'not found' });
    } catch (e) {
      console.error(e);
      return json(500, { error: 'server error' });
    }
  };
}
