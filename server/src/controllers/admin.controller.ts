import { NextFunction, Request, Response } from 'express';
import { Prisma, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { sendSuccess } from '../utils/response';
import { AppError } from '../middleware/errorHandler';

function isValidCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

const calendarDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
  .refine(isValidCalendarDate, 'Invalid calendar date');

const createLeaveSchema = z
  .object({
    doctorId: z.string().uuid().optional(),
    startDate: calendarDateSchema,
    endDate: calendarDateSchema,
    reason: z.string().trim().max(300).optional()
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: 'End date must be on or after start date',
    path: ['endDate']
  });

const passwordSchema = z
  .string()
  .min(12)
  .max(72)
  .refine((p) => Buffer.byteLength(p, 'utf8') <= 72, 'Password must not exceed 72 UTF-8 bytes');

const createJobOpeningSchema = z.object({
  title: z.string().trim().min(2).max(120),
  department: z.string().trim().min(2).max(80),
  experience: z.string().trim().min(1).max(60),
  jobType: z.string().trim().min(2).max(40).default('Full Time'),
  description: z.string().trim().min(5).max(2000),
  isActive: z.boolean().default(true)
});

const updateJobOpeningSchema = z
  .object({
    title: z.string().trim().min(2).max(120).optional(),
    department: z.string().trim().min(2).max(80).optional(),
    experience: z.string().trim().min(1).max(60).optional(),
    jobType: z.string().trim().min(2).max(40).optional(),
    description: z.string().trim().min(5).max(2000).optional(),
    isActive: z.boolean().optional()
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    'At least one field must be provided for update'
  );

// ==========================================
// 1. Doctor Leave Tracker (DoctorLeave)
// ==========================================
export async function getDoctorLeaves(req: Request, res: Response, next: NextFunction) {
  try {
    const where: Record<string, unknown> = {};
    if (req.user?.role === Role.DOCTOR) {
      if (!req.user.doctorId) {
        return sendSuccess(res, { leaves: [] });
      }
      where.doctorId = req.user.doctorId;
    }

    const leaves = await prisma.doctorLeave.findMany({
      where,
      orderBy: [{ startDate: 'desc' }],
      include: {
        doctor: {
          select: {
            id: true,
            name: true,
            roomNumber: true,
            user: { select: { name: true } }
          }
        }
      }
    });

    return sendSuccess(res, { leaves });
  } catch (err) {
    return next(err);
  }
}

export async function createDoctorLeave(req: Request, res: Response, next: NextFunction) {
  try {
    const body = createLeaveSchema.parse(req.body);
    let targetDoctorId = body.doctorId;

    if (req.user?.role === Role.DOCTOR) {
      if (!req.user.doctorId) {
        throw new AppError('FORBIDDEN', 'Doctor profile not linked to this account.', 403);
      }
      if (targetDoctorId && targetDoctorId !== req.user.doctorId) {
        throw new AppError('FORBIDDEN', 'Doctors can only schedule leaves for their own profile.', 403);
      }
      targetDoctorId = req.user.doctorId;
    }

    if (!targetDoctorId) {
      throw new AppError('VALIDATION_ERROR', 'doctorId is required.', 400);
    }

    const doctor = await prisma.doctor.findUnique({ where: { id: targetDoctorId } });
    if (!doctor) {
      throw new AppError('DOCTOR_NOT_FOUND', 'Doctor profile not found.', 404);
    }

    const leave = await prisma.$transaction(async (tx) => {
      const created = await tx.doctorLeave.create({
        data: {
          doctorId: targetDoctorId,
          startDate: new Date(`${body.startDate}T00:00:00.000Z`),
          endDate: new Date(`${body.endDate}T00:00:00.000Z`),
          reason: body.reason || null
        },
        include: {
          doctor: { select: { id: true, name: true, roomNumber: true, user: { select: { name: true } } } }
        }
      });

      if (req.user) {
        await tx.auditLog.create({
          data: {
            userId: req.user.userId,
            action: 'DOCTOR_LEAVE_CREATED',
            entity: 'DOCTOR_LEAVE',
            entityId: created.id,
            metadata: { doctorId: targetDoctorId, startDate: body.startDate, endDate: body.endDate }
          }
        });
      }

      return created;
    });

    return sendSuccess(res, { leave }, 'Doctor leave scheduled successfully', 201);
  } catch (err) {
    return next(err);
  }
}

export async function deleteDoctorLeave(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);

    const existing = await prisma.doctorLeave.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('NOT_FOUND', 'Doctor leave record not found.', 404);
    }

    if (req.user?.role === Role.DOCTOR && existing.doctorId !== req.user.doctorId) {
      throw new AppError('FORBIDDEN', 'You can only remove your own scheduled leaves.', 403);
    }

    await prisma.$transaction(async (tx) => {
      await tx.doctorLeave.delete({ where: { id } });
      if (req.user) {
        await tx.auditLog.create({
          data: {
            userId: req.user.userId,
            action: 'DOCTOR_LEAVE_DELETED',
            entity: 'DOCTOR_LEAVE',
            entityId: id,
            metadata: { doctorId: existing.doctorId }
          }
        });
      }
    });

    return sendSuccess(res, { deletedId: id }, 'Doctor leave removed successfully');
  } catch (err) {
    return next(err);
  }
}

// ==========================================
// 2. Careers / Job Openings CRUD (JobOpening)
// ==========================================
export async function getAdminJobOpenings(_req: Request, res: Response, next: NextFunction) {
  try {
    const openings = await prisma.jobOpening.findMany({
      orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }]
    });
    return sendSuccess(res, { openings });
  } catch (err) {
    return next(err);
  }
}

export async function createJobOpening(req: Request, res: Response, next: NextFunction) {
  try {
    const body = createJobOpeningSchema.parse(req.body);
    const opening = await prisma.$transaction(async (tx) => {
      const created = await tx.jobOpening.create({ data: body });
      if (req.user) {
        await tx.auditLog.create({
          data: {
            userId: req.user.userId,
            action: 'JOB_OPENING_CREATED',
            entity: 'JOB_OPENING',
            entityId: created.id,
            metadata: { title: created.title, department: created.department }
          }
        });
      }
      return created;
    });
    return sendSuccess(res, { opening }, 'Job opening created successfully', 201);
  } catch (err) {
    return next(err);
  }
}

export async function updateJobOpening(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);
    const body = updateJobOpeningSchema.parse(req.body);

    const existing = await prisma.jobOpening.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('NOT_FOUND', 'Job opening not found.', 404);
    }

    const opening = await prisma.$transaction(async (tx) => {
      const updated = await tx.jobOpening.update({ where: { id }, data: body });
      if (req.user) {
        await tx.auditLog.create({
          data: {
            userId: req.user.userId,
            action: 'JOB_OPENING_UPDATED',
            entity: 'JOB_OPENING',
            entityId: id,
            metadata: body
          }
        });
      }
      return updated;
    });

    return sendSuccess(res, { opening }, 'Job opening updated successfully');
  } catch (err) {
    return next(err);
  }
}

export async function deleteJobOpening(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);

    const existing = await prisma.jobOpening.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('NOT_FOUND', 'Job opening not found.', 404);
    }

    await prisma.$transaction(async (tx) => {
      const deleted = await tx.jobOpening.delete({ where: { id } });
      if (req.user) {
        await tx.auditLog.create({
          data: {
            userId: req.user.userId,
            action: 'JOB_OPENING_DELETED',
            entity: 'JOB_OPENING',
            entityId: id,
            metadata: { title: deleted.title }
          }
        });
      }
    });

    return sendSuccess(res, { deletedId: id }, 'Job opening deleted successfully');
  } catch (err) {
    return next(err);
  }
}

// ==========================================
// 3. Doctor Roster & Onboarding (User + Doctor)
// ==========================================
const DEFAULT_OPD_SLOTS = [
  '15:00', '15:15', '15:30', '15:45',
  '16:00', '16:15', '16:30', '16:45',
  '17:00', '17:15', '17:30', '17:45',
  '18:00'
];

const opdFeeNumberSchema = z.preprocess(
  (val) => (typeof val === 'string' && val.trim() !== '' ? Number(val) : val),
  z.number({ invalid_type_error: 'OPD fee must be a valid number' }).finite().min(0).max(50000)
);

const onboardDoctorSchema = z.object({
  name: z.string().trim().min(3).max(120),
  email: z.string().trim().email(),
  password: passwordSchema,
  title: z.string().trim().min(3).max(150),
  qualification: z.string().trim().min(2).max(200),
  opdFee: opdFeeNumberSchema.default(800),
  roomNumber: z.string().trim().min(1).max(30).default('OPD-2'),
  clinicalPortal: z.string().url().optional().or(z.literal(''))
});

export async function getAdminDoctors(_req: Request, res: Response, next: NextFunction) {
  try {
    const doctors = await prisma.doctor.findMany({
      orderBy: [{ createdAt: 'asc' }],
      include: {
        user: { select: { id: true, email: true, name: true, role: true, isActive: true } },
        _count: { select: { appointments: true } }
      }
    });

    const formatted = doctors.map((d) => ({
      id: d.id,
      userId: d.userId,
      name: d.name || d.user.name,
      email: d.user.email,
      role: d.user.role,
      isActive: d.user.isActive,
      title: d.title,
      qualification: d.qualification,
      opdFee: d.opdFee.toString(),
      roomNumber: d.roomNumber,
      appointmentCount: d._count.appointments
    }));

    return sendSuccess(res, { doctors: formatted });
  } catch (err) {
    return next(err);
  }
}

export async function onboardDoctor(req: Request, res: Response, next: NextFunction) {
  try {
    const body = onboardDoctorSchema.parse(req.body);
    const normalizedEmail = body.email.toLowerCase();

    const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existingUser) {
      throw new AppError('EMAIL_EXISTS', 'An account with this email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(body.password, 12);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: normalizedEmail,
          passwordHash,
          name: body.name,
          role: Role.DOCTOR,
          isActive: true,
          doctorProfile: {
            create: {
              name: body.name,
              title: body.title,
              qualification: body.qualification,
              opdFee: body.opdFee,
              availableSlots: DEFAULT_OPD_SLOTS,
              clinicalPortal: body.clinicalPortal || null,
              roomNumber: body.roomNumber
            }
          }
        },
        include: { doctorProfile: true }
      });

      if (req.user && user.doctorProfile) {
        await tx.auditLog.create({
          data: {
            userId: req.user.userId,
            action: 'DOCTOR_ONBOARDED',
            entity: 'DOCTOR',
            entityId: user.doctorProfile.id,
            metadata: { name: body.name, email: normalizedEmail, roomNumber: body.roomNumber }
          }
        });
      }

      return user;
    });

    return sendSuccess(
      res,
      {
        doctor: {
          id: created.doctorProfile!.id,
          userId: created.id,
          name: created.name,
          email: created.email,
          role: created.role,
          isActive: created.isActive,
          title: created.doctorProfile!.title,
          qualification: created.doctorProfile!.qualification,
          opdFee: created.doctorProfile!.opdFee.toString(),
          roomNumber: created.doctorProfile!.roomNumber,
          appointmentCount: 0
        }
      },
      'New doctor onboarded successfully',
      201
    );
  } catch (err) {
    return next(err);
  }
}

export async function toggleDoctorStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);
    const { isActive } = z.object({ isActive: z.boolean() }).parse(req.body);

    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: { user: { select: { id: true, name: true } } }
    });
    if (!doctor) {
      throw new AppError('DOCTOR_NOT_FOUND', 'Doctor profile not found.', 404);
    }

    if (req.user && doctor.userId === req.user.userId && !isActive) {
      throw new AppError('FORBIDDEN', 'You cannot deactivate your own active account.', 403);
    }

    await prisma.$transaction(
      async (tx) => {
        if (!isActive) {
          const targetUser = await tx.user.findUnique({ where: { id: doctor.userId }, select: { role: true, isActive: true } });
          if (targetUser?.role === Role.SUPER_ADMIN && targetUser.isActive) {
            const activeSuperAdmins = await tx.user.count({
              where: { role: Role.SUPER_ADMIN, isActive: true }
            });
            if (activeSuperAdmins <= 1) {
              throw new AppError(
                'LAST_SUPER_ADMIN',
                'Cannot deactivate the last active Super Admin. Promote another Super Admin first.',
                409
              );
            }
          }
        }

        await tx.user.update({ where: { id: doctor.userId }, data: { isActive } });
        if (req.user) {
          await tx.auditLog.create({
            data: {
              userId: req.user.userId,
              action: isActive ? 'DOCTOR_ACTIVATED' : 'DOCTOR_DEACTIVATED',
              entity: 'DOCTOR',
              entityId: id,
              metadata: { doctorName: doctor.name || doctor.user.name, isActive }
            }
          });
        }
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    return sendSuccess(res, { id, isActive }, `Doctor ${isActive ? 'activated' : 'deactivated'} successfully`);
  } catch (err) {
    return next(err);
  }
}

export async function deleteAdminDoctor(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);

    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            role: true,
            isActive: true,
            _count: { select: { articles: true, auditLogs: true } }
          }
        },
        _count: { select: { appointments: true, leaves: true } }
      }
    });
    if (!doctor) {
      throw new AppError('DOCTOR_NOT_FOUND', 'Doctor profile not found.', 404);
    }

    if (req.user?.userId === doctor.userId) {
      throw new AppError('FORBIDDEN', 'You cannot remove your own active account.', 403);
    }
    if (doctor.user.role === Role.SUPER_ADMIN) {
      throw new AppError('FORBIDDEN', 'Super Admin accounts cannot be deleted from the portal.', 403);
    }
    if (doctor.user.isActive) {
      throw new AppError('DEACTIVATE_FIRST', 'Please deactivate this doctor first before permanently removing them.', 400);
    }

    const totalLinked =
      doctor._count.appointments + doctor.user._count.articles + doctor.user._count.auditLogs;
    if (totalLinked > 0) {
      throw new AppError(
        'HAS_CLINICAL_RECORDS',
        'Cannot delete: this doctor has historical appointments, articles, or audit logs. Keeping them Deactivated revokes all login & booking access while preserving NABH records.',
        409
      );
    }

    await prisma.$transaction(
      async (tx) => {
        const freshDoctor = await tx.doctor.findUnique({
          where: { id },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                role: true,
                isActive: true,
                _count: { select: { articles: true, auditLogs: true } }
              }
            },
            _count: { select: { appointments: true, leaves: true } }
          }
        });
        if (!freshDoctor) {
          throw new AppError('DOCTOR_NOT_FOUND', 'Doctor profile not found.', 404);
        }
        if (req.user?.userId === freshDoctor.userId) {
          throw new AppError('FORBIDDEN', 'You cannot remove your own active account.', 403);
        }
        if (freshDoctor.user.role === Role.SUPER_ADMIN) {
          throw new AppError('FORBIDDEN', 'Super Admin accounts cannot be deleted from the portal.', 403);
        }
        if (freshDoctor.user.isActive) {
          throw new AppError('DEACTIVATE_FIRST', 'Please deactivate this doctor first before permanently removing them.', 400);
        }

        const freshLinked =
          freshDoctor._count.appointments +
          freshDoctor.user._count.articles +
          freshDoctor.user._count.auditLogs;
        if (freshLinked > 0) {
          throw new AppError(
            'HAS_CLINICAL_RECORDS',
            'Cannot delete: this doctor has historical appointments, articles, or audit logs. Keeping them Deactivated revokes all login & booking access while preserving NABH records.',
            409
          );
        }

        await tx.doctorLeave.deleteMany({ where: { doctorId: id } });
        await tx.doctor.delete({ where: { id } });

        const deletedUsers = await tx.user.deleteMany({
          where: { id: freshDoctor.userId, isActive: false, role: { not: Role.SUPER_ADMIN } }
        });
        if (deletedUsers.count !== 1) {
          throw new AppError('DEACTIVATE_FIRST', 'Please deactivate this doctor first before permanently removing them.', 400);
        }

        if (req.user) {
          await tx.auditLog.create({
            data: {
              userId: req.user.userId,
              action: 'DOCTOR_REMOVED',
              entity: 'DOCTOR',
              entityId: id,
              metadata: { doctorName: freshDoctor.name || freshDoctor.user.name }
            }
          });
        }
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    return sendSuccess(res, { deletedId: id }, 'Inactive doctor removed permanently');
  } catch (err) {
    return next(err);
  }
}

// ==========================================
// 4. Staff & Role-Based Access Control (User)
// ==========================================
const createStaffUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  password: passwordSchema,
  role: z.enum(['SUPER_ADMIN', 'RECEPTIONIST'])
});

export async function getAdminUsers(_req: Request, res: Response, next: NextFunction) {
  try {
    const users = await prisma.user.findMany({
      orderBy: [{ createdAt: 'asc' }],
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        doctorProfile: { select: { id: true, roomNumber: true } }
      }
    });
    return sendSuccess(res, { users });
  } catch (err) {
    return next(err);
  }
}

export async function createStaffUser(req: Request, res: Response, next: NextFunction) {
  try {
    const body = createStaffUserSchema.parse(req.body);
    const normalizedEmail = body.email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      throw new AppError('EMAIL_EXISTS', 'An account with this email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(body.password, 12);

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: body.name,
          email: normalizedEmail,
          passwordHash,
          role: body.role as Role,
          isActive: true
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
          doctorProfile: { select: { id: true, roomNumber: true } }
        }
      });

      if (req.user) {
        await tx.auditLog.create({
          data: {
            userId: req.user.userId,
            action: 'STAFF_USER_CREATED',
            entity: 'USER',
            entityId: created.id,
            metadata: { email: created.email, role: created.role }
          }
        });
      }

      return created;
    });

    return sendSuccess(res, { user }, 'Staff account created successfully', 201);
  } catch (err) {
    return next(err);
  }
}

const updateUserRoleSchema = z.object({
  role: z.enum(['SUPER_ADMIN', 'DOCTOR', 'RECEPTIONIST']),
  title: z.string().trim().min(3).max(150).optional(),
  qualification: z.string().trim().min(2).max(200).optional(),
  opdFee: opdFeeNumberSchema.optional(),
  roomNumber: z.string().trim().min(1).max(30).optional()
});

export async function updateUserRole(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);
    const { role, title, qualification, opdFee, roomNumber } = updateUserRoleSchema.parse(req.body);

    if (req.user?.userId === id && role !== 'SUPER_ADMIN') {
      throw new AppError('FORBIDDEN', 'You cannot demote your own Super Admin account.', 403);
    }

    const updated = await prisma.$transaction(
      async (tx) => {
        const target = await tx.user.findUnique({
          where: { id },
          include: { doctorProfile: { select: { id: true } } }
        });
        if (!target) {
          throw new AppError('NOT_FOUND', 'User account not found.', 404);
        }

        if (target.role === Role.SUPER_ADMIN && role !== 'SUPER_ADMIN' && target.isActive) {
          const activeSuperAdmins = await tx.user.count({
            where: { role: Role.SUPER_ADMIN, isActive: true }
          });
          if (activeSuperAdmins <= 1) {
            throw new AppError(
              'LAST_SUPER_ADMIN',
              'Cannot demote the last active Super Admin.',
              409
            );
          }
        }

        if (role === 'DOCTOR' && !target.doctorProfile) {
          if (!title || !qualification) {
            throw new AppError(
              'CLINICAL_CREDENTIALS_REQUIRED',
              'Clinical title and qualification are required before promoting staff to Doctor.',
              400
            );
          }
          await tx.doctor.create({
            data: {
              userId: target.id,
              name: target.name,
              title,
              qualification,
              opdFee: opdFee ?? 800,
              availableSlots: DEFAULT_OPD_SLOTS,
              roomNumber: roomNumber || 'OPD-2'
            }
          });
        }

        const user = await tx.user.update({
          where: { id },
          data: { role: role as Role },
          select: { id: true, name: true, email: true, role: true, isActive: true }
        });

        if (req.user) {
          await tx.auditLog.create({
            data: {
              userId: req.user.userId,
              action: 'USER_ROLE_UPDATED',
              entity: 'USER',
              entityId: id,
              metadata: { previousRole: target.role, newRole: role }
            }
          });
        }

        return user;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    return sendSuccess(res, { user: updated }, 'User role updated successfully');
  } catch (err) {
    return next(err);
  }
}

export async function toggleUserStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);
    const { isActive } = z.object({ isActive: z.boolean() }).parse(req.body);

    if (req.user?.userId === id && !isActive) {
      throw new AppError('FORBIDDEN', 'You cannot deactivate your own active account.', 403);
    }

    const updated = await prisma.$transaction(
      async (tx) => {
        const target = await tx.user.findUnique({ where: { id } });
        if (!target) {
          throw new AppError('NOT_FOUND', 'User account not found.', 404);
        }

        if (!isActive && target.role === Role.SUPER_ADMIN && target.isActive) {
          const activeSuperAdmins = await tx.user.count({
            where: { role: Role.SUPER_ADMIN, isActive: true }
          });
          if (activeSuperAdmins <= 1) {
            throw new AppError(
              'LAST_SUPER_ADMIN',
              'Cannot deactivate the last active Super Admin. Promote another Super Admin first.',
              409
            );
          }
        }

        const user = await tx.user.update({
          where: { id },
          data: { isActive },
          select: { id: true, name: true, email: true, role: true, isActive: true }
        });

        if (req.user) {
          await tx.auditLog.create({
            data: {
              userId: req.user.userId,
              action: isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
              entity: 'USER',
              entityId: id,
              metadata: { email: target.email, isActive }
            }
          });
        }

        return user;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    return sendSuccess(res, { user: updated }, `Account ${isActive ? 'activated' : 'deactivated'} successfully`);
  } catch (err) {
    return next(err);
  }
}

export async function deleteAdminUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);

    const target = await prisma.user.findUnique({
      where: { id },
      include: {
        doctorProfile: {
          select: { id: true, _count: { select: { appointments: true } } }
        },
        _count: { select: { articles: true, auditLogs: true } }
      }
    });
    if (!target) {
      throw new AppError('NOT_FOUND', 'User account not found.', 404);
    }

    if (req.user?.userId === id) {
      throw new AppError('FORBIDDEN', 'You cannot delete your own account.', 403);
    }
    if (target.role === Role.SUPER_ADMIN) {
      throw new AppError('FORBIDDEN', 'Super Admin accounts cannot be deleted from the portal.', 403);
    }
    if (target.isActive) {
      throw new AppError('DEACTIVATE_FIRST', 'Please deactivate this user first before deleting.', 400);
    }

    const totalLinked =
      (target.doctorProfile?._count.appointments ?? 0) +
      target._count.articles +
      target._count.auditLogs;

    if (totalLinked > 0) {
      throw new AppError(
        'HAS_CLINICAL_RECORDS',
        'Cannot delete: this user has historical appointments, articles, or audit logs. Keeping them Deactivated revokes all login access while preserving NABH audit history.',
        409
      );
    }

    await prisma.$transaction(
      async (tx) => {
        const freshTarget = await tx.user.findUnique({
          where: { id },
          include: {
            doctorProfile: {
              select: { id: true, _count: { select: { appointments: true } } }
            },
            _count: { select: { articles: true, auditLogs: true } }
          }
        });
        if (!freshTarget) {
          throw new AppError('NOT_FOUND', 'User account not found.', 404);
        }
        if (req.user?.userId === id) {
          throw new AppError('FORBIDDEN', 'You cannot delete your own account.', 403);
        }
        if (freshTarget.role === Role.SUPER_ADMIN) {
          throw new AppError('FORBIDDEN', 'Super Admin accounts cannot be deleted from the portal.', 403);
        }
        if (freshTarget.isActive) {
          throw new AppError('DEACTIVATE_FIRST', 'Please deactivate this user first before deleting.', 400);
        }

        const freshLinked =
          (freshTarget.doctorProfile?._count.appointments ?? 0) +
          freshTarget._count.articles +
          freshTarget._count.auditLogs;
        if (freshLinked > 0) {
          throw new AppError(
            'HAS_CLINICAL_RECORDS',
            'Cannot delete: this user has historical appointments, articles, or audit logs. Keeping them Deactivated revokes all login access while preserving NABH audit history.',
            409
          );
        }

        if (freshTarget.doctorProfile) {
          await tx.doctorLeave.deleteMany({ where: { doctorId: freshTarget.doctorProfile.id } });
          await tx.doctor.delete({ where: { id: freshTarget.doctorProfile.id } });
        }

        const deletedUsers = await tx.user.deleteMany({
          where: { id, isActive: false, role: { not: Role.SUPER_ADMIN } }
        });
        if (deletedUsers.count !== 1) {
          throw new AppError('DEACTIVATE_FIRST', 'Please deactivate this user first before deleting.', 400);
        }

        if (req.user) {
          await tx.auditLog.create({
            data: {
              userId: req.user.userId,
              action: 'USER_DELETED',
              entity: 'USER',
              entityId: id,
              metadata: { email: freshTarget.email, name: freshTarget.name }
            }
          });
        }
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    return sendSuccess(res, { deletedId: id }, 'Inactive user deleted permanently');
  } catch (err) {
    return next(err);
  }
}

export async function resetStaffPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);
    const { password } = z.object({ password: passwordSchema }).parse(req.body);

    const target = await prisma.user.findUnique({ where: { id }, select: { id: true, email: true } });
    if (!target) {
      throw new AppError('NOT_FOUND', 'User account not found.', 404);
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id }, data: { passwordHash } });
      if (req.user) {
        await tx.auditLog.create({
          data: {
            userId: req.user.userId,
            action: 'USER_PASSWORD_RESET',
            entity: 'USER',
            entityId: id,
            metadata: { email: target.email }
          }
        });
      }
    });

    return sendSuccess(res, { id }, 'Staff password updated successfully');
  } catch (err) {
    return next(err);
  }
}

const articleCreateSchema = z.object({
  title: z.string().trim().min(4).max(200),
  summary: z.string().trim().min(10).max(500),
  content: z.string().trim().min(20).max(20000),
  category: z.string().trim().min(2).max(80),
  readTime: z.string().trim().min(2).max(30).default('4 min read'),
  publishedToFB: z.boolean().default(false),
  isPublished: z.boolean().default(true)
});

const articleUpdateSchema = articleCreateSchema.partial();

function makeArticleSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'article';
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base}-${suffix}`;
}

export async function getAdminArticles(_req: Request, res: Response, next: NextFunction) {
  try {
    const articles = await prisma.article.findMany({
      orderBy: { publishedAt: 'desc' },
      include: { author: { select: { name: true } } }
    });
    return sendSuccess(res, { articles });
  } catch (err) {
    return next(err);
  }
}

export async function createAdminArticle(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('UNAUTHORIZED', 'Authentication required.', 401);
    const data = articleCreateSchema.parse(req.body);

    const article = await prisma.$transaction(async (tx) => {
      const created = await tx.article.create({
        data: {
          ...data,
          slug: makeArticleSlug(data.title),
          authorId: req.user!.userId
        },
        include: { author: { select: { name: true } } }
      });
      await tx.auditLog.create({
        data: {
          userId: req.user!.userId,
          action: 'ARTICLE_CREATED',
          entity: 'ARTICLE',
          entityId: created.id,
          metadata: { title: created.title, category: created.category }
        }
      });
      return created;
    });

    return sendSuccess(res, { article }, 'Article published successfully', 201);
  } catch (err) {
    return next(err);
  }
}

export async function updateAdminArticle(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);
    const data = articleUpdateSchema.parse(req.body);
    const existing = await prisma.article.findUnique({ where: { id } });
    if (!existing) throw new AppError('NOT_FOUND', 'Article not found.', 404);

    const article = await prisma.$transaction(async (tx) => {
      const updated = await tx.article.update({
        where: { id },
        data,
        include: { author: { select: { name: true } } }
      });
      if (req.user) {
        await tx.auditLog.create({
          data: {
            userId: req.user.userId,
            action: 'ARTICLE_UPDATED',
            entity: 'ARTICLE',
            entityId: id,
            metadata: { title: updated.title, isPublished: updated.isPublished }
          }
        });
      }
      return updated;
    });

    return sendSuccess(res, { article }, 'Article updated successfully');
  } catch (err) {
    return next(err);
  }
}

export async function deleteAdminArticle(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);
    const existing = await prisma.article.findUnique({ where: { id } });
    if (!existing) throw new AppError('NOT_FOUND', 'Article not found.', 404);

    await prisma.$transaction(async (tx) => {
      await tx.article.delete({ where: { id } });
      if (req.user) {
        await tx.auditLog.create({
          data: {
            userId: req.user.userId,
            action: 'ARTICLE_DELETED',
            entity: 'ARTICLE',
            entityId: id,
            metadata: { title: existing.title }
          }
        });
      }
    });

    return sendSuccess(res, { deletedId: id }, 'Article deleted successfully');
  } catch (err) {
    return next(err);
  }
}

export async function getAdminReviews(_req: Request, res: Response, next: NextFunction) {
  try {
    const reviews = await prisma.patientReview.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return sendSuccess(res, { reviews });
  } catch (err) {
    return next(err);
  }
}

export async function updateAdminReview(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);
    const { isVerified } = z.object({ isVerified: z.boolean() }).parse(req.body);
    const existing = await prisma.patientReview.findUnique({ where: { id } });
    if (!existing) throw new AppError('NOT_FOUND', 'Review not found.', 404);

    const review = await prisma.$transaction(async (tx) => {
      const updated = await tx.patientReview.update({
        where: { id },
        data: { isVerified }
      });
      if (req.user) {
        await tx.auditLog.create({
          data: {
            userId: req.user.userId,
            action: 'REVIEW_MODERATION',
            entity: 'PATIENT_REVIEW',
            entityId: id,
            metadata: { patientName: updated.patientName, isVerified }
          }
        });
      }
      return updated;
    });

    return sendSuccess(res, { review }, isVerified ? 'Review verified and published' : 'Review hidden from public list');
  } catch (err) {
    return next(err);
  }
}

export async function deleteAdminReview(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);
    const existing = await prisma.patientReview.findUnique({ where: { id } });
    if (!existing) throw new AppError('NOT_FOUND', 'Review not found.', 404);

    await prisma.$transaction(async (tx) => {
      await tx.patientReview.delete({ where: { id } });
      if (req.user) {
        await tx.auditLog.create({
          data: {
            userId: req.user.userId,
            action: 'REVIEW_DELETED',
            entity: 'PATIENT_REVIEW',
            entityId: id,
            metadata: { patientName: existing.patientName }
          }
        });
      }
    });

    return sendSuccess(res, { deletedId: id }, 'Review deleted permanently');
  } catch (err) {
    return next(err);
  }
}
