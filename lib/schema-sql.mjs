// GENERATED from db/migrations/ (20261211203400_init.sql) by scripts/gen-schema-sql.mjs.
// Do not hand-edit except seed guards noted below; regenerate after any
// migration change. DDL is idempotent (IF NOT EXISTS); SEED runs once,
// guarded by the _schema_seed marker in lib/db.mjs, and every insert also
// carries ON CONFLICT DO NOTHING / NOT EXISTS so a pre-migrated database
// is not duplicated.
export const DDL_SQL = `-- My Mehngai Index initial schema + seed (verified PBS rows, week ended 2026-10-29).
-- NOTE: this seed is already stale at deploy time; the site says so itself
-- via the computed freshness banner until the admin posts a new week.

-- week_ended is ISO YYYY-MM-DD text, validated in core; lexicographic = chronological.
CREATE TABLE IF NOT EXISTS weeks (
  week_ended TEXT PRIMARY KEY, combined_spi DOUBLE PRECISION NOT NULL,
  wow_pct DOUBLE PRECISION, yoy_pct DOUBLE PRECISION
);
CREATE TABLE IF NOT EXISTS quintiles (
  week_ended TEXT NOT NULL, label TEXT NOT NULL, band TEXT NOT NULL,
  spi DOUBLE PRECISION, wow_pct DOUBLE PRECISION, yoy_pct DOUBLE PRECISION,
  PRIMARY KEY (week_ended, label)
);
CREATE TABLE IF NOT EXISTS items (
  id SERIAL PRIMARY KEY, name TEXT NOT NULL UNIQUE, unit TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS item_prices (
  item_id INTEGER NOT NULL REFERENCES items(id), week_ended TEXT NOT NULL,
  price DOUBLE PRECISION NOT NULL, PRIMARY KEY (item_id, week_ended)
);
CREATE TABLE IF NOT EXISTS throttle_events (
  id SERIAL PRIMARY KEY,
  kind TEXT NOT NULL, ip_hash TEXT NOT NULL, created_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_throttle ON throttle_events (kind, ip_hash, created_at);`;

export const SEED_SQL = `INSERT INTO weeks (week_ended, combined_spi, wow_pct, yoy_pct) VALUES ('2026-08-27',361.07,NULL,NULL) ON CONFLICT DO NOTHING;
INSERT INTO weeks (week_ended, combined_spi, wow_pct, yoy_pct) VALUES ('2026-09-03',363.42,NULL,NULL) ON CONFLICT DO NOTHING;
INSERT INTO weeks (week_ended, combined_spi, wow_pct, yoy_pct) VALUES ('2026-09-10',364.26,NULL,NULL) ON CONFLICT DO NOTHING;
INSERT INTO weeks (week_ended, combined_spi, wow_pct, yoy_pct) VALUES ('2026-09-17',366.05,NULL,NULL) ON CONFLICT DO NOTHING;
INSERT INTO weeks (week_ended, combined_spi, wow_pct, yoy_pct) VALUES ('2026-09-24',369.69,NULL,NULL) ON CONFLICT DO NOTHING;
INSERT INTO weeks (week_ended, combined_spi, wow_pct, yoy_pct) VALUES ('2026-10-01',370.46,NULL,NULL) ON CONFLICT DO NOTHING;
INSERT INTO weeks (week_ended, combined_spi, wow_pct, yoy_pct) VALUES ('2026-10-08',372.58,NULL,NULL) ON CONFLICT DO NOTHING;
INSERT INTO weeks (week_ended, combined_spi, wow_pct, yoy_pct) VALUES ('2026-10-15',372.43,NULL,NULL) ON CONFLICT DO NOTHING;
INSERT INTO weeks (week_ended, combined_spi, wow_pct, yoy_pct) VALUES ('2026-10-22',374.84,0.65,11.85) ON CONFLICT DO NOTHING;
INSERT INTO weeks (week_ended, combined_spi, wow_pct, yoy_pct) VALUES ('2026-10-29',373.51,-0.35,11.32) ON CONFLICT DO NOTHING;

INSERT INTO quintiles (week_ended, label, band, spi, wow_pct, yoy_pct) VALUES ('2026-10-29','Q1','Up to Rs 17,732',357.92,-0.07,8.07) ON CONFLICT DO NOTHING;
INSERT INTO quintiles (week_ended, label, band, spi, wow_pct, yoy_pct) VALUES ('2026-10-29','Q2','Rs 17,733 – 22,888',360.81,-0.25,9.92) ON CONFLICT DO NOTHING;
INSERT INTO quintiles (week_ended, label, band, spi, wow_pct, yoy_pct) VALUES ('2026-10-29','Q3','Rs 22,889 – 29,517',381.91,-0.2,8.95) ON CONFLICT DO NOTHING;
INSERT INTO quintiles (week_ended, label, band, spi, wow_pct, yoy_pct) VALUES ('2026-10-29','Q4','Rs 29,518 – 44,175',369.3,-0.22,9.51) ON CONFLICT DO NOTHING;
INSERT INTO quintiles (week_ended, label, band, spi, wow_pct, yoy_pct) VALUES ('2026-10-29','Q5','Above Rs 44,175',373.45,-0.41,12.13) ON CONFLICT DO NOTHING;

INSERT INTO items (name, unit) VALUES ('Tomatoes','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Potatoes','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Hi-Speed Diesel','Per litre') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Pulse Gram','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Bread plain (Small Size)','Each') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Onions','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Milk fresh (Un-boiled)','1 litre') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Curd (Dahi) Loose','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Vegetable Ghee DALDA/HABIB 2.5 kg Tin','Each') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Firewood Whole','40 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Rice Basmati Broken (Average Quality)','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Garlic (Lehsun)','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Vegetable Ghee DALDA/HABIB or Other Superior Quality 1 kg Pouch','Each') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Tea Prepared Ordinary','Per cup') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Pulse Moong (Washed)','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Electricity Charges for Q1','Per unit') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Chicken Farm Broiler (Live)','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Eggs Hen (Farm)','1 dozen') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Wheat Flour Bag','20 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('LPG 11.67 kg Cylinder','Each') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Bananas (Kela) Local','1 dozen') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Rice IRRI-6/9 (Sindh/Punjab)','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Pulse Masoor (Washed)','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Petrol Super','Per litre') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Sugar Refined','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Powdered Milk NIDO 390 gm Polybag','Each') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Gur (Average Quality)','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Beef with Bone (Average Quality)','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Mutton (Average Quality)','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Mustard Oil (Average Quality)','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Cooking Oil DALDA or Other Similar Brand (SN)','5 litre tin') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Pulse Mash (Washed)','1 kg') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Salt Powdered (NATIONAL/SHAN) 800 gm Packet','Each') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Chilies Powder NATIONAL 200 gm Packet','Each') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Tea Lipton Yellow Label 190 gm Packet','Each') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Cooked Beef at Average Hotel','Per plate') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Cooked Daal at Average Hotel','Per plate') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Cigarettes Capstan 20''s Packet','Each') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Long Cloth 57" Gul Ahmed/Al Karam','1 metre') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Shirting (Average Quality)','1 metre') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Lawn Printed Gul Ahmed/Al Karam','1 metre') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Georgette (Average Quality)','1 metre') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Gents Sandal Bata','Pair') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Gents Sponge Chappal Bata','Pair') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Ladies Sandal Bata','Pair') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Gas Charges for Q1','MMBTU') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Energy Saver Philips 14 Watt','Each') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Sufi Washing Soap 250 gm Cake','Each') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Match Box','Each') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Telephone Call Charges','Per minute') ON CONFLICT DO NOTHING;
INSERT INTO items (name, unit) VALUES ('Toilet Soap LIFEBUOY 115 gm','Each') ON CONFLICT DO NOTHING;

INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 125.7 FROM items WHERE name = 'Tomatoes' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 93.17 FROM items WHERE name = 'Tomatoes' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 174.55 FROM items WHERE name = 'Tomatoes' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 51.09 FROM items WHERE name = 'Potatoes' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 49.47 FROM items WHERE name = 'Potatoes' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 83.31 FROM items WHERE name = 'Potatoes' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 402.08 FROM items WHERE name = 'Hi-Speed Diesel' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 392.17 FROM items WHERE name = 'Hi-Speed Diesel' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 277.04 FROM items WHERE name = 'Hi-Speed Diesel' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 303.77 FROM items WHERE name = 'Pulse Gram' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 297.5 FROM items WHERE name = 'Pulse Gram' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 293.31 FROM items WHERE name = 'Pulse Gram' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 123.62 FROM items WHERE name = 'Bread plain (Small Size)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 122.04 FROM items WHERE name = 'Bread plain (Small Size)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 110.12 FROM items WHERE name = 'Bread plain (Small Size)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 189.74 FROM items WHERE name = 'Onions' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 188.57 FROM items WHERE name = 'Onions' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 174.09 FROM items WHERE name = 'Onions' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 219.98 FROM items WHERE name = 'Milk fresh (Un-boiled)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 218.92 FROM items WHERE name = 'Milk fresh (Un-boiled)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 202.93 FROM items WHERE name = 'Milk fresh (Un-boiled)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 258.23 FROM items WHERE name = 'Curd (Dahi) Loose' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 257.05 FROM items WHERE name = 'Curd (Dahi) Loose' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 238.55 FROM items WHERE name = 'Curd (Dahi) Loose' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 1578.69 FROM items WHERE name = 'Vegetable Ghee DALDA/HABIB 2.5 kg Tin' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 1574.2 FROM items WHERE name = 'Vegetable Ghee DALDA/HABIB 2.5 kg Tin' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 1489.49 FROM items WHERE name = 'Vegetable Ghee DALDA/HABIB 2.5 kg Tin' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 1526.91 FROM items WHERE name = 'Firewood Whole' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 1523.91 FROM items WHERE name = 'Firewood Whole' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 1398.14 FROM items WHERE name = 'Firewood Whole' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 215.2 FROM items WHERE name = 'Rice Basmati Broken (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 214.76 FROM items WHERE name = 'Rice Basmati Broken (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 216.89 FROM items WHERE name = 'Rice Basmati Broken (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 404.02 FROM items WHERE name = 'Garlic (Lehsun)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 403.28 FROM items WHERE name = 'Garlic (Lehsun)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 424.39 FROM items WHERE name = 'Garlic (Lehsun)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 618.19 FROM items WHERE name = 'Vegetable Ghee DALDA/HABIB or Other Superior Quality 1 kg Pouch' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 617.51 FROM items WHERE name = 'Vegetable Ghee DALDA/HABIB or Other Superior Quality 1 kg Pouch' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 581.93 FROM items WHERE name = 'Vegetable Ghee DALDA/HABIB or Other Superior Quality 1 kg Pouch' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 66.9 FROM items WHERE name = 'Tea Prepared Ordinary' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 66.87 FROM items WHERE name = 'Tea Prepared Ordinary' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 61.71 FROM items WHERE name = 'Tea Prepared Ordinary' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 355.1 FROM items WHERE name = 'Pulse Moong (Washed)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 355.04 FROM items WHERE name = 'Pulse Moong (Washed)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 379.47 FROM items WHERE name = 'Pulse Moong (Washed)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 7.36 FROM items WHERE name = 'Electricity Charges for Q1' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 7.66 FROM items WHERE name = 'Electricity Charges for Q1' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 4.83 FROM items WHERE name = 'Electricity Charges for Q1' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 431.15 FROM items WHERE name = 'Chicken Farm Broiler (Live)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 444.27 FROM items WHERE name = 'Chicken Farm Broiler (Live)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 327.32 FROM items WHERE name = 'Chicken Farm Broiler (Live)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 254.51 FROM items WHERE name = 'Eggs Hen (Farm)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 261.86 FROM items WHERE name = 'Eggs Hen (Farm)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 347.24 FROM items WHERE name = 'Eggs Hen (Farm)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 2951.46 FROM items WHERE name = 'Wheat Flour Bag' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 2976.12 FROM items WHERE name = 'Wheat Flour Bag' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 2188.42 FROM items WHERE name = 'Wheat Flour Bag' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 6264.79 FROM items WHERE name = 'LPG 11.67 kg Cylinder' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 6310.76 FROM items WHERE name = 'LPG 11.67 kg Cylinder' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 3028.55 FROM items WHERE name = 'LPG 11.67 kg Cylinder' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 127.18 FROM items WHERE name = 'Bananas (Kela) Local' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 128.09 FROM items WHERE name = 'Bananas (Kela) Local' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 123.34 FROM items WHERE name = 'Bananas (Kela) Local' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 154.4 FROM items WHERE name = 'Rice IRRI-6/9 (Sindh/Punjab)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 155.07 FROM items WHERE name = 'Rice IRRI-6/9 (Sindh/Punjab)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 157.21 FROM items WHERE name = 'Rice IRRI-6/9 (Sindh/Punjab)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 267.31 FROM items WHERE name = 'Pulse Masoor (Washed)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 268.46 FROM items WHERE name = 'Pulse Masoor (Washed)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 291.73 FROM items WHERE name = 'Pulse Masoor (Washed)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 380.18 FROM items WHERE name = 'Petrol Super' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 381.67 FROM items WHERE name = 'Petrol Super' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 264.74 FROM items WHERE name = 'Petrol Super' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 141.12 FROM items WHERE name = 'Sugar Refined' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 141.61 FROM items WHERE name = 'Sugar Refined' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 188.69 FROM items WHERE name = 'Sugar Refined' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 1144.14 FROM items WHERE name = 'Powdered Milk NIDO 390 gm Polybag' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 1147.91 FROM items WHERE name = 'Powdered Milk NIDO 390 gm Polybag' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 1114.83 FROM items WHERE name = 'Powdered Milk NIDO 390 gm Polybag' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 227.2 FROM items WHERE name = 'Gur (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 227.3 FROM items WHERE name = 'Gur (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 248.32 FROM items WHERE name = 'Gur (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 1279.62 FROM items WHERE name = 'Beef with Bone (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 1279.62 FROM items WHERE name = 'Beef with Bone (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 1141.48 FROM items WHERE name = 'Beef with Bone (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 2401.65 FROM items WHERE name = 'Mutton (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 2401.65 FROM items WHERE name = 'Mutton (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 2094.59 FROM items WHERE name = 'Mutton (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 569.56 FROM items WHERE name = 'Mustard Oil (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 569.56 FROM items WHERE name = 'Mustard Oil (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 540.14 FROM items WHERE name = 'Mustard Oil (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 3095.81 FROM items WHERE name = 'Cooking Oil DALDA or Other Similar Brand (SN)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 3095.81 FROM items WHERE name = 'Cooking Oil DALDA or Other Similar Brand (SN)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 2914.51 FROM items WHERE name = 'Cooking Oil DALDA or Other Similar Brand (SN)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 470.48 FROM items WHERE name = 'Pulse Mash (Washed)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 470.48 FROM items WHERE name = 'Pulse Mash (Washed)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 447.7 FROM items WHERE name = 'Pulse Mash (Washed)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 61.87 FROM items WHERE name = 'Salt Powdered (NATIONAL/SHAN) 800 gm Packet' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 61.87 FROM items WHERE name = 'Salt Powdered (NATIONAL/SHAN) 800 gm Packet' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 72.67 FROM items WHERE name = 'Salt Powdered (NATIONAL/SHAN) 800 gm Packet' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 372.39 FROM items WHERE name = 'Chilies Powder NATIONAL 200 gm Packet' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 372.39 FROM items WHERE name = 'Chilies Powder NATIONAL 200 gm Packet' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 322.29 FROM items WHERE name = 'Chilies Powder NATIONAL 200 gm Packet' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 465.35 FROM items WHERE name = 'Tea Lipton Yellow Label 190 gm Packet' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 465.35 FROM items WHERE name = 'Tea Lipton Yellow Label 190 gm Packet' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 447.06 FROM items WHERE name = 'Tea Lipton Yellow Label 190 gm Packet' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 323.93 FROM items WHERE name = 'Cooked Beef at Average Hotel' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 323.93 FROM items WHERE name = 'Cooked Beef at Average Hotel' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 315.49 FROM items WHERE name = 'Cooked Beef at Average Hotel' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 178.73 FROM items WHERE name = 'Cooked Daal at Average Hotel' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 178.73 FROM items WHERE name = 'Cooked Daal at Average Hotel' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 167.47 FROM items WHERE name = 'Cooked Daal at Average Hotel' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 253.27 FROM items WHERE name = 'Cigarettes Capstan 20''s Packet' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 253.27 FROM items WHERE name = 'Cigarettes Capstan 20''s Packet' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 243.2 FROM items WHERE name = 'Cigarettes Capstan 20''s Packet' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 691.45 FROM items WHERE name = 'Long Cloth 57" Gul Ahmed/Al Karam' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 691.45 FROM items WHERE name = 'Long Cloth 57" Gul Ahmed/Al Karam' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 660.47 FROM items WHERE name = 'Long Cloth 57" Gul Ahmed/Al Karam' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 558.79 FROM items WHERE name = 'Shirting (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 558.79 FROM items WHERE name = 'Shirting (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 502.98 FROM items WHERE name = 'Shirting (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 682.8 FROM items WHERE name = 'Lawn Printed Gul Ahmed/Al Karam' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 682.8 FROM items WHERE name = 'Lawn Printed Gul Ahmed/Al Karam' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 662.54 FROM items WHERE name = 'Lawn Printed Gul Ahmed/Al Karam' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 320.14 FROM items WHERE name = 'Georgette (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 320.14 FROM items WHERE name = 'Georgette (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 304.4 FROM items WHERE name = 'Georgette (Average Quality)' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 2499.0 FROM items WHERE name = 'Gents Sandal Bata' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 2499.0 FROM items WHERE name = 'Gents Sandal Bata' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 2499.0 FROM items WHERE name = 'Gents Sandal Bata' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 699.0 FROM items WHERE name = 'Gents Sponge Chappal Bata' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 699.0 FROM items WHERE name = 'Gents Sponge Chappal Bata' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 599.0 FROM items WHERE name = 'Gents Sponge Chappal Bata' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 1499.0 FROM items WHERE name = 'Ladies Sandal Bata' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 1499.0 FROM items WHERE name = 'Ladies Sandal Bata' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 1399.0 FROM items WHERE name = 'Ladies Sandal Bata' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 2566.5 FROM items WHERE name = 'Gas Charges for Q1' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 2566.5 FROM items WHERE name = 'Gas Charges for Q1' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 2566.5 FROM items WHERE name = 'Gas Charges for Q1' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 402.11 FROM items WHERE name = 'Energy Saver Philips 14 Watt' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 402.11 FROM items WHERE name = 'Energy Saver Philips 14 Watt' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 397.24 FROM items WHERE name = 'Energy Saver Philips 14 Watt' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 144.42 FROM items WHERE name = 'Sufi Washing Soap 250 gm Cake' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 144.42 FROM items WHERE name = 'Sufi Washing Soap 250 gm Cake' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 133.24 FROM items WHERE name = 'Sufi Washing Soap 250 gm Cake' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 6.31 FROM items WHERE name = 'Match Box' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 6.31 FROM items WHERE name = 'Match Box' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 6.24 FROM items WHERE name = 'Match Box' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 1.79 FROM items WHERE name = 'Telephone Call Charges' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 1.79 FROM items WHERE name = 'Telephone Call Charges' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 1.79 FROM items WHERE name = 'Telephone Call Charges' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-29', 133.27 FROM items WHERE name = 'Toilet Soap LIFEBUOY 115 gm' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2026-10-22', 133.27 FROM items WHERE name = 'Toilet Soap LIFEBUOY 115 gm' ON CONFLICT DO NOTHING;
INSERT INTO item_prices (item_id, week_ended, price) SELECT id, '2025-10-30', 115.43 FROM items WHERE name = 'Toilet Soap LIFEBUOY 115 gm' ON CONFLICT DO NOTHING;`;
