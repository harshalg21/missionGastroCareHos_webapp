import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, ApiClientError } from '@/lib/api';
import { TableRowsSkeleton } from '@/components/SkeletonHandoff';
import { Lock, Sparkle as Sparkles, PaperPlaneTilt as Send, FacebookLogo as Facebook, CheckCircle as CheckCircle2, ArrowsClockwise as RefreshCw, FileText, Users, Eye, Lightning as Zap, ArrowRight, ShieldCheck, PencilSimple as Edit3, SquaresFour as LayoutDashboard, ShareNetwork as Share2, Stack as Layers, WarningCircle as AlertCircle, BookOpen, X, Trash as Trash2, CalendarBlank as Calendar, ChartBar as BarChart3, Briefcase, Plus } from '@phosphor-icons/react';

type AdminTab = 'overview' | 'appointments' | 'doctors' | 'staff' | 'leaves' | 'newsletter' | 'analytics' | 'careers' | 'reviews';

interface AdminPatientReview {
  id: string;
  patientName: string;
  rating: number;
  specialty: string;
  comment: string;
  isVerified: boolean;
  createdAt: string;
}

interface AdminStaffUser {
  id: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'DOCTOR' | 'RECEPTIONIST';
  isActive: boolean;
  createdAt: string;
  doctorProfile?: { id: string; roomNumber: string } | null;
}

interface AdminDoctorRecord {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  title: string;
  qualification: string;
  opdFee: string;
  roomNumber: string;
  appointmentCount: number;
}

interface AdminDoctorLeave {
  id: string;
  doctorId: string;
  startDate: string;
  endDate: string;
  reason?: string | null;
  doctor?: { id: string; name?: string; roomNumber?: string; user?: { name?: string } };
}

interface AdminDoctorOption {
  id: string;
  name: string;
  roomNumber?: string;
}

interface AdminJobOpening {
  id: string;
  title: string;
  department: string;
  experience: string;
  jobType: string;
  description: string;
  isActive: boolean;
}

interface AdminAppointment {
  id: string;
  bookingRef: string;
  patientName: string;
  phone: string;
  opdDate: string;
  slotTime: string;
  consultType: 'IN_PERSON' | 'ONLINE';
  paymentMode?: 'COUNTER' | 'UPI' | 'CARD';
  source?: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  doctorName?: string;
  symptoms?: string | null;
  doctor?: { user?: { name?: string } };
}

// Official Hospital Facebook Page URL
export const OFFICIAL_FB_PAGE_URL = "https://www.facebook.com/missiongastrocare";

export interface PublishedArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  date: string;
  readTime: string;
  author: string;
  publishedToFB: boolean;
  publishedToBlog: boolean;
  broadcastNewsletter: boolean;
  views: number;
}

const DEFAULT_ARTICLES: PublishedArticle[] = [
  {
    id: "art-1",
    title: "Monsoon Acid Reflux & Hydration Guide: Doctor's Preventive Tips",
    summary: "Essential advice by Dr. Jitendra Mistry on preventing acidity, GERD flare-ups, and waterborne GI infections during rain season.",
    content: "During the monsoon season, humidity and dietary changes often trigger severe gastroesophageal reflux disease (GERD) and stomach discomfort. Dr. Jitendra Mistry recommends avoiding spicy street food, maintaining warm hydration with boiled water, and keeping dinner early before 8 PM.",
    category: "Gastroenterology",
    date: "September 5, 2026",
    readTime: "4 min read",
    author: "Dr. Jitendra Mistry",
    publishedToFB: true,
    publishedToBlog: true,
    broadcastNewsletter: true,
    views: 0
  },
  {
    id: "art-2",
    title: "Advanced ERCP & HPB Surgical Breakthroughs at Mission Gastrocare",
    summary: "How minimally invasive endoscopic retrograde cholangiopancreatography (ERCP) treats complex bile duct stones without large incisions.",
    content: "ERCP combines endoscopy and fluoroscopy to diagnose and treat problems in the bile and pancreatic ducts. At Mission Gastrocare, our 4K UHD endoscopic suites allow quick recovery with zero abdominal scar tissue.",
    category: "Surgical Innovation",
    date: "August 28, 2026",
    readTime: "5 min read",
    author: "Dr. Jitendra Mistry",
    publishedToFB: true,
    publishedToBlog: true,
    broadcastNewsletter: false,
    views: 0
  }
];

export default function AdminPortal() {
  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    const created = !meta;
    const prevContent = meta?.content || '';
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    meta.content = 'noindex, nofollow';
    return () => {
      if (!meta) return;
      if (created) meta.remove();
      else meta.content = prevContent;
    };
  }, []);

  // Always default to LOCKED (false) on every page visit/mount
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [appointmentStatusFilter, setAppointmentStatusFilter] = useState<'ALL' | AdminAppointment['status']>('ALL');
  const [appointmentDateScope, setAppointmentDateScope] = useState<'UPCOMING' | 'PAST' | 'ALL'>('UPCOMING');
  const [adminReviews, setAdminReviews] = useState<AdminPatientReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState<boolean>(false);
  const [reviewsError, setReviewsError] = useState<string | null>(null);
  const [updatingReviewIds, setUpdatingReviewIds] = useState<Set<string>>(new Set());
  const [jobOpenings, setJobOpenings] = useState<AdminJobOpening[]>([]);
  const [doctorLeaves, setDoctorLeaves] = useState<AdminDoctorLeave[]>([]);
  const [doctorOptions, setDoctorOptions] = useState<AdminDoctorOption[]>([]);
  const [adminDoctors, setAdminDoctors] = useState<AdminDoctorRecord[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminStaffUser[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [userRole, setUserRole] = useState<'SUPER_ADMIN' | 'DOCTOR' | 'RECEPTIONIST'>('RECEPTIONIST');
  const [staffNameInput, setStaffNameInput] = useState('');
  const [staffEmailInput, setStaffEmailInput] = useState('');
  const [staffPasswordInput, setStaffPasswordInput] = useState('');
  const [staffRoleInput, setStaffRoleInput] = useState<'RECEPTIONIST' | 'SUPER_ADMIN'>('RECEPTIONIST');
  const [isSavingStaff, setIsSavingStaff] = useState(false);
  const [staffFeedback, setStaffFeedback] = useState<string | null>(null);
  const [resetPassUser, setResetPassUser] = useState<AdminStaffUser | null>(null);
  const [resetPassValue, setResetPassValue] = useState('');
  const [isResettingPass, setIsResettingPass] = useState(false);
  const [docNameInput, setDocNameInput] = useState('');
  const [docEmailInput, setDocEmailInput] = useState('');
  const [docPasswordInput, setDocPasswordInput] = useState('');
  const [docTitleInput, setDocTitleInput] = useState('Consultant Gastroenterologist');
  const [docQualInput, setDocQualInput] = useState('MD, DM (Gastroenterology)');
  const [docFeeInput, setDocFeeInput] = useState('800');
  const [docRoomInput, setDocRoomInput] = useState('OPD-2');
  const [isSavingDoctor, setIsSavingDoctor] = useState(false);
  const [doctorFeedback, setDoctorFeedback] = useState<string | null>(null);
  const [leaveDoctorId, setLeaveDoctorId] = useState<string>('');
  const [leaveStartDate, setLeaveStartDate] = useState<string>('');
  const [leaveEndDate, setLeaveEndDate] = useState<string>('');
  const [leaveReason, setLeaveReason] = useState<string>('');
  const [isSavingLeave, setIsSavingLeave] = useState<boolean>(false);
  const [leaveFeedback, setLeaveFeedback] = useState<string | null>(null);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const editingJobIdRef = useRef<string | null>(null);
  const jobEpochRef = useRef(0);
  const jobDraftRevisionRef = useRef(0);
  useEffect(() => {
    editingJobIdRef.current = editingJobId;
  }, [editingJobId]);
  const [leavesError, setLeavesError] = useState<string | null>(null);
  const [doctorsError, setDoctorsError] = useState<string | null>(null);
  const [jobTitleInput, setJobTitleInput] = useState<string>('');
  const [jobDeptInput, setJobDeptInput] = useState<string>('Nursing');
  const [jobExpInput, setJobExpInput] = useState<string>('2-4 Years');
  const [jobTypeInput, setJobTypeInput] = useState<string>('Full Time');
  const [jobDescInput, setJobDescInput] = useState<string>('');
  const [isSavingJob, setIsSavingJob] = useState<boolean>(false);
  const [jobFeedback, setJobFeedback] = useState<string | null>(null);
  const [adminUserName, setAdminUserName] = useState<string>('Dr. Jitendra Mistry');
  const [appointments, setAppointments] = useState<AdminAppointment[]>([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState<boolean>(false);
  const [appointmentsLoaded, setAppointmentsLoaded] = useState<boolean>(false);
  const [appointmentsError, setAppointmentsError] = useState<string | null>(null);
  const [updatingAppointmentIds, setUpdatingAppointmentIds] = useState<Set<string>>(new Set());
  const [updatingJobIds, setUpdatingJobIds] = useState<Set<string>>(new Set());
  const [jobsLoading, setJobsLoading] = useState<boolean>(false);
  const [jobsError, setJobsError] = useState<string | null>(null);
  const [doctorsDirectoryError, setDoctorsDirectoryError] = useState<string | null>(null);
  const [staffDirectoryError, setStaffDirectoryError] = useState<string | null>(null);
  const [pendingLogoutRetryKey, setPendingLogoutRetryKey] = useState<number>(0);
  const [highlightedRecordId, setHighlightedRecordId] = useState<string | null>(null);
  const queueEpochRef = useRef(0);
  const mutationEpochRef = useRef(0);
  const leavesEpochRef = useRef(0);
  const doctorsEpochRef = useRef(0);
  const adminDoctorsEpochRef = useRef(0);
  const staffEpochRef = useRef(0);
  const inFlightMutationsRef = useRef(0);
  const pendingQueueRefreshRef = useRef(false);
  const inFlightJobMutationsRef = useRef(0);
  const pendingJobRefreshRef = useRef(false);
  const sessionEpochRef = useRef(0);
  const authEpochRef = useRef(0);
  const logoutControllerRef = useRef<AbortController | null>(null);
  const resetPassUserRef = useRef<AdminStaffUser | null>(null);
  const resetDraftVersionRef = useRef(0);
  const resetTriggerRef = useRef<HTMLButtonElement | null>(null);
  const resetModalCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const [email, setEmail] = useState('jitlap@gmail.com');
  const [role, setRole] = useState<'superadmin' | 'editor'>('superadmin');
  const [passcode, setPasscode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);

  const isAuthenticatedRef = useRef(isAuthenticated);
  isAuthenticatedRef.current = isAuthenticated;
  const isLoggingInRef = useRef(isLoggingIn);
  isLoggingInRef.current = isLoggingIn;

  // Auto-lock whenever user navigates away or presses browser Back button
  useEffect(() => {
    return () => {
      authEpochRef.current += 1;
      sessionStorage.removeItem('mg_admin_auth');
      sessionStorage.removeItem('mgc_admin_last_active');
      if (isAuthenticatedRef.current || isLoggingInRef.current) {
        apiRequest('/auth/logout', { method: 'POST', keepalive: true }).catch(() => {
          localStorage.setItem('mgc_admin_pending_logout', '1');
        });
      }
      setIsAuthenticated(false);
    };
  }, []);

  // AI Studio State
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedDrafts, setGeneratedDrafts] = useState<{
    id: number;
    type: string;
    title: string;
    summary: string;
    content: string;
    category: string;
    fbSnippet: string;
  }[] | null>(null);

  // Creation Studio Mode: AI vs Manual Custom
  const [creationMode, setCreationMode] = useState<'ai' | 'custom'>('ai');
  const [customTitle, setCustomTitle] = useState('');
  const [customCategory, setCustomCategory] = useState('Gastroenterology');
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [customContent, setCustomContent] = useState('');
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);

  const [selectedDraftId, setSelectedDraftId] = useState<number | null>(null);
  const [editedTitle, setEditedTitle] = useState('');
  const [editedContent, setEditedContent] = useState('');
  const [broadcastNewsletter, setBroadcastNewsletter] = useState(true);
  const [postToFB, setPostToFB] = useState(true);

  // Status message & FB Post Simulator Modal
  const [publishSuccess, setPublishSuccess] = useState<string | null>(null);
  const [previewFBArticle, setPreviewFBArticle] = useState<PublishedArticle | null>(null);

  // Load articles
  const [articles, setArticles] = useState<PublishedArticle[]>(() => {
    const saved = localStorage.getItem('mg_published_articles');
    return saved ? JSON.parse(saved) : DEFAULT_ARTICLES;
  });

  useEffect(() => {
    localStorage.setItem('mg_published_articles', JSON.stringify(articles));
  }, [articles]);

  const fetchAdminArticles = async () => {
    const startSessionEpoch = sessionEpochRef.current;
    try {
      const res = await apiRequest<{
        articles: Array<{
          id: string;
          title: string;
          summary: string;
          content: string;
          category: string;
          readTime: string;
          publishedToFB: boolean;
          views: number;
          publishedAt: string;
          author?: { name?: string };
        }>;
      }>('/admin/articles');
      if (startSessionEpoch !== sessionEpochRef.current) return;
      if (res.articles && res.articles.length > 0) {
        setArticles(
          res.articles.map((a) => ({
            id: a.id,
            title: a.title,
            summary: a.summary,
            content: a.content,
            category: a.category,
            date: new Date(a.publishedAt).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            }),
            readTime: a.readTime,
            author: a.author?.name || 'Dr. Jitendra Mistry',
            publishedToFB: a.publishedToFB,
            publishedToBlog: true,
            broadcastNewsletter: false,
            views: a.views
          }))
        );
      }
    } catch {
      // Keep local articles fallback if offline
    }
  };

  const fetchAdminReviews = async () => {
    const startSessionEpoch = sessionEpochRef.current;
    setReviewsLoading(true);
    setReviewsError(null);
    try {
      const res = await apiRequest<{ reviews: AdminPatientReview[] }>('/admin/reviews');
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setAdminReviews(res.reviews || []);
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setReviewsError(err instanceof ApiClientError ? err.message : 'Unable to load patient reviews.');
    } finally {
      if (startSessionEpoch === sessionEpochRef.current) {
        setReviewsLoading(false);
      }
    }
  };

  const handleToggleReviewVerify = async (review: AdminPatientReview) => {
    const startSessionEpoch = sessionEpochRef.current;
    setUpdatingReviewIds((prev) => new Set(prev).add(review.id));
    setReviewsError(null);
    try {
      const res = await apiRequest<{ review: AdminPatientReview }>(`/admin/reviews/${review.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isVerified: !review.isVerified })
      });
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setAdminReviews((prev) => prev.map((r) => (r.id === review.id ? res.review : r)));
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setReviewsError(err instanceof ApiClientError ? err.message : 'Failed to update review status.');
    } finally {
      if (startSessionEpoch === sessionEpochRef.current) {
        setUpdatingReviewIds((prev) => {
          const next = new Set(prev);
          next.delete(review.id);
          return next;
        });
      }
    }
  };

  const handleDeleteReview = async (review: AdminPatientReview) => {
    if (!window.confirm(`Delete review by "${review.patientName}" permanently?`)) return;
    const startSessionEpoch = sessionEpochRef.current;
    setUpdatingReviewIds((prev) => new Set(prev).add(review.id));
    setReviewsError(null);
    try {
      await apiRequest(`/admin/reviews/${review.id}`, { method: 'DELETE' });
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setAdminReviews((prev) => prev.filter((r) => r.id !== review.id));
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setReviewsError(err instanceof ApiClientError ? err.message : 'Failed to delete review.');
    } finally {
      if (startSessionEpoch === sessionEpochRef.current) {
        setUpdatingReviewIds((prev) => {
          const next = new Set(prev);
          next.delete(review.id);
          return next;
        });
      }
    }
  };

  // CodeRabbit Quality Rule: Lock body scroll & add Escape key listener on FB modal
  useEffect(() => {
    if (!previewFBArticle) return;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewFBArticle(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [previewFBArticle]);

  const fetchAdminAppointments = async () => {
    const reqEpoch = ++queueEpochRef.current;
    const startSessionEpoch = sessionEpochRef.current;
    const startMutationEpoch = mutationEpochRef.current;
    const hadInFlightMutation = inFlightMutationsRef.current > 0;
    setAppointmentsLoading(true);
    setAppointmentsError(null);
    try {
      const res = await apiRequest<{ appointments: AdminAppointment[] }>('/admin/appointments');
      if (reqEpoch !== queueEpochRef.current || startSessionEpoch !== sessionEpochRef.current) {
        return;
      }
      if (inFlightMutationsRef.current > 0) {
        pendingQueueRefreshRef.current = true;
        return;
      }
      if (hadInFlightMutation || startMutationEpoch !== mutationEpochRef.current) {
        void fetchAdminAppointments();
        return;
      }
      setAppointments(res.appointments);
      setAppointmentsLoaded(true);
    } catch (err) {
      if (reqEpoch !== queueEpochRef.current || startSessionEpoch !== sessionEpochRef.current) return;
      setAppointmentsError(
        err instanceof ApiClientError ? err.message : 'Unable to load OPD appointments from server.'
      );
    } finally {
      if (reqEpoch === queueEpochRef.current && startSessionEpoch === sessionEpochRef.current) {
        setAppointmentsLoading(false);
      }
    }
  };

  const fetchJobOpenings = async () => {
    const reqEpoch = ++jobEpochRef.current;
    const startSessionEpoch = sessionEpochRef.current;
    if (inFlightJobMutationsRef.current > 0) {
      pendingJobRefreshRef.current = true;
      return;
    }
    setJobsLoading(true);
    setJobsError(null);
    try {
      const res = await apiRequest<{ openings: AdminJobOpening[] }>('/admin/careers/openings');
      if (reqEpoch !== jobEpochRef.current || startSessionEpoch !== sessionEpochRef.current) return;
      if (inFlightJobMutationsRef.current > 0) {
        pendingJobRefreshRef.current = true;
        return;
      }
      setJobOpenings(res.openings);
    } catch (err) {
      if (reqEpoch !== jobEpochRef.current || startSessionEpoch !== sessionEpochRef.current) return;
      setJobsError(err instanceof ApiClientError ? err.message : 'Unable to load hospital job openings.');
    } finally {
      if (reqEpoch === jobEpochRef.current && startSessionEpoch === sessionEpochRef.current) {
        setJobsLoading(false);
      }
    }
  };

  const fetchAdminUsers = async () => {
    const startSessionEpoch = sessionEpochRef.current;
    const reqEpoch = ++staffEpochRef.current;
    setStaffDirectoryError(null);
    try {
      const res = await apiRequest<{ users: AdminStaffUser[] }>('/admin/users');
      if (startSessionEpoch !== sessionEpochRef.current || reqEpoch !== staffEpochRef.current) return;
      setAdminUsers(res.users);
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current || reqEpoch !== staffEpochRef.current) return;
      setStaffDirectoryError(
        err instanceof ApiClientError ? err.message : 'Unable to load staff directory.'
      );
    }
  };

  const handleCreateStaffUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const startSessionEpoch = sessionEpochRef.current;
    setStaffFeedback(null);
    setIsSavingStaff(true);
    try {
      const res = await apiRequest<{ user: AdminStaffUser }>('/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          name: staffNameInput.trim(),
          email: staffEmailInput.trim(),
          password: staffPasswordInput,
          role: staffRoleInput
        })
      });
      if (startSessionEpoch !== sessionEpochRef.current) return;
      staffEpochRef.current += 1;
      setAdminUsers((prev) => [...prev, res.user]);
      setStaffNameInput('');
      setStaffEmailInput('');
      setStaffPasswordInput('');
      setStaffFeedback(`Created ${res.user.role} account for ${res.user.email}.`);
      void fetchAdminUsers();
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setStaffFeedback(err instanceof ApiClientError ? err.message : 'Unable to create staff account.');
    } finally {
      if (startSessionEpoch === sessionEpochRef.current) {
        setIsSavingStaff(false);
      }
    }
  };

  const handleUpdateUserRole = async (user: AdminStaffUser, newRole: AdminStaffUser['role']) => {
    const startSessionEpoch = sessionEpochRef.current;
    setStaffFeedback(null);
    let promotionPayload: { role: AdminStaffUser['role']; title?: string; qualification?: string } = { role: newRole };
    if (newRole === 'DOCTOR' && !user.doctorProfile) {
      const title = window.prompt('Enter clinical title for this doctor (e.g., Consultant Gastroenterologist):');
      if (!title || title.trim().length < 3) {
        setStaffFeedback('Promotion to DOCTOR cancelled: clinical title (min 3 chars) is required.');
        return;
      }
      const qualification = window.prompt('Enter medical qualification (e.g., MD, DM (Gastroenterology)):');
      if (!qualification || qualification.trim().length < 2) {
        setStaffFeedback('Promotion to DOCTOR cancelled: medical qualification is required.');
        return;
      }
      promotionPayload = { role: newRole, title: title.trim(), qualification: qualification.trim() };
    }
    try {
      const res = await apiRequest<{ user: AdminStaffUser }>(`/admin/users/${user.id}/role`, {
        method: 'PATCH',
        body: JSON.stringify(promotionPayload)
      });
      if (startSessionEpoch !== sessionEpochRef.current) return;
      staffEpochRef.current += 1;
      setAdminUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, role: res.user.role } : u)));
      await Promise.all([fetchAdminDoctors(), fetchLeavesAndDoctors(), fetchAdminUsers()]);
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setStaffFeedback(`Updated role for ${res.user.email} to ${res.user.role}.`);
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setStaffFeedback(err instanceof ApiClientError ? err.message : 'Unable to update role.');
    }
  };

  resetPassUserRef.current = resetPassUser;

  const handleResetStaffPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPassUser) return;
    const submittedUserId = resetPassUser.id;
    const submittedUserEmail = resetPassUser.email;
    const submittedPassword = resetPassValue;
    const submittedDraftVersion = resetDraftVersionRef.current;
    const startSessionEpoch = sessionEpochRef.current;
    setStaffFeedback(null);
    setIsResettingPass(true);
    try {
      await apiRequest(`/admin/users/${submittedUserId}/password`, {
        method: 'PATCH',
        body: JSON.stringify({ password: submittedPassword })
      });
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setStaffFeedback(`Password reset successfully for ${submittedUserEmail}.`);
      if (
        resetPassUserRef.current?.id === submittedUserId &&
        resetDraftVersionRef.current === submittedDraftVersion
      ) {
        setResetPassUser(null);
        setResetPassValue('');
      }
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setStaffFeedback(err instanceof ApiClientError ? err.message : 'Unable to reset password.');
    } finally {
      if (startSessionEpoch === sessionEpochRef.current) {
        setIsResettingPass(false);
      }
    }
  };

  const handleToggleUserStatus = async (user: AdminStaffUser) => {
    const startSessionEpoch = sessionEpochRef.current;
    setStaffFeedback(null);
    try {
      const res = await apiRequest<{ user: AdminStaffUser }>(`/admin/users/${user.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !user.isActive })
      });
      if (startSessionEpoch !== sessionEpochRef.current) return;
      staffEpochRef.current += 1;
      setAdminUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, isActive: res.user.isActive } : u)));
      setAdminDoctors((prev) => prev.map((d) => (d.userId === user.id ? { ...d, isActive: res.user.isActive } : d)));
      if (user.doctorProfile?.id) {
        adminDoctorsEpochRef.current += 1;
        void Promise.all([fetchAdminUsers(), fetchAdminDoctors()]);
      } else {
        void fetchAdminUsers();
      }
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setStaffFeedback(err instanceof ApiClientError ? err.message : 'Unable to update user status.');
    }
  };

  const handleDeleteUser = async (user: AdminStaffUser) => {
    const startSessionEpoch = sessionEpochRef.current;
    setStaffFeedback(null);
    try {
      await apiRequest(`/admin/users/${user.id}`, { method: 'DELETE' });
      if (startSessionEpoch !== sessionEpochRef.current) return;
      staffEpochRef.current += 1;
      setAdminUsers((prev) => prev.filter((u) => u.id !== user.id));
      const linkedDoctorId = user.doctorProfile?.id;
      if (linkedDoctorId) {
        adminDoctorsEpochRef.current += 1;
        doctorsEpochRef.current += 1;
        leavesEpochRef.current += 1;
        setAdminDoctors((prev) => prev.filter((d) => d.userId !== user.id && d.id !== linkedDoctorId));
        setDoctorLeaves((prev) => prev.filter((l) => l.doctorId !== linkedDoctorId));
        const remainingDoctors = doctorOptions.filter((d) => d.id !== linkedDoctorId);
        setDoctorOptions(remainingDoctors);
        setLeaveDoctorId((cur) => (cur === linkedDoctorId ? (remainingDoctors[0]?.id ?? '') : cur));
        void fetchLeavesAndDoctors();
      }
      void fetchAdminUsers();
      setStaffFeedback(`Permanently removed ${user.name}.`);
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setStaffFeedback(err instanceof ApiClientError ? err.message : 'Unable to delete user.');
    }
  };

  const handleDeleteDoctor = async (doc: AdminDoctorRecord) => {
    const startSessionEpoch = sessionEpochRef.current;
    setDoctorFeedback(null);
    try {
      await apiRequest(`/admin/doctors/${doc.id}`, { method: 'DELETE' });
      if (startSessionEpoch !== sessionEpochRef.current) return;
      adminDoctorsEpochRef.current += 1;
      doctorsEpochRef.current += 1;
      leavesEpochRef.current += 1;
      staffEpochRef.current += 1;
      setAdminDoctors((prev) => prev.filter((d) => d.id !== doc.id));
      setAdminUsers((prev) => prev.filter((u) => u.id !== doc.userId));
      setDoctorLeaves((prev) => prev.filter((l) => l.doctorId !== doc.id));
      const remainingDoctors = doctorOptions.filter((d) => d.id !== doc.id);
      setDoctorOptions(remainingDoctors);
      setLeaveDoctorId((cur) => (cur === doc.id ? (remainingDoctors[0]?.id ?? '') : cur));
      void fetchLeavesAndDoctors();
      void fetchAdminUsers();
      setDoctorFeedback(`Permanently removed ${doc.name}.`);
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setDoctorFeedback(err instanceof ApiClientError ? err.message : 'Unable to remove doctor.');
    }
  };

  const fetchAdminDoctors = async () => {
    const startSessionEpoch = sessionEpochRef.current;
    const reqEpoch = ++adminDoctorsEpochRef.current;
    setDoctorsDirectoryError(null);
    try {
      const res = await apiRequest<{ doctors: AdminDoctorRecord[] }>('/admin/doctors');
      if (
        startSessionEpoch !== sessionEpochRef.current ||
        reqEpoch !== adminDoctorsEpochRef.current
      ) {
        return;
      }
      setAdminDoctors(res.doctors);
    } catch (err) {
      if (
        startSessionEpoch !== sessionEpochRef.current ||
        reqEpoch !== adminDoctorsEpochRef.current
      ) {
        return;
      }
      setDoctorsDirectoryError(
        err instanceof ApiClientError ? err.message : 'Unable to load doctors directory.'
      );
    }
  };

  const handleOnboardDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    const startSessionEpoch = sessionEpochRef.current;
    setDoctorFeedback(null);
    setIsSavingDoctor(true);
    try {
      const res = await apiRequest<{ doctor: AdminDoctorRecord }>('/admin/doctors', {
        method: 'POST',
        body: JSON.stringify({
          name: docNameInput.trim(),
          email: docEmailInput.trim(),
          password: docPasswordInput,
          title: docTitleInput.trim(),
          qualification: docQualInput.trim(),
          opdFee: docFeeInput.trim() === '' ? 800 : Number(docFeeInput),
          roomNumber: docRoomInput.trim() || 'OPD-2'
        })
      });
      if (startSessionEpoch !== sessionEpochRef.current) return;
      adminDoctorsEpochRef.current += 1;
      doctorsEpochRef.current += 1;
      setAdminDoctors((prev) => [...prev, res.doctor]);
      setDoctorOptions((prev) => [...prev, { id: res.doctor.id, name: res.doctor.name, roomNumber: res.doctor.roomNumber }]);
      await Promise.all([fetchAdminUsers(), fetchAdminDoctors()]);
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setDocNameInput('');
      setDocEmailInput('');
      setDocPasswordInput('');
      setDoctorFeedback(
        `${res.doctor.name} onboarded to the staff & leave roster! They can log in to the portal (public booking remains routed to Dr. Jitendra Mistry).`
      );
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setDoctorFeedback(err instanceof ApiClientError ? err.message : 'Unable to onboard doctor.');
    } finally {
      if (startSessionEpoch === sessionEpochRef.current) {
        setIsSavingDoctor(false);
      }
    }
  };

  const handleToggleDoctorStatus = async (doc: AdminDoctorRecord) => {
    const startSessionEpoch = sessionEpochRef.current;
    setDoctorFeedback(null);
    try {
      const res = await apiRequest<{ id: string; isActive: boolean }>(`/admin/doctors/${doc.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !doc.isActive })
      });
      if (startSessionEpoch !== sessionEpochRef.current) return;
      adminDoctorsEpochRef.current += 1;
      staffEpochRef.current += 1;
      setAdminDoctors((prev) => prev.map((d) => (d.id === doc.id ? { ...d, isActive: res.isActive } : d)));
      setAdminUsers((prev) => prev.map((u) => (u.id === doc.userId ? { ...u, isActive: res.isActive } : u)));
      void Promise.all([fetchAdminDoctors(), fetchAdminUsers()]);
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setDoctorFeedback(err instanceof ApiClientError ? err.message : 'Unable to update doctor status.');
    }
  };

  const fetchLeavesAndDoctors = async () => {
    const startSessionEpoch = sessionEpochRef.current;
    const leavesReqEpoch = ++leavesEpochRef.current;
    const doctorsReqEpoch = ++doctorsEpochRef.current;
    setLeavesError(null);
    setDoctorsError(null);
    const [leavesResult, docsResult] = await Promise.allSettled([
      apiRequest<{ leaves: AdminDoctorLeave[] }>('/admin/leaves'),
      apiRequest<{ doctors: AdminDoctorOption[] }>('/doctors')
    ]);
    if (startSessionEpoch !== sessionEpochRef.current) return;

    if (leavesReqEpoch === leavesEpochRef.current) {
      if (leavesResult.status === 'fulfilled') {
        setDoctorLeaves(leavesResult.value.leaves);
      } else {
        setLeavesError('Unable to load scheduled leaves.');
      }
    }

    if (doctorsReqEpoch === doctorsEpochRef.current) {
      if (docsResult.status === 'fulfilled') {
        const docs = docsResult.value.doctors;
        setDoctorOptions(docs);
        setLeaveDoctorId((prev) => (docs.some((d) => d.id === prev) ? prev : (docs[0]?.id ?? '')));
      } else {
        setDoctorsError('Unable to load doctor list.');
      }
    }
  };

  const handleScheduleLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const startSessionEpoch = sessionEpochRef.current;
    setLeaveFeedback(null);
    setIsSavingLeave(true);
    try {
      const res = await apiRequest<{ leave: AdminDoctorLeave }>('/admin/leaves', {
        method: 'POST',
        body: JSON.stringify({
          doctorId: userRole === 'DOCTOR' ? undefined : leaveDoctorId || undefined,
          startDate: leaveStartDate,
          endDate: leaveEndDate,
          reason: leaveReason.trim() || undefined
        })
      });
      if (startSessionEpoch !== sessionEpochRef.current) return;
      leavesEpochRef.current += 1;
      setDoctorLeaves((prev) => [res.leave, ...prev]);
      setLeaveStartDate('');
      setLeaveEndDate('');
      setLeaveReason('');
      setLeaveFeedback('Leave scheduled — OPD bookings are automatically blocked for those dates.');
      void fetchLeavesAndDoctors();
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setLeaveFeedback(err instanceof ApiClientError ? err.message : 'Unable to schedule leave.');
    } finally {
      if (startSessionEpoch === sessionEpochRef.current) {
        setIsSavingLeave(false);
      }
    }
  };

  const handleDeleteLeave = async (id: string) => {
    const startSessionEpoch = sessionEpochRef.current;
    setLeaveFeedback(null);
    try {
      await apiRequest(`/admin/leaves/${id}`, { method: 'DELETE' });
      if (startSessionEpoch !== sessionEpochRef.current) return;
      leavesEpochRef.current += 1;
      setDoctorLeaves((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setLeaveFeedback(err instanceof ApiClientError ? err.message : 'Unable to remove leave.');
    }
  };

  const resetJobForm = () => {
    editingJobIdRef.current = null;
    setEditingJobId(null);
    setJobTitleInput('');
    setJobDeptInput('Nursing');
    setJobExpInput('2-4 Years');
    setJobTypeInput('Full Time');
    setJobDescInput('');
  };

  const handleSaveJobOpening = async (e: React.FormEvent) => {
    e.preventDefault();
    const submittedJobId = editingJobId;
    if (submittedJobId && updatingJobIds.has(submittedJobId)) return;
    const startSessionEpoch = sessionEpochRef.current;
    setJobFeedback(null);
    setIsSavingJob(true);
    if (submittedJobId) {
      setUpdatingJobIds((prev) => new Set(prev).add(submittedJobId));
    }
    const submittedRevision = jobDraftRevisionRef.current;
    jobEpochRef.current += 1;
    inFlightJobMutationsRef.current += 1;
    try {
      if (submittedJobId) {
        const res = await apiRequest<{ opening: AdminJobOpening }>(`/admin/careers/openings/${submittedJobId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            title: jobTitleInput.trim(),
            department: jobDeptInput.trim(),
            experience: jobExpInput.trim(),
            jobType: jobTypeInput.trim(),
            description: jobDescInput.trim()
          })
        });
        if (startSessionEpoch !== sessionEpochRef.current) return;
        setJobOpenings((prev) => prev.map((j) => (j.id === submittedJobId ? res.opening : j)));
        setJobFeedback('Job opening updated in Supabase.');
      } else {
        const res = await apiRequest<{ opening: AdminJobOpening }>('/admin/careers/openings', {
          method: 'POST',
          body: JSON.stringify({
            title: jobTitleInput.trim(),
            department: jobDeptInput.trim(),
            experience: jobExpInput.trim(),
            jobType: jobTypeInput.trim(),
            description: jobDescInput.trim(),
            isActive: true
          })
        });
        if (startSessionEpoch !== sessionEpochRef.current) return;
        setJobOpenings((prev) => [res.opening, ...prev]);
        setJobFeedback('New job opening published to /careers.');
      }
      if (editingJobIdRef.current === submittedJobId && jobDraftRevisionRef.current === submittedRevision) {
        resetJobForm();
      }
      if (jobsError) {
        setJobsError(null);
      }
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setJobFeedback(err instanceof ApiClientError ? err.message : 'Unable to save job opening.');
    } finally {
      if (startSessionEpoch === sessionEpochRef.current) {
        inFlightJobMutationsRef.current = Math.max(0, inFlightJobMutationsRef.current - 1);
        setIsSavingJob(false);
        if (submittedJobId) {
          setUpdatingJobIds((prev) => {
            const next = new Set(prev);
            next.delete(submittedJobId);
            return next;
          });
        }
        if (inFlightJobMutationsRef.current === 0) {
          pendingJobRefreshRef.current = false;
          void fetchJobOpenings();
        } else {
          pendingJobRefreshRef.current = true;
        }
      }
    }
  };

  const handleToggleJobActive = async (job: AdminJobOpening) => {
    if (updatingJobIds.has(job.id)) return;
    const startSessionEpoch = sessionEpochRef.current;
    setJobFeedback(null);
    setUpdatingJobIds((prev) => new Set(prev).add(job.id));
    jobEpochRef.current += 1;
    inFlightJobMutationsRef.current += 1;
    try {
      const res = await apiRequest<{ opening: AdminJobOpening }>(`/admin/careers/openings/${job.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !job.isActive })
      });
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setJobOpenings((prev) => prev.map((j) => (j.id === job.id ? res.opening : j)));
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setJobFeedback(err instanceof ApiClientError ? err.message : 'Unable to update job status.');
    } finally {
      if (startSessionEpoch === sessionEpochRef.current) {
        inFlightJobMutationsRef.current = Math.max(0, inFlightJobMutationsRef.current - 1);
        setUpdatingJobIds((prev) => {
          const next = new Set(prev);
          next.delete(job.id);
          return next;
        });
        if (inFlightJobMutationsRef.current === 0 && pendingJobRefreshRef.current) {
          pendingJobRefreshRef.current = false;
          void fetchJobOpenings();
        }
      }
    }
  };

  const handleDeleteJobOpening = async (id: string) => {
    if (updatingJobIds.has(id)) return;
    const startSessionEpoch = sessionEpochRef.current;
    setJobFeedback(null);
    setUpdatingJobIds((prev) => new Set(prev).add(id));
    jobEpochRef.current += 1;
    inFlightJobMutationsRef.current += 1;
    try {
      await apiRequest(`/admin/careers/openings/${id}`, { method: 'DELETE' });
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setJobOpenings((prev) => prev.filter((j) => j.id !== id));
      if (editingJobIdRef.current === id) resetJobForm();
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setJobFeedback(err instanceof ApiClientError ? err.message : 'Unable to delete job opening.');
    } finally {
      if (startSessionEpoch === sessionEpochRef.current) {
        inFlightJobMutationsRef.current = Math.max(0, inFlightJobMutationsRef.current - 1);
        setUpdatingJobIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        if (inFlightJobMutationsRef.current === 0 && pendingJobRefreshRef.current) {
          pendingJobRefreshRef.current = false;
          void fetchJobOpenings();
        }
      }
    }
  };

  const clearSessionState = () => {
    sessionEpochRef.current += 1;
    queueEpochRef.current += 1;
    jobEpochRef.current += 1;
    leavesEpochRef.current += 1;
    doctorsEpochRef.current += 1;
    adminDoctorsEpochRef.current += 1;
    inFlightMutationsRef.current = 0;
    pendingQueueRefreshRef.current = false;
    inFlightJobMutationsRef.current = 0;
    pendingJobRefreshRef.current = false;
    setIsAuthenticated(false);
    setActiveTab('overview');
    setPreviewFBArticle(null);
    setCurrentUserId('');
    setUserRole('RECEPTIONIST');
    setRole('editor');
    setAppointments([]);
    setAppointmentsLoaded(false);
    setAppointmentsError(null);
    setUpdatingAppointmentIds(new Set());
    setUpdatingJobIds(new Set());
    setIsSavingJob(false);
    setIsSavingDoctor(false);
    setIsSavingStaff(false);
    setIsSavingLeave(false);
    setIsResettingPass(false);
    setJobsError(null);
    setDoctorsDirectoryError(null);
    setStaffDirectoryError(null);
    setStaffFeedback(null);
    setDoctorFeedback(null);
    setLeaveFeedback(null);
    setJobFeedback(null);
    setPublishSuccess(null);
    setEditingArticleId(null);
    setCustomTitle('');
    setCustomContent('');
    setCustomCategory('Gastroenterology');
    setCustomCategoryInput('');
    setTopic('');
    setGeneratedDrafts(null);
    setGlobalSearch('');
    setHighlightedRecordId(null);
    setAdminUsers([]);
    setAdminDoctors([]);
    setDoctorLeaves([]);
    setJobOpenings([]);
    setLeaveDoctorId('');
    setPasscode('');
    setStaffNameInput('');
    setStaffEmailInput('');
    setStaffPasswordInput('');
    setDocNameInput('');
    setDocEmailInput('');
    setDocPasswordInput('');
    setResetPassUser(null);
    setResetPassValue('');
    setLeaveStartDate('');
    setLeaveEndDate('');
    setLeaveReason('');
    resetJobForm();
  };

  useEffect(() => {
    let active = true;
    const initialAuthEpoch = authEpochRef.current;
    const IDLE_LIMIT_MS = 5 * 60 * 1000; // Auto-lock after 5 minutes of inactivity
    const lastActive = Number(sessionStorage.getItem('mgc_admin_last_active') || '0');
    const isIdleExpired = lastActive > 0 && Date.now() - lastActive > IDLE_LIMIT_MS;
    const isPendingLogout = localStorage.getItem('mgc_admin_pending_logout') === '1';

    if (isIdleExpired || isPendingLogout) {
      localStorage.setItem('mgc_admin_pending_logout', '1');
      logoutControllerRef.current?.abort();
      const ctrl = new AbortController();
      logoutControllerRef.current = ctrl;
      apiRequest('/auth/logout', { method: 'POST', signal: ctrl.signal })
        .then(() => {
          localStorage.removeItem('mgc_admin_pending_logout');
          if (authEpochRef.current === initialAuthEpoch) {
            sessionStorage.removeItem('mgc_admin_last_active');
          }
        })
        .catch(() => undefined);
      return;
    }

    apiRequest<{ user: { id: string; name: string; email: string; role: string } }>('/auth/me')
      .then((res) => {
        if (!active || !res.user || authEpochRef.current !== initialAuthEpoch) return;
        const currentLastActive = Number(sessionStorage.getItem('mgc_admin_last_active') || '0');
        const expiredNow =
          (currentLastActive > 0 && Date.now() - currentLastActive > IDLE_LIMIT_MS) ||
          localStorage.getItem('mgc_admin_pending_logout') === '1';
        if (expiredNow) {
          localStorage.setItem('mgc_admin_pending_logout', '1');
          logoutControllerRef.current?.abort();
          const ctrl = new AbortController();
          logoutControllerRef.current = ctrl;
          apiRequest('/auth/logout', { method: 'POST', signal: ctrl.signal })
            .then(() => {
              localStorage.removeItem('mgc_admin_pending_logout');
              if (authEpochRef.current === initialAuthEpoch) {
                sessionStorage.removeItem('mgc_admin_last_active');
              }
            })
            .catch(() => {
              if (authEpochRef.current === initialAuthEpoch) {
                setPendingLogoutRetryKey((k) => k + 1);
              }
            });
          return;
        }
        sessionEpochRef.current += 1;
        sessionStorage.setItem('mgc_admin_last_active', String(Date.now()));
        setIsAuthenticated(true);
        setCurrentUserId(res.user.id);
        setAdminUserName(res.user.name);
        setEmail(res.user.email);
        setUserRole(res.user.role as 'SUPER_ADMIN' | 'DOCTOR' | 'RECEPTIONIST');
        setRole(res.user.role === 'SUPER_ADMIN' || res.user.role === 'DOCTOR' ? 'superadmin' : 'editor');
        fetchAdminAppointments();
        fetchJobOpenings();
        fetchLeavesAndDoctors();
        fetchAdminDoctors();
        fetchAdminArticles();
        if (res.user.role === 'SUPER_ADMIN' || res.user.role === 'RECEPTIONIST') {
          fetchAdminReviews();
        }
        if (res.user.role === 'SUPER_ADMIN') {
          fetchAdminUsers();
        }
      })
      .catch(() => {
        // Not logged in yet
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated || isLoggingIn) return;
    let cancelled = false;
    let retryTimer: number | undefined;
    let delayMs = 2000;

    const retryPendingLogout = () => {
      if (cancelled || isLoggingIn) return;
      if (localStorage.getItem('mgc_admin_pending_logout') !== '1') return;
      const retryAuthEpoch = authEpochRef.current;
      logoutControllerRef.current?.abort();
      const ctrl = new AbortController();
      logoutControllerRef.current = ctrl;
      apiRequest('/auth/logout', { method: 'POST', signal: ctrl.signal })
        .then(() => {
          if (cancelled || authEpochRef.current !== retryAuthEpoch) return;
          localStorage.removeItem('mgc_admin_pending_logout');
          sessionStorage.removeItem('mgc_admin_last_active');
          setLoginError((prev) =>
            prev.includes('retry automatically') ? 'Portal locked and browser session cleared.' : prev
          );
        })
        .catch(() => {
          if (cancelled || authEpochRef.current !== retryAuthEpoch) return;
          if (localStorage.getItem('mgc_admin_pending_logout') === '1') {
            retryTimer = window.setTimeout(retryPendingLogout, delayMs);
            delayMs = Math.min(delayMs * 2, 30000);
          }
        });
    };

    window.addEventListener('online', retryPendingLogout);
    if (navigator.onLine && localStorage.getItem('mgc_admin_pending_logout') === '1') {
      retryTimer = window.setTimeout(retryPendingLogout, delayMs);
    }
    return () => {
      cancelled = true;
      if (retryTimer !== undefined) window.clearTimeout(retryTimer);
      window.removeEventListener('online', retryPendingLogout);
    };
  }, [isAuthenticated, isLoggingIn, pendingLogoutRetryKey]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const IDLE_LIMIT_MS = 5 * 60 * 1000;
    const lockForIdle = () => {
      authEpochRef.current += 1;
      const logoutAuthEpoch = authEpochRef.current;
      clearSessionState();
      setLoginError('Session locked after 5 minutes of inactivity. Please sign in again.');
      localStorage.setItem('mgc_admin_pending_logout', '1');
      logoutControllerRef.current?.abort();
      const ctrl = new AbortController();
      logoutControllerRef.current = ctrl;
      apiRequest('/auth/logout', { method: 'POST', signal: ctrl.signal })
        .then(() => {
          if (authEpochRef.current === logoutAuthEpoch) {
            localStorage.removeItem('mgc_admin_pending_logout');
            sessionStorage.removeItem('mgc_admin_last_active');
          }
        })
        .catch(() => undefined);
    };
    const isAlreadyExpired = () => {
      const last = Number(sessionStorage.getItem('mgc_admin_last_active') || '0');
      return last > 0 && Date.now() - last > IDLE_LIMIT_MS;
    };
    const touchActivity = () => {
      if (isAlreadyExpired()) {
        lockForIdle();
        return;
      }
      sessionStorage.setItem('mgc_admin_last_active', String(Date.now()));
    };
    const handleCaptureClick = (e: MouseEvent) => {
      if (isAlreadyExpired()) {
        e.preventDefault();
        e.stopPropagation();
        lockForIdle();
      }
    };
    touchActivity();
    const interval = window.setInterval(() => {
      if (isAlreadyExpired()) {
        lockForIdle();
      }
    }, 30_000);
    window.addEventListener('click', handleCaptureClick, true);
    window.addEventListener('click', touchActivity);
    window.addEventListener('keydown', touchActivity);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('click', handleCaptureClick, true);
      window.removeEventListener('click', touchActivity);
      window.removeEventListener('keydown', touchActivity);
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!showResetModal) return;
    const timer = window.setTimeout(() => resetModalCloseBtnRef.current?.focus(), 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setShowResetModal(false);
        resetTriggerRef.current?.focus();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        resetModalCloseBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showResetModal]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    // 1. Validate email & password length before hitting the rate-limited login API
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setLoginError('Invalid email format. Please enter a valid email address.');
      return;
    }
    if (passcode.length < 6) {
      setLoginError('Password must be at least 6 characters.');
      return;
    }

    setIsLoggingIn(true);
    setLoginError('');
    authEpochRef.current += 1;
    const loginAuthEpoch = authEpochRef.current;
    logoutControllerRef.current?.abort();
    logoutControllerRef.current = null;
    try {
      const res = await apiRequest<{ user: { id: string; name: string; email: string; role: string } }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: cleanEmail, password: passcode })
      });
      if (authEpochRef.current !== loginAuthEpoch) return;
      sessionEpochRef.current += 1;
      const loginSessionEpoch = sessionEpochRef.current;
      localStorage.removeItem('mgc_admin_pending_logout');
      sessionStorage.setItem('mgc_admin_last_active', String(Date.now()));
      setIsAuthenticated(true);
      setCurrentUserId(res.user.id);
      setAdminUserName(res.user.name);
      setUserRole(res.user.role as 'SUPER_ADMIN' | 'DOCTOR' | 'RECEPTIONIST');
      setRole(res.user.role === 'SUPER_ADMIN' || res.user.role === 'DOCTOR' ? 'superadmin' : 'editor');

      const stillActive = () =>
        authEpochRef.current === loginAuthEpoch && sessionEpochRef.current === loginSessionEpoch;

      await fetchAdminAppointments();
      if (!stillActive()) return;
      await fetchJobOpenings();
      if (!stillActive()) return;
      await fetchLeavesAndDoctors();
      if (!stillActive()) return;
      await fetchAdminDoctors();
      if (!stillActive()) return;
      await fetchAdminArticles();
      if (!stillActive()) return;
      if (res.user.role === 'SUPER_ADMIN' || res.user.role === 'RECEPTIONIST') {
        await fetchAdminReviews();
        if (!stillActive()) return;
      }
      if (res.user.role === 'SUPER_ADMIN') {
        await fetchAdminUsers();
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        setLoginError(err.message);
      } else {
        setLoginError('Unable to reach authentication server. Please ensure the backend is running.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    authEpochRef.current += 1;
    const logoutAuthEpoch = authEpochRef.current;
    clearSessionState();
    localStorage.setItem('mgc_admin_pending_logout', '1');
    logoutControllerRef.current?.abort();
    const ctrl = new AbortController();
    logoutControllerRef.current = ctrl;
    try {
      await apiRequest('/auth/logout', { method: 'POST', signal: ctrl.signal });
      if (authEpochRef.current === logoutAuthEpoch) {
        localStorage.removeItem('mgc_admin_pending_logout');
        sessionStorage.removeItem('mgc_admin_last_active');
      }
    } catch {
      if (authEpochRef.current === logoutAuthEpoch) {
        setLoginError('Portal locked locally. Session cookie cleanup will retry automatically when online.');
      }
    }
  };

  const handleAppointmentStatusChange = async (id: string, status: AdminAppointment['status']) => {
    const startSessionEpoch = sessionEpochRef.current;
    const currentApt = appointments.find((a) => a.id === id);
    mutationEpochRef.current += 1;
    inFlightMutationsRef.current += 1;
    setUpdatingAppointmentIds((prev) => new Set(prev).add(id));
    try {
      await apiRequest(`/admin/appointments/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, expectedStatus: currentApt?.status })
      });
      if (startSessionEpoch !== sessionEpochRef.current) return;
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    } catch (err) {
      if (startSessionEpoch !== sessionEpochRef.current) return;
      if (err instanceof ApiClientError && err.code === 'CONFLICT') {
        setPublishSuccess(`Queue updated elsewhere: ${err.message}`);
        pendingQueueRefreshRef.current = true;
      } else if (err instanceof ApiClientError && err.code !== 'API_ERROR' && err.code !== 'REQUEST_TIMEOUT') {
        setPublishSuccess(`Status update failed: ${err.message}`);
      } else {
        setPublishSuccess(
          'Connection interrupted while updating appointment status. Refreshing queue to verify current state...'
        );
        pendingQueueRefreshRef.current = true;
        window.setTimeout(() => {
          if (startSessionEpoch === sessionEpochRef.current) {
            void fetchAdminAppointments();
          }
        }, 2500);
      }
    } finally {
      if (startSessionEpoch === sessionEpochRef.current) {
        inFlightMutationsRef.current = Math.max(0, inFlightMutationsRef.current - 1);
        setUpdatingAppointmentIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        if (pendingQueueRefreshRef.current && inFlightMutationsRef.current === 0) {
          pendingQueueRefreshRef.current = false;
          void fetchAdminAppointments();
        }
      }
    }
  };

  const quickPrompts = [
    "Monsoon Acid Reflux & Hydration",
    "Fatty Liver Care & FibroScan",
    "Gallbladder Stone Prevention",
    "Advances in Laparoscopic Surgery"
  ];

  const generateAIDrafts = (selectedTopic?: string) => {
    const query = selectedTopic || topic;
    if (!query.trim()) return;

    setIsGenerating(true);
    setPublishSuccess(null);

    setTimeout(() => {
      setIsGenerating(false);
      const drafts = [
        {
          id: 1,
          type: "Clinical Deep-Dive (Website Blog & Patient Guide)",
          category: "Gastroenterology",
          title: `Comprehensive Patient Guide: ${query}`,
          summary: `Clinical Insights & Preventive Recommendations by Dr. Jitendra Mistry regarding ${query}.`,
          content: `Maintaining optimal digestive health requires early clinical diagnosis, structured dietary care, and regular specialist consultation. In this detailed patient advisory on ${query}, Dr. Jitendra Mistry (Consultant Gastrointestinal & HPB Surgeon at Mission Gastrocare, Vadodara) highlights key medical insights:\n\n1. **Understanding Root Causes**: Chronic digestive concerns regarding ${query} often stem from irregular meal timings, high dietary fat, chronic stress, or underlying liver/gallbladder pathology.\n\n2. **Early Diagnostic Screening**: Non-invasive diagnostic tools such as high-definition endoscopy, abdominal ultrasound, and FibroScan screening allow early detection before serious complications develop.\n\n3. **Doctor's 4-Step Action Plan**:\n• **Warm Hydration**: Drink 2.5 to 3 Liters of boiled warm water daily to soothe lower esophageal sphincters.\n• **Early Dinner Rule**: Finish your evening meal by 7:30 PM, allowing at least 2.5 hours before lying down.\n• **Probiotic Care**: Incorporate fresh buttermilk and fiber-rich greens to maintain gut microflora.\n• **Avoid Self-Medication**: Do not rely on over-the-counter antacids for more than 5 consecutive days without specialist review.\n\nIf you experience persistent heartburn, abdominal pain, or nausea, schedule an OPD consultation at Mission Gastrocare, Vadodara.`,
          fbSnippet: `🩺 Health Advisory by Dr. Jitendra Mistry: Everything you need to know about ${query}. Read the full guide on our website!`
        },
        {
          id: 2,
          type: "Social Media & Facebook Flash (Bullet Points & Emojis)",
          category: "Social Media Advisory",
          title: `6 Key Takeaways on ${query} Every Patient Should Know`,
          summary: `Quick, high-impact bulleted health tips formatted for Facebook & Instagram sharing.`,
          content: `Did you know? ${query} is one of the most frequently reported digestive health concerns among patients in Vadodara. Early awareness can prevent long-term GI complications!\n\nHere are 6 Actionable Health Tips by Dr. Jitendra Mistry:\n\n💧 **1. Hydration First**: Drink 2.5 to 3 Liters of warm filtered water daily to protect your stomach lining.\n🥗 **2. Probiotic Boost**: Include fresh curd, buttermilk, and green vegetables in your daily lunch.\n🌙 **3. Early Dinner Rule**: Finish dinner by 8 PM to prevent nighttime acid reflux and heavy bloating.\n🚫 **4. Limit Trigger Foods**: Minimize deep-fried snacks, processed oils, and carbonated beverages.\n🏃‍♂️ **5. Daily Movement**: A 30-minute evening walk aids gastric motility and accelerates digestion.\n🩺 **6. Seek Specialist Advice**: Persistent heartburn or abdominal pain should be evaluated by a super-specialist.\n\nShare this post to spread health awareness with your family and friends!`,
          fbSnippet: `💡 6 Quick Tips on ${query} by Dr. Jitendra Mistry! Protect your gut health today. Tap link to read more.`
        },
        {
          id: 3,
          type: "Preventive Diet & Lifestyle Checklist (Newsletter Digest)",
          category: "Diet & Wellness",
          title: `Diet & Lifestyle Action Plan: Managing ${query}`,
          summary: `Actionable patient wellness checklist ideal for monthly email/WhatsApp newsletter broadcast.`,
          content: `Proper nutrition and lifestyle adjustments serve as your first line of defense against ${query}. At Mission Gastrocare, we believe informed patients achieve the best long-term health outcomes.\n\n**Doctor's Recommended Daily Guidelines:**\n- **Morning Habits**: Start your day with warm water and soaked almonds to alkalize stomach acids.\n- **Dietary Balance**: Emphasize steamed vegetables, lean proteins, lentils, and whole grains while avoiding heavy oily dinners.\n- **Gut Flora Restoral**: Probiotic foods help restore beneficial gut bacteria, aiding nutrient absorption and reducing uncomfortable gas formation.\n\n**When to Seek Specialist OPD Consultation:**\nIf you experience unexplained weight loss, difficulty swallowing, severe upper abdominal pain, or jaundice, consult Dr. Jitendra Mistry at Doctor House, Jetalpur Road, Vadodara for a comprehensive clinical evaluation.`,
          fbSnippet: `🥗 Diet & GI Care: Simple nutrition changes to handle ${query} effectively. By Dr. Jitendra Mistry.`
        }
      ];

      setGeneratedDrafts(drafts);
      setSelectedDraftId(1);
      setEditedTitle(drafts[0].title);
      setEditedContent(drafts[0].content);
    }, 1200);
  };

  const handleSelectDraft = (draft: {
    id: number;
    type: string;
    title: string;
    summary: string;
    content: string;
    category: string;
    fbSnippet: string;
  }) => {
    setSelectedDraftId(draft.id);
    setEditedTitle(draft.title);
    setEditedContent(draft.content);
  };

  const handlePublish = async () => {
    if (!editedTitle.trim()) return;
    const category = generatedDrafts?.find((d) => d.id === selectedDraftId)?.category || 'Gastroenterology';
    const summary = editedContent.slice(0, 140) + '...';

    try {
      const res = await apiRequest<{
        article: {
          id: string;
          title: string;
          summary: string;
          content: string;
          category: string;
          readTime: string;
          publishedToFB: boolean;
          views: number;
          publishedAt: string;
          author?: { name?: string };
        };
      }>('/admin/articles', {
        method: 'POST',
        body: JSON.stringify({
          title: editedTitle.trim(),
          summary,
          content: editedContent.trim(),
          category,
          readTime: '4 min read',
          publishedToFB: postToFB,
          isPublished: true
        })
      });
      const created: PublishedArticle = {
        id: res.article.id,
        title: res.article.title,
        summary: res.article.summary,
        content: res.article.content,
        category: res.article.category,
        date: new Date(res.article.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        readTime: res.article.readTime,
        author: res.article.author?.name || adminUserName,
        publishedToFB: res.article.publishedToFB,
        publishedToBlog: true,
        broadcastNewsletter,
        views: res.article.views
      };
      setArticles((prev) => [created, ...prev]);
      setPublishSuccess(`Post published to Database & Website Blog${postToFB ? ' and Official Facebook Page' : ''}.`);
      if (postToFB) setPreviewFBArticle(created);
      setGeneratedDrafts(null);
      setTopic('');
    } catch (err) {
      setPublishSuccess(err instanceof ApiClientError ? `Publish failed: ${err.message}` : 'Unable to publish article.');
    }
  };

  const handleStartEdit = (art: PublishedArticle) => {
    setActiveTab('newsletter');
    setEditingArticleId(art.id);
    setCreationMode('custom');
    setCustomTitle(art.title);
    setCustomContent(art.content);
    setBroadcastNewsletter(art.broadcastNewsletter);
    const standardCategories = ['Gastroenterology', 'Surgical Innovation & HPB', 'Hepatology & Liver Care', 'Diet & Wellness', 'Hospital News & Camps'];
    if (standardCategories.includes(art.category)) {
      setCustomCategory(art.category);
    } else {
      setCustomCategory('CUSTOM');
      setCustomCategoryInput(art.category);
    }
    setPublishSuccess(`Currently modifying "${art.title}". Make your edits below and click "Update & Save Article".`);
    window.scrollTo({ top: 100, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingArticleId(null);
    setCustomTitle('');
    setCustomContent('');
    setCustomCategory('Gastroenterology');
    setCustomCategoryInput('');
    setPublishSuccess(null);
  };

  const handleDeleteArticle = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"? This will remove it from the website.`)) {
      return;
    }
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    if (isUuid) {
      try {
        await apiRequest(`/admin/articles/${id}`, { method: 'DELETE' });
      } catch (err) {
        setPublishSuccess(err instanceof ApiClientError ? `Delete failed: ${err.message}` : 'Unable to delete article.');
        return;
      }
    }
    setArticles((prev) => prev.filter((a) => a.id !== id));
    setPublishSuccess(`Article "${title}" deleted.`);
    if (editingArticleId === id) {
      handleCancelEdit();
    }
  };

  const handlePublishCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim() || !customContent.trim()) return;

    const finalCategory = customCategory === 'CUSTOM' ? (customCategoryInput.trim() || 'General Health') : customCategory;
    const summary = customContent.trim().slice(0, 140) + '...';
    const readTime = `${Math.max(3, Math.ceil(customContent.split(' ').length / 40))} min read`;

    // Handle EDIT mode update
    if (editingArticleId) {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(editingArticleId);
      if (isUuid) {
        try {
          await apiRequest(`/admin/articles/${editingArticleId}`, {
            method: 'PATCH',
            body: JSON.stringify({
              title: customTitle.trim(),
              summary,
              content: customContent.trim(),
              category: finalCategory,
              readTime,
              publishedToFB: postToFB
            })
          });
        } catch (err) {
          setPublishSuccess(err instanceof ApiClientError ? `Update failed: ${err.message}` : 'Unable to update article.');
          return;
        }
      }
      setArticles((prev) =>
        prev.map((art) =>
          art.id === editingArticleId
            ? { ...art, title: customTitle, content: customContent, summary, category: finalCategory, broadcastNewsletter, readTime }
            : art
        )
      );
      setPublishSuccess(`Article "${customTitle}" updated live on Website Blog.`);
      setEditingArticleId(null);
      setCustomTitle('');
      setCustomContent('');
      return;
    }

    // Handle NEW article creation in DB
    try {
      const res = await apiRequest<{
        article: {
          id: string;
          title: string;
          summary: string;
          content: string;
          category: string;
          readTime: string;
          publishedToFB: boolean;
          views: number;
          publishedAt: string;
          author?: { name?: string };
        };
      }>('/admin/articles', {
        method: 'POST',
        body: JSON.stringify({
          title: customTitle.trim(),
          summary,
          content: customContent.trim(),
          category: finalCategory,
          readTime,
          publishedToFB: postToFB,
          isPublished: true
        })
      });
      const newArticle: PublishedArticle = {
        id: res.article.id,
        title: res.article.title,
        summary: res.article.summary,
        content: res.article.content,
        category: res.article.category,
        date: new Date(res.article.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        readTime: res.article.readTime,
        author: res.article.author?.name || adminUserName,
        publishedToFB: res.article.publishedToFB,
        publishedToBlog: true,
        broadcastNewsletter,
        views: res.article.views
      };
      setArticles((prev) => [newArticle, ...prev]);
      setPublishSuccess(`Custom Article & Newsletter Digest published to Database${postToFB ? ' and Official Facebook Page' : ''}.`);
      if (postToFB) setPreviewFBArticle(newArticle);
      setCustomTitle('');
      setCustomContent('');
    } catch (err) {
      setPublishSuccess(err instanceof ApiClientError ? `Publish failed: ${err.message}` : 'Unable to publish article.');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen relative overflow-hidden bg-[#062522] text-white flex flex-col items-center justify-between px-4 py-10">
        {/* Top Brand Crest */}
        <div className="relative z-10 text-center space-y-2 pt-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shadow-lg">
            <img src="/mgc-logo-icon.png" alt="Mission Gastrocare" className="w-9 h-9 object-contain" />
          </div>
          <p className="text-xs font-medium text-emerald-200/80 pt-1">
            Staff Portal
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            MISSION <span className="text-[#5EEAD4]">GASTROCARE</span>
          </h1>
          <p className="text-xs text-emerald-100/75 max-w-sm mx-auto">
            Access your clinical command center and manage OPD schedules, doctors &amp; patient care.
          </p>
        </div>

        {/* Centered Frosted Glass Login Card */}
        <div className="relative z-10 w-full max-w-md my-8">
          <div className="bg-white/10 border border-white/20 rounded-3xl p-7 sm:p-8 shadow-xl space-y-5">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="admin-login-email" className="sr-only">Account Email / Username</label>
                <div className="relative">
                  <input
                    id="admin-login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (loginError) setLoginError('');
                    }}
                    placeholder="jitlap@gmail.com"
                    className="w-full bg-white/95 text-slate-900 placeholder-slate-400 rounded-full px-5 py-3.5 pr-11 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                  />
                  <Users className="w-4 h-4 text-slate-500 absolute right-4 top-4 pointer-events-none" />
                </div>
              </div>

              <div>
                <label htmlFor="admin-login-password" className="sr-only">Password</label>
                <div className="relative">
                  <input
                    id="admin-login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    className="w-full bg-white/20 border border-white/25 text-white placeholder-emerald-100/70 rounded-full px-5 py-3.5 pr-12 text-sm font-medium focus:outline-none focus:border-[#5EEAD4]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-4 top-3.5 text-emerald-100/80 hover:text-white text-xs font-bold"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {loginError && (
                <p className="text-xs text-rose-300 font-semibold text-center bg-rose-950/50 border border-rose-400/30 rounded-xl py-2 px-3">
                  {loginError}
                </p>
              )}

              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  ref={resetTriggerRef}
                  type="button"
                  onClick={() => setShowResetModal(true)}
                  className="text-[11px] text-emerald-100/80 hover:text-white transition-colors"
                >
                  Forgot Password? <span className="underline font-bold">Reset Info</span>
                </button>

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="px-8 py-3 rounded-full bg-gradient-to-r from-[#10B981] to-[#0D9488] hover:from-[#059669] hover:to-[#0F766E] text-white font-semibold text-xs shadow-lg transition-colors active:scale-95 disabled:opacity-60"
                >
                  {isLoggingIn ? 'Signing In...' : 'Log In'}
                </button>
              </div>
            </form>

            <div className="pt-3 border-t border-white/15 text-center">
              <p className="text-[11px] text-emerald-100/75">
                Protected JWT Session • 5-Min Idle Auto-Lock
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Clinical Trust Stats Strip */}
        <div className="relative z-10 w-full max-w-2xl space-y-6 text-center pb-2">
          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="space-y-1">
              <div className="w-10 h-10 mx-auto rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-[#5EEAD4]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <p className="text-lg sm:text-xl font-bold text-white tabular-nums">15,000+</p>
              <p className="text-xs text-emerald-200/70 font-medium">Endoscopies Done</p>
            </div>
            <div className="space-y-1">
              <div className="w-10 h-10 mx-auto rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-[#5EEAD4]">
                <Users className="w-5 h-5" />
              </div>
              <p className="text-lg sm:text-xl font-bold text-white tabular-nums">18+ Years</p>
              <p className="text-xs text-emerald-200/70 font-medium">GI Excellence</p>
            </div>
            <div className="space-y-1">
              <div className="w-10 h-10 mx-auto rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-[#5EEAD4]">
                <Calendar className="w-5 h-5" />
              </div>
              <p className="text-lg sm:text-xl font-bold text-white tabular-nums">24×7</p>
              <p className="text-xs text-emerald-200/70 font-medium">GI ICU &amp; ER</p>
            </div>
          </div>
          <p className="text-[10px] text-emerald-200/50">
            © 2026 Mission Gastrocare • Institute of Gastroenterology &amp; GI Surgery, Vadodara
          </p>
        </div>

        {/* Password Reset Guidance Modal */}
        {showResetModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-guidance-title"
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => {
              setShowResetModal(false);
              resetTriggerRef.current?.focus();
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0B2E28] border border-[#1C5349] rounded-3xl p-6 max-w-sm w-full space-y-4"
            >
              <h3 id="reset-guidance-title" className="text-base font-bold text-white">Staff Password Reset</h3>
              <p className="text-xs text-emerald-200/80 leading-relaxed">
                Staff cannot reset their own passwords from the browser. Contact your Mission Gastrocare Super Admin to update your account credentials from the Staff &amp; Roles portal.
              </p>
              <button
                ref={resetModalCloseBtnRef}
                type="button"
                onClick={() => {
                  setShowResetModal(false);
                  resetTriggerRef.current?.focus();
                }}
                className="w-full bg-[#10B981] text-[#061815] font-bold py-2.5 rounded-xl text-xs"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Compute live graphical analytics metrics
  const statusCounts = {
    PENDING: appointments.filter((a) => a.status === 'PENDING').length,
    CONFIRMED: appointments.filter((a) => a.status === 'CONFIRMED').length,
    COMPLETED: appointments.filter((a) => a.status === 'COMPLETED').length,
    CANCELLED: appointments.filter((a) => a.status === 'CANCELLED').length
  };
  const totalAptCount = appointments.length || 1;
  const inPersonCount = appointments.filter((a) => a.consultType === 'IN_PERSON').length;
  const onlineCount = appointments.filter((a) => a.consultType === 'ONLINE').length;
  const counterPayCount = appointments.filter((a) => (a.paymentMode ?? 'COUNTER') === 'COUNTER').length;
  const upiPayCount = appointments.filter((a) => a.paymentMode === 'UPI').length;
  const cardPayCount = appointments.filter((a) => a.paymentMode === 'CARD').length;

  return (
    <div className="min-h-screen bg-[#F4F7F9] text-slate-800 flex flex-col lg:flex-row">

      {/* Trackado-Inspired Dark Charcoal Left Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 bg-[#252F38] text-slate-200 flex flex-col justify-between shadow-xl">
        <div className="p-4 space-y-5">
          {/* Brand Logo Header */}
          <div className="flex items-center gap-3 px-2 py-2 border-b border-slate-700/70">
            <div className="w-9 h-9 rounded-xl bg-[#10B981]/20 border border-[#10B981]/40 flex items-center justify-center shrink-0">
              <img src="/mgc-logo-icon.png" alt="Mission Gastrocare" className="w-6 h-6 object-contain" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black tracking-wide text-white truncate">MISSION GASTROCARE</p>
              <p className="text-[10px] text-emerald-400 font-semibold">Clinical Admin Suite</p>
            </div>
          </div>

          {/* Primary Navigation */}
          <nav className="space-y-1">
            {(
              [
                { id: 'overview', label: 'Dashboard & Analytics', icon: LayoutDashboard, color: 'text-pink-400', badge: null },
                {
                  id: 'appointments',
                  label: 'OPD Appointments',
                  icon: Calendar,
                  color: 'text-sky-400',
                  badge: statusCounts.PENDING || null
                },
                {
                  id: 'doctors',
                  label: 'Doctors & Faculty',
                  icon: Users,
                  color: 'text-emerald-400',
                  badge: adminDoctors.length || null
                },
                ...(userRole === 'SUPER_ADMIN'
                  ? [
                      {
                        id: 'staff' as const,
                        label: 'Staff & Roles (RBAC)',
                        icon: ShieldCheck,
                        color: 'text-amber-400',
                        badge: adminUsers.length || null
                      }
                    ]
                  : []),
                {
                  id: 'leaves',
                  label: 'Doctor Leave Tracker',
                  icon: AlertCircle,
                  color: 'text-rose-400',
                  badge: doctorLeaves.length || null
                },
                { id: 'newsletter', label: 'Blog & Newsletter', icon: Sparkles, color: 'text-violet-400', badge: null },
                { id: 'analytics', label: 'Published Articles', icon: BarChart3, color: 'text-teal-400', badge: articles.length },
                ...(userRole === 'SUPER_ADMIN' || userRole === 'RECEPTIONIST'
                  ? [
                      {
                        id: 'reviews' as const,
                        label: 'Patient Reviews',
                        icon: CheckCircle2,
                        color: 'text-amber-400',
                        badge: adminReviews.filter((r) => !r.isVerified).length || null
                      }
                    ]
                  : []),
                { id: 'careers', label: 'Careers & Hiring', icon: Briefcase, color: 'text-orange-400', badge: jobOpenings.length || null }
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <div key={item.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-[#364450] text-white shadow-sm border-l-4 border-[#10B981]'
                        : 'text-slate-300 hover:bg-[#2E3A45] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 shrink-0 ${item.color}`} />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== null && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#1B232A] text-emerald-300">
                        {item.badge}
                      </span>
                    )}
                  </button>

                  {/* Nested Trackado-style Status Tree under OPD Appointments */}
                  {item.id === 'appointments' && isActive && (
                    <div className="ml-6 pl-3 border-l border-slate-600/70 space-y-1 py-1">
                      {(['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setAppointmentStatusFilter(st)}
                          className={`w-full flex items-center justify-between px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                            appointmentStatusFilter === st
                              ? 'text-[#10B981] bg-[#1B232A]'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          <span>{st === 'ALL' ? 'All Bookings' : st}</span>
                          <span className="text-[10px] opacity-80">
                            {st === 'ALL' ? appointments.length : statusCounts[st]}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-700/70 text-[10px] text-slate-400">
          5-Min Idle Auto-Lock Active
        </div>
      </aside>

      {/* Main Content Area: Crisp White Top Bar + Light Executive Canvas */}
      <div className="flex-1 min-w-0 flex flex-col">

        {/* Top White Utility Bar */}
        <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20">
          <div className="relative flex-1 max-w-md min-w-[220px]">
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search patients, booking ref, doctors, or articles..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-3.5 pr-8 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#1D5E54]"
            />
            {globalSearch.trim() && (
              <button
                type="button"
                onClick={() => setGlobalSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Live Global Search Dropdown */}
            {globalSearch.trim().length > 0 && (() => {
              const q = globalSearch.trim().toLowerCase();
              const matchedApts = appointments.filter(
                (a) =>
                  a.bookingRef.toLowerCase().includes(q) ||
                  a.patientName.toLowerCase().includes(q) ||
                  a.phone.includes(q) ||
                  (a.doctorName || '').toLowerCase().includes(q)
              ).slice(0, 4);
              const matchedDocs = adminDoctors.filter(
                (d) => d.name.toLowerCase().includes(q) || d.email.toLowerCase().includes(q) || d.title.toLowerCase().includes(q)
              ).slice(0, 3);
              const matchedUsers = adminUsers.filter(
                (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q)
              ).slice(0, 3);
              const matchedArts = articles.filter(
                (art) => art.title.toLowerCase().includes(q) || art.category.toLowerCase().includes(q)
              ).slice(0, 3);
              const matchedJobs = jobOpenings.filter(
                (j) => j.title.toLowerCase().includes(q) || j.department.toLowerCase().includes(q)
              ).slice(0, 3);
              const hasAny = matchedApts.length + matchedDocs.length + matchedUsers.length + matchedArts.length + matchedJobs.length > 0;

              return (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-40 max-h-80 overflow-y-auto divide-y divide-slate-100 text-xs">
                  {!hasAny ? (
                    <div className="p-3 text-slate-500 text-center">No matching records for &ldquo;{globalSearch}&rdquo;</div>
                  ) : (
                    <>
                      {matchedApts.map((a) => (
                        <button
                          key={`s-apt-${a.id}`}
                          type="button"
                          onClick={() => {
                            setActiveTab('appointments');
                            setAppointmentStatusFilter('ALL');
                            setGlobalSearch('');
                            setHighlightedRecordId(a.id);
                            window.setTimeout(() => {
                              document
                                .querySelector(`[data-admin-record-id="${a.id}"]`)
                                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }, 60);
                          }}
                          className="w-full text-left px-3.5 py-2.5 hover:bg-emerald-50 flex items-center justify-between"
                        >
                          <span><strong className="text-slate-900">{a.patientName}</strong> <span className="text-slate-500">({a.bookingRef})</span></span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">Appointment</span>
                        </button>
                      ))}
                      {matchedDocs.map((d) => (
                        <button
                          key={`s-doc-${d.id}`}
                          type="button"
                          onClick={() => {
                            setActiveTab('doctors');
                            setGlobalSearch('');
                            setHighlightedRecordId(d.id);
                            window.setTimeout(() => {
                              document
                                .querySelector(`[data-admin-record-id="${d.id}"]`)
                                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }, 60);
                          }}
                          className="w-full text-left px-3.5 py-2.5 hover:bg-emerald-50 flex items-center justify-between"
                        >
                          <span><strong className="text-slate-900">{d.name}</strong> <span className="text-slate-500">({d.roomNumber})</span></span>
                          <span className="text-[10px] font-bold text-sky-700 bg-sky-100 px-2 py-0.5 rounded">Doctor</span>
                        </button>
                      ))}
                      {userRole === 'SUPER_ADMIN' && matchedUsers.map((u) => (
                        <button
                          key={`s-usr-${u.id}`}
                          type="button"
                          onClick={() => {
                            setActiveTab('staff');
                            setGlobalSearch('');
                            setHighlightedRecordId(u.id);
                            window.setTimeout(() => {
                              document
                                .querySelector(`[data-admin-record-id="${u.id}"]`)
                                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }, 60);
                          }}
                          className="w-full text-left px-3.5 py-2.5 hover:bg-emerald-50 flex items-center justify-between"
                        >
                          <span><strong className="text-slate-900">{u.name}</strong> <span className="text-slate-500">({u.role})</span></span>
                          <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">Staff</span>
                        </button>
                      ))}
                      {matchedArts.map((art) => (
                        <button
                          key={`s-art-${art.id}`}
                          type="button"
                          onClick={() => {
                            setActiveTab('analytics');
                            setGlobalSearch('');
                            setHighlightedRecordId(art.id);
                            window.setTimeout(() => {
                              document
                                .querySelector(`[data-admin-record-id="${art.id}"]`)
                                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }, 60);
                          }}
                          className="w-full text-left px-3.5 py-2.5 hover:bg-emerald-50 flex items-center justify-between"
                        >
                          <span className="truncate pr-2 font-bold text-slate-900">{art.title}</span>
                          <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded shrink-0">Article</span>
                        </button>
                      ))}
                      {matchedJobs.map((j) => (
                        <button
                          key={`s-job-${j.id}`}
                          type="button"
                          onClick={() => {
                            setActiveTab('careers');
                            setGlobalSearch('');
                            setHighlightedRecordId(j.id);
                            window.setTimeout(() => {
                              document
                                .querySelector(`[data-admin-record-id="${j.id}"]`)
                                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }, 60);
                          }}
                          className="w-full text-left px-3.5 py-2.5 hover:bg-emerald-50 flex items-center justify-between"
                        >
                          <span><strong className="text-slate-900">{j.title}</strong> <span className="text-slate-500">({j.department})</span></span>
                          <span className="text-[10px] font-bold text-orange-700 bg-orange-100 px-2 py-0.5 rounded">Career</span>
                        </button>
                      ))}
                    </>
                  )}
                </div>
              );
            })()}
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-extrabold text-slate-800">{adminUserName}</p>
              <p className="text-[10px] font-semibold text-emerald-700 uppercase">
                {userRole === 'SUPER_ADMIN'
                  ? 'Super Admin / Director'
                  : userRole === 'DOCTOR'
                  ? 'Consultant Doctor'
                  : 'Reception / Staff'}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock Studio</span>
            </button>
          </div>
        </header>

        <div className="p-6 lg:p-8 space-y-6 flex-1">

          {/* Success / Action Alert */}
          {publishSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-900 text-xs flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-semibold">{publishSuccess}</span>
              </div>
              <button
                onClick={() => setPublishSuccess(null)}
                className="text-xs bg-emerald-100 hover:bg-emerald-200 text-emerald-800 px-2.5 py-1 rounded-lg font-bold"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Active Module Screen */}
          <div className="w-full space-y-6">

            {/* TAB 0: Dashboard & Graphical Analytics Hub */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                    <p className="text-xs font-semibold text-slate-500">Total OPD Bookings</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                      {appointmentsLoaded && !appointmentsError ? appointments.length : '—'}
                    </p>
                    <p className="text-xs text-emerald-700 mt-1 font-medium">
                      {appointmentsLoaded && !appointmentsError
                        ? `${statusCounts.PENDING} pending • ${statusCounts.CONFIRMED} confirmed`
                        : appointmentsError
                          ? 'Unavailable — retry in Queue'
                          : 'Loading bookings...'}
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                    <p className="text-xs font-semibold text-slate-500">Completed Visits</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                      {appointmentsLoaded && !appointmentsError ? statusCounts.COMPLETED : '—'}
                    </p>
                    <p className="text-xs text-sky-700 mt-1 font-medium">
                      {appointmentsLoaded && !appointmentsError
                        ? `${Math.round((statusCounts.COMPLETED / totalAptCount) * 100)}% completion rate`
                        : appointmentsError
                          ? 'Metrics unavailable'
                          : 'Loading metrics...'}
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                    <p className="text-xs font-semibold text-slate-500">Local Browser Articles</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{articles.length}</p>
                    <p className="text-xs text-indigo-700 mt-1 font-medium">
                      Stored in this browser (server posts separate)
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                    <p className="text-xs font-semibold text-slate-500">Active Doctors &amp; Jobs</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                      {adminDoctors.filter((d) => d.isActive).length} / {jobOpenings.filter((j) => j.isActive).length}
                    </p>
                    <p className="text-xs text-amber-700 mt-1 font-medium">Doctors active • Open roles</p>
                  </div>
                </div>

                {/* Live Graphical Analytics Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Chart 1: SVG Donut Chart — OPD Status Breakdown */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-extrabold text-slate-900">OPD Appointment Status Distribution</h3>
                      <span className="text-[11px] font-semibold text-slate-500">Live Supabase Data</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center gap-6">
                      <svg viewBox="0 0 120 120" className="w-36 h-36 shrink-0 -rotate-90">
                        <circle cx="60" cy="60" r="46" fill="none" stroke="#E2E8F0" strokeWidth="16" />
                        {(() => {
                          const circ = 2 * Math.PI * 46;
                          const segs = [
                            { count: statusCounts.CONFIRMED, color: '#10B981' },
                            { count: statusCounts.PENDING, color: '#F59E0B' },
                            { count: statusCounts.COMPLETED, color: '#0EA5E9' },
                            { count: statusCounts.CANCELLED, color: '#F43F5E' }
                          ];
                          let offset = 0;
                          return segs.map((seg, i) => {
                            const len = appointments.length ? (seg.count / appointments.length) * circ : 0;
                            const el = (
                              <circle
                                key={i}
                                cx="60"
                                cy="60"
                                r="46"
                                fill="none"
                                stroke={seg.color}
                                strokeWidth="16"
                                strokeDasharray={`${len} ${circ}`}
                                strokeDashoffset={-offset}
                              />
                            );
                            offset += len;
                            return el;
                          });
                        })()}
                      </svg>
                      <div className="flex-1 w-full space-y-2 text-xs">
                        {[
                          { label: 'Confirmed', count: statusCounts.CONFIRMED, dot: 'bg-emerald-500' },
                          { label: 'Pending', count: statusCounts.PENDING, dot: 'bg-amber-500' },
                          { label: 'Completed', count: statusCounts.COMPLETED, dot: 'bg-sky-500' },
                          { label: 'Cancelled', count: statusCounts.CANCELLED, dot: 'bg-rose-500' }
                        ].map((item) => (
                          <div key={item.label} className="flex items-center justify-between">
                            <span className="flex items-center gap-2 font-semibold text-slate-700">
                              <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
                              {item.label}
                            </span>
                            <span className="font-bold text-slate-900">
                              {item.count} ({appointments.length ? Math.round((item.count / appointments.length) * 100) : 0}%)
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Chart 2: Horizontal Bar Breakdown — Consult Mode & Payment Mode */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-extrabold text-slate-900">Consultation &amp; Payment Channels</h3>
                      <span className="text-[11px] font-semibold text-slate-500">Live Mix</span>
                    </div>
                    <div className="space-y-3 text-xs">
                      {[
                        { label: 'In-Hospital OPD Visits', val: inPersonCount, total: totalAptCount, bar: 'bg-[#1D5E54]' },
                        { label: 'Online Teleconsultations', val: onlineCount, total: totalAptCount, bar: 'bg-sky-500' },
                        { label: 'Counter Payment Selected', val: counterPayCount, total: totalAptCount, bar: 'bg-amber-500' },
                        { label: 'UPI / Card Selected', val: upiPayCount + cardPayCount, total: totalAptCount, bar: 'bg-emerald-500' }
                      ].map((row) => {
                        const pct = appointments.length ? Math.round((row.val / row.total) * 100) : 0;
                        return (
                          <div key={row.label} className="space-y-1">
                            <div className="flex justify-between font-semibold text-slate-700">
                              <span>{row.label}</span>
                              <span className="text-slate-900 font-bold">{row.val} ({pct}%)</span>
                            </div>
                            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                              <div className={`h-full ${row.bar} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Quick Module Launcher Tiles */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    {
                      tab: 'appointments' as AdminTab,
                      title: 'OPD Appointments Queue',
                      desc: 'View live patient bookings from Supabase, filter by status, and confirm, complete, or cancel slots.',
                      icon: Calendar,
                      cta: 'Open Appointments Queue'
                    },
                    {
                      tab: 'doctors' as AdminTab,
                      title: 'Doctors & Faculty Roster',
                      desc: 'View all hospital doctors in Supabase, onboard newly joined specialists, and manage active status.',
                      icon: Users,
                      cta: 'Open Doctor Onboarding'
                    },
                    ...(userRole === 'SUPER_ADMIN'
                      ? [
                          {
                            tab: 'staff' as AdminTab,
                            title: 'Staff & Role Access (RBAC)',
                            desc: 'Add Receptionist / HR / Admin staff, assign roles, and protect primary Super Admin accounts.',
                            icon: ShieldCheck,
                            cta: 'Manage Staff & Roles'
                          }
                        ]
                      : []),
                    {
                      tab: 'leaves' as AdminTab,
                      title: 'Doctor Leave Tracker',
                      desc: 'Schedule doctor leaves or conference dates to automatically block OPD slot bookings.',
                      icon: AlertCircle,
                      cta: 'Open Leave Tracker'
                    },
                    {
                      tab: 'newsletter' as AdminTab,
                      title: 'Blog & Newsletter Studio',
                      desc: 'Draft clinical articles with AI Assistant or write custom posts and broadcast to patients.',
                      icon: Sparkles,
                      cta: 'Open Writing Studio'
                    },
                    {
                      tab: 'analytics' as AdminTab,
                      title: 'Articles & Engagement Analytics',
                      desc: 'Manage live health articles, edit or remove posts, preview Facebook shares, and prepare newsletter broadcasts.',
                      icon: BarChart3,
                      cta: 'Open Articles & Analytics'
                    },
                    {
                      tab: 'careers' as AdminTab,
                      title: 'Careers & Hiring Desk',
                      desc: 'Create, edit, open/close, and delete hospital job vacancies synced with /careers.',
                      icon: Briefcase,
                      cta: 'Open Careers CRUD'
                    }
                  ].map((tile) => {
                    const TileIcon = tile.icon;
                    return (
                      <button
                        key={tile.tab}
                        type="button"
                        onClick={() => setActiveTab(tile.tab)}
                        className="text-left bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#10B981] rounded-xl p-5 space-y-3 transition-all shadow-xs group"
                      >
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-[#1D5E54] flex items-center justify-center">
                          <TileIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-[#1D5E54] transition-colors">
                            {tile.title}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed">{tile.desc}</p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D5E54] pt-1">
                          <span>{tile.cta}</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 1: Live OPD Appointments Queue (Supabase) */}
            {activeTab === 'appointments' && (
            <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-5 h-5 text-emerald-400" />
                  <h2 className="text-base sm:text-lg font-extrabold text-white">Live OPD Appointments Queue (Supabase)</h2>
                  <span className="text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2.5 py-0.5 rounded-full">
                    {appointments.length} Total
                  </span>
                </div>
                <button
                  type="button"
                  onClick={fetchAdminAppointments}
                  disabled={appointmentsLoading}
                  className="text-xs font-bold px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-emerald-500/50 flex items-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${appointmentsLoading ? 'animate-spin' : ''}`} />
                  <span>Refresh Queue</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {(['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const).map((statusOpt) => (
                    <button
                      key={statusOpt}
                      type="button"
                      onClick={() => setAppointmentStatusFilter(statusOpt)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-colors ${
                        appointmentStatusFilter === statusOpt
                          ? 'bg-[#10B981] text-slate-950 border-[#10B981]'
                          : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      {statusOpt}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {([
                    { id: 'UPCOMING', label: 'Today & Upcoming' },
                    { id: 'PAST', label: 'Past / History' },
                    { id: 'ALL', label: 'All Dates' }
                  ] as const).map((scope) => (
                    <button
                      key={scope.id}
                      type="button"
                      onClick={() => setAppointmentDateScope(scope.id)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition-colors ${
                        appointmentDateScope === scope.id
                          ? 'bg-sky-500/20 text-sky-300 border-sky-400/50'
                          : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {scope.label}
                    </button>
                  ))}
                </div>
              </div>

          {appointmentsError && (
            <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 flex items-center justify-between gap-3">
              <span>{appointmentsError}</span>
              <button
                type="button"
                onClick={fetchAdminAppointments}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold shrink-0"
              >
                Retry
              </button>
            </div>
          )}
          {(() => {
            const todayIst = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
            const q = globalSearch.trim().toLowerCase();
            const filteredAppointments = appointments
              .filter((a) => {
                const aptDate = a.opdDate.slice(0, 10);
                if (appointmentDateScope === 'UPCOMING') return aptDate >= todayIst;
                if (appointmentDateScope === 'PAST') return aptDate < todayIst;
                return true;
              })
              .filter((a) => appointmentStatusFilter === 'ALL' || a.status === appointmentStatusFilter)
              .filter((a) => {
                if (!q) return true;
                return (
                  a.bookingRef.toLowerCase().includes(q) ||
                  a.patientName.toLowerCase().includes(q) ||
                  a.phone.includes(q) ||
                  (a.doctorName || '').toLowerCase().includes(q)
                );
              });
            return filteredAppointments.length === 0 ? (
              appointmentsLoading ? (
                <TableRowsSkeleton rows={5} dark />
              ) : (
                <p className="text-xs text-slate-400 py-4 text-center">
                  No OPD appointments match this filter.
                </p>
              )
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-200">
                  <thead className="text-[11px] uppercase text-slate-400 border-b border-slate-700">
                    <tr>
                      <th className="py-2.5 pr-4">Ref</th>
                      <th className="py-2.5 pr-4">Patient</th>
                      <th className="py-2.5 pr-4">Date &amp; Slot</th>
                      <th className="py-2.5 pr-4">Mode</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/60">
                    {filteredAppointments.map((apt) => (
                    <tr
                      key={apt.id}
                      data-admin-record-id={apt.id}
                      className={highlightedRecordId === apt.id ? 'bg-emerald-950/60 ring-1 ring-emerald-400/60' : 'hover:bg-slate-900/40'}
                    >
                      <td className="py-3 pr-4 font-mono font-bold text-emerald-300">{apt.bookingRef}</td>
                      <td className="py-3 pr-4">
                        <div className="font-bold text-white">{apt.patientName}</div>
                        <div className="text-[11px] text-slate-400">{apt.phone}</div>
                      </td>
                      <td className="py-3 pr-4">
                        <div>{apt.opdDate.slice(0, 10)}</div>
                        <div className="text-[11px] text-slate-400">{apt.slotTime}</div>
                      </td>
                      <td className="py-3 pr-4">
                        <div>{apt.consultType === 'IN_PERSON' ? 'In-Hospital' : 'Online'}</div>
                        <div className="text-[11px] text-slate-400">
                          Pay: {apt.paymentMode ?? 'COUNTER'}
                          {apt.source ? ` • ${apt.source}` : ''}
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            apt.status === 'CONFIRMED'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : apt.status === 'COMPLETED'
                              ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                              : apt.status === 'CANCELLED'
                              ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                              : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          }`}
                        >
                          {apt.status}
                        </span>
                      </td>
                      <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                        {apt.status === 'PENDING' && (() => {
                          const isPastDate = apt.opdDate.slice(0, 10) < todayIst;
                          return (
                            <>
                              {!isPastDate ? (
                                <button
                                  type="button"
                                  disabled={updatingAppointmentIds.has(apt.id)}
                                  onClick={() => handleAppointmentStatusChange(apt.id, 'CONFIRMED')}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold disabled:opacity-50"
                                >
                                  Confirm
                                </button>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-slate-700/70 text-slate-300 text-[10px] font-semibold">
                                  Past Date
                                </span>
                              )}
                              <button
                                type="button"
                                disabled={updatingAppointmentIds.has(apt.id)}
                                onClick={() => handleAppointmentStatusChange(apt.id, 'CANCELLED')}
                                className="px-2.5 py-1 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white text-[11px] font-bold disabled:opacity-50"
                              >
                                Cancel
                              </button>
                            </>
                          );
                        })()}
                        {apt.status === 'CONFIRMED' && (
                          <>
                            <button
                              type="button"
                              disabled={updatingAppointmentIds.has(apt.id)}
                              onClick={() => handleAppointmentStatusChange(apt.id, 'COMPLETED')}
                              className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold disabled:opacity-50"
                            >
                              Complete
                            </button>
                            <button
                              type="button"
                              disabled={updatingAppointmentIds.has(apt.id)}
                              onClick={() => handleAppointmentStatusChange(apt.id, 'CANCELLED')}
                              className="px-2.5 py-1 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white text-[11px] font-bold disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {apt.status === 'COMPLETED' && (
                          <span className="text-[11px] font-bold text-sky-300">Visit Completed ✓</span>
                        )}
                        {apt.status === 'CANCELLED' && (
                          <span className="text-[11px] font-bold text-slate-400">Slot Reopened</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            );
          })()}
            </div>
            )}

            {/* TAB: Doctors & Faculty Roster + Onboarding */}
            {activeTab === 'doctors' && (
              <div className="space-y-6">
                {userRole === 'SUPER_ADMIN' && (
                <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
                    <div className="flex items-center gap-2 text-white">
                      <Users className="w-5 h-5 text-emerald-400" />
                      <h2 className="text-lg font-black">Onboard Newly Joined Doctor</h2>
                    </div>
                    <span className="text-[11px] text-emerald-300 font-semibold">Creates User + Doctor in Supabase</span>
                  </div>

                  <form onSubmit={handleOnboardDoctor} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Doctor Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Dr. Ananya Sharma"
                        value={docNameInput}
                        onChange={(e) => setDocNameInput(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Portal Login Email *</label>
                      <input
                        type="email"
                        required
                        placeholder="doctor@missiongastrocare.com"
                        value={docEmailInput}
                        onChange={(e) => setDocEmailInput(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Temp Password (min 12 chars) *</label>
                      <input
                        type="password"
                        required
                        minLength={12}
                        placeholder="StrongPass123!"
                        value={docPasswordInput}
                        onChange={(e) => setDocPasswordInput(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Designation / Title *</label>
                      <input
                        type="text"
                        required
                        value={docTitleInput}
                        onChange={(e) => setDocTitleInput(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Qualifications *</label>
                      <input
                        type="text"
                        required
                        value={docQualInput}
                        onChange={(e) => setDocQualInput(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">OPD Fee (₹)</label>
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={docFeeInput}
                          onChange={(e) => setDocFeeInput(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Room</label>
                        <input
                          type="text"
                          value={docRoomInput}
                          onChange={(e) => setDocRoomInput(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3 flex items-center justify-between gap-3 pt-1">
                      {doctorFeedback ? (
                        <span className="text-xs font-semibold text-emerald-300">{doctorFeedback}</span>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          New doctors receive default 15-min OPD slots (3:00 PM – 6:00 PM) and join the staff &amp; leave roster (public bookings remain with Dr. Jitendra Mistry).
                        </span>
                      )}
                      <button
                        type="submit"
                        disabled={isSavingDoctor}
                        className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-slate-950 font-black text-xs flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{isSavingDoctor ? 'Onboarding...' : 'Onboard Doctor'}</span>
                      </button>
                    </div>
                  </form>
                </div>
                )}

                <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-white">Hospital Doctors Directory ({adminDoctors.length})</h3>
                    {doctorsDirectoryError && (
                      <button
                        type="button"
                        onClick={() => void fetchAdminDoctors()}
                        className="px-3 py-1 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                      >
                        Retry
                      </button>
                    )}
                  </div>
                  {doctorsDirectoryError ? (
                    <p className="text-xs text-rose-300 py-4 text-center">{doctorsDirectoryError}</p>
                  ) : adminDoctors.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">No doctors loaded from Supabase.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-200">
                        <thead className="text-[11px] uppercase text-slate-400 border-b border-slate-700">
                          <tr>
                            <th className="py-2.5 pr-4">Doctor</th>
                            <th className="py-2.5 pr-4">Designation</th>
                            <th className="py-2.5 pr-4">Room / Fee</th>
                            <th className="py-2.5 pr-4">Bookings</th>
                            <th className="py-2.5 pr-4">Status</th>
                            <th className="py-2.5 text-right">Manage</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700/60">
                          {adminDoctors.map((doc) => (
                            <tr
                              key={doc.id}
                              data-admin-record-id={doc.id}
                              className={highlightedRecordId === doc.id ? 'bg-emerald-950/60 ring-1 ring-emerald-400/60' : 'hover:bg-slate-900/40'}
                            >
                              <td className="py-3 pr-4">
                                <div className="font-bold text-white">{doc.name}</div>
                                <div className="text-[11px] text-slate-400">{doc.email}</div>
                              </td>
                              <td className="py-3 pr-4">
                                <div>{doc.title}</div>
                                <div className="text-[11px] text-slate-400">{doc.qualification}</div>
                              </td>
                              <td className="py-3 pr-4">
                                <div>{doc.roomNumber}</div>
                                <div className="text-[11px] text-emerald-300 font-bold">₹{doc.opdFee}</div>
                              </td>
                              <td className="py-3 pr-4 font-bold">{doc.appointmentCount}</td>
                              <td className="py-3 pr-4">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                    doc.isActive
                                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                      : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                                  }`}
                                >
                                  {doc.isActive ? 'ACTIVE' : 'INACTIVE'}
                                </span>
                              </td>
                              <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                                {doc.userId === currentUserId || doc.role === 'SUPER_ADMIN' ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-950/70 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                                    <Lock className="w-3 h-3" />
                                    <span>Protected Admin</span>
                                  </span>
                                ) : userRole !== 'SUPER_ADMIN' ? (
                                  <span className="text-[11px] text-slate-400 font-semibold">View Only</span>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleToggleDoctorStatus(doc)}
                                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-700 border border-slate-600 text-[11px] font-bold"
                                    >
                                      {doc.isActive ? 'Deactivate' : 'Activate'}
                                    </button>
                                    {!doc.isActive && (
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteDoctor(doc)}
                                        className="px-2.5 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40 text-[11px] font-bold"
                                      >
                                        Remove
                                      </button>
                                    )}
                                  </>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: Staff & Roles (RBAC) */}
            {activeTab === 'staff' && userRole === 'SUPER_ADMIN' && (
              <div className="space-y-6">
                <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
                    <div className="flex items-center gap-2 text-white">
                      <ShieldCheck className="w-5 h-5 text-emerald-400" />
                      <h2 className="text-lg font-black">Add Staff Account &amp; Assign Role</h2>
                    </div>
                    <span className="text-[11px] text-emerald-300 font-semibold">SUPER_ADMIN Protected</span>
                  </div>

                  <form onSubmit={handleCreateStaffUser} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Staff Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Priya Desk / HR"
                        value={staffNameInput}
                        onChange={(e) => setStaffNameInput(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Login Email *</label>
                      <input
                        type="email"
                        required
                        placeholder="reception@missiongastrocare.com"
                        value={staffEmailInput}
                        onChange={(e) => setStaffEmailInput(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Password (min 12 chars) *</label>
                      <input
                        type="password"
                        required
                        minLength={12}
                        placeholder="StrongStaffPass123!"
                        value={staffPasswordInput}
                        onChange={(e) => setStaffPasswordInput(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Assigned Role *</label>
                      <select
                        value={staffRoleInput}
                        onChange={(e) => setStaffRoleInput(e.target.value as 'RECEPTIONIST' | 'SUPER_ADMIN')}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      >
                        <option value="RECEPTIONIST">RECEPTIONIST (OPD, Leaves, Careers)</option>
                        <option value="SUPER_ADMIN">SUPER_ADMIN (Full Hospital Control)</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2 lg:col-span-4 flex items-center justify-between gap-3 pt-1">
                      {staffFeedback ? (
                        <span className="text-xs font-semibold text-emerald-300">{staffFeedback}</span>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          Last-Super-Admin Lockout Guard is enforced on both server and UI.
                        </span>
                      )}
                      <button
                        type="submit"
                        disabled={isSavingStaff}
                        className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-slate-950 font-black text-xs flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{isSavingStaff ? 'Creating...' : 'Create Staff Account'}</span>
                      </button>
                    </div>
                  </form>
                </div>

                <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-white">Staff &amp; Role Access Directory ({adminUsers.length})</h3>
                    {staffDirectoryError && (
                      <button
                        type="button"
                        onClick={() => void fetchAdminUsers()}
                        className="px-3 py-1 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                      >
                        Retry
                      </button>
                    )}
                  </div>
                  {staffDirectoryError ? (
                    <p className="text-xs text-rose-300 py-4 text-center">{staffDirectoryError}</p>
                  ) : adminUsers.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">
                      Staff directory is visible to Super Admin accounts only.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-200">
                        <thead className="text-[11px] uppercase text-slate-400 border-b border-slate-700">
                          <tr>
                            <th className="py-2.5 pr-4">Name &amp; Email</th>
                            <th className="py-2.5 pr-4">Role</th>
                            <th className="py-2.5 pr-4">Status</th>
                            <th className="py-2.5 text-right">Access Control</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700/60">
                          {(() => {
                            const activeSuperAdmins = adminUsers.filter(
                              (x) => x.role === 'SUPER_ADMIN' && x.isActive
                            ).length;
                            return adminUsers.map((u) => {
                              const isSelf = u.id === currentUserId;
                              const isProtectedLastAdmin =
                                u.role === 'SUPER_ADMIN' && u.isActive && activeSuperAdmins <= 1;
                              return (
                              <tr
                                key={u.id}
                                data-admin-record-id={u.id}
                                className={highlightedRecordId === u.id ? 'bg-emerald-950/60 ring-1 ring-emerald-400/60' : 'hover:bg-slate-900/40'}
                              >
                                <td className="py-3 pr-4">
                                  <div className="font-bold text-white">
                                    {u.name} {isSelf && <span className="text-[10px] text-emerald-400">(You)</span>}
                                  </div>
                                  <div className="text-[11px] text-slate-400">{u.email}</div>
                                </td>
                                <td className="py-3 pr-4">
                                  <select
                                    value={u.role}
                                    disabled={isSelf || isProtectedLastAdmin}
                                    onChange={(e) => handleUpdateUserRole(u, e.target.value as AdminStaffUser['role'])}
                                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-emerald-300 disabled:opacity-60"
                                  >
                                    <option value="RECEPTIONIST">RECEPTIONIST</option>
                                    <option value="DOCTOR">DOCTOR</option>
                                    <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                                  </select>
                                </td>
                                <td className="py-3 pr-4">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                      u.isActive
                                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                        : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                                    }`}
                                  >
                                    {u.isActive ? 'ACTIVE' : 'INACTIVE'}
                                  </span>
                                </td>
                                <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                                  {isSelf || isProtectedLastAdmin ? (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-950/70 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                                      <Lock className="w-3 h-3" />
                                      <span>Protected Admin</span>
                                    </span>
                                  ) : (
                                    <>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            resetDraftVersionRef.current += 1;
                                            setResetPassUser(u);
                                            setResetPassValue('');
                                          }}
                                        className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-700 border border-slate-600 text-[11px] font-bold text-amber-300"
                                      >
                                        Reset Password
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleToggleUserStatus(u)}
                                        className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-700 border border-slate-600 text-[11px] font-bold"
                                      >
                                        {u.isActive ? 'Deactivate' : 'Activate'}
                                      </button>
                                      {!u.isActive && (
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteUser(u)}
                                          className="px-2.5 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40 text-[11px] font-bold"
                                        >
                                          Delete
                                        </button>
                                      )}
                                    </>
                                  )}
                                </td>
                              </tr>
                            );
                          });
                          })()}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {resetPassUser && (
                    <form
                      onSubmit={handleResetStaffPassword}
                      className="mt-4 p-4 rounded-2xl bg-slate-900/90 border border-amber-500/40 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
                    >
                      <span className="text-xs font-bold text-amber-300 shrink-0">
                        Reset password for {resetPassUser.name}:
                      </span>
                      <input
                        type="password"
                        required
                        minLength={12}
                        maxLength={72}
                        placeholder="New 12+ character password"
                        disabled={isResettingPass}
                        value={resetPassValue}
                        onChange={(e) => {
                          resetDraftVersionRef.current += 1;
                          setResetPassValue(e.target.value);
                        }}
                        className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white disabled:opacity-60"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          disabled={isResettingPass}
                          className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold disabled:opacity-60"
                        >
                          {isResettingPass ? 'Saving...' : 'Save Password'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            resetDraftVersionRef.current += 1;
                            setResetPassUser(null);
                            setResetPassValue('');
                          }}
                          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: Article & Newsletter Creation Studio (Isolated from Analytics) */}
            {activeTab === 'newsletter' && (
            <div className="space-y-6">
            <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl relative overflow-hidden">
              
              {/* Creation Mode Tabs: AI Assistant vs Write Custom */}
              <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCreationMode('ai')}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
                      creationMode === 'ai'
                        ? 'bg-[#10B981] text-slate-950 shadow-md'
                        : 'bg-slate-900 text-slate-400 border border-slate-700 hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate with AI Assistant</span>
                  </button>

                  <button
                    onClick={() => setCreationMode('custom')}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
                      creationMode === 'custom'
                        ? 'bg-[#10B981] text-slate-950 shadow-md'
                        : 'bg-slate-900 text-slate-400 border border-slate-700 hover:text-white'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Write Custom Post from Scratch</span>
                  </button>
                </div>

                <a
                  href={OFFICIAL_FB_PAGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-600/15 border border-blue-500/30 text-[11px] font-bold text-blue-300 hover:bg-blue-600/25 transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <Facebook className="w-3 h-3" />
                  <span>Open Facebook Page</span>
                </a>
              </div>

              {/* MODE A: AI Post Assistant */}
              {creationMode === 'ai' && (
                <div className="space-y-6">
                  {/* Topic Input */}
                  <div className="space-y-3">
                    <label className="block text-xs font-semibold text-slate-300">
                      What health topic or patient tip would you like to share?
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="e.g. Acidity in Monsoons, Fatty Liver Tips, ERCP Care..."
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#10B981] pr-36"
                      />
                      <button
                        onClick={() => generateAIDrafts()}
                        disabled={isGenerating || !topic.trim()}
                        className="absolute right-2 top-2 bg-[#10B981] hover:bg-[#059669] disabled:opacity-50 text-slate-950 font-black px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md"
                      >
                        {isGenerating ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Creating...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Create Drafts</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Quick Prompt Chips */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-semibold text-slate-400">Quick Doctor Topic Suggestions:</span>
                    <div className="flex flex-wrap gap-2">
                      {quickPrompts.map((p, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setTopic(p);
                            generateAIDrafts(p);
                          }}
                          className="text-xs bg-slate-900 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 px-3 py-1.5 rounded-xl transition-all"
                        >
                          + {p}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* MODE B: Write Custom Post / Newsletter from Scratch */}
              {creationMode === 'custom' && (
                <form onSubmit={handlePublishCustom} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      Article / Newsletter Headline
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 5 Important Digestive Health Tips for Monsoons"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#10B981]"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-300">
                      Category
                    </label>
                    <select
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#10B981]"
                    >
                      <option value="Gastroenterology">Gastroenterology</option>
                      <option value="Surgical Innovation & HPB">Surgical Innovation &amp; HPB</option>
                      <option value="Hepatology & Liver Care">Hepatology &amp; Liver Care</option>
                      <option value="Diet & Wellness">Diet &amp; Wellness</option>
                      <option value="Hospital News & Camps">Hospital News &amp; Camps</option>
                      <option value="CUSTOM">✍️ + Write Custom Category...</option>
                    </select>

                    {customCategory === 'CUSTOM' && (
                      <input
                        type="text"
                        required
                        placeholder="Type your custom category (e.g. Endoscopy Care, Laparoscopy, Paediatric GI)..."
                        value={customCategoryInput}
                        onChange={(e) => setCustomCategoryInput(e.target.value)}
                        className="w-full bg-slate-950 border border-emerald-500/50 rounded-2xl px-4 py-3 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-[#10B981] animate-in fade-in duration-200"
                      />
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-slate-300">
                        Full Article Body Content
                      </label>
                      <span className="text-[11px] text-emerald-400 font-semibold">
                        Word Count: {customContent.trim() ? customContent.trim().split(/\s+/).length : 0} words
                      </span>
                    </div>
                    <textarea
                      rows={10}
                      required
                      placeholder="Write your custom article, medical advisory, or patient newsletter here..."
                      value={customContent}
                      onChange={(e) => setCustomContent(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-2xl p-4 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#10B981] leading-relaxed font-sans"
                    />
                  </div>

                  {/* Publishing Destinations Checkboxes */}
                  <div className="bg-slate-900 p-4 rounded-2xl space-y-2 border border-slate-700 text-xs">
                    <span className="block text-xs font-semibold text-emerald-400 mb-2">
                      Where would you like to publish this post?
                    </span>
                    <label className="flex items-center gap-2 text-slate-200 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={true}
                        disabled
                        className="w-4 h-4 rounded text-emerald-500 accent-emerald-500"
                      />
                      <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Website Blog &amp; Media Hub (`gastrocare.com/media`)</span>
                    </label>

                    <label className="flex items-center gap-2 text-slate-200 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={postToFB}
                        onChange={(e) => setPostToFB(e.target.checked)}
                        className="w-4 h-4 rounded text-emerald-500 accent-emerald-500"
                      />
                      <Facebook className="w-3.5 h-3.5 text-blue-400" />
                      <span>Cross-Post to Official Facebook Page (`facebook.com/missiongastrocare`)</span>
                    </label>

                    <label className="flex items-center gap-2 text-slate-200 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={broadcastNewsletter}
                        onChange={(e) => setBroadcastNewsletter(e.target.checked)}
                        className="w-4 h-4 rounded text-emerald-500 accent-emerald-500"
                      />
                      <Send className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Save as Newsletter Draft (external email delivery integration pending)</span>
                    </label>
                  </div>

                  {/* Submit / Update Button */}
                  <div className="flex gap-3">
                    {editingArticleId && (
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="w-1/3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-3.5 rounded-xl text-xs"
                      >
                        Cancel Editing
                      </button>
                    )}
                    <button
                      type="submit"
                      className={`${editingArticleId ? 'w-2/3' : 'w-full'} bg-[#10B981] hover:bg-[#059669] text-slate-950 font-black py-3.5 rounded-xl transition-all shadow-xl text-sm flex items-center justify-center gap-2`}
                    >
                      <Send className="w-4 h-4" />
                      <span>
                        {editingArticleId
                          ? 'Update & Save Article'
                          : broadcastNewsletter
                            ? 'Publish Article & Save Newsletter Draft'
                            : 'Publish Article'}
                      </span>
                    </button>
                  </div>
                </form>
              )}

              {/* Generated 3 Draft Options */}
              {generatedDrafts && (
                <div className="space-y-4 pt-4 border-t border-slate-700/80">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-slate-300">
                      Select Your Preferred Draft Option
                    </h3>
                    <span className="text-[11px] text-emerald-400 font-semibold">3 AI Options Ready</span>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {generatedDrafts.map((draft) => {
                      const isSelected = selectedDraftId === draft.id;
                      return (
                        <div
                          key={draft.id}
                          onClick={() => handleSelectDraft(draft)}
                          className={`cursor-pointer border rounded-2xl p-4 transition-all space-y-2 ${
                            isSelected
                              ? 'bg-emerald-950/40 border-[#10B981] shadow-lg ring-1 ring-[#10B981]'
                              : 'bg-slate-900/60 border-slate-700 hover:border-slate-500'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-800 text-emerald-300 border border-slate-700">
                              {draft.type}
                            </span>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-[#10B981]" />}
                          </div>
                          <h4 className="text-sm font-bold text-white">{draft.title}</h4>
                          <p className="text-xs text-slate-400 line-clamp-2">{draft.summary}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Review & Dual Publish Action Box */}
              {generatedDrafts && selectedDraftId && (
                <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                      <Edit3 className="w-3.5 h-3.5" />
                      Review &amp; Edit Selected Post
                    </span>
                    <span className="text-[10px] text-slate-400">Doctor Final Approval</span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-400 mb-1">Headline</label>
                      <input
                        type="text"
                        value={editedTitle}
                        onChange={(e) => setEditedTitle(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-semibold text-slate-400">Article Body Content</label>
                        <span className="text-[10px] text-emerald-400 font-semibold">
                          Word Count: {editedContent.trim() ? editedContent.trim().split(/\s+/).length : 0} words
                        </span>
                      </div>
                      <textarea
                        rows={10}
                        value={editedContent}
                        onChange={(e) => setEditedContent(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 leading-relaxed font-sans"
                      />
                    </div>
                  </div>

                  {/* Publishing Options Checkboxes */}
                  <div className="bg-slate-950 p-4 rounded-xl space-y-2 border border-slate-800 text-xs">
                    <label className="flex items-center gap-2 text-slate-200 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={postToFB}
                        onChange={(e) => setPostToFB(e.target.checked)}
                        className="w-4 h-4 rounded text-emerald-500 accent-emerald-500"
                      />
                      <Facebook className="w-3.5 h-3.5 text-blue-400" />
                      <span>Cross-Post to Official Facebook Page (`facebook.com/missiongastrocare`)</span>
                    </label>

                    <label className="flex items-center gap-2 text-slate-200 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={broadcastNewsletter}
                        onChange={(e) => setBroadcastNewsletter(e.target.checked)}
                        className="w-4 h-4 rounded text-emerald-500 accent-emerald-500"
                      />
                      <Send className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Save as Newsletter Draft (external email delivery integration pending)</span>
                    </label>
                  </div>

                  {/* Dual Publish Button */}
                  <button
                    onClick={handlePublish}
                    className="w-full bg-[#10B981] hover:bg-[#059669] text-slate-950 font-semibold py-3.5 rounded-xl transition-colors shadow-sm text-sm flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Publish to Website Blog &amp; Facebook Page</span>
                  </button>
                </div>
              )}

            </div>
            </div>
            )}

            {/* TAB 3: Published Posts Queue & Engagement Analytics */}
            {activeTab === 'analytics' && (
            <div className="space-y-6">
            <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 space-y-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
                <div className="flex items-center gap-2 text-white">
                  <FileText className="w-5 h-5 text-emerald-400" />
                  <h2 className="text-lg font-black">Local Browser Health Articles</h2>
                </div>
                <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full font-bold">
                  {articles.length} Local
                </span>
              </div>

              <div className="space-y-4">
                {articles.map((art) => (
                  <div
                    key={art.id}
                    data-admin-record-id={art.id}
                    className={`bg-slate-900 border rounded-2xl p-4 space-y-3 transition-all ${
                      highlightedRecordId === art.id
                        ? 'border-emerald-400 ring-2 ring-emerald-400/40'
                        : 'border-slate-700/70'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="bg-slate-800 text-emerald-300 font-bold px-2 py-0.5 rounded-md border border-slate-700">
                        {art.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="mr-1">{art.date}</span>
                        <button
                          onClick={() => handleStartEdit(art)}
                          className="bg-slate-800 hover:bg-emerald-950 text-emerald-400 hover:text-emerald-300 border border-slate-700 hover:border-emerald-500 p-1.5 rounded-lg transition-colors"
                          title="Edit / Modify Article"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteArticle(art.id, art.title)}
                          className="bg-slate-800 hover:bg-rose-950 text-rose-400 hover:text-rose-300 border border-slate-700 hover:border-rose-500 p-1.5 rounded-lg transition-colors"
                          title="Delete Article"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <h4 className="text-sm font-bold text-white leading-snug">{art.title}</h4>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{art.summary}</p>

                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-3">
                        {art.publishedToFB && (
                          <span className="text-blue-400 font-semibold flex items-center gap-1">
                            <Facebook className="w-3 h-3" /> FB Live
                          </span>
                        )}
                        {art.publishedToBlog && (
                          <span className="text-emerald-400 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Blog Live
                          </span>
                        )}
                      </div>
                      <span className="text-slate-400 font-semibold flex items-center gap-1">
                        <Eye className="w-3 h-3 text-slate-500" /> GA4 pending
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <Link
                to="/media"
                className="w-full border border-slate-700 hover:border-emerald-500 text-slate-300 hover:text-white py-2.5 rounded-xl transition-all text-xs font-bold flex items-center justify-center gap-2"
              >
                <span>View Live Articles on Website Media Hub</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            </div>
            )}

            {/* TAB 4: Doctor Leave Tracker */}
            {activeTab === 'leaves' && (
              <div className="space-y-6">
                <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
                    <div className="flex items-center gap-2 text-white">
                      <AlertCircle className="w-5 h-5 text-amber-400" />
                      <h2 className="text-lg font-black">Schedule Doctor Leave / Unavailability</h2>
                    </div>
                    <span className="text-[11px] text-emerald-300 font-semibold">Auto-blocks OPD slot booking</span>
                  </div>

                  {(leavesError || doctorsError) && (
                    <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200 flex items-center justify-between gap-3">
                      <span>{leavesError || doctorsError}</span>
                      <button
                        type="button"
                        onClick={fetchLeavesAndDoctors}
                        className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold shrink-0"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  <form onSubmit={handleScheduleLeave} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Doctor</label>
                      {userRole === 'DOCTOR' ? (
                        <div className="w-full bg-slate-900/70 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-emerald-300 font-semibold">
                          {adminUserName} (Your Profile)
                        </div>
                      ) : (
                        <select
                          value={leaveDoctorId}
                          onChange={(e) => setLeaveDoctorId(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                        >
                          {doctorOptions.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                    <div>
                      <label htmlFor="leave-start-date" className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Start Date *</label>
                      <input
                        id="leave-start-date"
                        type="date"
                        required
                        value={leaveStartDate}
                        onChange={(e) => setLeaveStartDate(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="leave-end-date" className="block text-[11px] font-bold text-slate-300 uppercase mb-1">End Date *</label>
                      <input
                        id="leave-end-date"
                        type="date"
                        required
                        value={leaveEndDate}
                        min={leaveStartDate || undefined}
                        onChange={(e) => setLeaveEndDate(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="leave-reason" className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                        Reason (Shown to patients when booking)
                      </label>
                      <input
                        id="leave-reason"
                        type="text"
                        placeholder="e.g. GI Endoscopy Conference"
                        value={leaveReason}
                        onChange={(e) => setLeaveReason(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-4 flex items-center justify-between gap-3 pt-1">
                      {leaveFeedback ? (
                        <span className="text-xs font-semibold text-emerald-300">{leaveFeedback}</span>
                      ) : (
                        <span className="text-[11px] text-slate-400">Patients cannot book in-person slots on leave dates.</span>
                      )}
                      <button
                        type="submit"
                        disabled={isSavingLeave}
                        className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-slate-950 font-black text-xs flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{isSavingLeave ? 'Saving...' : 'Schedule Leave'}</span>
                      </button>
                    </div>
                  </form>
                </div>

                <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
                  <h3 className="text-base font-extrabold text-white">Scheduled Leaves ({doctorLeaves.length})</h3>
                  {doctorLeaves.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">No doctor leaves scheduled.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {doctorLeaves.map((lv) => (
                        <div
                          key={lv.id}
                          className="bg-slate-900 border border-slate-700/70 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <div className="font-bold text-white">
                              {lv.doctor?.user?.name || lv.doctor?.name || 'Doctor'} —{' '}
                              <span className="text-amber-300">
                                {lv.startDate.slice(0, 10)} to {lv.endDate.slice(0, 10)}
                              </span>
                            </div>
                            <p className="text-slate-400 mt-0.5">{lv.reason || 'No reason specified'}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteLeave(lv.id)}
                            className="px-3 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40 font-bold flex items-center gap-1.5 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 5: Careers & Hiring Desk (Full CRUD) */}
            {activeTab === 'careers' && (
              <div className="space-y-6">
                <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
                    <div className="flex items-center gap-2 text-white">
                      <Briefcase className="w-5 h-5 text-emerald-400" />
                      <h2 className="text-lg font-black">
                        {editingJobId ? 'Edit Job Opening' : 'Create New Job Opening'}
                      </h2>
                    </div>
                    {editingJobId && (
                      <button
                        type="button"
                        onClick={resetJobForm}
                        className="text-xs font-bold text-slate-300 hover:text-white px-3 py-1 rounded-lg bg-slate-900 border border-slate-700"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveJobOpening} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="job-title" className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Job Title *</label>
                      <input
                        id="job-title"
                        type="text"
                        required
                        placeholder="e.g. Staff Nurse - GI ICU"
                        value={jobTitleInput}
                        onChange={(e) => {
                          jobDraftRevisionRef.current += 1;
                          setJobTitleInput(e.target.value);
                        }}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="job-department" className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Department *</label>
                      <input
                        id="job-department"
                        type="text"
                        required
                        placeholder="e.g. Nursing, Diagnostics, Front Desk"
                        value={jobDeptInput}
                        onChange={(e) => {
                          jobDraftRevisionRef.current += 1;
                          setJobDeptInput(e.target.value);
                        }}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="job-experience" className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Experience *</label>
                      <input
                        id="job-experience"
                        type="text"
                        required
                        placeholder="e.g. 2-4 Years"
                        value={jobExpInput}
                        onChange={(e) => {
                          jobDraftRevisionRef.current += 1;
                          setJobExpInput(e.target.value);
                        }}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="job-type" className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Job Type *</label>
                      <select
                        id="job-type"
                        value={jobTypeInput}
                        onChange={(e) => {
                          jobDraftRevisionRef.current += 1;
                          setJobTypeInput(e.target.value);
                        }}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      >
                        <option value="Full Time">Full Time</option>
                        <option value="Part Time">Part Time</option>
                        <option value="Contract / Visiting">Contract / Visiting</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="job-description" className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Role Description *</label>
                      <textarea
                        id="job-description"
                        rows={2}
                        required
                        placeholder="Describe clinical responsibilities and qualifications..."
                        value={jobDescInput}
                        onChange={(e) => {
                          jobDraftRevisionRef.current += 1;
                          setJobDescInput(e.target.value);
                        }}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                      />
                    </div>
                    <div className="sm:col-span-2 flex items-center justify-between gap-3">
                      {jobFeedback ? (
                        <span className="text-xs font-semibold text-emerald-300">{jobFeedback}</span>
                      ) : (
                        <span className="text-[11px] text-slate-400">Active openings appear immediately on /careers.</span>
                      )}
                      <button
                        type="submit"
                        disabled={isSavingJob}
                        className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-slate-950 font-black text-xs flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{isSavingJob ? 'Saving...' : editingJobId ? 'Update Opening' : 'Publish Opening'}</span>
                      </button>
                    </div>
                  </form>
                </div>

                <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-white">All Hospital Job Openings ({jobOpenings.length})</h3>
                    <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full font-bold">
                      {jobOpenings.filter((j) => j.isActive).length} Active
                    </span>
                  </div>

                  {jobsLoading ? (
                    <p className="text-xs text-slate-400 py-4 text-center">Loading hospital job openings...</p>
                  ) : jobsError ? (
                    <div className="bg-rose-950/40 border border-rose-500/40 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-rose-200">
                      <span>{jobsError}</span>
                      <button
                        type="button"
                        onClick={() => void fetchJobOpenings()}
                        className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shrink-0"
                      >
                        Retry
                      </button>
                    </div>
                  ) : jobOpenings.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">No job openings found in Supabase.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {jobOpenings.map((job) => (
                        <div
                          key={job.id}
                          data-admin-record-id={job.id}
                          className={`bg-slate-900 border rounded-2xl p-4 space-y-3 transition-all ${
                            highlightedRecordId === job.id
                              ? 'border-emerald-400 ring-2 ring-emerald-400/40'
                              : 'border-slate-700/70'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="bg-slate-800 text-emerald-300 font-bold px-2 py-0.5 rounded-md border border-slate-700">
                              {job.department}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full font-bold border text-[10px] ${
                                job.isActive
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                  : 'bg-slate-800 text-slate-400 border-slate-600'
                              }`}
                            >
                              {job.isActive ? 'ACTIVE' : 'CLOSED'}
                            </span>
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-white">{job.title}</h4>
                            <p className="text-[11px] text-slate-400 mt-0.5">{job.jobType} • {job.experience}</p>
                            <p className="text-xs text-slate-300 mt-2 leading-relaxed">{job.description}</p>
                          </div>
                          <div className="pt-2 border-t border-slate-800 flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={updatingJobIds.has(job.id)}
                              onClick={() => {
                                setEditingJobId(job.id);
                                setJobTitleInput(job.title);
                                setJobDeptInput(job.department);
                                setJobExpInput(job.experience);
                                setJobTypeInput(job.jobType);
                                setJobDescInput(job.description);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-950 text-emerald-300 border border-slate-700 text-[11px] font-bold flex items-center gap-1 disabled:opacity-50"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              disabled={updatingJobIds.has(job.id)}
                              onClick={() => handleToggleJobActive(job)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-amber-950 text-amber-300 border border-slate-700 text-[11px] font-bold disabled:opacity-50"
                            >
                              {job.isActive ? 'Close' : 'Reopen'}
                            </button>
                            <button
                              type="button"
                              disabled={updatingJobIds.has(job.id)}
                              onClick={() => handleDeleteJobOpening(job.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40 text-[11px] font-bold flex items-center gap-1 disabled:opacity-50"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: Patient Reviews Moderation */}
            {activeTab === 'reviews' && (userRole === 'SUPER_ADMIN' || userRole === 'RECEPTIONIST') && (
              <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/80 pb-4">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-amber-400" />
                <h2 className="text-base sm:text-lg font-bold text-white">Patient Reviews Moderation</h2>
                <span className="text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-0.5 rounded-full tabular-nums">
                  {adminReviews.filter((r) => !r.isVerified).length} Pending Verification
                </span>
              </div>
              <button
                type="button"
                onClick={fetchAdminReviews}
                disabled={reviewsLoading}
                className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-emerald-500/50 flex items-center gap-1.5 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${reviewsLoading ? 'animate-spin' : ''}`} />
                <span>Refresh Reviews</span>
              </button>
            </div>

            {reviewsError && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200">
                {reviewsError}
              </div>
            )}

            {adminReviews.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                {reviewsLoading ? 'Loading patient reviews...' : 'No patient reviews found in database.'}
              </p>
            ) : (
              <div className="space-y-3">
                {adminReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-slate-900/70 border border-slate-700/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-white">{rev.patientName}</span>
                        <span className="text-xs font-semibold text-amber-400 tabular-nums">{rev.rating}/5 ★</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-emerald-300 border border-slate-700">
                          {rev.specialty}
                        </span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${
                            rev.isVerified
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          }`}
                        >
                          {rev.isVerified ? 'Verified & Live' : 'Pending Verification'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={updatingReviewIds.has(rev.id)}
                        onClick={() => handleToggleReviewVerify(rev)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors disabled:opacity-50 ${
                          rev.isVerified
                            ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
                            : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500'
                        }`}
                      >
                        {rev.isVerified ? 'Hide' : 'Verify & Publish'}
                      </button>
                      <button
                        type="button"
                        disabled={updatingReviewIds.has(rev.id)}
                        onClick={() => handleDeleteReview(rev)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-600/80 hover:bg-rose-600 text-white disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

          </div>
        </div>

        {/* Facebook Post Simulator Modal Overlay */}
        {previewFBArticle && (
          <div 
            onClick={() => setPreviewFBArticle(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200"
            role="dialog"
            aria-modal="true"
            aria-labelledby="fb-modal-title"
          >
            <div 
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-slate-700 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative my-8 animate-in zoom-in-95 duration-200"
            >
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div id="fb-modal-title" className="flex items-center gap-2 text-blue-400 font-bold text-sm">
                  <Facebook className="w-5 h-5 fill-current" />
                  <span>Meta Facebook Live Post Preview Simulator</span>
                </div>
                <button
                  onClick={() => setPreviewFBArticle(null)}
                  className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-white text-slate-900 rounded-2xl p-4 shadow-md border border-slate-200 space-y-3 font-sans">
                {/* Meta Page Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src="/mgc-logo-icon.png"
                      alt="Mission Gastrocare Logo"
                      className="w-10 h-10 rounded-full border border-slate-300 object-contain bg-white p-0.5"
                    />
                    <div>
                      <div className="flex items-center gap-1">
                        <h4 className="text-sm font-extrabold text-slate-900 leading-none">Mission Gastrocare</h4>
                        <span className="w-3.5 h-3.5 rounded-full bg-blue-500 text-white flex items-center justify-center text-[8px] font-black">✓</span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                        Just now • Official Hospital Page
                      </p>
                    </div>
                  </div>
                </div>

                {/* Post Text */}
                <p className="text-xs text-slate-800 leading-relaxed font-normal whitespace-pre-line">
                  {previewFBArticle.summary}
                  {"\n\n"}
                  <span className="font-semibold">By {previewFBArticle.author}</span>
                  {"\n"}
                  #MissionGastrocare #{previewFBArticle.category.replace(/\s+/g, '')} #DrJitendraMistry #Vadodara #GIHealth
                </p>

                {/* Article Link Card Preview */}
                <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer">
                  <div className="h-36 bg-gradient-to-r from-[#164E43] via-[#1D5E54] to-[#2E7D72] flex items-center justify-center text-white p-4 text-center">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-extrabold tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                        {previewFBArticle.category}
                      </span>
                      <h5 className="text-sm font-black line-clamp-2">{previewFBArticle.title}</h5>
                    </div>
                  </div>
                  <div className="p-3 space-y-1 bg-slate-100/80">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">GASTROCARE.COM/MEDIA</span>
                    <h5 className="text-xs font-bold text-slate-900 leading-snug line-clamp-1">{previewFBArticle.title}</h5>
                    <p className="text-[11px] text-slate-500 line-clamp-1">{previewFBArticle.summary}</p>
                  </div>
                </div>

                {/* Facebook Action Bar */}
                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600 font-semibold px-2">
                  <span className="hover:text-blue-600 cursor-pointer flex items-center gap-1">Like</span>
                  <span className="hover:text-blue-600 cursor-pointer flex items-center gap-1">Comment</span>
                  <span className="hover:text-blue-600 cursor-pointer flex items-center gap-1">Share</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="space-y-0.5 text-left">
                  <div className="text-emerald-400 font-semibold flex items-center gap-1.5">
                    <span>Meta Graph API Sandbox Preview</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Cross-posting active for <code className="text-emerald-300">facebook.com/missiongastrocare</code>
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <a
                    href={OFFICIAL_FB_PAGE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      const text = `${previewFBArticle.title}\n\n${previewFBArticle.summary}\n\nBy ${previewFBArticle.author}\n#MissionGastrocare #${previewFBArticle.category.replace(/\s+/g, '')}`;
                      navigator.clipboard.writeText(text);
                      alert('Post caption copied to clipboard. Opening Official Hospital Facebook Page.');
                    }}
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                  >
                    <Facebook className="w-3.5 h-3.5 fill-current" />
                    <span>Copy &amp; Open Facebook</span>
                  </a>

                  <button
                    onClick={() => setPreviewFBArticle(null)}
                    className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-2 rounded-xl font-bold text-xs"
                  >
                    Close
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
