import Fastify from 'fastify';
import cors from 'fastify-cors';
import rateLimit from 'fastify-rate-limit';
import helmet from 'fastify-helmet';
import metrics from 'fastify-metrics';
import { logger } from './logger';
import { healthRoutes } from './routes/health';
import { shareRoutes } from './routes/shares';
import { metricsRoutes } from './routes/metrics';
import { errorHandler } from './middleware/error-handler';
import { requestLogger } from './middleware/request-logger';
import { traceId } from './middleware/trace-id';

const server = Fastify({
  logger,
  trustProxy: true,
  disableRequestLogging: true, // We'll handle this with middleware
});

// Register plugins
await server.register(cors, {
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
});

await server.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
  allowList: ['127.0.0.1', '::1'],
  keyGenerator: (request) => {
    return request.ip;
  },
});

await server.register(helmet, {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
});

await server.register(metrics, { endpoint: '/metrics' });

// Register middleware
server.addHook('preHandler', traceId);
server.addHook('preHandler', requestLogger);

// Register routes
await server.register(healthRoutes, { prefix: '/healthz' });
await server.register(shareRoutes, { prefix: '/api/v1' });
await server.register(metricsRoutes, { prefix: '/api/v1' });

// Global error handler
server.setErrorHandler(errorHandler);

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  logger.info(`Received ${signal}, shutting down gracefully`);
  await server.close();
  process.exit(0);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start server
const port = parseInt(process.env.PORT || '3001', 10);
const host = process.env.HOST || '0.0.0.0';

try {
  await server.listen({ port, host });
  logger.info(`Server listening on ${host}:${port}`);
} catch (err) {
  logger.error(err);
  process.exit(1);
}
