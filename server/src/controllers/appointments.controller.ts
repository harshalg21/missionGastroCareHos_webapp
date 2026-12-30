import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { AppointmentStatus, ConsultType, PaymentMode, Prisma, Role } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { sendSuccess } from '../utils/response';
import { formatSlotDisplay, normalizeSlotTime } from '../utils/slotNormalizer';
import { AppError } from '../middleware/errorHandler';

function isValidCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

function getIstDateTimeStrings(date = new Date()): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  const rawHour = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const hour = rawHour === '24' ? '00' : rawHour;
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  return { date: `${year}-${month}-${day}`, time: `${hour}:${minute}` };
}

function getIstDateString(date = new Date()): string {
  return getIstDateTimeStrings(date).date;
}

const calendarDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
  .refine(isValidCalendarDate, 'Invalid calendar date');

const availableSlotsQuerySchema = z.object({
  doctorId: z.string().uuid(),
  date: calendarDateSchema
});

const bookAppointmentSchema = z.object({
  patientName: z.string().trim().min(2).max(120),
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone must be a 10-digit mobile number'),
  email: z.string().email().optional().or(z.literal('')),
  age: z.coerce.number().int().min(1).max(120).optional(),
  gender: z.enum(['Male', 'Female', 'Other']).optional(),
  doctorId: z.string().uuid(),
  opdDate: calendarDateSchema,
  slotTime: z.string().min(2).max(60),
  consultType: z.enum(['IN_PERSON', 'ONLINE']).default('IN_PERSON'),
  paymentMode: z.enum(['COUNTER', 'UPI', 'CARD']).default('COUNTER'),
  source: z.enum(['WEBSITE', 'WHATSAPP', 'WALK_IN', 'PHONE']).default('WEBSITE'),
  symptoms: z.string().max(1500).optional(),
  honeypot: z.string().optional()
});

const updateStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']),
  expectedStatus: z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']).optional()
});

export async function getAvailableSlots(req: Request, res: Response, next: NextFunction) {
  try {
    const { doctorId, date } = availableSlotsQuerySchema.parse(req.query);
    if (date < getIstDateString()) {
      return sendSuccess(res, {
        date,
        onLeave: false,
        availableSlots: [],
        bookedSlots: []
      });
    }
    const targetDate = new Date(`${date}T00:00:00.000Z`);

    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId },
      select: { id: true, availableSlots: true, user: { select: { isActive: true, role: true } } }
    });
    if (
      !doctor ||
      !doctor.user.isActive ||
      (doctor.user.role !== Role.DOCTOR && doctor.user.role !== Role.SUPER_ADMIN)
    ) {
      throw new AppError('DOCTOR_NOT_FOUND', 'Doctor profile not found or currently inactive.', 404);
    }

    const onLeave = await prisma.doctorLeave.findFirst({
      where: {
        doctorId,
        startDate: { lte: targetDate },
        endDate: { gte: targetDate }
      }
    });

    if (onLeave) {
      return sendSuccess(res, {
        date,
        onLeave: true,
        leaveReason: onLeave.reason ?? 'Doctor unavailable on selected date',
        availableSlots: [],
        bookedSlots: []
      });
    }

    const activeAppointments = await prisma.appointment.findMany({
      where: {
        doctorId,
        opdDate: targetDate,
        status: { not: AppointmentStatus.CANCELLED },
        consultType: ConsultType.IN_PERSON
      },
      select: { slotTime: true }
    });

    const bookedCanonical = new Set(activeAppointments.map((a) => normalizeSlotTime(a.slotTime)));
    const allSlots = Array.isArray(doctor.availableSlots) ? (doctor.availableSlots as string[]) : [];
    const nowIst = getIstDateTimeStrings();
    if (date < nowIst.date) {
      return sendSuccess(res, {
        date,
        onLeave: false,
        availableSlots: [],
        bookedSlots: []
      });
    }
    const isTodayIst = date === nowIst.date;

    const availableSlots = allSlots
      .map(normalizeSlotTime)
      .filter((slot) => !bookedCanonical.has(slot) && (!isTodayIst || slot > nowIst.time))
      .map(formatSlotDisplay);

    const bookedSlots = Array.from(bookedCanonical).map(formatSlotDisplay);

    return sendSuccess(res, {
      date,
      onLeave: false,
      availableSlots,
      bookedSlots
    });
  } catch (err) {
    return next(err);
  }
}

export async function bookAppointment(req: Request, res: Response, next: NextFunction) {
  try {
    const body = bookAppointmentSchema.parse(req.body);

    // Silent anti-spam honeypot trap
    if (body.honeypot && body.honeypot.trim().length > 0) {
      return sendSuccess(res, { bookingRef: 'MGC-000000', status: 'PENDING' }, 'Request received', 201);
    }

    const nowIst = getIstDateTimeStrings();
    if (body.opdDate < nowIst.date) {
      throw new AppError('PAST_DATE', 'Appointments cannot be booked for past dates.', 400);
    }

    const targetDate = new Date(`${body.opdDate}T00:00:00.000Z`);
    const canonicalSlot =
      body.consultType === 'ONLINE' ? 'ONLINE_TBD' : normalizeSlotTime(body.slotTime);

    if (body.consultType === 'IN_PERSON' && body.opdDate === nowIst.date && canonicalSlot <= nowIst.time) {
      throw new AppError(
        'PAST_SLOT',
        `Selected slot (${formatSlotDisplay(canonicalSlot)}) has already elapsed for today. Please choose an upcoming slot.`,
        400
      );
    }

    const created = await prisma.$transaction(
      async (tx) => {
        const doctor = await tx.doctor.findUnique({
          where: { id: body.doctorId },
          include: { user: { select: { name: true, isActive: true, role: true } } }
        });
        if (
          !doctor ||
          !doctor.user.isActive ||
          (doctor.user.role !== Role.DOCTOR && doctor.user.role !== Role.SUPER_ADMIN)
        ) {
          throw new AppError('DOCTOR_NOT_FOUND', 'Selected specialist is not available.', 404);
        }

        if (body.consultType === 'IN_PERSON') {
          const allowedSlots = Array.isArray(doctor.availableSlots)
            ? (doctor.availableSlots as string[]).map(normalizeSlotTime)
            : [];
          if (!allowedSlots.includes(canonicalSlot)) {
            throw new AppError(
              'INVALID_SLOT',
              `Selected slot (${formatSlotDisplay(canonicalSlot)}) is not part of this doctor’s OPD schedule.`,
              400
            );
          }
        }

        const onLeave = await tx.doctorLeave.findFirst({
          where: {
            doctorId: doctor.id,
            startDate: { lte: targetDate },
            endDate: { gte: targetDate }
          }
        });
        if (onLeave) {
          throw new AppError('DOCTOR_ON_LEAVE', 'Doctor is unavailable on the selected date.', 409);
        }

        if (body.consultType === 'IN_PERSON') {
          const conflict = await tx.appointment.findFirst({
            where: {
              doctorId: doctor.id,
              opdDate: targetDate,
              slotTime: canonicalSlot,
              consultType: ConsultType.IN_PERSON,
              status: { not: AppointmentStatus.CANCELLED }
            }
          });
          if (conflict) {
            throw new AppError(
              'SLOT_ALREADY_BOOKED',
              `The selected slot (${formatSlotDisplay(canonicalSlot)}) is already booked. Please choose another time.`,
              409
            );
          }
        }

        const latestIst = getIstDateTimeStrings();
        if (body.opdDate < latestIst.date) {
          throw new AppError('PAST_DATE', 'Appointments cannot be booked for past dates.', 400);
        }
        if (body.consultType === 'IN_PERSON' && body.opdDate === latestIst.date && canonicalSlot <= latestIst.time) {
          throw new AppError(
            'PAST_SLOT',
            `Selected slot (${formatSlotDisplay(canonicalSlot)}) has already elapsed for today. Please choose an upcoming slot.`,
            400
          );
        }

        for (let attempt = 0; attempt < 3; attempt += 1) {
          const bookingRef = `MGC-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
          try {
            const apt = await tx.appointment.create({
              data: {
                bookingRef,
                patientName: body.patientName,
                phone: body.phone,
                email: body.email || null,
                age: body.age ?? null,
                gender: body.gender ?? null,
                doctorId: doctor.id,
                doctorName: doctor.user.name,
                opdDate: targetDate,
                slotTime: canonicalSlot,
                consultType: body.consultType as ConsultType,
                status: AppointmentStatus.PENDING,
                symptoms: body.symptoms || null,
                paymentMode: body.paymentMode as PaymentMode,
                feePaid: 0.0,
                source: body.source
              }
            });
            return { ...apt, doctorOpdFee: doctor.opdFee };
          } catch (createErr) {
            const isRefCollision =
              createErr instanceof Prisma.PrismaClientKnownRequestError &&
              createErr.code === 'P2002' &&
              Array.isArray(createErr.meta?.target) &&
              createErr.meta.target.includes('bookingRef');
            if (!isRefCollision || attempt === 2) {
              throw createErr;
            }
          }
        }
        throw new AppError('BOOKING_FAILED', 'Unable to generate a unique booking reference.', 500);
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    return sendSuccess(
      res,
      {
        bookingRef: created.bookingRef,
        doctorName: created.doctorName,
        opdDate: body.opdDate,
        slotTime: formatSlotDisplay(created.slotTime),
        status: created.status,
        paymentMode: created.paymentMode,
        consultationFee: `₹${(created.doctorOpdFee ?? 0).toString()}`
      },
      'Appointment slot reserved successfully',
      201
    );
  } catch (err) {
    return next(err);
  }
}

export async function getAdminAppointments(req: Request, res: Response, next: NextFunction) {
  try {
    const statusParam = z
      .enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'])
      .optional()
      .parse(req.query.status);
    const dateParam = z.string().optional().parse(req.query.date);

    const where: Record<string, unknown> = {};
    if (req.user?.role === 'DOCTOR') {
      if (!req.user.doctorId) {
        return sendSuccess(res, { appointments: [] });
      }
      where.doctorId = req.user.doctorId;
    }
    if (statusParam) where.status = statusParam;
    if (dateParam) {
      if (!isValidCalendarDate(dateParam)) {
        throw new AppError('VALIDATION_ERROR', 'Invalid calendar date filter.', 400);
      }
      where.opdDate = new Date(`${dateParam}T00:00:00.000Z`);
    }

    const todayIstDate = new Date(`${getIstDateString()}T00:00:00.000Z`);
    const stalePendingWhere: Prisma.AppointmentWhereInput = {
      status: AppointmentStatus.PENDING,
      opdDate: { lt: todayIstDate },
      ...(req.user?.role === 'DOCTOR' && req.user.doctorId ? { doctorId: req.user.doctorId } : {})
    };
    const stalePending = await prisma.appointment.findMany({
      where: stalePendingWhere,
      select: { id: true, bookingRef: true }
    });
    if (stalePending.length > 0) {
      await prisma.$transaction(async (tx) => {
        await tx.appointment.updateMany({
          where: { id: { in: stalePending.map((s) => s.id) }, status: AppointmentStatus.PENDING },
          data: { status: AppointmentStatus.CANCELLED }
        });
        if (req.user?.userId) {
          await tx.auditLog.createMany({
            data: stalePending.map((s) => ({
              userId: req.user!.userId,
              action: 'AUTO_EXPIRED_PAST_DATE',
              entity: 'APPOINTMENT',
              entityId: s.id,
              metadata: { oldStatus: 'PENDING', newStatus: 'CANCELLED', bookingRef: s.bookingRef, reason: 'Past OPD date auto-closed' }
            }))
          });
        }
      });
    }

    const appointments = await prisma.appointment.findMany({
      where,
      orderBy: [{ opdDate: 'asc' }, { slotTime: 'asc' }],
      include: {
        doctor: { select: { id: true, title: true, user: { select: { name: true } } } },
        paymentTransactions: { select: { status: true, amount: true, invoiceNumber: true } }
      }
    });

    return sendSuccess(res, { appointments });
  } catch (err) {
    return next(err);
  }
}

export async function updateAppointmentStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);
    const { status, expectedStatus } = updateStatusSchema.parse(req.body);

    const existing = await prisma.appointment.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('NOT_FOUND', 'Appointment not found.', 404);
    }

    if (req.user?.role === 'DOCTOR' && existing.doctorId !== req.user.doctorId) {
      throw new AppError('FORBIDDEN', 'You can only update your own assigned appointments.', 403);
    }

    if (expectedStatus && existing.status !== expectedStatus) {
      throw new AppError(
        'CONFLICT',
        `Appointment status is already ${existing.status}. Please refresh the queue.`,
        409
      );
    }

    if (existing.status === AppointmentStatus.COMPLETED && status !== AppointmentStatus.COMPLETED) {
      throw new AppError(
        'CONFLICT',
        'Completed visits cannot be reverted to pending or cancelled.',
        409
      );
    }

    const updated = await prisma.$transaction(
      async (tx) => {
        if (
          existing.status === AppointmentStatus.CANCELLED &&
          status !== AppointmentStatus.CANCELLED
        ) {
          const onLeave = await tx.doctorLeave.findFirst({
            where: {
              doctorId: existing.doctorId,
              startDate: { lte: existing.opdDate },
              endDate: { gte: existing.opdDate }
            }
          });
          if (onLeave) {
            throw new AppError(
              'DOCTOR_ON_LEAVE',
              'Cannot restore cancelled appointment because the doctor is scheduled on leave for this date.',
              409
            );
          }
        }

        if (
          existing.consultType === ConsultType.IN_PERSON &&
          existing.status === AppointmentStatus.CANCELLED &&
          status !== AppointmentStatus.CANCELLED
        ) {
          const conflictingActive = await tx.appointment.findFirst({
            where: {
              id: { not: id },
              doctorId: existing.doctorId,
              opdDate: existing.opdDate,
              slotTime: existing.slotTime,
              consultType: ConsultType.IN_PERSON,
              status: { not: AppointmentStatus.CANCELLED }
            }
          });
          if (conflictingActive) {
            throw new AppError(
              'SLOT_ALREADY_BOOKED',
              `Cannot restore cancelled appointment because slot (${formatSlotDisplay(existing.slotTime)}) has already been booked by another patient.`,
              409
            );
          }
        }

        // Atomic compare-and-swap so previousStatus in AuditLog always reflects the actual replaced status
        const cas = await tx.appointment.updateMany({
          where: { id, status: existing.status },
          data: { status: status as AppointmentStatus }
        });
        if (cas.count === 0) {
          throw new AppError(
            'CONFLICT',
            'Appointment status was modified concurrently by another request. Please refresh and retry.',
            409
          );
        }

        const apt = await tx.appointment.findUniqueOrThrow({ where: { id } });

        if (req.user) {
          await tx.auditLog.create({
            data: {
              userId: req.user.userId,
              action: `APPOINTMENT_${status}`,
              entity: 'APPOINTMENT',
              entityId: id,
              metadata: { previousStatus: existing.status, newStatus: status }
            }
          });
        }

        return apt;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    return sendSuccess(res, { appointment: updated }, 'Appointment status updated');
  } catch (err) {
    return next(err);
  }
}
