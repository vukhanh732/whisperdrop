import { FastifyRequest, FastifyReply } from 'fastify';
import { logger } from '../logger';

export async function requestLogger(request: FastifyRequest, reply: FastifyReply) {
  const startTime = process.hrtime.bigint();
  const traceId = (request as any).traceId;

  // Log request start
  logger.info({
    message: 'Request started',
    method: request.method,
    url: request.url,
    ip: request.ip,
    userAgent: request.headers['user-agent'],
    traceId,
  });

  // Log response when it's sent
  reply.addHook('onResponse', (request, reply, done) => {
    const endTime = process.hrtime.bigint();
    const responseTime = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds

    logger.info({
      message: 'Request completed',
      method: request.method,
      url: request.url,
      statusCode: reply.statusCode,
      responseTime: `${responseTime.toFixed(2)}ms`,
      contentLength: reply.getHeader('content-length'),
      traceId,
    });

    done();
  });
}
