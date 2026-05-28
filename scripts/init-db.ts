import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "trinity-review.db");
const db = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS analysis_records (
    id TEXT PRIMARY KEY,
    stock_code TEXT NOT NULL,
    stock_name TEXT NOT NULL,
    analysis_date TEXT NOT NULL,
    price_at_analysis REAL,
    daily_state TEXT,
    daily_dif REAL,
    daily_dea REAL,
    daily_macd_hist REAL,
    daily_cross TEXT,
    min60_state TEXT,
    min60_dif REAL,
    min60_dea REAL,
    min60_cross TEXT,
    ma55 REAL,
    ma233 REAL,
    price_vs_ma55 TEXT,
    price_vs_ma233 TEXT,
    ma_arrangement TEXT,
    breakthrough_type TEXT,
    divergence_note TEXT,
    conclusion_operation TEXT,
    conclusion_certainty TEXT,
    conclusion_resonance TEXT,
    conclusion_summary TEXT,
    support_level REAL,
    resistance_level REAL,
    raw_json TEXT,
    tags TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS predictions (
    id TEXT PRIMARY KEY,
    record_id TEXT REFERENCES analysis_records(id),
    prediction_type TEXT,
    predicted_price REAL,
    predicted_reason TEXT,
    actual_price_after_5d REAL,
    actual_price_after_10d REAL,
    actual_price_after_20d REAL,
    verification_result TEXT,
    verified_at TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS trades (
    id TEXT PRIMARY KEY,
    stock_code TEXT NOT NULL,
    stock_name TEXT NOT NULL,
    trade_date TEXT NOT NULL,
    direction TEXT NOT NULL,
    price REAL NOT NULL,
    quantity INTEGER NOT NULL,
    amount REAL,
    related_record_id TEXT REFERENCES analysis_records(id),
    note TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS state_changes (
    id TEXT PRIMARY KEY,
    stock_code TEXT NOT NULL,
    change_date TEXT NOT NULL,
    prev_state TEXT,
    new_state TEXT,
    dif REAL,
    dea REAL,
    price REAL,
    trigger_signal TEXT,
    record_id TEXT REFERENCES analysis_records(id),
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_records_stock ON analysis_records(stock_code);
  CREATE INDEX IF NOT EXISTS idx_records_date ON analysis_records(analysis_date);
  CREATE INDEX IF NOT EXISTS idx_records_state ON analysis_records(daily_state);
  CREATE INDEX IF NOT EXISTS idx_trades_stock ON trades(stock_code);
  CREATE INDEX IF NOT EXISTS idx_state_changes_stock ON state_changes(stock_code);
`);

console.log("Database initialized successfully at:", dbPath);
db.close();
