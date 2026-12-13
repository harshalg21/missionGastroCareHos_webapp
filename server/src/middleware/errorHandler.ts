import { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { sendError } from '../utils/response';

export class AppError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode = 400
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return sendError(res, err.code, err.message, err.statusCode);
  }

  if (err instanceof ZodError) {
    const firstIssue = err.errors[0]?.message;
    return sendError(
      res,
      'VALIDATION_ERROR',
      firstIssue ? `Please check your input: ${firstIssue}` : 'Please check the highlighted fields and try again.',
      400,
      err.errors.map((e) => ({ path: e.path.join('.'), message: e.message }))
    );
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target) ? err.meta.target.map(String) : [];
      const isBookingRefOnly = target.includes('bookingRef');
      if (!isBookingRefOnly) {
        return sendError(
          res,
          'SLOT_ALREADY_BOOKED',
          'A conflicting active record already exists for the requested slot or unique key.',
          409
        );
      }
      return sendError(
        res,
        'CONFLICT',
        'A conflicting record already exists. Please refresh and retry.',
        409
      );
    }
    if (err.code === 'P2034') {
      return sendError(
        res,
        'CONFLICT',
        'The request conflicted with a concurrent update. Please refresh and retry.',
        409
      );
    }
    if (err.code === 'P2025') {
      return sendError(res, 'NOT_FOUND', 'Requested record was not found.', 404);
    }
  }

  const errObj = err as { type?: string; status?: number; statusCode?: number; body?: unknown };
  if (err instanceof SyntaxError && (errObj.status === 400 || errObj.type === 'entity.parse.failed')) {
    return sendError(res, 'INVALID_JSON', 'Malformed JSON request body.', 400);
  }

  if (errObj.type === 'charset.unsupported') {
    return sendError(res, 'UNSUPPORTED_CHARSET', 'Unsupported request character encoding. Please use UTF-8.', 415);
  }

  if (errObj.type === 'encoding.unsupported' || errObj.status === 415 || errObj.statusCode === 415) {
    return sendError(res, 'UNSUPPORTED_MEDIA_TYPE', 'Unsupported Content-Encoding or media type.', 415);
  }

  if (errObj.type === 'entity.too.large' || errObj.status === 413 || errObj.statusCode === 413) {
    return sendError(res, 'PAYLOAD_TOO_LARGE', 'Request payload exceeds the 1 MB limit.', 413);
  }

  // Never log raw error objects or production error messages that may contain PII, SQL parameters, or request bodies
  const errorCode =
    typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : undefined;
  console.error('[Unhandled Server Error]', {
    name: err instanceof Error ? err.name : 'UnknownError',
    ...(errorCode ? { code: errorCode } : {}),
    ...(process.env.NODE_ENV !== 'production' && err instanceof Error ? { message: err.message } : {})
  });
  return sendError(
    res,
    'INTERNAL_SERVER_ERROR',
    process.env.NODE_ENV === 'production'
      ? 'An unexpected server error occurred.'
      : err instanceof Error
      ? err.message
      : 'Unknown error',
    500
  );
}
