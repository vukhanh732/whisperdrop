import { FastifyRequest, FastifyReply } from 'fastify';
import { generateTraceId } from '@whisperdrop/shared';

export async function traceId(request: FastifyRequest, reply: FastifyReply) {
  // Use existing trace ID from headers or generate a new one
  const traceId = (request.headers['x-trace-id'] as string) || generateTraceId();
  
  // Add trace ID to request object for logging
  (request as any).traceId = traceId;
  
  // Add trace ID to response headers
  reply.header('X-Trace-Id', traceId);
}
