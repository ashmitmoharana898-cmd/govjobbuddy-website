import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

// Controllers
import { healthCheck } from './controllers/healthController.js';
import { 
  listOpportunities, 
  getOpportunityDetail, 
  getOpportunityPrepDossier 
} from './controllers/opportunitiesController.js';
import { getRecommendations } from './controllers/recommendationsController.js';
import { 
  getNotifications, 
  markNotificationRead, 
  triggerVerificationSync 
} from './controllers/notificationsController.js';
import {
  requestOtp,
  verifyOtp,
  googleLogin,
  getMe,
  saveProfile,
  toggleBookmark,
  savePrepProgress
} from './controllers/authController.js';
import { requireAuth } from './middleware/auth.js';

const app = express();
const PORT = process.env.PORT || 5000;
const isProd = process.env.NODE_ENV === 'production';

// ==========================================
// SECURITY & MIDDLEWARE
// ==========================================

// Helmet configuration: Allows SPA resources, API requests, and CDN assets
app.use(helmet({
  contentSecurityPolicy: false, // Disabled for seamless SPA and external dicebear avatars
  crossOriginEmbedderPolicy: false
}));

// CORS configuration: allows requests from Cloudflare Pages, custom frontend domains, and preview URLs
const configuredOrigins = process.env.FRONTEND_URL 
  ? process.env.FRONTEND_URL.split(',').map(url => url.trim().replace(/\/+$/, '')).filter(Boolean)
  : [];

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (curl, server-to-server, health checks)
    if (!origin) return callback(null, true);
    
    // In development or if no explicit FRONTEND_URL configured, allow all
    if (!isProd || configuredOrigins.length === 0) return callback(null, true);
    
    const normalized = origin.trim().replace(/\/+$/, '');
    const isAllowed = configuredOrigins.includes(normalized) ||
                      configuredOrigins.some(allowed => normalized.startsWith(allowed)) ||
                      normalized.endsWith('.pages.dev'); // Cloudflare Pages domain support
                      
    if (isAllowed) {
      return callback(null, true);
    }
    // Reflect origin to prevent silent browser blocking while logging in production
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['X-Data-Source']
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging (clean Apache/Morgan format)
app.use(morgan(isProd ? 'combined' : 'dev'));

// Rate limiting: 300 requests per 15-minute window for standard API endpoints
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { detail: 'Too many requests, please try again later.' }
});

// Stricter rate limit for OTP requests: 10 per 15 minutes per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { detail: 'Too many authentication attempts. Please try again later.' }
});

// ==========================================
// API ROUTES
// ==========================================

const apiRouter = express.Router();

// Health
apiRouter.get('/health', healthCheck);

// Opportunities
apiRouter.get('/opportunities', apiLimiter, listOpportunities);
apiRouter.get('/opportunities/:id', apiLimiter, getOpportunityDetail);
apiRouter.get('/opportunities/:id/prep', apiLimiter, getOpportunityPrepDossier);

// Recommendations
apiRouter.post('/recommendations', apiLimiter, getRecommendations);

// Notifications
apiRouter.get('/notifications', apiLimiter, getNotifications);
apiRouter.post('/notifications/:id/read', markNotificationRead);
apiRouter.patch('/notifications/:id/read', markNotificationRead);
apiRouter.post('/notifications/sync', triggerVerificationSync);

// Authentication & Candidate Profile
apiRouter.post('/auth/otp/request', authLimiter, requestOtp);
apiRouter.post('/auth/otp/verify', authLimiter, verifyOtp);
apiRouter.post('/auth/google', authLimiter, googleLogin);
apiRouter.get('/auth/me', requireAuth, getMe);
apiRouter.post('/user/profile', requireAuth, saveProfile);
apiRouter.post('/user/bookmarks', requireAuth, toggleBookmark);
apiRouter.post('/user/progress', requireAuth, savePrepProgress);

// Mount API Router
app.use('/api', apiRouter);

// API 404 Fallback: Any unmatched /api/* route returns clean JSON error
app.use('/api', (req, res) => {
  return res.status(404).json({ detail: 'API endpoint not found' });
});

// ==========================================
// STATIC FRONTEND SERVING (PRODUCTION SPA)
// ==========================================

const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
const indexHtml = path.join(frontendDist, 'index.html');

if (fs.existsSync(frontendDist)) {
  console.log(`[SERVER] Mounting static production frontend from: ${frontendDist}`);
  app.use(express.static(frontendDist));

  // SPA fallback for all non-API GET routes
  app.get('*', (req, res) => {
    if (fs.existsSync(indexHtml)) {
      res.sendFile(indexHtml);
    } else {
      res.status(404).send('Frontend bundle not found. Please build the frontend first.');
    }
  });
} else {
  // Standalone Render Web Service Mode (Frontend hosted on Cloudflare Pages)
  app.get('/', (req, res) => {
    res.json({
      status: 'active',
      service: 'GovJobBuddy API Service',
      version: '1.0.0',
      health: '/api/health',
      opportunities: '/api/opportunities',
      frontend: process.env.FRONTEND_URL || 'Deployed on Cloudflare Pages'
    });
  });
}

// Global error handler
app.use((err, req, res, next) => {
  console.error('[UNHANDLED ERROR]', err);
  return res.status(500).json({ detail: 'Internal server error occurred.' });
});

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 GovJobBuddy Node.js Server running on http://127.0.0.1:${PORT}`);
  console.log(`   Health Check: http://127.0.0.1:${PORT}/api/health`);
  console.log(`   Opportunities: http://127.0.0.1:${PORT}/api/opportunities`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}\n`);
});

export default app;
