const router = require('../utils/asyncRouter')();
const { db } = require('../database');
const { requireAdmin } = require('../middleware/auth');

router.get('/', async (req, res) => {
  const { category, search, minPrice, maxPrice, brand, featured, best_seller, status, page = 1, limit = 20 } = req.query;
  let where = ["p.status = 'active'"];
  const params = [];

  if (status && status !== 'all') { where = ['1=1']; where.push('p.status = ?'); params.push(status); }
  if (category) { where.push('c.slug = ?'); params.push(category); }
  if (search) { where.push('(p.name LIKE ? OR p.description LIKE ? OR p.brand LIKE ?)'); params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  if (minPrice) { where.push('(COALESCE(p.sale_price, p.price) >= ?)'); params.push(Number(minPrice)); }
  if (maxPrice) { where.push('(COALESCE(p.sale_price, p.price) <= ?)'); params.push(Number(maxPrice)); }
  if (brand) { where.push('p.brand = ?'); params.push(brand); }
  if (featured === '1') { where.push('p.featured = 1'); }
  if (best_seller === '1') { where.push('p.best_seller = 1'); }

  const offset = (Number(page) - 1) * Number(limit);
  const whereStr = where.join(' AND ');

  const total = await db.prepare(`SELECT COUNT(*) as count FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE ${whereStr}`).get(...params);
  const products = await db.prepare(`
    SELECT p.*, c.name as category_name, c.slug as category_slug
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE ${whereStr}
    ORDER BY p.featured DESC, p.created_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, Number(limit), offset);

  res.json({ products, total: total.count, page: Number(page), pages: Math.ceil(total.count / Number(limit)) });
});

router.get('/brands', async (req, res) => {
  const brands = await db.prepare(`SELECT DISTINCT brand FROM products WHERE brand IS NOT NULL AND status = 'active' ORDER BY brand`).all();
  res.json(brands.map(b => b.brand));
});

router.get('/:id', async (req, res) => {
  const product = await db.prepare(`
    SELECT p.*, c.name as category_name, c.slug as category_slug
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.id = ?
  `).get(req.params.id);
  if (!product) return res.status(404).json({ error: 'Produto não encontrado' });

  const related = await db.prepare(`
    SELECT p.id, p.name, p.price, p.sale_price, p.image, p.brand, p.stock
    FROM products p
    WHERE p.category_id = ? AND p.id != ? AND p.status = 'active'
    LIMIT 4
  `).all(product.category_id, product.id);

  res.json({ ...product, related });
});

router.post('/', requireAdmin, async (req, res) => {
  const { code, name, description, category_id, price, sale_price, stock, brand, image, sizes, colors, specifications, status, featured, best_seller } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'Nome e preço são obrigatórios' });
  const result = await db.prepare(`
    INSERT INTO products (code, name, description, category_id, price, sale_price, stock, brand, image, sizes, colors, specifications, status, featured, best_seller)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(code || null, name, description || null, category_id || null, price, sale_price || null, stock || 0, brand || null, image || null,
    JSON.stringify(sizes || []), JSON.stringify(colors || []), JSON.stringify(specifications || {}),
    status || 'active', featured ? 1 : 0, best_seller ? 1 : 0);
  const product = await db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(product);
});

router.put('/:id', requireAdmin, async (req, res) => {
  const { code, name, description, category_id, price, sale_price, stock, brand, image, sizes, colors, specifications, status, featured, best_seller } = req.body;
  const existing = await db.prepare('SELECT id FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Produto não encontrado' });
  await db.prepare(`
    UPDATE products SET code=?, name=?, description=?, category_id=?, price=?, sale_price=?, stock=?, brand=?, image=?,
    sizes=?, colors=?, specifications=?, status=?, featured=?, best_seller=?, updated_at=datetime('now') WHERE id=?
  `).run(code || null, name, description || null, category_id || null, price, sale_price || null, stock || 0, brand || null, image || null,
    JSON.stringify(sizes || []), JSON.stringify(colors || []), JSON.stringify(specifications || {}),
    status || 'active', featured ? 1 : 0, best_seller ? 1 : 0, req.params.id);
  const product = await db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  res.json(product);
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const existing = await db.prepare('SELECT id FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Produto não encontrado' });
  await db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ message: 'Produto removido com sucesso' });
});

module.exports = router;
