import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const dataDir = path.resolve(process.cwd(), "backend", "data");
fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, "app.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    content_type TEXT NOT NULL,
    upload_time TEXT NOT NULL,
    pages INTEGER NOT NULL,
    risk_score INTEGER NOT NULL,
    risk_level TEXT NOT NULL,
    risky_page_count INTEGER NOT NULL,
    ai_insights TEXT NOT NULL,
    key_points TEXT NOT NULL,
    risk_distribution TEXT NOT NULL,
    risk_categories TEXT NOT NULL,
    quick_highlights TEXT NOT NULL,
    keywords TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS risky_pages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id TEXT NOT NULL,
    page_number INTEGER NOT NULL,
    summary TEXT NOT NULL,
    risks TEXT NOT NULL,
    why_it_matters TEXT NOT NULL,
    severity TEXT NOT NULL,
    confidence INTEGER NOT NULL,
    FOREIGN KEY(document_id) REFERENCES documents(id)
  );

  CREATE TABLE IF NOT EXISTS clauses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id TEXT NOT NULL,
    page_number INTEGER NOT NULL,
    title TEXT NOT NULL,
    explanation TEXT NOT NULL,
    why_it_matters TEXT NOT NULL,
    severity TEXT NOT NULL,
    highlight_position TEXT NOT NULL,
    box_position TEXT NOT NULL,
    FOREIGN KEY(document_id) REFERENCES documents(id)
  );

  CREATE TABLE IF NOT EXISTS chat_sessions (
    id TEXT PRIMARY KEY,
    document_id TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY(session_id) REFERENCES chat_sessions(id)
  );

  CREATE TABLE IF NOT EXISTS credits (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    remaining INTEGER NOT NULL,
    used_this_month INTEGER NOT NULL,
    plan TEXT NOT NULL
  );
`);

const creditsRow = db.prepare("SELECT id FROM credits WHERE id = 1").get();
if (!creditsRow) {
  db.prepare(
    "INSERT INTO credits (id, remaining, used_this_month, plan) VALUES (1, ?, ?, ?)",
  ).run(250, 0, "Starter");
}

export { db };
