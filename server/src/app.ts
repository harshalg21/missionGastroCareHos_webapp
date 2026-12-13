import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import apiRoutes from './routes';
import { getHealth } from './controllers/health.controller';
import { generalLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';
import { sendError } from './utils/response';

const app = express();

// Set TRUST_PROXY=2 in .env if chaining Cloudflare -> Render; defaults to 1 hop in production, disabled locally
const trustProxyHops = env.TRUST_PROXY ?? (env.NODE_ENV === 'production' ? 1 : 0);
app.set('trust proxy', trustProxyHops === 0 ? false : trustProxyHops);

const allowedOrigins = env.CORS_ORIGIN.split(',').map((o) => o.trim());

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true
  })
);
app.get('/api/v1/health', getHealth);
app.use('/api', generalLimiter);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// CSRF defense for cookie-authenticated state-changing requests (SameSite=None in production)
app.use((req, res, next) => {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    return next();
  }
  const hasSessionCookie = Boolean(req.cookies?.mgc_jwt);
  if (!hasSessionCookie) {
    return next();
  }
  const origin = req.get('origin');
  const referer = req.get('referer');
  let requestOrigin = origin;
  if (!requestOrigin && referer) {
    try {
      requestOrigin = new URL(referer).origin;
    } catch {
      requestOrigin = undefined;
    }
  }
  if (!requestOrigin || !allowedOrigins.includes(requestOrigin)) {
    return sendError(res, 'FORBIDDEN', 'Cross-site state-changing request rejected.', 403);
  }
  return next();
});

app.use('/api/v1', apiRoutes);

app.use((_req, res) => {
  return sendError(res, 'NOT_FOUND', 'Requested API endpoint does not exist.', 404);
});

app.use(errorHandler);

export default app;
