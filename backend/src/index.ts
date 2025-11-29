import express from 'express';
import cors from 'cors';
import prisma from './lib/prisma';
import redis from './lib/redis';
import logger from './lib/logger';

const app = express();
const PORT = process.env.PORT || 4000;

// Enable CORS for all origins in development
app.use(cors());

logger.info('Initializing Express server...');

app.get('/', (req, res) => {
  res.send('Hello0000000 World');
});

app.get('/health', async (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      express: 'ok',
      postgresql: 'unknown',
      redis: 'unknown',
    },
  };

  try {
    // Check PostgreSQL connection
    await prisma.$queryRaw`SELECT 1`;
    health.services.postgresql = 'ok';
  } catch (error) {
    health.services.postgresql = 'error';
    health.status = 'degraded';
    logger.error('PostgreSQL health check failed:', error);
  }

  try {
    // Check Redis connection
    await redis.ping();
    health.services.redis = 'ok';
  } catch (error) {
    health.services.redis = 'error';
    health.status = 'degraded';
    logger.error('Redis health check failed:', error);
  }

  const statusCode = health.status === 'ok' ? 200 : 503;
  res.status(statusCode).json(health);
});

app.listen(PORT, async () => {
  logger.success(`Server is running on port ${PORT}`);
  
  // Test connections on startup
  try {
    await prisma.$queryRaw`SELECT 1`;
    logger.success('PostgreSQL connection established');
  } catch (error) {
    logger.error('PostgreSQL connection failed:', error);
  }

  try {
    await redis.ping();
    logger.success('Redis connection established');
  } catch (error) {
    logger.error('Redis connection failed:', error);
  }

  logger.info('All services initialized and ready!');
});

