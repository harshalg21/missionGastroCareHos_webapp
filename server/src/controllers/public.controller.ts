import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { Role } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { sendSuccess } from '../utils/response';
import { formatSlotDisplay } from '../utils/slotNormalizer';

const reviewSchema = z.object({
  patientName: z.string().trim().min(2).max(100),
  rating: z.preprocess(
    (val) => (typeof val === 'string' && val.trim() !== '' ? Number(val) : val),
    z.number({ invalid_type_error: 'Rating must be an integer between 1 and 5' }).int().min(1).max(5)
  ),
  specialty: z.string().trim().min(2).max(100),
  comment: z.string().trim().min(5).max(1000)
});

const leadClickSchema = z.object({
  channel: z.string().trim().min(2).max(60),
  buttonLocation: z.string().trim().min(2).max(60),
  pagePath: z.string().trim().min(1).max(200)
});

export async function getDoctors(_req: Request, res: Response, next: NextFunction) {
  try {
    const doctors = await prisma.doctor.findMany({
      include: { user: { select: { name: true, isActive: true } } },
      where: { user: { isActive: true, role: { in: [Role.DOCTOR, Role.SUPER_ADMIN] } } }
    });

    const formatted = doctors.map((doc) => ({
      id: doc.id,
      name: doc.user.name,
      title: doc.title,
      qualification: doc.qualification,
      opdFee: doc.opdFee.toString(),
      roomNumber: doc.roomNumber,
      clinicalPortal: doc.clinicalPortal,
      availableSlots: Array.isArray(doc.availableSlots)
        ? (doc.availableSlots as string[]).map(formatSlotDisplay)
        : []
    }));

    return sendSuccess(res, { doctors: formatted });
  } catch (err) {
    return next(err);
  }
}

const optionalQueryStringSchema = z.string().trim().min(1).max(100).optional();

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

export async function getReviews(req: Request, res: Response, next: NextFunction) {
  try {
    const specialty = optionalQueryStringSchema.parse(req.query.specialty);
    const reviews = await prisma.patientReview.findMany({
      where: {
        isVerified: true,
        ...(specialty ? { specialty: { contains: escapeLikePattern(specialty), mode: 'insensitive' } } : {})
      },
      orderBy: { createdAt: 'desc' }
    });
    return sendSuccess(res, { reviews });
  } catch (err) {
    return next(err);
  }
}

export async function submitReview(req: Request, res: Response, next: NextFunction) {
  try {
    const data = reviewSchema.parse(req.body);
    const review = await prisma.patientReview.create({
      data: { ...data, isVerified: false }
    });
    return sendSuccess(res, { review }, 'Thank you! Your review has been submitted for verification.', 201);
  } catch (err) {
    return next(err);
  }
}

export async function getJobOpenings(_req: Request, res: Response, next: NextFunction) {
  try {
    const openings = await prisma.jobOpening.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' }
    });
    return sendSuccess(res, { openings });
  } catch (err) {
    return next(err);
  }
}

export async function getArticles(req: Request, res: Response, next: NextFunction) {
  try {
    const category = optionalQueryStringSchema.parse(req.query.category);
    const search = optionalQueryStringSchema.parse(req.query.search);

    const articles = await prisma.article.findMany({
      where: {
        isPublished: true,
        ...(category && category !== 'All' ? { category } : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: escapeLikePattern(search), mode: 'insensitive' } },
                { summary: { contains: escapeLikePattern(search), mode: 'insensitive' } }
              ]
            }
          : {})
      },
      orderBy: { publishedAt: 'desc' },
      include: { author: { select: { name: true } } }
    });

    return sendSuccess(res, { articles });
  } catch (err) {
    return next(err);
  }
}

export async function getGallery(req: Request, res: Response, next: NextFunction) {
  try {
    const search = optionalQueryStringSchema.parse(req.query.search);
    const images = await prisma.galleryImage.findMany({
      where: search
        ? {
            OR: [
              { title: { contains: escapeLikePattern(search), mode: 'insensitive' } },
              { description: { contains: escapeLikePattern(search), mode: 'insensitive' } },
              { tags: { has: search.toLowerCase() } }
            ]
          }
        : undefined,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }]
    });
    return sendSuccess(res, { images });
  } catch (err) {
    return next(err);
  }
}

export async function trackLeadClick(req: Request, res: Response, next: NextFunction) {
  try {
    const data = leadClickSchema.parse(req.body);
    const rawIp = req.ip || req.socket.remoteAddress || 'unknown';
    const ipHash = crypto
      .createHmac('sha256', env.LEAD_HMAC_SECRET)
      .update(rawIp)
      .digest('hex');

    await prisma.inboundLeadEvent.create({
      data: {
        channel: data.channel,
        buttonLocation: data.buttonLocation,
        pagePath: data.pagePath,
        ipHash
      }
    });

    return sendSuccess(res, { tracked: true }, 'Lead event recorded', 201);
  } catch (err) {
    return next(err);
  }
}
