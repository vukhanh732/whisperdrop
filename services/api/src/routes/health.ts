import { FastifyInstance } from 'fastify';
import { HealthResponseSchema } from '@whisperdrop/shared';

export async function healthRoutes(fastify: FastifyInstance) {
  fastify.get('/', {
    schema: {
      response: {
        200: HealthResponseSchema,
      },
    },
    handler: async (request, reply) => {
      const startTime = process.hrtime.bigint();
      const uptime = process.uptime();

      // Basic health checks
      const checks = {
        memory: process.memoryUsage(),
        uptime,
        version: process.env.npm_package_version || '0.1.0',
      };

      // Determine health status
      const memoryUsage = checks.memory.heapUsed / checks.memory.heapTotal;
      const status = memoryUsage > 0.9 ? 'degraded' : 'healthy';

      const response = {
        status,
        timestamp: new Date(),
        version: checks.version,
        uptime,
      };

      // Add response time header
      const endTime = process.hrtime.bigint();
      const responseTime = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds
      reply.header('X-Response-Time', `${responseTime.toFixed(2)}ms`);

      return response;
    },
  });

  fastify.get('/ready', {
    handler: async (request, reply) => {
      // Add readiness checks here (database, external services, etc.)
      return { status: 'ready' };
    },
  });

  fastify.get('/live', {
    handler: async (request, reply) => {
      // Simple liveness check
      return { status: 'alive' };
    },
  });
}
