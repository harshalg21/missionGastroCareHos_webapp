import { Router } from 'express';
import { Role } from '@prisma/client';
import { getHealth } from '../controllers/health.controller';
import { getMe, login, logout } from '../controllers/auth.controller';
import {
  bookAppointment,
  getAdminAppointments,
  getAvailableSlots,
  updateAppointmentStatus
} from '../controllers/appointments.controller';
import {
  createAdminArticle,
  createDoctorLeave,
  createJobOpening,
  createStaffUser,
  deleteAdminArticle,
  deleteAdminDoctor,
  deleteAdminReview,
  deleteAdminUser,
  deleteDoctorLeave,
  deleteJobOpening,
  getAdminArticles,
  getAdminDoctors,
  getAdminJobOpenings,
  getAdminReviews,
  getAdminUsers,
  getDoctorLeaves,
  onboardDoctor,
  resetStaffPassword,
  toggleDoctorStatus,
  toggleUserStatus,
  updateAdminArticle,
  updateAdminReview,
  updateJobOpening,
  updateUserRole
} from '../controllers/admin.controller';
import {
  getArticles,
  getDoctors,
  getGallery,
  getJobOpenings,
  getReviews,
  submitReview,
  trackLeadClick
} from '../controllers/public.controller';
import { authenticateJwt, requireRole } from '../middleware/auth';
import { authLimiter, bookingLimiter, reviewLimiter } from '../middleware/rateLimiter';

const router = Router();

// Health check
router.get('/health', getHealth);

// Authentication
router.post('/auth/login', authLimiter, login);
router.post('/auth/logout', logout);
router.get('/auth/me', authenticateJwt, getMe);

// Public clinical & appointment routes
router.get('/doctors', getDoctors);
router.get('/appointments/available-slots', getAvailableSlots);
router.post('/appointments/book', bookingLimiter, bookAppointment);

router.get('/reviews', getReviews);
router.post('/reviews', reviewLimiter, submitReview);
router.get('/careers/openings', getJobOpenings);
router.get('/articles', getArticles);
router.get('/gallery', getGallery);
router.post('/analytics/lead-click', trackLeadClick);

// Admin & Doctor Portal protected routes
router.get(
  '/admin/appointments',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.DOCTOR, Role.RECEPTIONIST),
  getAdminAppointments
);
router.patch(
  '/admin/appointments/:id/status',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.DOCTOR, Role.RECEPTIONIST),
  updateAppointmentStatus
);

// Doctor Leave Tracker routes
router.get(
  '/admin/leaves',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.DOCTOR, Role.RECEPTIONIST),
  getDoctorLeaves
);
router.post(
  '/admin/leaves',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.DOCTOR, Role.RECEPTIONIST),
  createDoctorLeave
);
router.delete(
  '/admin/leaves/:id',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.DOCTOR, Role.RECEPTIONIST),
  deleteDoctorLeave
);

// Careers / Job Openings CRUD routes
router.get(
  '/admin/careers/openings',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.RECEPTIONIST),
  getAdminJobOpenings
);
router.post(
  '/admin/careers/openings',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.RECEPTIONIST),
  createJobOpening
);
router.patch(
  '/admin/careers/openings/:id',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.RECEPTIONIST),
  updateJobOpening
);
router.delete(
  '/admin/careers/openings/:id',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.RECEPTIONIST),
  deleteJobOpening
);

// Doctor Roster & Onboarding routes
router.get(
  '/admin/doctors',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.DOCTOR, Role.RECEPTIONIST),
  getAdminDoctors
);
router.post(
  '/admin/doctors',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN),
  onboardDoctor
);
router.patch(
  '/admin/doctors/:id/status',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN),
  toggleDoctorStatus
);
router.delete(
  '/admin/doctors/:id',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN),
  deleteAdminDoctor
);

// Staff & Role-Based Access Control routes (SUPER_ADMIN only)
router.get(
  '/admin/users',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN),
  getAdminUsers
);
router.post(
  '/admin/users',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN),
  createStaffUser
);
router.patch(
  '/admin/users/:id/role',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN),
  updateUserRole
);
router.patch(
  '/admin/users/:id/status',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN),
  toggleUserStatus
);
router.patch(
  '/admin/users/:id/password',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN),
  resetStaffPassword
);
router.delete(
  '/admin/users/:id',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN),
  deleteAdminUser
);

// Articles CMS routes
router.get(
  '/admin/articles',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.DOCTOR, Role.RECEPTIONIST),
  getAdminArticles
);
router.post(
  '/admin/articles',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.DOCTOR),
  createAdminArticle
);
router.patch(
  '/admin/articles/:id',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.DOCTOR),
  updateAdminArticle
);
router.delete(
  '/admin/articles/:id',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.DOCTOR),
  deleteAdminArticle
);

// Patient Reviews moderation routes
router.get(
  '/admin/reviews',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.RECEPTIONIST),
  getAdminReviews
);
router.patch(
  '/admin/reviews/:id',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.RECEPTIONIST),
  updateAdminReview
);
router.delete(
  '/admin/reviews/:id',
  authenticateJwt,
  requireRole(Role.SUPER_ADMIN, Role.RECEPTIONIST),
  deleteAdminReview
);

export default router;
