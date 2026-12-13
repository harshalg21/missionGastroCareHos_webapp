import { NextFunction, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { sendSuccess } from '../utils/response';
import { AppError } from '../middleware/errorHandler';

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6).max(72)
});

// Pre-computed dummy bcrypt hash (cost 12) used when an account is missing or inactive
// so login responses take constant time and do not leak account existence.
const DUMMY_BCRYPT_HASH = '$2a$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW';

function parseDurationMs(expiresIn: string): number {
  const match = /^(\d+)(ms|s|m|h|d|w|y)?$/i.exec(expiresIn.trim());
  if (!match) return 2 * 60 * 60 * 1000;
  const value = Number(match[1]);
  const unit = (match[2] ?? 's').toLowerCase();
  const multipliers: Record<string, number> = {
    ms: 1,
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    w: 7 * 24 * 60 * 60 * 1000,
    y: 365 * 24 * 60 * 60 * 1000
  };
  return value * (multipliers[unit] ?? 1000);
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { doctorProfile: { select: { id: true } } }
    });

    if (!user || !user.isActive) {
      await bcrypt.compare(password, DUMMY_BCRYPT_HASH);
      throw new AppError('INVALID_CREDENTIALS', 'Invalid email or password.', 401);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('INVALID_CREDENTIALS', 'Invalid email or password.', 401);
    }

    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      doctorId: user.doctorProfile?.id,
      issuedAtMs: user.updatedAt.getTime()
    };

    const token = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn']
    });

    res.cookie('mgc_jwt', token, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: env.NODE_ENV === 'production' ? 'none' : 'strict',
      maxAge: parseDurationMs(env.JWT_EXPIRES_IN)
    });

    return sendSuccess(res, {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        doctorId: user.doctorProfile?.id ?? null
      }
    }, 'Authenticated successfully');
  } catch (err) {
    return next(err);
  }
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie('mgc_jwt', {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'none' : 'strict'
  });
  return sendSuccess(res, null, 'Logged out successfully');
}

export async function getMe(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      throw new AppError('UNAUTHORIZED', 'Not authenticated.', 401);
    }
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        doctorProfile: { select: { id: true, title: true, roomNumber: true } }
      }
    });
    if (!user || !user.isActive) {
      throw new AppError('UNAUTHORIZED', 'Account is inactive or no longer exists.', 401);
    }
    return sendSuccess(res, { user });
  } catch (err) {
    return next(err);
  }
}
