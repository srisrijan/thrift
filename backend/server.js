const path = require('path');
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const dotenv = require('dotenv');
const { testConnection } = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);
const frontendPath = path.join(__dirname, '..', 'frontend');

app.use(
  cors({
    origin: true,
    credentials: true
  })
);

app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev_secret_only',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 6,
      sameSite: 'lax'
    }
  })
);

app.use('/api', authRoutes);
app.use('/api', productRoutes);
app.use('/api', cartRoutes);
app.use('/api', orderRoutes);

app.use(express.static(frontendPath));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Unexpected server error.' });
});

(async () => {
  try {
    await testConnection();
    app.listen(PORT, () => {
      console.log(`Thrift store server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
})();
