const express = require('express');
const subscriptions = require('./subscriptions');

const router = express.Router();

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(value);
  return !isNaN(date) && date.toISOString().slice(0, 10) === value;
}

router.get('/', (req, res) => {
  const { is_active } = req.query;

  if (is_active === undefined) {
    return res.json(subscriptions.getAll());
  }
  if (is_active !== 'true' && is_active !== 'false') {
    return res.status(400).json({ error: 'is_active должен быть true или false' });
  }
  res.json(subscriptions.getAll(is_active === 'true'));
});

router.get('/:id', (req, res) => {
  const item = subscriptions.getById(req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Подписка не найдена' });
  }
  res.json(item);
});

router.post('/', (req, res) => {
  const { user_id, plan_type, start_date } = req.body || {};

  if (!Number.isInteger(user_id) || user_id <= 0) {
    return res.status(400).json({ error: 'user_id должен быть положительным целым числом' });
  }
  if (typeof plan_type !== 'string' || plan_type.trim() === '') {
    return res.status(400).json({ error: 'plan_type обязателен' });
  }
  if (!isValidDate(start_date)) {
    return res.status(400).json({ error: 'Неверная дата start_date (нужен формат ГГГГ-ММ-ДД)' });
  }
  if (subscriptions.hasActive(user_id)) {
    return res.status(409).json({ error: 'У этого пользователя уже есть активная подписка' });
  }

  const item = subscriptions.create(user_id, plan_type.trim(), start_date);
  res.status(201).json(item);
});

router.put('/:id', (req, res) => {
  const { is_active } = req.body || {};

  if (typeof is_active !== 'boolean') {
    return res.status(400).json({ error: 'is_active должен быть true или false' });
  }
  const current = subscriptions.getById(req.params.id);
  if (!current) {
    return res.status(404).json({ error: 'Подписка не найдена' });
  }
  if (is_active && subscriptions.hasActive(current.user_id, current.id)) {
    return res.status(409).json({ error: 'У этого пользователя уже есть активная подписка' });
  }

  const item = subscriptions.updateActive(req.params.id, is_active);
  res.json(item);
});

router.delete('/:id', (req, res) => {
  const deleted = subscriptions.remove(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Подписка не найдена' });
  }
  res.json({ message: 'Подписка удалена' });
});

module.exports = router;
