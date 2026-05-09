require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');

const { initializeFirebase } = require('./config/firebase');
const citiesRouter = require('./routes/cities');
const historicalRouter = require('./routes/historical');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { startSyncJob } = require('./services/dataSync');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Security & Utility Middleware ──────────────────────────────────────────
app.use(helmet());
app.use(compression());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  methods: ['GET', 'POST'],
  credentials: true,
}));
app.use(express.json());

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'GeoPulse API is running 🌍',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/cities', citiesRouter);
app.use('/api/history', historicalRouter);

// ─── Error Handling ──────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Start Server ────────────────────────────────────────────────────────────
const start = async () => {
  initializeFirebase();
  app.listen(PORT, () => {
    console.log(`\n🌍 GeoPulse API (Firebase) running on http://localhost:${PORT}`);
    console.log(`   Environment: ${process.env.NODE_ENV || 'development'}\n`);
  });
  startSyncJob();
};

start().catch(err => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
