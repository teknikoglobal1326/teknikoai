import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError, sendError } from '../utils/apiResponse';

export function notFoundHandler(req: Request, res: Response) {
  return sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode, err.details);
  }

  if (err instanceof ZodError) {
    const formatted = err.errors.map((e) => ({
      path: e.path.join('.'),
      message: e.message,
    }));
    return sendError(res, 'Validation failed', 400, formatted);
  }

  if (typeof err === 'object' && err !== null) {
    const anyErr = err as { code?: number; name?: string; message?: string; keyValue?: Record<string, unknown> };
    if (anyErr.code === 11000) {
      const fields = anyErr.keyValue ? Object.keys(anyErr.keyValue).join(', ') : 'field';
      return sendError(res, `Duplicate value for ${fields}`, 409);
    }
    if (anyErr.name === 'CastError') {
      return sendError(res, 'Invalid resource ID format', 400);
    }
    if (anyErr.name === 'ValidationError') {
      return sendError(res, anyErr.message || 'Database validation failed', 400);
    }
    if (anyErr.name === 'MulterError') {
      return sendError(res, `File upload error: ${anyErr.message}`, 400);
    }
  }

  console.error('[Error]', err);
  const message = process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : (err instanceof Error ? err.message : 'Internal server error');
  return sendError(res, message, 500);
}
