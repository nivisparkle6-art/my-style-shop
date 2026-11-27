require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'affiliate_shop',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const fields = ['name', 'description', 'price', 'category', 'image_url', 'affiliate_url'];
function validateProduct(p) {
  if (!p || !String(p.name || '').trim()) return 'Product name is required.';
  if (!Number.isFinite(Number(p.price)) || Number(p.price) < 0) return 'Price must be a valid non-negative number.';
  if (!String(p.affiliate_url || '').trim()) return 'Affiliate/Buy link is required.';
  return null;
}
function adminOnly(req, res, next) {
  const expected = process.env.ADMIN_KEY;
  if (!expected || expected === 'CHANGE_THIS_TO_A_LONG_RANDOM_SECRET') {
    return res.status(503).json({ error: 'Set a private ADMIN_KEY in your .env file first.' });
  }
  if (req.get('x-admin-key') !== expected) return res.status(401).json({ error: 'Incorrect admin key.' });
  next();
}
function clean(p) {
  const out = {};
  for (const f of fields) out[f] = p[f] ?? (f === 'price' ? 0 : '');
  out.name = String(out.name).trim();
  out.category = String(out.category || 'Other').trim();
  out.price = Number(out.price);
  return out;
}

app.get('/api/products', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id,name,description,price,category,image_url,affiliate_url FROM products WHERE is_active=1 ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Could not load products. Check database setup.' });
  }
});

app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT DISTINCT category FROM products WHERE is_active=1 ORDER BY category');
    res.json(rows.map(r => r.category));
  } catch (e) { res.status(500).json({ error: 'Could not load categories.' }); }
});

app.post('/api/admin/products', adminOnly, async (req, res) => {
  const error = validateProduct(req.body);
  if (error) return res.status(400).json({ error });
  try {
    const p = clean(req.body);
    const [result] = await pool.execute(
      'INSERT INTO products (name,description,price,category,image_url,affiliate_url) VALUES (?,?,?,?,?,?)',
      [p.name,p.description,p.price,p.category,p.image_url,p.affiliate_url]
    );
    res.status(201).json({ id: result.insertId, message: 'Product added successfully.' });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Unable to add product.' }); }
});

app.put('/api/admin/products/:id', adminOnly, async (req, res) => {
  const error = validateProduct(req.body);
  if (error) return res.status(400).json({ error });
  try {
    const p = clean(req.body);
    const [result] = await pool.execute(
      'UPDATE products SET name=?,description=?,price=?,category=?,image_url=?,affiliate_url=? WHERE id=?',
      [p.name,p.description,p.price,p.category,p.image_url,p.affiliate_url,Number(req.params.id)]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Product not found.' });
    res.json({ message: 'Product updated.' });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Unable to update product.' }); }
});

app.delete('/api/admin/products/:id', adminOnly, async (req, res) => {
  try {
    const [result] = await pool.execute('UPDATE products SET is_active=0 WHERE id=?', [Number(req.params.id)]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Product not found.' });
    res.json({ message: 'Product removed from shop.' });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Unable to remove product.' }); }
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Shop running at http://localhost:${port}`));
