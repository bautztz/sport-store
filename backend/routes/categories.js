const router = require('../utils/asyncRouter')();
const { db } = require('../database');
const { requireAdmin } = require('../middleware/auth');

router.get('/', async (req, res) => {
  const categories = await db.prepare(`
    SELECT c.*, COUNT(p.id) as product_count
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id AND p.status = 'active'
    WHERE c.active = 1
    GROUP BY c.id
    ORDER BY c.order_index ASC, c.name ASC
  `).all();
  res.json(categories);
});

router.get('/all', requireAdmin, async (req, res) => {
  const categories = await db.prepare(`
    SELECT c.*, COUNT(p.id) as product_count
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id
    ORDER BY c.order_index ASC
  `).all();
  res.json(categories);
});

router.get('/:id', async (req, res) => {
  const cat = await db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
  if (!cat) return res.status(404).json({ error: 'Categoria não encontrada' });
  res.json(cat);
});

router.post('/', requireAdmin, async (req, res) => {
  const { name, slug, description, image, icon, active, order_index } = req.body;
  if (!name || !slug) return res.status(400).json({ error: 'Nome e slug são obrigatórios' });
  const exists = await db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug);
  if (exists) return res.status(400).json({ error: 'Slug já existe' });
  const result = await db.prepare('INSERT INTO categories (name, slug, description, image, icon, active, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    name, slug, description || null, image || null, icon || null, active !== false ? 1 : 0, order_index || 0
  );
  res.status(201).json(await db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid));
});

router.put('/:id', requireAdmin, async (req, res) => {
  const { name, slug, description, image, icon, active, order_index } = req.body;
  const existing = await db.prepare('SELECT id FROM categories WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Categoria não encontrada' });
  await db.prepare('UPDATE categories SET name=?, slug=?, description=?, image=?, icon=?, active=?, order_index=? WHERE id=?').run(
    name, slug, description || null, image || null, icon || null, active ? 1 : 0, order_index || 0, req.params.id
  );
  res.json(await db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id));
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const existing = await db.prepare('SELECT id FROM categories WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Categoria não encontrada' });
  const inUse = await db.prepare('SELECT COUNT(*) as c FROM products WHERE category_id = ?').get(req.params.id);
  if (inUse.c > 0) return res.status(400).json({ error: 'Categoria possui produtos vinculados. Remova os produtos primeiro.' });
  await db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
  res.json({ message: 'Categoria removida com sucesso' });
});

module.exports = router;
