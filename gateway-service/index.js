const express = require('express');
const fetch   = require('node-fetch');
const app     = express();
const PORT    = 3003;

// Read upstream URLs from environment (Docker Compose injects these)
const USER_SERVICE_URL    = process.env.USER_SERVICE_URL    || 'http://localhost:3000';
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3001';

app.use(express.json());

/* ── helpers ────────────────────────────────────────────── */
async function proxy(res, url) {
  try {
    const upstream = await fetch(url);
    const data     = await upstream.json();
    res.status(upstream.status).json(data);
  } catch (err) {
    res.status(502).json({ success: false, message: 'Upstream service unavailable', error: err.message });
  }
}

/* ── gateway routes ─────────────────────────────────────── */
app.get('/health', async (req, res) => {
  const checks = await Promise.allSettled([
    fetch(`${USER_SERVICE_URL}/health`).then(r => r.json()),
    fetch(`${PRODUCT_SERVICE_URL}/health`).then(r => r.json()),
  ]);

  res.json({
    status:  'healthy',
    service: 'gateway-service',
    port:    PORT,
    upstream: {
      'user-service':    checks[0].status === 'fulfilled' ? checks[0].value : { status: 'unreachable' },
      'product-service': checks[1].status === 'fulfilled' ? checks[1].value : { status: 'unreachable' },
    },
  });
});

// Proxy user routes
app.get('/api/users',     (req, res) => proxy(res, `${USER_SERVICE_URL}/users`));
app.get('/api/users/:id', (req, res) => proxy(res, `${USER_SERVICE_URL}/users/${req.params.id}`));

// Proxy product routes
app.get('/api/products',      (req, res) => {
  const qs = req.query.category ? `?category=${req.query.category}` : '';
  proxy(res, `${PRODUCT_SERVICE_URL}/products${qs}`);
});
app.get('/api/products/:id',  (req, res) => proxy(res, `${PRODUCT_SERVICE_URL}/products/${req.params.id}`));

app.listen(PORT, () => {
  console.log(`Gateway Service running on port ${PORT}`);
  console.log(`  → User Service    : ${USER_SERVICE_URL}`);
  console.log(`  → Product Service : ${PRODUCT_SERVICE_URL}`);
});
