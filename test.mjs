// My Mehngai Index (Vercel) tests — no Vercel/Neon account needed.
// 1) Handler flows against an in-memory store. 2) Real Postgres store +
// real migration/seed SQL against pg-mem. Run: npm test
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHandler, sourceLabel, freshness } from './lib/core.mjs';
import { createPgStore } from './lib/store-pg.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const CODE = 'test-admin-code-1234';
let passed = 0; const failures = [];
function check(name, cond, extra) {
  if (cond) passed++;
  else failures.push(name + (extra !== undefined ? ' :: ' + JSON.stringify(extra) : ''));
}

function memoryStore() {
  const weeks = new Map(); const quintiles = new Map();
  const items = new Map(); const prices = new Map(); const throttle = [];
  const key = (a, b) => a + '|' + b;
  return {
    async latestWeek() {
      const all = [...weeks.values()].sort((a, b) => a.week_ended.localeCompare(b.week_ended));
      return all[all.length - 1] || null;
    },
    async weeks() { return [...weeks.values()].sort((a, b) => a.week_ended.localeCompare(b.week_ended)); },
    async quintilesFor(w) {
      return [...quintiles.values()].filter((q) => q.week_ended === w)
        .sort((a, b) => a.label.localeCompare(b.label));
    },
    async itemsFor(w, prev, year) {
      return [...items.values()].sort((a, b) => a.name.localeCompare(b.name)).map((i) => ({
        name: i.name, unit: i.unit,
        price_now: prices.get(key(i.name, w)) ?? null,
        price_prev_week: prices.get(key(i.name, prev)) ?? null,
        price_year_ago: prices.get(key(i.name, year)) ?? null,
      }));
    },
    async upsertWeek(week, spi, wow, yoy) {
      weeks.set(week, { week_ended: week, combined_spi: spi, wow_pct: wow, yoy_pct: yoy });
    },
    async upsertQuintile(week, label, band, spi, wow, yoy) {
      quintiles.set(key(week, label), { week_ended: week, label, band, spi, wow_pct: wow, yoy_pct: yoy });
    },
    async upsertItemPrice(name, unit, week, price) {
      if (!items.has(name)) items.set(name, { name, unit });
      prices.set(key(name, week), price);
    },
    async throttleCount(kind, hash, since) {
      return throttle.filter((t) => t.kind === kind && t.hash === hash && t.at > since).length;
    },
    async throttleGlobalCount(kind, since) {
      return throttle.filter((t) => t.kind === kind && t.at > since).length;
    },
    async throttleRecord(kind, hash, at) { throttle.push({ kind, hash, at }); },
    async throttlePrune(before) {
      for (let i = throttle.length - 1; i >= 0; i--) if (throttle[i].at <= before) throttle.splice(i, 1);
    },
  };
}

let ipN = 0;
function req(handler, method, p, body, headers) {
  const h = { 'x-forwarded-for': '10.2.0.' + (++ipN % 250 + 1), ...(headers || {}) };
  if (body !== undefined) h['Content-Type'] = 'application/json';
  return handler(new Request('https://example.test' + p, {
    method, headers: h, body: body !== undefined ? JSON.stringify(body) : undefined }));
}

async function handlerTests() {
  // Pure freshness/source rules with fixed dates (deterministic).
  check('source label computed', sourceLabel('2026-11-05') === 'PBS SPI, week ended 05-11-2026');
  const stale = freshness('2026-10-29', '2026-12-11');
  check('43-day-old data is stale with honest message',
    stale.age_days === 43 && stale.is_stale === true && stale.message.includes('43 days old'), stale);
  const fresh = freshness('2026-12-04', '2026-12-11');
  check('7-day-old data is fresh', fresh.age_days === 7 && fresh.is_stale === false, fresh);
  check('11 days = stale boundary', freshness('2026-11-30', '2026-12-11').is_stale === true);
  check('10 days = not stale', freshness('2026-12-01', '2026-12-11').is_stale === false);

  const store = memoryStore();
  const handler = createHandler({ store, env: { ADMIN_CODE: CODE } });

  let res = await req(handler, 'GET', '/api/spi');
  let spi = await res.json();
  check('empty DB: latest null + stale honesty', spi.latest === null && spi.freshness.is_stale === true, spi);
  res = await req(handler, 'GET', '/api/cities');
  check('17 cities', (await res.json()).cities.length === 17);
  res = await req(handler, 'GET', '/health');
  check('health ok', res.status === 200 && res.headers.get('x-content-type-options') === 'nosniff');

  // Admin validation + gate
  res = await req(handler, 'POST', '/api/admin/spi-week',
    { code: 'wrong', week_ended: '2026-11-05', combined_spi: 375 });
  check('wrong code 403', res.status === 403);
  res = await req(handler, 'POST', '/api/admin/spi-week',
    { code: CODE, week_ended: '2026-02-30', combined_spi: 375 });
  check('impossible date 400', res.status === 400);
  res = await req(handler, 'POST', '/api/admin/spi-week',
    { code: CODE, week_ended: '2099-01-01', combined_spi: 375 });
  check('future week 400', res.status === 400);
  res = await req(handler, 'POST', '/api/admin/spi-week',
    { code: CODE, week_ended: '2026-11-05', combined_spi: -1 });
  check('negative SPI 400', res.status === 400);

  // Post a week, source label follows it; re-post replaces.
  res = await req(handler, 'POST', '/api/admin/spi-week', {
    code: CODE, week_ended: '2026-11-05', combined_spi: 375, wow_pct: 0.4, yoy_pct: 11.5,
    quintiles: [{ label: 'Q1', band: 'Up to Rs 17,732', spi: 359, wow_pct: 0.3, yoy_pct: 8.2 }],
    items: [{ name: 'Tomatoes', unit: '1 kg', price_now: 130, price_prev_week: 125.7, price_year_ago: 180 }],
  });
  check('admin post ok', res.status === 200, res.status);
  res = await req(handler, 'GET', '/api/spi');
  spi = await res.json();
  check('latest week + computed source', spi.latest.week_ended === '2026-11-05' &&
    spi.source === 'PBS SPI, week ended 05-11-2026', spi.source);
  check('freshness present', spi.freshness && typeof spi.freshness.age_days === 'number', spi.freshness);
  const tom = spi.items.find((i) => i.name === 'Tomatoes');
  check('tomato wow computed', tom && tom.wow_pct === 3.42, tom);

  res = await req(handler, 'POST', '/api/admin/spi-week', {
    code: CODE, week_ended: '2026-11-05', combined_spi: 376, items: [] });
  res = await req(handler, 'GET', '/api/spi');
  spi = await res.json();
  check('re-post replaces, still 1 week', spi.weeks.length === 1 && spi.latest.combined_spi === 376, spi.weeks);

  // Gap warning on skipped week; blank changes stay null.
  res = await req(handler, 'POST', '/api/admin/spi-week', {
    code: CODE, week_ended: '2026-11-26', combined_spi: 380, wow_pct: null, yoy_pct: null, items: [] });
  const gapBody = await res.json();
  check('gap warning issued', res.status === 200 &&
    gapBody.warnings.some((w) => w.includes('Gap warning')), gapBody);
  res = await req(handler, 'GET', '/api/spi');
  spi = await res.json();
  const gapWeek = spi.weeks.find((w) => w.week_ended === '2026-11-26');
  check('blank wow/yoy null not 0', gapWeek.wow_pct === null && gapWeek.yoy_pct === null, gapWeek);

  // Admin throttle
  for (let i = 0; i < 10; i++) {
    await req(handler, 'POST', '/api/admin/spi-week',
      { code: 'nope', week_ended: '2026-12-03', combined_spi: 381 },
      { 'x-forwarded-for': '198.51.100.21' });
  }
  res = await req(handler, 'POST', '/api/admin/spi-week',
    { code: CODE, week_ended: '2026-12-03', combined_spi: 381 },
    { 'x-forwarded-for': '198.51.100.21' });
  check('admin lockout 429', res.status === 429, res.status);
  res = await req(handler, 'POST', '/api/admin/spi-week',
    { code: CODE, week_ended: '2026-12-03', combined_spi: 381, items: [] },
    { 'x-forwarded-for': '198.51.100.22' });
  check('admin other IP ok', res.status === 200, res.status);

  // Oversize
  res = await handler(new Request('https://example.test/api/admin/spi-week', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: CODE, week_ended: '2026-12-10', combined_spi: 382,
      items: [{ name: 'x'.repeat(600000) }] }) }));
  check('oversize 413', res.status === 413, res.status);

  // Fail-closed
  const noAdmin = createHandler({ store: memoryStore(), env: {} });
  res = await req(noAdmin, 'POST', '/api/admin/spi-week',
    { code: 'anything', week_ended: '2026-12-10', combined_spi: 382 });
  check('no ADMIN_CODE: admin 503 fail-closed', res.status === 503, res.status);
  res = await req(noAdmin, 'GET', '/api/spi');
  check('no ADMIN_CODE: public still works', res.status === 200);
}

async function pgTests() {
  const { newDb } = await import('pg-mem');
  const db = newDb();
  const pg = db.adapters.createPg();
  const pool = new pg.Pool();
  const migration = fs.readFileSync(
    path.join(DIR, 'db/migrations/20261211203400_init.sql'), 'utf8');
  await pool.query(migration);
  const store = createPgStore((t, p) => pool.query(t, p));

  const latest = await store.latestWeek();
  check('pg: seed latest 2026-10-29 SPI 373.51',
    String(latest.week_ended).slice(0, 10) === '2026-10-29' && Number(latest.combined_spi) === 373.51, latest);
  check('pg: 10 seed weeks', (await store.weeks()).length === 10);
  check('pg: 5 quintiles', (await store.quintilesFor('2026-10-29')).length === 5);
  const items = await store.itemsFor('2026-10-29', '2026-10-22', '2025-10-30');
  check('pg: 51 items', items.length === 51, items.length);
  const tom = items.find((i) => i.name === 'Tomatoes');
  check('pg: tomato prices 125.70/93.17/174.55',
    Number(tom.price_now) === 125.7 && Number(tom.price_prev_week) === 93.17 &&
    Number(tom.price_year_ago) === 174.55, tom);

  await store.upsertWeek('2026-11-05', 375, 0.4, 11.5);
  await store.upsertWeek('2026-11-05', 376, 0.5, 11.6);
  check('pg: upsert week replaces', (await store.weeks()).length === 11 &&
    Number((await store.latestWeek()).combined_spi) === 376);
  await store.upsertQuintile('2026-11-05', 'Q1', 'Up to Rs 17,732', 359, 0.3, 8.2);
  check('pg: quintile upsert', (await store.quintilesFor('2026-11-05')).length === 1);
  await store.upsertItemPrice('Tomatoes', '1 kg', '2026-11-05', 130);
  await store.upsertItemPrice('Tomatoes', '1 kg', '2026-11-05', 131);
  const items2 = await store.itemsFor('2026-11-05', '2026-10-29', '2025-11-06');
  const tom2 = items2.find((i) => i.name === 'Tomatoes');
  check('pg: item price upsert replaces', Number(tom2.price_now) === 131 &&
    Number(tom2.price_prev_week) === 125.7, tom2);
  check('pg: still 51 items after upserts', items2.length === 51, items2.length);

  await store.throttleRecord('admin_fail', 'h1', Date.now());
  check('pg: throttle count', await store.throttleCount('admin_fail', 'h1', Date.now() - 1000) === 1);
  await pool.end();
}

await handlerTests();
await pgTests();
// Auto-migrate: ensureSchema on a fresh DB creates tables + the exact PBS
// seed (10 weeks / 5 quintiles / 51 items / 153 prices), is idempotent,
// and does not duplicate on a hand-migrated DB.
async function autoMigrateTests() {
  const { ensureSchema, connectionString } = await import('./lib/db.mjs');
  check('connectionString accepts POSTGRES_URL fallback',
    connectionString({ POSTGRES_URL: 'postgres://x' }) === 'postgres://x'
    && connectionString({ DATABASE_URL: 'postgres://a', POSTGRES_URL: 'postgres://b' }) === 'postgres://a'
    && connectionString({}) === '');
  const { newDb } = await import('pg-mem');
  const count = async (pool, tbl) =>
    Number((await pool.query(`SELECT COUNT(*)::int AS c FROM ${tbl}`)).rows[0].c);
  const db1 = newDb(); const { Pool: P1 } = db1.adapters.createPg(); const pool1 = new P1();
  await ensureSchema((q, params) => pool1.query(q, params));
  check('automigrate: 10 seed weeks', await count(pool1, 'weeks') === 10);
  check('automigrate: 5 quintiles', await count(pool1, 'quintiles') === 5);
  check('automigrate: 51 items / 153 prices',
    await count(pool1, 'items') === 51 && await count(pool1, 'item_prices') === 153);
  await ensureSchema((q, params) => pool1.query(q, params));
  check('automigrate: re-run idempotent',
    await count(pool1, 'weeks') === 10 && await count(pool1, 'items') === 51
    && await count(pool1, 'item_prices') === 153);
  await pool1.end();
  const db2 = newDb(); const { Pool: P2 } = db2.adapters.createPg(); const pool2 = new P2();
  await pool2.query(fs.readFileSync(
    path.join(DIR, 'db/migrations/20261211203400_init.sql'), 'utf8'));
  await ensureSchema((q, params) => pool2.query(q, params));
  check('automigrate: hand-migrated DB not duplicated',
    await count(pool2, 'weeks') === 10 && await count(pool2, 'items') === 51
    && await count(pool2, 'item_prices') === 153);
  await pool2.end();
}

await autoMigrateTests();

console.log(`\n${passed} passed, ${failures.length} failed.`);
if (failures.length) { for (const f of failures) console.log(' - ' + f); process.exit(1); }
console.log('ALL TESTS PASS');
