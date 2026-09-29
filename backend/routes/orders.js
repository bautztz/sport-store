const router = require('../utils/asyncRouter')();
const { db } = require('../database');
const { authenticate, requireAdmin } = require('../middleware/auth');

function generateOrderNumber() {
  const now = new Date();
  const year = now.getFullYear();
  const rand = Math.floor(Math.random() * 90000) + 10000;
  return `SS${year}${rand}`;
}

router.get('/', requireAdmin, async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  let where = '1=1';
  const params = [];
  if (status && status !== 'all') { where += ' AND o.status = ?'; params.push(status); }
  const offset = (Number(page) - 1) * Number(limit);
  const total = await db.prepare(`SELECT COUNT(*) as count FROM orders o WHERE ${where}`).get(...params);
  const orders = await db.prepare(`
    SELECT o.*, u.name as user_name, u.email as user_email
    FROM orders o LEFT JOIN users u ON o.user_id = u.id
    WHERE ${where} ORDER BY o.created_at DESC LIMIT ? OFFSET ?
  `).all(...params, Number(limit), offset);
  res.json({ orders, total: total.count, page: Number(page), pages: Math.ceil(total.count / Number(limit)) });
});

router.get('/my', authenticate, async (req, res) => {
  const orders = await db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
  res.json(orders);
});

router.get('/stats', requireAdmin, async (req, res) => {
  const totalOrders = (await db.prepare('SELECT COUNT(*) as c FROM orders').get()).c;
  const totalRevenue = (await db.prepare("SELECT COALESCE(SUM(total), 0) as t FROM orders WHERE payment_status = 'paid'").get()).t;
  const totalProducts = (await db.prepare('SELECT COUNT(*) as c FROM products').get()).c;
  const totalCustomers = (await db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'customer'").get()).c;
  const recentOrders = await db.prepare(`
    SELECT o.*, u.name as user_name FROM orders o
    LEFT JOIN users u ON o.user_id = u.id
    ORDER BY o.created_at DESC LIMIT 5
  `).all();
  const statusCounts = await db.prepare('SELECT status, COUNT(*) as count FROM orders GROUP BY status').all();
  res.json({ totalOrders, totalRevenue, totalProducts, totalCustomers, recentOrders, statusCounts });
});

router.get('/:id', authenticate, async (req, res) => {
  const order = await db.prepare(`
    SELECT o.*, u.name as user_name, u.email as user_email, u.phone as user_phone
    FROM orders o LEFT JOIN users u ON o.user_id = u.id WHERE o.id = ?
  `).get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Pedido não encontrado' });
  if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Acesso negado' });
  }
  res.json(order);
});

router.post('/', authenticate, async (req, res) => {
  const { items, shipping_address, payment_method, shipping_cost = 0, discount = 0, notes } = req.body;
  if (!items || !items.length) return res.status(400).json({ error: 'Carrinho vazio' });
  if (!shipping_address) return res.status(400).json({ error: 'Endereço de entrega obrigatório' });
  if (!payment_method) return res.status(400).json({ error: 'Forma de pagamento obrigatória' });

  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = subtotal + Number(shipping_cost) - Number(discount);
  const orderNumber = generateOrderNumber();

  // Update stock
  for (const item of items) {
    const product = await db.prepare('SELECT stock FROM products WHERE id = ?').get(item.product_id);
    if (!product) return res.status(400).json({ error: `Produto ${item.name} não encontrado` });
    if (product.stock < item.quantity) return res.status(400).json({ error: `Estoque insuficiente para ${item.name}` });
    await db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(item.quantity, item.product_id);
  }

  const result = await db.prepare(`
    INSERT INTO orders (order_number, user_id, items, subtotal, shipping_cost, discount, total, payment_method, shipping_address, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(orderNumber, req.user.id, JSON.stringify(items), subtotal, shipping_cost, discount, total, payment_method, JSON.stringify(shipping_address), notes || null);

  const order = await db.prepare('SELECT * FROM orders WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(order);
});

router.put('/:id/status', requireAdmin, async (req, res) => {
  const { status } = req.body;
  const valid = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!valid.includes(status)) return res.status(400).json({ error: 'Status inválido' });
  const existing = await db.prepare('SELECT id FROM orders WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Pedido não encontrado' });
  await db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, req.params.id);
  res.json(await db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id));
});

module.exports = router;
