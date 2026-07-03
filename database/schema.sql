-- ============================================
-- schema.sql
-- This is the SQLite table definition used by
-- the app. You don't need to run this file
-- yourself — the backend automatically creates
-- the table (and the database.db file) the
-- first time you start the server.
--
-- It's included here just so you can see
-- exactly what the "users" table looks like.
-- ============================================

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
