// Postgres store for My Mehngai Index (Neon Postgres).
// week_ended is TEXT (ISO YYYY-MM-DD, validated in core) — avoids pg DATE
// parsing/timezone shifts; lexicographic order is chronological.
// Every query is parameterised.
export function createPgStore(query) {
  return {
    async latestWeek() {
      const { rows } = await query(
        'SELECT week_ended, combined_spi, wow_pct, yoy_pct FROM weeks ORDER BY week_ended DESC LIMIT 1');
      return rows[0] || null;
    },
    async weeks() {
      const { rows } = await query(
        'SELECT week_ended, combined_spi, wow_pct, yoy_pct FROM weeks ORDER BY week_ended ASC');
      return rows;
    },
    async quintilesFor(weekEnded) {
      const { rows } = await query(
        'SELECT label, band, spi, wow_pct, yoy_pct FROM quintiles WHERE week_ended = $1 ORDER BY label',
        [weekEnded]);
      return rows;
    },
    async itemsFor(weekEnded, prev, year) {
      const { rows } = await query(
        `SELECT i.name AS name, i.unit AS unit,
           pn.price AS price_now, pp.price AS price_prev_week, py.price AS price_year_ago
         FROM items i
         LEFT JOIN item_prices pn ON pn.item_id = i.id AND pn.week_ended = $1
         LEFT JOIN item_prices pp ON pp.item_id = i.id AND pp.week_ended = $2
         LEFT JOIN item_prices py ON py.item_id = i.id AND py.week_ended = $3
         ORDER BY i.name`, [weekEnded, prev, year]);
      return rows;
    },
    async upsertWeek(week, spi, wow, yoy) {
      await query(
        `INSERT INTO weeks (week_ended, combined_spi, wow_pct, yoy_pct) VALUES ($1,$2,$3,$4)
         ON CONFLICT (week_ended) DO UPDATE SET combined_spi = EXCLUDED.combined_spi,
           wow_pct = EXCLUDED.wow_pct, yoy_pct = EXCLUDED.yoy_pct`,
        [week, spi, wow, yoy]);
    },
    async upsertQuintile(week, label, band, spi, wow, yoy) {
      await query(
        `INSERT INTO quintiles (week_ended, label, band, spi, wow_pct, yoy_pct) VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT (week_ended, label) DO UPDATE SET band = EXCLUDED.band,
           spi = EXCLUDED.spi, wow_pct = EXCLUDED.wow_pct, yoy_pct = EXCLUDED.yoy_pct`,
        [week, label, band, spi, wow, yoy]);
    },
    async upsertItemPrice(name, unit, week, price) {
      const ins = await query(
        `INSERT INTO items (name, unit) VALUES ($1,$2)
         ON CONFLICT (name) DO UPDATE SET unit = CASE
           WHEN items.unit = '' THEN EXCLUDED.unit ELSE items.unit END
         RETURNING id`, [name, unit]);
      await query(
        `INSERT INTO item_prices (item_id, week_ended, price) VALUES ($1,$2,$3)
         ON CONFLICT (item_id, week_ended) DO UPDATE SET price = EXCLUDED.price`,
        [ins.rows[0].id, week, price]);
    },
    async throttleCount(kind, hash, sinceMs) {
      const { rows } = await query(
        'SELECT COUNT(*)::int AS c FROM throttle_events WHERE kind = $1 AND ip_hash = $2 AND created_at > $3',
        [kind, hash, sinceMs]);
      return rows[0].c;
    },
    async throttleGlobalCount(kind, sinceMs) {
      const { rows } = await query(
        'SELECT COUNT(*)::int AS c FROM throttle_events WHERE kind = $1 AND created_at > $2',
        [kind, sinceMs]);
      return rows[0].c;
    },
    async throttleRecord(kind, hash, nowMs) {
      await query('INSERT INTO throttle_events(kind, ip_hash, created_at) VALUES($1,$2,$3)',
        [kind, hash, nowMs]);
    },
    async throttlePrune(beforeMs) {
      await query('DELETE FROM throttle_events WHERE created_at <= $1', [beforeMs]);
    },
  };
}
