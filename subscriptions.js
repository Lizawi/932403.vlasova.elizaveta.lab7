const db = require('./db');

function toObject(row) {
  if (!row) return null;
  return { ...row, is_active: row.is_active === 1 };
}

function getAll(isActive) {
  let sql = 'SELECT * FROM subscriptions';
  const params = [];

  if (isActive !== undefined) {
    sql += ' WHERE is_active = ?';
    params.push(isActive ? 1 : 0);
  }

  sql += ' ORDER BY start_date DESC';

  return db.prepare(sql).all(...params).map(toObject);
}

function getById(id) {
  const row = db.prepare('SELECT * FROM subscriptions WHERE id = ?').get(id);
  return toObject(row);
}

function create(userId, planType, startDate) {
  const result = db
    .prepare('INSERT INTO subscriptions (user_id, plan_type, start_date) VALUES (?, ?, ?)')
    .run(userId, planType, startDate);

  return getById(result.lastInsertRowid);
}

function updateActive(id, isActive) {
  if (isActive) {
    db.prepare('UPDATE subscriptions SET is_active = 1, end_date = NULL WHERE id = ?').run(id);
  } else {
    db.prepare("UPDATE subscriptions SET is_active = 0, end_date = datetime('now', 'localtime') WHERE id = ?").run(id);
  }
  return getById(id);
}

function hasActive(userId, excludeId = 0) {
  const row = db
    .prepare('SELECT id FROM subscriptions WHERE user_id = ? AND is_active = 1 AND id != ?')
    .get(userId, excludeId);
  return row !== undefined;
}

function remove(id) {
  const result = db.prepare('DELETE FROM subscriptions WHERE id = ?').run(id);
  return result.changes > 0;
}

module.exports = { getAll, getById, create, updateActive, hasActive, remove };
