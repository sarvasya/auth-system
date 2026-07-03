// ============================================
// config/db.js
// Sets up the connection to a local SQLite
// database file. No separate database server
// needed — everything lives in one file:
// backend/database.db
//
// better-sqlite3 is synchronous, which makes
// it simpler to read for beginners (no need
// for async/await on every query).
// ============================================

const Database = require("better-sqlite3");
const path = require("path");
require("dotenv").config();

// Where the database file will live. Defaults to
// backend/database.db, but can be overridden in .env
const dbPath = process.env.DB_PATH
  ? path.resolve(__dirname, "..", process.env.DB_PATH)
  : path.join(__dirname, "..", "database.db");

// Open (or create, if it doesn't exist yet) the database file
const db = new Database(dbPath);

// Improves performance and reliability for concurrent reads/writes
db.pragma("journal_mode = WAL");

// Automatically create the "users" table if it doesn't already exist.
// This means you never have to manually run a schema file —
// the app sets itself up the first time it starts.
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

console.log(`✅ Connected to SQLite database at: ${dbPath}`);

module.exports = db;
