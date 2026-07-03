import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import { connectDB } from './config/db.js';
import logger from './config/logger.js';
import { initCronJobs } from './services/decayService.js';

import petRoutes from './routes/petRoutes.js';
import authRoutes from './routes/authRoutes.js';
import shopRoutes from './routes/shopRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true,
}));
app.use(express.json());

// Basic Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: { success: false, error: 'Too many requests from this IP, please try again later.' },
});
app.use('/api/', limiter);

// Root Route
app.get('/', (req, res) => {
  res.json({
    app: 'PixelPals API Server',
    version: '1.0.0',
    status: 'Operational',
    timestamp: new Date(),
  });
});

// API Routes
app.use('/api/pets', petRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/shop', shopRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/leaderboard', leaderboardRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  logger.error(`${err.status || 500} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
  });
});

// Initialize DB, Cron & Start Server
const startServer = async () => {
  await connectDB();
  initCronJobs();

  app.listen(PORT, () => {
    console.log(`🚀 PixelPals Express Server running on port ${PORT}`);
  });
};

startServer();
