const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

const users = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'admin' },
  { id: 2, name: 'Bob Smith',    email: 'bob@example.com',   role: 'user'  },
  { id: 3, name: 'Carol White',  email: 'carol@example.com', role: 'user'  },
];

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'user-service', port: PORT });
});

app.get('/users', (req, res) => {
  res.json({ success: true, data: users });
});

app.get('/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, data: user });
});

app.post('/users', (req, res) => {
  const { name, email, role = 'user' } = req.body;
  if (!name || !email) {
    return res.status(400).json({ success: false, message: 'name and email are required' });
  }
  const newUser = { id: users.length + 1, name, email, role };
  users.push(newUser);
  res.status(201).json({ success: true, data: newUser });
});

app.listen(PORT, () => {
  console.log(`User Service running on port ${PORT}`);
});
