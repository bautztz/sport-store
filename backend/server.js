require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDatabase } = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : []),
];
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/users', require('./routes/users'));

// Shipping simulation
app.post('/api/shipping/calculate', (req, res) => {
  const { cep, total } = req.body;
  if (!cep) return res.status(400).json({ error: 'CEP obrigatório' });
  const options = [
    { name: 'PAC', days: Math.floor(Math.random() * 5) + 5, price: total >= 199 ? 0 : 15.90, description: total >= 199 ? 'Grátis (frete grátis acima de R$199)' : 'Entrega econômica' },
    { name: 'SEDEX', days: Math.floor(Math.random() * 3) + 2, price: 29.90, description: 'Entrega expressa' },
    { name: 'SEDEX 10', days: 1, price: 49.90, description: 'Entrega até 10h do dia seguinte' },
  ];
  res.json({ options, cep });
});

app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`\n🚀 Sport Store API running on http://localhost:${PORT}`);
      console.log(`📦 Database initialized\n`);
    });
  })
  .catch(err => {
    console.error('Falha ao inicializar o banco:', err);
    process.exit(1);
  });
