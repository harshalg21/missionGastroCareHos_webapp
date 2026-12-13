import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { sendError } from '../utils/response';

export interface AuthPayload {
  userId: string;
  email: string;
  role: Role;
  doctorId?: string;
  issuedAtMs?: number;
  iat?: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export async function authenticateJwt(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.mgc_jwt as string | undefined;
  if (!token) {
    return sendError(res, 'UNAUTHORIZED', 'Authentication cookie missing.', 401);
  }

  let decoded: AuthPayload;
  try {
    decoded = jwt.verify(token, env.JWT_SECRET) as AuthPayload;
  } catch {
    return sendError(res, 'INVALID_TOKEN', 'Session expired or invalid token.', 401);
  }

  try {
    const currentUser = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        updatedAt: true,
        doctorProfile: { select: { id: true } }
      }
    });

    if (!currentUser || !currentUser.isActive) {
      return sendError(res, 'UNAUTHORIZED', 'Account is inactive or no longer exists.', 401);
    }

    const updatedAtMs = currentUser.updatedAt.getTime();
    const tokenIssuedAtMs =
      typeof decoded.issuedAtMs === 'number'
        ? decoded.issuedAtMs
        : typeof decoded.iat === 'number'
          ? decoded.iat * 1000
          : 0;
    if (tokenIssuedAtMs < updatedAtMs) {
      return sendError(res, 'INVALID_TOKEN', 'Session invalidated after account update. Please sign in again.', 401);
    }

    req.user = {
      userId: currentUser.id,
      email: currentUser.email,
      role: currentUser.role,
      doctorId: currentUser.doctorProfile?.id
    };
    return next();
  } catch (err) {
    return next(err);
  }
}

export function requireRole(...allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return sendError(res, 'UNAUTHORIZED', 'Authentication required.', 401);
    }
    if (!allowedRoles.includes(req.user.role)) {
      return sendError(res, 'FORBIDDEN', 'Insufficient permissions for this clinical resource.', 403);
    }
    return next();
  };
}
