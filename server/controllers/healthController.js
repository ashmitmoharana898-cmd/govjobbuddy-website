import { prisma } from '../db.js';

const START_TIME = Date.now();

export async function healthCheck(req, res) {
  let dbStatus = 'healthy';
  let dbLatencyMs = 0;

  try {
    const t0 = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    dbLatencyMs = Date.now() - t0;
  } catch (error) {
    dbStatus = 'degraded';
    console.error('Database health probe warning:', error.message);
  }

  const uptimeSeconds = Math.floor((Date.now() - START_TIME) / 1000);

  return res.json({
    status: dbStatus === 'healthy' ? 'healthy' : 'degraded',
    service: 'GovJobBuddy API (Node.js/Express)',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'production',
    uptime_seconds: uptimeSeconds,
    database: {
      status: dbStatus,
      latency_ms: dbLatencyMs,
      provider: 'Supabase PostgreSQL',
      fallback_ready: true
    },
    framework: 'B.L.A.S.T. / A.N.T. Protocol'
  });
}
