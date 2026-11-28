const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'database.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS subscriptions (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL,
    plan_type  TEXT    NOT NULL,
    start_date TEXT    NOT NULL,
    is_active  INTEGER NOT NULL DEFAULT 1,
    end_date   TEXT
  )
`);

module.exports = db;
