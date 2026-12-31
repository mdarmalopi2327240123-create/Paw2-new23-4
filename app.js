require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const logger = require('./middleware/logger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const kamarRoutes = require('./routes/KamarRoutes');
const gedungRoutes = require('./routes/GedungRoutes');
const authRoutes = require('./routes/AuthRoutes');
const { ensureDefaultUsers } = require('./controllers/AuthController');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middleware global ----------
app.use(logger);

// A2. CORS: mengizinkan origin dari process.env.CORS_ORIGIN
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// B1. Koneksi ke MongoDB dengan process.env.MONGODB_URI (kompatibel lokal & Vercel serverless)
let dbConnectionPromise = null;
let defaultUsersInitialized = false;

async function connectDB() {
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI tidak ditemukan! Silakan isi MONGODB_URI di .env atau Environment Variables Vercel.');
  }

  if (mongoose.connection.readyState === 1) {
    if (!defaultUsersInitialized) {
      await ensureDefaultUsers();
      defaultUsersInitialized = true;
    }
    return;
  }

  if (!dbConnectionPromise) {
    dbConnectionPromise = mongoose.connect(MONGODB_URI)
      .then(async () => {
        console.log('Terhubung ke MongoDB');
        if (!defaultUsersInitialized) {
          await ensureDefaultUsers();
          defaultUsersInitialized = true;
        }
      })
      .catch((err) => {
        dbConnectionPromise = null;
        throw err;
      });
  }

  await dbConnectionPromise;
}

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

// ---------- Route dasar ----------
app.get('/', (req, res) => {
  res.json({
    topik: 'Manajemen Kamar dan Gedung',
    daftar_endpoint: [
      'GET /kamar',
      'GET /kamar/:id',
      'POST /kamar',
      'GET /gedung',
      'GET /gedung/:id',
      'POST /gedung'
    ]
  });
});

// ---------- Route per modul ----------
app.use('/auth', authRoutes);
app.use('/kamar', kamarRoutes);
app.use('/gedung', gedungRoutes);

// Route untuk mensimulasikan error tak terduga (A3)
app.get('/error-uji', () => {
  throw new Error('Kesalahan tak terduga untuk pengujian');
});

// A3. Error handling didaftarkan paling akhir
app.use(notFoundHandler);
app.use(errorHandler);

if (!process.env.VERCEL && require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
    })
    .catch((err) => {
      console.error('Gagal terhubung:', err.message);
      process.exit(1);
    });
}

module.exports = app;
