import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import morgan from 'morgan';
import mongoSanitize from 'express-mongo-sanitize';

import { env } from './config/env.js';
import logger from './utils/logger.js';
import apiRouter from './routes/index.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiter.js';

const app = express();

// ---------- Security middleware ----------
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ---------- Body & cookie parsing ----------
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser(env.COOKIE_SECRET));

// ---------- Sanitization ----------
app.use(
  mongoSanitize({
    replaceWith: '_',
  })
);

// ---------- Performance ----------
app.use(compression());

// ---------- Logging ----------
const morganStream = {
  write: (message) => logger.http ? logger.http(message.trim()) : logger.info(message.trim()),
};
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev', { stream: morganStream }));

// ---------- Global rate limiting ----------
app.use('/api', apiLimiter);

// ---------- Root & health check ----------
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the InterviewIQ API',
    version: '1.0.0',
    docs: '/api/v1/health',
  });
});

// ---------- API routes ----------
app.use('/api/v1', apiRouter);

// ---------- 404 + Error handling ----------
app.use(notFound);
app.use(errorHandler);

export default app;
