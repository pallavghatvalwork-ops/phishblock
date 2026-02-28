/**
 * PhishBlock Database Module
 * Uses better-sqlite3 for lightweight SQLite database.
 */
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Use environment variable for the DB path (essential for Render Persistent Disk), default to local file
const dbPath = process.env.DB_PATH || path.join(__dirname, 'phishblock.db');
const db = new Database(dbPath);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS scan_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    scan_type TEXT NOT NULL CHECK(scan_type IN ('email', 'url')),
    input_content TEXT NOT NULL,
    threat_level TEXT NOT NULL CHECK(threat_level IN ('Low', 'Medium', 'High')),
    risk_score INTEGER NOT NULL DEFAULT 0,
    findings TEXT NOT NULL DEFAULT '[]',
    recommendations TEXT NOT NULL DEFAULT '[]',
    details TEXT NOT NULL DEFAULT '{}',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_scan_history_user ON scan_history(user_id);
  CREATE INDEX IF NOT EXISTS idx_scan_history_date ON scan_history(created_at);
`);

// ─── User operations ───────────────────────────────────────────────────

const createUser = db.prepare(
  `INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)`
);

const findUserByUsername = db.prepare(
  `SELECT * FROM users WHERE username = ?`
);

const findUserById = db.prepare(
  `SELECT id, username, email, created_at FROM users WHERE id = ?`
);

// ─── Scan history operations ────────────────────────────────────────────

const insertScan = db.prepare(`
  INSERT INTO scan_history (user_id, scan_type, input_content, threat_level, risk_score, findings, recommendations, details)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const getUserScans = db.prepare(`
  SELECT * FROM scan_history WHERE user_id = ? ORDER BY created_at DESC LIMIT ?
`);

const getUserStats = db.prepare(`
  SELECT
    COUNT(*) as total_scans,
    SUM(CASE WHEN scan_type = 'email' THEN 1 ELSE 0 END) as email_scans,
    SUM(CASE WHEN scan_type = 'url' THEN 1 ELSE 0 END) as url_scans,
    AVG(risk_score) as avg_risk_score,
    SUM(CASE WHEN threat_level = 'Low' THEN 1 ELSE 0 END) as low_count,
    SUM(CASE WHEN threat_level = 'Medium' THEN 1 ELSE 0 END) as medium_count,
    SUM(CASE WHEN threat_level = 'High' THEN 1 ELSE 0 END) as high_count
  FROM scan_history WHERE user_id = ?
`);

module.exports = {
  db,
  createUser,
  findUserByUsername,
  findUserById,
  insertScan,
  getUserScans,
  getUserStats,
};
