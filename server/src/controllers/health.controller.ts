import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { sendSuccess } from '../utils/response';

export async function getHealth(_req: Request, res: Response) {
  let databaseStatus: 'connected' | 'not_configured' | 'error' = 'not_configured';

  if (env.DATABASE_URL) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      databaseStatus = 'connected';
    } catch {
      databaseStatus = 'error';
    }
  }

  return sendSuccess(res, {
    service: 'gastrocare-api',
    environment: env.NODE_ENV,
    uptimeSeconds: Math.round(process.uptime()),
    database: databaseStatus
  });
}
