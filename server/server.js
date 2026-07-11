const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const productsPath = path.join(__dirname, 'data', 'products.json');
const products = JSON.parse(fs.readFileSync(productsPath, 'utf-8'));

// ---------- GET / ----------
// So clicking the bare deployed URL (e.g. Vercel's "Visit" button) lands
// on the actual data instead of a 404. Returns a proper JSON object (not
// a bare array) — {status, count, products: [...]} — so it's shaped the
// same way as the other endpoints and is easy to consume from any client.
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'AEGON API',
    count: products.length,
    endpoints: ['/api/products', '/api/products/:id', '/api/categories', '/api/health'],
    products,
  });
});

// ---------- GET /api/products ----------
// Supports ?category=slug, ?search=text, ?sort=price-asc|price-desc|rating|newest
app.get('/api/products', (req, res) => {
  const { category, search, sort } = req.query;

  let result = products;

  if (category && category !== 'all') {
    result = result.filter((p) => p.category === category);
  }

  if (search) {
    const term = search.toLowerCase().trim();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.categoryLabel.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
    );
  }

  if (sort === 'price-asc') {
    result = [...result].sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    result = [...result].sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    result = [...result].sort((a, b) => b.rating - a.rating);
  } else if (sort === 'newest') {
    result = [...result].sort((a, b) => b.id - a.id);
  }

  res.json({ count: result.length, products: result });
});

// ---------- GET /api/categories ----------
app.get('/api/categories', (req, res) => {
  const categoryMap = products.reduce((acc, p) => {
    if (!acc[p.category]) {
      acc[p.category] = { slug: p.category, label: p.categoryLabel, count: 0 };
    }
    acc[p.category].count += 1;
    return acc;
  }, {});
  res.json(Object.values(categoryMap));
});

// ---------- GET /api/products/:id ----------
app.get('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const product = products.find((p) => p.id === id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  res.json({ product });
});

app.get('/api/health', (req, res) => res.json({ status: 'ok', products: products.length }));

// Vercel runs this file as a serverless function and calls the exported
// app directly — it must NOT also bind a port itself. Locally (and on
// any host that does run a persistent process, e.g. Render/Railway/a VPS)
// process.env.VERCEL is unset, so app.listen() still runs as normal.
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`AEGON API listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
