const express = require('express');
const app = express();
const PORT = 3001;

app.use(express.json());

const products = [
  { id: 1, name: 'Laptop Pro',     price: 1299.99, category: 'Electronics', stock: 50  },
  { id: 2, name: 'Wireless Mouse', price: 29.99,   category: 'Electronics', stock: 200 },
  { id: 3, name: 'Standing Desk',  price: 499.99,  category: 'Furniture',   stock: 30  },
  { id: 4, name: 'Coffee Mug',     price: 12.99,   category: 'Kitchen',     stock: 500 },
];

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'product-service', port: PORT });
});

app.get('/products', (req, res) => {
  const { category } = req.query;
  const result = category
    ? products.filter(p => p.category.toLowerCase() === category.toLowerCase())
    : products;
  res.json({ success: true, count: result.length, data: result });
});

app.get('/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, data: product });
});

app.post('/products', (req, res) => {
  const { name, price, category, stock = 0 } = req.body;
  if (!name || price === undefined || !category) {
    return res.status(400).json({ success: false, message: 'name, price and category are required' });
  }
  const newProduct = { id: products.length + 1, name, price, category, stock };
  products.push(newProduct);
  res.status(201).json({ success: true, data: newProduct });
});

app.listen(PORT, () => {
  console.log(`Product Service running on port ${PORT}`);
});
