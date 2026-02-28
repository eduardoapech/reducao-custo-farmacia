const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { env } = require('./shared/env');
const { errorHandler } = require('./middlewares/errorHandler');

const authRoutes = require('./routes/authRoutes');
const medicineRoutes = require('./routes/medicineRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const reportRoutes = require('./routes/reportRoutes');

function createApp() {
  const app = express();

  app.use(helmet());
  const allowList = String(env.CORS_ORIGIN || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        // requests sem Origin (ex.: curl, server-to-server)
        if (!origin) return callback(null, true);

        if (env.CORS_ORIGIN === '*') return callback(null, true);

        const isDev = process.env.NODE_ENV !== 'production';
        const localhostDev = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;
        if (isDev && localhostDev.test(origin)) return callback(null, true);

        if (allowList.includes(origin)) return callback(null, true);
        return callback(new Error('CORS: origem não permitida'));
      }
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(morgan('dev'));

  app.get('/health', (req, res) => res.json({ ok: true }));

  app.use('/auth', authRoutes);
  app.use('/medicines', medicineRoutes);
  app.use('/transactions', transactionRoutes);
  app.use('/reports', reportRoutes);

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
