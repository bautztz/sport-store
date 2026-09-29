const router = require('../utils/asyncRouter')();
const bcrypt = require('bcryptjs');
const { db } = require('../database');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.get('/', requireAdmin, async (req, res) => {
  const { page = 1, limit = 20, search } = req.query;
  let where = "role = 'customer'";
  const params = [];
  if (search) { where += ' AND (name LIKE ? OR email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  const offset = (Number(page) - 1) * Number(limit);
  const total = await db.prepare(`SELECT COUNT(*) as c FROM users WHERE ${where}`).get(...params);
  const users = await db.prepare(`SELECT id, name, email, phone, active, created_at FROM users WHERE ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`).all(...params, Number(limit), offset);
  res.json({ users, total: total.c, page: Number(page), pages: Math.ceil(total.c / Number(limit)) });
});

router.get('/:id', authenticate, async (req, res) => {
  if (req.user.role !== 'admin' && req.user.id !== Number(req.params.id)) {
    return res.status(403).json({ error: 'Acesso negado' });
  }
  const user = await db.prepare('SELECT id, name, email, role, phone, cpf, birth_date, active, created_at FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  const addresses = await db.prepare('SELECT * FROM addresses WHERE user_id = ?').all(req.params.id);
  res.json({ ...user, addresses });
});

router.put('/:id', authenticate, async (req, res) => {
  if (req.user.role !== 'admin' && req.user.id !== Number(req.params.id)) {
    return res.status(403).json({ error: 'Acesso negado' });
  }
  const { name, phone, cpf, birth_date, password } = req.body;
  const existing = await db.prepare('SELECT id FROM users WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Usuário não encontrado' });

  if (password) {
    if (password.length < 6) return res.status(400).json({ error: 'Senha deve ter pelo menos 6 caracteres' });
    const hashed = bcrypt.hashSync(password, 10);
    await db.prepare("UPDATE users SET name=?, phone=?, cpf=?, birth_date=?, password=?, updated_at=datetime('now') WHERE id=?").run(name, phone || null, cpf || null, birth_date || null, hashed, req.params.id);
  } else {
    await db.prepare("UPDATE users SET name=?, phone=?, cpf=?, birth_date=?, updated_at=datetime('now') WHERE id=?").run(name, phone || null, cpf || null, birth_date || null, req.params.id);
  }

  const user = await db.prepare('SELECT id, name, email, role, phone, cpf, birth_date, active FROM users WHERE id = ?').get(req.params.id);
  res.json(user);
});

router.post('/:id/address', authenticate, async (req, res) => {
  if (req.user.role !== 'admin' && req.user.id !== Number(req.params.id)) {
    return res.status(403).json({ error: 'Acesso negado' });
  }
  const { label, cep, street, number, complement, neighborhood, city, state, is_default } = req.body;
  if (is_default) {
    await db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.params.id);
  }
  const result = await db.prepare('INSERT INTO addresses (user_id, label, cep, street, number, complement, neighborhood, city, state, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
    req.params.id, label || 'Principal', cep, street, number, complement || null, neighborhood, city, state, is_default ? 1 : 0
  );
  res.status(201).json(await db.prepare('SELECT * FROM addresses WHERE id = ?').get(result.lastInsertRowid));
});

router.put('/:id/toggle', requireAdmin, async (req, res) => {
  const user = await db.prepare('SELECT id, active FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  await db.prepare('UPDATE users SET active = ? WHERE id = ?').run(user.active ? 0 : 1, req.params.id);
  res.json({ active: !user.active });
});

module.exports = router;
