require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const path = require('path');
const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function initDb() {
  await pool.query(`CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    price NUMERIC DEFAULT 0,
    category TEXT DEFAULT 'Other',
    image_url TEXT DEFAULT '',
    affiliate_url TEXT DEFAULT '',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
  )`);
  console.log('Database table ready');
}
initDb().catch(e => console.error(e));

const fields = ['name','description','price','category','image_url','affiliate_url'];
function validateProduct(p) {
  if (!p || !String(p.name || '').trim()) return 'Product name is required.';
  if (!Number.isFinite(Number(p.price)) || Number(p.price) < 0) return 'Price must be a valid non-negative number.';
  if (!String(p.affiliate_url || '').trim()) return 'Affiliate/Buy link is required.';
  return null;
}
function adminOnly(req, res, next) {
  const expected = process.env.ADMIN_KEY;
  if (!expected) return res.status(503).json({ error: 'Set ADMIN_KEY first.' });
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
    const r = await pool.query('SELECT id,name,description,price,category,image_url,affiliate_url FROM products WHERE is_active=TRUE ORDER BY created_at DESC');
    res.json(r.rows);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Could not load products.' }); }
});
app.get('/api/categories', async (req, res) => {
  try {
    const r = await pool.query('SELECT DISTINCT category FROM products WHERE is_active=TRUE ORDER BY category');
    res.json(r.rows.map(x => x.category));
  } catch (e) { res.status(500).json({ error: 'Could not load categories.' }); }
});
app.post('/api/admin/products', adminOnly, async (req, res) => {
  const error = validateProduct(req.body);
  if (error) return res.status(400).json({ error });
  try {
    const p = clean(req.body);
    const r = await pool.query('INSERT INTO products (name,description,price,category,image_url,affiliate_url) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id', [p.name,p.description,p.price,p.category,p.image_url,p.affiliate_url]);
    res.status(201).json({ id: r.rows[0].id, message: 'Product added successfully.' });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Unable to add product.' }); }
});
app.put('/api/admin/products/:id', adminOnly, async (req, res) => {
  const error = validateProduct(req.body);
  if (error) return res.status(400).json({ error });
  try {
    const p = clean(req.body);
    const r = await pool.query('UPDATE products SET name=$1,description=$2,price=$3,category=$4,image_url=$5,affiliate_url=$6 WHERE id=$7', [p.name,p.description,p.price,p.category,p.image_url,p.affiliate_url,Number(req.params.id)]);
    if (r.rowCount === 0) return res.status(404).json({ error: 'Product not found.' });
    res.json({ message: 'Product updated.' });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Unable to update product.' }); }
});
app.delete('/api/admin/products/:id', adminOnly, async (req, res) => {
  try {
    const r = await pool.query('UPDATE products SET is_active=FALSE WHERE id=$1', [Number(req.params.id)]);
    if (r.rowCount === 0) return res.status(404).json({ error: 'Product not found.' });
    res.json({ message: 'Product removed from shop.' });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Unable to remove product.' }); }
});
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Shop running at http://localhost:${port}`));
*7.* Kele *Commit changes* button otti

Aytu andre *"Done ✅"* anta heli, 2nd step `package.json` helthini!
