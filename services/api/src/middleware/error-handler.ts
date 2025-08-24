import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { logger } from '../logger';
import { ERROR_TYPES, HTTP_STATUS } from '@whisperdrop/shared';

export async function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
) {
  const traceId = request.headers['x-trace-id'] as string;

  // Log the error
  logger.error({
    err: error,
    req: request,
    traceId,
    message: 'Request error',
  });

  // Handle specific error types
  if (error.validation) {
    return reply.status(HTTP_STATUS.BAD_REQUEST).send({
      type: ERROR_TYPES.INVALID_REQUEST,
      title: 'Validation Error',
      status: HTTP_STATUS.BAD_REQUEST,
      detail: 'Request validation failed',
      traceId,
      errors: error.validation,
    });
  }

  if (error.statusCode === HTTP_STATUS.TOO_MANY_REQUESTS) {
    return reply.status(HTTP_STATUS.TOO_MANY_REQUESTS).send({
      type: ERROR_TYPES.RATE_LIMITED,
      title: 'Too Many Requests',
      status: HTTP_STATUS.TOO_MANY_REQUESTS,
      detail: 'Rate limit exceeded. Please try again later.',
      traceId,
    });
  }

  // Handle 404 errors
  if (error.statusCode === HTTP_STATUS.NOT_FOUND) {
    return reply.status(HTTP_STATUS.NOT_FOUND).send({
      type: ERROR_TYPES.NOT_FOUND,
      title: 'Not Found',
      status: HTTP_STATUS.NOT_FOUND,
      detail: 'The requested resource was not found',
      traceId,
    });
  }

  // Handle 401 errors
  if (error.statusCode === HTTP_STATUS.UNAUTHORIZED) {
    return reply.status(HTTP_STATUS.UNAUTHORIZED).send({
      type: ERROR_TYPES.UNAUTHORIZED,
      title: 'Unauthorized',
      status: HTTP_STATUS.UNAUTHORIZED,
      detail: 'Authentication required',
      traceId,
    });
  }

  // Handle 403 errors
  if (error.statusCode === HTTP_STATUS.FORBIDDEN) {
    return reply.status(HTTP_STATUS.FORBIDDEN).send({
      type: ERROR_TYPES.FORBIDDEN,
      title: 'Forbidden',
      status: HTTP_STATUS.FORBIDDEN,
      detail: 'Access denied',
      traceId,
    });
  }

  // Default error response
  const statusCode = error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const message = error.message || 'Internal Server Error';

  return reply.status(statusCode).send({
    type: ERROR_TYPES.INTERNAL_ERROR,
    title: 'Internal Server Error',
    status: statusCode,
    detail: process.env.NODE_ENV === 'production' ? 'An unexpected error occurred' : message,
    traceId,
  });
}
