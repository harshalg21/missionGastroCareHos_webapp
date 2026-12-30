import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, ApiClientError } from '@/lib/api';
import { SkeletonBox, SlotGridSkeleton } from './SkeletonHandoff';
import { CheckCircle as CheckCircle2, ArrowRight, ArrowLeft, UploadSimple as Upload, Lock, CreditCard, FileText, X, House as Home, Printer } from '@phosphor-icons/react';

interface ApiDoctor {
  id: string;
  name: string;
  title: string;
  opdFee: string;
  availableSlots: string[];
}

interface AvailableSlotsResponse {
  date: string;
  onLeave: boolean;
  leaveReason?: string;
  availableSlots: string[];
  bookedSlots: string[];
}

interface BookAppointmentResponse {
  bookingRef: string;
  doctorName: string;
  opdDate: string;
  slotTime: string;
  status: string;
  consultationFee: string;
}

const inPersonTimeSlots = [
  "03:00 PM", "03:15 PM", "03:30 PM", "03:45 PM",
  "04:00 PM", "04:15 PM", "04:30 PM", "04:45 PM",
  "05:00 PM", "05:15 PM", "05:30 PM", "05:45 PM",
  "06:00 PM"
];

const fallbackDoctors: Array<{ id: string; name: string; role: string; fee: string; slots: string[] }> = [
  {
    id: '',
    name: 'Dr. Jitendra Mistry',
    role: 'Senior Gastroenterologist & GI Endoscopist',
    fee: '₹800',
    slots: inPersonTimeSlots
  }
];

const onlineTimeSlots = ["Timing to be decided (Coordinator Call)"];

interface AppointmentFormProps {
  initialDoctor?: string;
  initialName?: string;
  initialPhone?: string;
  initialDate?: string;
}

function getLocalTodayIso(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

export default function AppointmentForm({ 
  initialDoctor, 
  initialName, 
  initialPhone, 
  initialDate 
}: AppointmentFormProps) {
  const [doctorsList, setDoctorsList] = useState<Array<{ id: string; name: string; role: string; fee: string; slots: string[] }>>([]);
  const [doctorsStatus, setDoctorsStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [doctorsRefreshKey, setDoctorsRefreshKey] = useState(0);
  const [step, setStep] = useState(1);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState(() => initialDate || getLocalTodayIso());
  const [consultType, setConsultType] = useState<'in-person' | 'online'>('in-person');
  const [liveAvailableSlots, setLiveAvailableSlots] = useState<string[]>([]);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [doctorOnLeave, setDoctorOnLeave] = useState<{ onLeave: boolean; reason?: string }>({ onLeave: false });
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [slotsRefreshKey, setSlotsRefreshKey] = useState(0);
  const activeDoctor = doctorsList.find(d => d.id === selectedDoctorId) || doctorsList[0];
  const selectedDoctor = activeDoctor?.name || initialDoctor || '';
  const allInPersonSlots = activeDoctor ? activeDoctor.slots : [];
  const activeSlots = consultType === 'in-person' ? allInPersonSlots : onlineTimeSlots;
  const [selectedSlot, setSelectedSlot] = useState(inPersonTimeSlots[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedDetails, setConfirmedDetails] = useState<{
    bookingRef: string;
    doctorName: string;
    opdDate: string;
    slotTime: string;
    consultType: 'in-person' | 'online';
    paymentMode: 'upi' | 'card' | 'counter';
    status: string;
    fee: string;
  } | null>(null);
  
  const [patientName, setPatientName] = useState(initialName || '');
  const [phone, setPhone] = useState(initialPhone || '');
  const [phoneErrorMsg, setPhoneErrorMsg] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [symptoms, setSymptoms] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [isBooked, setIsBooked] = useState(false);
  const [bookingRef, setBookingRef] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'counter'>('upi');
  const [upiId, setUpiId] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const handlePrintReceipt = () => {
    const originalTitle = document.title;
    const safePatient = (patientName || 'Patient').trim().replace(/[^a-zA-Z0-9-_ ]/g, '').replace(/\s+/g, '_');
    document.title = `Appointment_Receipt_${bookingRef || 'MGC'}_${safePatient}`;

    const restoreTitle = () => {
      document.title = originalTitle;
    };
    window.addEventListener('afterprint', restoreTitle, { once: true });
    window.print();
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setFileError(null);
    const newFiles: File[] = [];
    const maxSizeBytes = 10 * 1024 * 1024; // 10MB limit

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > maxSizeBytes) {
        setFileError(`"${file.name}" exceeds the 10MB limit.`);
        continue;
      }
      if (!uploadedFiles.some(f => f.name === file.name && f.size === file.size)) {
        newFiles.push(file);
      }
    }

    if (newFiles.length > 0) {
      setUploadedFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  useEffect(() => {
    let active = true;
    setDoctorsStatus('loading');
    apiRequest<{ doctors: ApiDoctor[] }>('/doctors')
      .then((res) => {
        if (!active) return;
        // Only Dr. Jitendra Mistry is bookable online; he triages & assigns sub-specialists offline in OPD.
        const primaryDoctors = res.doctors.filter(
          (d) => Boolean(d.id) && d.name.toLowerCase().includes('jitendra mistry')
        );
        const mapped = primaryDoctors.map((d) => ({
          id: d.id,
          name: d.name,
          role: d.title,
          fee: `₹${d.opdFee}`,
          slots: d.availableSlots
        }));
        setDoctorsList(mapped);
        setDoctorsStatus('loaded');
        if (mapped.length > 0) {
          setSelectedDoctorId((prev) => {
            if (prev && mapped.some((d) => d.id === prev)) return prev;
            const byInitial = initialDoctor ? mapped.find((d) => d.name === initialDoctor) : undefined;
            return (byInitial || mapped[0]).id;
          });
        }
      })
      .catch(() => {
        if (!active) return;
        setDoctorsList([]);
        setDoctorsStatus('error');
      });
    return () => {
      active = false;
    };
  }, [doctorsRefreshKey, initialDoctor]);

  useEffect(() => {
    if (!activeDoctor?.id || !selectedDate) {
      setSlotsLoading(false);
      setSlotsError(null);
      setDoctorOnLeave({ onLeave: false });
      setBookedSlots([]);
      setLiveAvailableSlots(consultType === 'in-person' ? allInPersonSlots : onlineTimeSlots);
      return;
    }
    let active = true;
    setSlotsLoading(true);
    setSlotsError(null);
    setSubmitError(null);
    setDoctorOnLeave({ onLeave: false });
    setBookedSlots([]);
    setLiveAvailableSlots(consultType === 'in-person' ? [] : onlineTimeSlots);
    apiRequest<AvailableSlotsResponse>(
      `/appointments/available-slots?doctorId=${encodeURIComponent(activeDoctor.id)}&date=${encodeURIComponent(selectedDate)}`
    )
      .then((res) => {
        if (!active) return;
        setDoctorOnLeave({ onLeave: res.onLeave, reason: res.leaveReason });
        if (consultType === 'in-person') {
          setBookedSlots(res.bookedSlots);
          setLiveAvailableSlots(res.availableSlots);
          setSelectedSlot((prev) =>
            res.availableSlots.length > 0 && !res.availableSlots.includes(prev) ? res.availableSlots[0] : prev
          );
        }
      })
      .catch(() => {
        if (!active) return;
        setDoctorOnLeave({ onLeave: false });
        setBookedSlots([]);
        setLiveAvailableSlots(consultType === 'in-person' ? [] : onlineTimeSlots);
        setSlotsError(
          consultType === 'in-person'
            ? 'Unable to verify live OPD slot availability. Please retry or choose Online Teleconsultation.'
            : 'Unable to verify specialist availability for the selected date. Please retry.'
        );
      })
      .finally(() => {
        if (active) setSlotsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeDoctor?.id, selectedDate, consultType, slotsRefreshKey]);

  const currentDocFee = activeDoctor?.fee || "₹800";

  const handlePhoneKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!/[0-9]/.test(e.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      setPhoneErrorMsg('Numbers only (0-9)*');
      setTimeout(() => setPhoneErrorMsg(null), 2500);
    }
  };

  const handlePhoneBlur = () => {
    if (phone && phone.length < 10) {
      setPhoneErrorMsg('Enter a valid 10-digit number*');
    } else {
      setPhoneErrorMsg(null);
    }
  };

  const handleNextStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return; // Anti-spam bot protection
    setSubmitError(null);

    if (step === 1) {
      if (!activeDoctor?.id) {
        setSubmitError('Please wait for the clinic doctor roster to load or retry.');
        return;
      }
      if (slotsLoading) {
        setSubmitError('Please wait while live availability finishes loading.');
        return;
      }
      if (slotsError) {
        setSubmitError(slotsError);
        return;
      }
      if (doctorOnLeave.onLeave) {
        setSubmitError(doctorOnLeave.reason || 'Doctor is unavailable on the selected date. Please pick another date.');
        return;
      }
      if (consultType === 'in-person') {
        if (liveAvailableSlots.length === 0 || !liveAvailableSlots.includes(selectedSlot)) {
          setSubmitError('No available OPD slot selected for this date. Please select an open slot or choose Online Teleconsultation.');
          return;
        }
      }
      setStep(2);
    } else if (step === 2) {
      const trimmedName = patientName.trim();
      if (trimmedName.length < 2 || trimmedName.length > 120) {
        setSubmitError('Patient full name must be between 2 and 120 characters.');
        return;
      }
      if (phone.length !== 10) {
        setPhoneErrorMsg('Enter a valid 10-digit number*');
        return;
      }
      if (symptoms.trim().length > 1500) {
        setSubmitError('Symptoms & chief complaints cannot exceed 1,500 characters.');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (!activeDoctor?.id) {
        setSubmitError('Unable to reach clinic booking server. Please ensure the backend server is running.');
        return;
      }
      const submittedMode = paymentMethod;
      const submittedConsultType = consultType;
      setIsSubmitting(true);
      try {
        const res = await apiRequest<BookAppointmentResponse>('/appointments/book', {
          method: 'POST',
          body: JSON.stringify({
            patientName: patientName.trim(),
            phone: phone.trim(),
            email: email.trim() || undefined,
            age: age ? Number(age) : undefined,
            gender,
            doctorId: activeDoctor.id,
            opdDate: selectedDate,
            slotTime: selectedSlot,
            consultType: submittedConsultType === 'in-person' ? 'IN_PERSON' : 'ONLINE',
            paymentMode: submittedMode.toUpperCase() as 'UPI' | 'CARD' | 'COUNTER',
            symptoms: symptoms.trim() || undefined,
            honeypot
          })
        });
        setConfirmedDetails({
          bookingRef: res.bookingRef,
          doctorName: res.doctorName,
          opdDate: res.opdDate,
          slotTime: res.slotTime,
          consultType: submittedConsultType,
          paymentMode: submittedMode,
          status: res.status,
          fee: res.consultationFee
        });
        setBookingRef(res.bookingRef);
        setIsBooked(true);
        setSlotsRefreshKey((k) => k + 1);
      } catch (err) {
        if (err instanceof ApiClientError && err.code !== 'API_ERROR' && err.code !== 'REQUEST_TIMEOUT') {
          if (err.code === 'SLOT_ALREADY_BOOKED' || err.code === 'DOCTOR_ON_LEAVE') {
            setSlotsRefreshKey((k) => k + 1);
            if (err.code === 'SLOT_ALREADY_BOOKED') {
              setSelectedSlot('');
            }
            setStep(1);
          }
          setSubmitError(err.message);
        } else {
          setSubmitError(
            'Connection interrupted or server response could not be verified while confirming your reservation. Please contact (+91) 99253 29142 or 0265-2393766 to verify whether your booking was received before submitting again.'
          );
        }
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="bg-white border border-[#A9C3C9] rounded-3xl p-6 sm:p-10 shadow-lg space-y-8 text-[#1E293B] print:border-none print:shadow-none print:p-0 print:rounded-none print:space-y-4">
      
      {/* Progress Header Bar */}
      {!isBooked && (
        <div className="space-y-4 border-b border-slate-100 pb-6 print:hidden">
          <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
            <span className={step >= 1 ? 'text-[#1D5E54]' : ''}>1. Select Doctor &amp; Slot</span>
            <span className={step >= 2 ? 'text-[#1D5E54]' : ''}>2. Patient Details</span>
            <span className={step >= 3 ? 'text-[#1D5E54]' : ''}>3. Reservation &amp; Payment Preference</span>
          </div>

          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full pastel-emerald-gradient transition-[width] duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Confirmation State */}
      {isBooked ? (
        <div className="text-center py-10 space-y-6 animate-in zoom-in-95 duration-300 print:py-2 print:space-y-5">
          {/* Official Hospital Print Letterhead (Visible only on Print / PDF) */}
          <div className="hidden print:flex items-center justify-between border-b-2 border-[#1D5E54] pb-4 mb-4 text-left">
            <div className="flex items-center gap-3">
              <img src="/mgc-logo-icon.png" alt="Mission Gastrocare" className="w-14 h-14 object-contain" />
              <div>
                <h2 className="text-xl font-black tracking-tight text-[#1D5E54] uppercase">MISSION GASTROCARE</h2>
                <p className="text-xs font-bold text-[#334155]">Institute of Gastroenterology &amp; GI Surgery</p>
                <p className="text-[10px] text-[#475569] mt-0.5">&quot;Doctor House&quot;, 19 Windward Park, Jetalpur Road, Vadodara – 390020</p>
              </div>
            </div>
            <div className="text-right text-[10px] text-[#334155] space-y-0.5">
              <p className="font-bold text-[#1D5E54] text-xs">Official OPD Slip</p>
              <p>24x7 Helpline: (+91) 99253 29142</p>
              <p>Landline: 0265-2393766</p>
              <p>OPD Hours: 3:00 PM – 6:00 PM (Mon–Fri)</p>
            </div>
          </div>

          <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-200 text-[#1D5E54] mx-auto flex items-center justify-center shadow-md print:w-14 print:h-14 print:shadow-none">
            <CheckCircle2 className="w-10 h-10 print:w-7 print:h-7" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-[#1D5E54] bg-[#E1F2EE] px-3 py-1 rounded-full border border-[#BDE3DB] tabular-nums">
              Booking Ref: {confirmedDetails?.bookingRef || bookingRef || 'MGC-849201'} • {confirmedDetails?.status || 'PENDING'}
            </span>
            <h2 className="text-2xl font-bold text-[#0F172A]">
              {confirmedDetails?.status === 'CONFIRMED'
                ? 'Consultation Appointment Confirmed!'
                : 'Appointment Slot Reserved (Confirmation Pending)'}
            </h2>
            <p className="text-xs text-[#475569] max-w-md mx-auto font-medium">
              Your appointment with <strong className="text-[#1D5E54]">{confirmedDetails?.doctorName || selectedDoctor}</strong> has been {confirmedDetails?.status === 'CONFIRMED' ? 'confirmed' : 'reserved'} for <strong className="text-[#0F172A]">{confirmedDetails?.opdDate || selectedDate}</strong> at <strong className="text-[#0F172A]">{confirmedDetails?.slotTime || selectedSlot}</strong> ({(confirmedDetails?.consultType || consultType) === 'in-person' ? 'In-Hospital OPD' : 'Online Video Consult'}).
            </p>
          </div>

          <div className="bg-[#FAFBFB] border border-[#A9C3C9] p-6 rounded-2xl max-w-md mx-auto text-left space-y-2.5 text-xs font-medium text-[#334155] print:max-w-full print:bg-white print:border-slate-300">
            <div className="flex justify-between text-[#64748B]">
              <span>Patient Name:</span>
              <span className="text-[#0F172A] font-bold">{patientName || 'Patient'}</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Contact Number:</span>
              <span className="text-[#0F172A] font-bold">{phone || '+91 99253 29142'}</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Consulting Specialist:</span>
              <span className="text-[#1D5E54] font-bold">{confirmedDetails?.doctorName || selectedDoctor}</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Scheduled Slot:</span>
              <span className="text-[#0F172A] font-bold">{confirmedDetails?.opdDate || selectedDate} at {confirmedDetails?.slotTime || selectedSlot}</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Consultation Type:</span>
              <span className="text-[#0F172A] font-bold">{(confirmedDetails?.consultType || consultType) === 'in-person' ? 'In-Hospital OPD Visit' : 'Online Teleconsultation'}</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Hospital Address:</span>
              <span className="text-[#1D5E54] font-bold">Jetalpur Road, Vadodara</span>
            </div>
            <div className="flex justify-between text-[#64748B] border-t border-slate-200/80 pt-2">
              <span>Consultation Fee:</span>
              <span className="text-[#1D5E54] font-extrabold">
                {confirmedDetails?.fee || currentDocFee}{' '}
                {(confirmedDetails?.paymentMode || paymentMethod) === 'counter'
                  ? '(Pay at Hospital Counter)'
                  : (confirmedDetails?.paymentMode || paymentMethod) === 'card'
                  ? '(Card Selected — Pay at OPD / Demo)'
                  : '(UPI Selected — Pay at OPD / Demo)'}
              </span>
            </div>
            {uploadedFiles.length > 0 && (
              <div className="flex justify-between text-[#64748B] border-t border-slate-200/60 pt-1.5">
                <span>Medical Reports:</span>
                <span className="text-[#1D5E54] font-bold">{uploadedFiles.length} file(s) selected (bring copies / send on WhatsApp)</span>
              </div>
            )}
          </div>

          {/* Highlighted Clinical Timing Disclaimer (Visible on screen & printed receipt) */}
          <div className="bg-amber-50 border border-amber-200/90 rounded-xl p-3.5 max-w-md mx-auto text-left flex items-start gap-2.5 text-xs text-amber-950 print:max-w-full">
            <span className="font-semibold text-amber-800 bg-amber-200/70 px-1.5 py-0.5 rounded text-xs shrink-0 mt-0.5">
              Note
            </span>
            <p className="font-medium leading-relaxed">
              Your selected slot is a priority appointment time. Actual consultation timing may vary slightly depending on ongoing clinical procedures, emergency cases, or prior patient consultation duration.
            </p>
          </div>

          {/* Official Print Instructions & Verification Stamp (Visible only on Print / PDF) */}
          <div className="hidden print:block border-t border-slate-200 pt-5 mt-6 text-left space-y-2 text-[10px] text-[#475569]">
            <div className="flex justify-between items-start gap-4">
              <div className="space-y-1 max-w-md">
                <p className="font-bold text-[#0F172A]">Important Patient Instructions:</p>
                {consultType === 'in-person' ? (
                  <>
                    <p>• Please report at the OPD reception desk 15 minutes prior to your scheduled appointment slot.</p>
                    <p>• Carry previous diagnostic reports, ultrasound/CT films, and ongoing prescriptions.</p>
                  </>
                ) : (
                  <>
                    <p>• This is an Online Teleconsultation request. Our coordinator will call you to schedule the exact video session time.</p>
                    <p>• Keep previous diagnostic reports ready or share via WhatsApp (+91 99253 29142) prior to the video call.</p>
                  </>
                )}
                <p>• For emergency rescheduling, contact hospital desk at (+91) 99253 29142.</p>
              </div>
              <div className="text-right shrink-0 space-y-1">
                <p className="font-bold text-[#1D5E54]">DIGITALLY VERIFIED RECEIPT</p>
                <p>Issued: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                <p className="text-[9px] text-slate-400">System-generated confirmation • No physical signature required</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4 print:hidden">
            <a
              href={`https://wa.me/919925329142?text=${encodeURIComponent(
                `Namaste Mission Gastrocare,\n\nI have ${confirmedDetails?.status === 'CONFIRMED' ? 'confirmed' : 'reserved'} my OPD appointment (${confirmedDetails?.status || 'PENDING'}).\n• Booking Ref: ${confirmedDetails?.bookingRef || bookingRef || 'MGC-849201'}\n• Patient Name: ${patientName || 'Patient'}\n• Doctor: ${confirmedDetails?.doctorName || selectedDoctor}\n• Date: ${confirmedDetails?.opdDate || selectedDate} at ${confirmedDetails?.slotTime || selectedSlot} (${(confirmedDetails?.consultType || consultType) === 'in-person' ? 'In-Hospital OPD' : 'Online Video Consult'})\n\nPlease share my official booking slip & OPD directions. Thank you!`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-md active:scale-95"
            >
              <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.414-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.455 5.711 1.456h.005c6.554 0 11.89-5.336 11.893-11.893a11.82 11.82 0 00-3.48-8.413z"/>
              </svg>
              <span>Receive Slip on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handlePrintReceipt}
              className="px-5 py-3 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-200 flex items-center gap-2 transition-all active:scale-95"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              <span>Print / Download Slip</span>
            </button>

            <Link
              to="/"
              className="px-5 py-3 rounded-xl bg-[#1D5E54] hover:bg-[#164E43] text-white font-bold text-xs flex items-center gap-2 transition-all shadow-md active:scale-95"
            >
              <Home className="w-4 h-4 text-white" />
              <span>Back to Home Page</span>
            </Link>

            <button
              onClick={() => {
                setStep(1);
                setIsBooked(false);
                setBookingRef('');
                setUploadedFiles([]);
                setPaymentMethod('upi');
                setUpiId('');
                setSlotsRefreshKey((k) => k + 1);
              }}
              className="px-5 py-3 rounded-xl bg-white border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors"
            >
              Book Another Slot
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleNextStep} className="space-y-6">

          {/* STEP 1: Select Doctor & Slot */}
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Consultation Type */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#334155]">Consultation Mode</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setConsultType('in-person');
                      setSelectedSlot(inPersonTimeSlots[0]);
                      setSubmitError(null);
                    }}
                    className={`py-3 px-4 rounded-2xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      consultType === 'in-person'
                        ? 'bg-[#E1F2EE] border-[#BDE3DB] text-[#1D5E54] shadow-sm'
                        : 'bg-[#FAFBFB] border-[#A9C3C9] text-[#334155]'
                    }`}
                  >
                    <span>In-Hospital OPD Visit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConsultType('online');
                      setSelectedSlot(onlineTimeSlots[0]);
                      setSubmitError(null);
                    }}
                    className={`py-3 px-4 rounded-2xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      consultType === 'online'
                        ? 'bg-[#E1F2EE] border-[#BDE3DB] text-[#1D5E54] shadow-sm'
                        : 'bg-[#FAFBFB] border-[#A9C3C9] text-[#334155]'
                    }`}
                  >
                    <span>Online Teleconsultation</span>
                  </button>
                </div>
              </div>

              {/* Doctor Roster Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#334155]">Select Gastroenterology Specialist</label>
                {doctorsStatus === 'loading' ? (
                  <div role="status" aria-label="Loading specialist roster" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[0, 1].map((idx) => (
                      <div key={idx} className="p-4 rounded-2xl border border-[#A9C3C9]/70 bg-[#FAFBFB] space-y-2">
                        <SkeletonBox className="h-4 w-36" />
                        <SkeletonBox className="h-3 w-48" />
                        <SkeletonBox className="h-3 w-20" />
                      </div>
                    ))}
                  </div>
                ) : doctorsStatus === 'error' || doctorsList.length === 0 ? (
                  <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-800 flex items-center justify-between gap-3">
                    <span>Unable to load bookable specialists from the clinic server.</span>
                    <button
                      type="button"
                      onClick={() => setDoctorsRefreshKey((k) => k + 1)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-rose-300 text-rose-800 font-bold hover:bg-rose-100"
                    >
                      Retry
                    </button>
                  </div>
                ) : (
                  <div className={doctorsList.length === 1 ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-1 sm:grid-cols-2 gap-3'}>
                    {doctorsList.map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => {
                          setSelectedDoctorId(doc.id);
                          setSubmitError(null);
                        }}
                        className={`p-3.5 rounded-2xl border text-left transition-all ${
                          selectedDoctorId === doc.id
                            ? 'bg-[#E1F2EE] border-[#BDE3DB] text-[#1D5E54] shadow-sm'
                            : 'bg-[#FAFBFB] border-[#A9C3C9] text-[#334155] hover:border-slate-300'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="font-extrabold text-xs text-[#0F172A]">{doc.name}</span>
                          <span className="text-[10px] font-bold text-[#1D5E54] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            {doc.fee}
                          </span>
                        </div>
                        <span className="block text-[11px] text-[#64748B] font-medium mt-0.5">{doc.role}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Date & Slot Pickers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#334155]">Select Date</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setSubmitError(null);
                    }}
                    required
                    min={getLocalTodayIso()}
                    className="w-full bg-[#FAFBFB] border border-[#A9C3C9] rounded-xl p-3 text-xs text-[#1E293B] focus:outline-none focus:border-[#2E7D72] font-medium"
                  />
                  {consultType === 'in-person' && !slotsError && !doctorOnLeave.onLeave && activeSlots.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200/90 rounded-xl p-3 mt-2 text-left flex items-start gap-2.5 text-xs text-amber-950">
                      <span className="font-semibold text-amber-800 bg-amber-200/70 px-1.5 py-0.5 rounded text-xs shrink-0 mt-0.5">
                        Note
                      </span>
                      <p className="font-medium leading-relaxed">
                        Your selected slot is a priority appointment time. Actual consultation timing may vary slightly depending on ongoing clinical procedures, emergency cases, or prior patient consultation duration.
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-[#334155]">Available Time Slots</label>
                    {slotsLoading && <span className="text-[10px] font-semibold text-[#1D5E54]">Checking live slots...</span>}
                  </div>
                  {slotsError ? (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold flex items-center justify-between gap-2">
                      <span>{slotsError}</span>
                      <button
                        type="button"
                        onClick={() => setSlotsRefreshKey((k) => k + 1)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-rose-300 text-rose-800 font-bold shrink-0"
                      >
                        Retry
                      </button>
                    </div>
                  ) : doctorOnLeave.onLeave ? (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-semibold">
                      {doctorOnLeave.reason || 'Doctor is unavailable on this date. Please select another date.'}
                    </div>
                  ) : consultType === 'in-person' && slotsLoading ? (
                    <SlotGridSkeleton count={12} />
                  ) : activeSlots.length === 0 ? (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-semibold">
                      No in-person OPD slots are scheduled for this specialist. Please choose Online Teleconsultation.
                    </div>
                  ) : (
                    <div className={consultType === 'in-person' ? "grid grid-cols-3 sm:grid-cols-4 gap-2" : "grid grid-cols-1 gap-2"}>
                      {activeSlots.map((slot, idx) => {
                        const isBookedSlot = consultType === 'in-person' && bookedSlots.includes(slot);
                        const isAvailable =
                          consultType !== 'in-person' || (!slotsLoading && liveAvailableSlots.includes(slot));
                        const isSlotDisabled = consultType === 'in-person' && !isAvailable;
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={isSlotDisabled}
                            onClick={() => {
                              setSelectedSlot(slot);
                              setSubmitError(null);
                            }}
                            className={`py-2 px-2 text-[11px] font-bold rounded-lg border transition-all ${
                              isBookedSlot
                                ? 'bg-slate-100 text-slate-400 border-slate-200 line-through cursor-not-allowed'
                                : isSlotDisabled
                                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                                : selectedSlot === slot
                                ? 'bg-[#2E7D72] text-white border-[#2E7D72]'
                                : 'bg-[#FAFBFB] text-[#334155] border-[#A9C3C9] hover:border-slate-300'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {consultType === 'online' && (
                    <p className="text-[10px] text-[#64748B] mt-1 font-medium">
                      * Online teleconsultation timing is to be decided; our patient coordinator will reach out to schedule your video session.
                    </p>
                  )}
                </div>
              </div>

              {submitError && step === 1 && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
                  {submitError}
                </div>
              )}

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-3.5 rounded-xl text-white pastel-emerald-gradient font-bold text-xs flex items-center gap-2 hover:opacity-95 shadow-md active:scale-95"
                >
                  <span>Continue to Patient Info</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          )}

          {/* STEP 2: Patient Personal Details */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="apt-patient-name" className="block text-xs font-bold text-[#334155]">Full Patient Name *</label>
                  <input
                    id="apt-patient-name"
                    type="text"
                    value={patientName}
                    maxLength={120}
                    onChange={(e) => setPatientName(e.target.value)}
                    required
                    placeholder="e.g. Ramesh Patel"
                    className="w-full bg-[#FAFBFB] border border-[#A9C3C9] rounded-xl p-3 text-xs text-[#1E293B] placeholder-slate-400 focus:outline-none focus:border-[#2E7D72] font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="apt-phone" className="block text-xs font-bold text-[#334155]">Mobile Phone Number *</label>
                  <div className="relative">
                    <input
                      id="apt-phone"
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]{10}"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => {
                        const cleaned = e.target.value.replace(/\D/g, '').slice(0, 10);
                        setPhone(cleaned);
                        if (cleaned.length === 10) setPhoneErrorMsg(null);
                      }}
                      onBlur={handlePhoneBlur}
                      onKeyDown={handlePhoneKeyDown}
                      required
                      placeholder="98765 43210"
                      className={`w-full bg-[#FAFBFB] rounded-xl p-3 text-xs text-[#1E293B] placeholder-slate-400 font-medium transition-all ${
                        phoneErrorMsg 
                          ? 'border border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-400/30 pr-8' 
                          : 'border border-[#A9C3C9] focus:outline-none focus:border-[#2E7D72] focus:ring-1 focus:ring-[#2E7D72]'
                      }`}
                    />
                    {phoneErrorMsg && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                        <span className="w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center text-[11px] font-bold">
                          ×
                        </span>
                      </div>
                    )}
                  </div>
                  {phoneErrorMsg && (
                    <p className="text-[10px] text-red-500 font-medium mt-1 animate-in fade-in duration-200">
                      {phoneErrorMsg}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label htmlFor="apt-email" className="block text-xs font-bold text-[#334155]">Email Address (Optional)</label>
                  <input
                    id="apt-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="patient@example.com"
                    className="w-full bg-[#FAFBFB] border border-[#A9C3C9] rounded-xl p-3 text-xs text-[#1E293B] placeholder-slate-400 focus:outline-none focus:border-[#2E7D72] font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label htmlFor="apt-age" className="block text-xs font-bold text-[#334155]">Age (Years)</label>
                    <input
                      id="apt-age"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={120}
                      value={age}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        if (val === '') {
                          setAge('');
                        } else {
                          const num = parseInt(val, 10);
                          if (num <= 120) {
                            setAge(val);
                          }
                        }
                      }}
                      onKeyDown={(e) => {
                        if (['-', '+', 'e', 'E', '.'].includes(e.key)) {
                          e.preventDefault();
                        }
                      }}
                      placeholder="45"
                      className="w-full bg-[#FAFBFB] border border-[#A9C3C9] rounded-xl p-3 text-xs text-[#1E293B] placeholder-slate-400 focus:outline-none focus:border-[#2E7D72] font-medium"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="apt-gender" className="block text-xs font-bold text-[#334155]">Gender</label>
                    <select
                      id="apt-gender"
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full bg-[#FAFBFB] border border-[#A9C3C9] rounded-xl p-3 text-xs text-[#1E293B] focus:outline-none focus:border-[#2E7D72] font-medium"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Symptoms / Chief Complaint */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label htmlFor="apt-symptoms" className="block text-xs font-bold text-[#334155]">Symptoms &amp; Chief Complaints</label>
                  <span className="text-[10px] font-medium text-[#64748B]">{symptoms.length}/1500</span>
                </div>
                <textarea
                  id="apt-symptoms"
                  rows={3}
                  maxLength={1500}
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Describe your current GI issues (e.g., severe acidity, gallbladder pain, nausea)..."
                  className="w-full bg-[#FAFBFB] border border-[#A9C3C9] rounded-xl p-3 text-xs text-[#1E293B] placeholder-slate-400 focus:outline-none focus:border-[#2E7D72] font-medium"
                ></textarea>
              </div>

              {/* Functional Medical Report Upload Zone */}
              <div className="space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                  onChange={(e) => {
                    handleFiles(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                  id="apt-file-upload"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleFiles(e.dataTransfer.files);
                  }}
                  className={`border-2 border-dashed rounded-2xl p-5 text-center transition-all cursor-pointer select-none ${
                    isDragging
                      ? 'border-[#2E7D72] bg-[#E1F2EE] scale-[1.01]'
                      : 'border-[#A9C3C9] bg-[#FAFBFB] hover:border-[#2E7D72] hover:bg-[#F0F7FA]'
                  }`}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  aria-label="Upload previous lab or endoscopy reports"
                >
                  <div className="w-10 h-10 rounded-full bg-[#E1F2EE] text-[#1D5E54] flex items-center justify-center mx-auto mb-2">
                    <Upload className="w-5 h-5 text-[#2E7D72]" />
                  </div>
                  <p className="text-xs text-[#1E293B] font-bold">
                    Click to browse or drag &amp; drop medical reports
                  </p>
                  <p className="text-[10px] text-[#64748B] mt-0.5">
                    Lab results, USG, CT scans, Endoscopy reports (PDF, JPG, PNG up to 10MB)
                  </p>
                </div>

                {fileError && (
                  <p className="text-[10px] text-red-500 font-semibold animate-in fade-in duration-200">
                    {fileError}
                  </p>
                )}

                {/* Uploaded Files Chips / List */}
                {uploadedFiles.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[11px] font-bold text-[#1D5E54] block">
                      Attached Reports ({uploadedFiles.length}):
                    </span>
                    <div className="space-y-1.5">
                      {uploadedFiles.map((file, idx) => (
                        <div
                          key={`${file.name}-${idx}`}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#BDE3DB] shadow-xs text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-4 h-4 text-[#2E7D72] shrink-0" />
                            <span className="font-semibold text-[#0F172A] truncate max-w-[200px] sm:max-w-xs">
                              {file.name}
                            </span>
                            <span className="text-[10px] text-[#64748B] shrink-0 font-medium">
                              ({(file.size / 1024).toFixed(0)} KB)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeFile(idx);
                            }}
                            className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Remove attached report"
                            aria-label={`Remove ${file.name}`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {submitError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
                  {submitError}
                </div>
              )}

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-3 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-200 flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  className="px-6 py-3.5 rounded-xl text-white pastel-emerald-gradient font-bold text-xs flex items-center gap-2 hover:opacity-95 shadow-md active:scale-95"
                >
                  <span>Proceed to Payment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          )}

          {/* STEP 3: Razorpay Payment Simulation & OTP */}
          {step === 3 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              <div className="bg-[#FAFBFB] border border-[#A9C3C9] p-5 rounded-2xl space-y-3 font-medium text-[#334155]">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-bold text-[#334155]">Appointment Summary</span>
                  <span className="text-xs font-bold text-[#1D5E54]">{selectedDoctor}</span>
                </div>
                <div className="flex justify-between text-xs text-[#64748B]">
                  <span>Slot &amp; Mode:</span>
                  <span className="text-[#0F172A] font-bold">{selectedDate} @ {selectedSlot} ({consultType})</span>
                </div>
                <div className="flex justify-between text-xs text-[#64748B]">
                  <span>Consultation Fee:</span>
                  <span className="text-[#1D5E54] font-extrabold text-sm">{currentDocFee}</span>
                </div>
                {uploadedFiles.length > 0 && (
                  <div className="space-y-1 text-xs text-[#64748B] border-t border-slate-200/60 pt-2">
                    <div className="flex justify-between gap-2">
                      <span>Medical Reports (Selected locally):</span>
                      <span className="text-[#1D5E54] font-bold">{uploadedFiles.length} file(s) — not uploaded online</span>
                    </div>
                    <p className="text-[11px] text-[#475569]">
                      Please bring printed copies to the clinic or share them via WhatsApp ((+91) 99253 29142) after reserving your slot.
                    </p>
                  </div>
                )}
              </div>

              {/* Payment Gateway Selector */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-[#334155]">Select Payment Method (Razorpay India)</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setPaymentMethod('upi')}
                    className={`p-3.5 rounded-xl border text-center text-xs transition-all cursor-pointer disabled:opacity-60 ${
                      paymentMethod === 'upi'
                        ? 'border-2 border-[#2E7D72] bg-[#E1F2EE] font-extrabold text-[#1D5E54] shadow-sm'
                        : 'border-[#A9C3C9] bg-[#FAFBFB] font-semibold text-[#475569] hover:border-[#2E7D72]/60 hover:bg-white'
                    }`}
                  >
                    UPI / GPay / PhonePe
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3.5 rounded-xl border text-center text-xs transition-all cursor-pointer disabled:opacity-60 ${
                      paymentMethod === 'card'
                        ? 'border-2 border-[#2E7D72] bg-[#E1F2EE] font-extrabold text-[#1D5E54] shadow-sm'
                        : 'border-[#A9C3C9] bg-[#FAFBFB] font-semibold text-[#475569] hover:border-[#2E7D72]/60 hover:bg-white'
                    }`}
                  >
                    Credit / Debit Card
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setPaymentMethod('counter')}
                    className={`p-3.5 rounded-xl border text-center text-xs transition-all cursor-pointer disabled:opacity-60 ${
                      paymentMethod === 'counter'
                        ? 'border-2 border-[#2E7D72] bg-[#E1F2EE] font-extrabold text-[#1D5E54] shadow-sm'
                        : 'border-[#A9C3C9] bg-[#FAFBFB] font-semibold text-[#475569] hover:border-[#2E7D72]/60 hover:bg-white'
                    }`}
                  >
                    Pay at Hospital Counter
                  </button>
                </div>

                {/* Contextual Details for Selected Payment Method */}
                {paymentMethod === 'upi' && (
                  <div className="p-4 rounded-xl bg-[#F0F7FA] border border-[#BDE3DB] space-y-2 animate-in fade-in duration-200">
                    <label htmlFor="apt-upi" className="block text-[11px] font-bold text-[#1D5E54]">
                      Enter UPI ID (Optional — or scan QR at next step)
                    </label>
                    <input
                      id="apt-upi"
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. 9876543210@okicici or name@ybl"
                      className="w-full bg-white border border-[#A9C3C9] rounded-lg px-3 py-2 text-xs text-[#1E293B] placeholder-slate-400 focus:outline-none focus:border-[#2E7D72]"
                    />
                  </div>
                )}

                {paymentMethod === 'card' && (
                  <div className="p-4 rounded-xl bg-[#F0F7FA] border border-[#BDE3DB] text-xs text-[#334155] space-y-1 animate-in fade-in duration-200">
                    <p className="font-bold text-[#1D5E54]">Razorpay Secure Card Checkout</p>
                    <p className="text-[11px] text-[#475569]">
                      Visa, Mastercard, RuPay, and Maestro debit/credit cards supported with 3D Secure OTP authentication.
                    </p>
                  </div>
                )}

                {paymentMethod === 'counter' && (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1 animate-in fade-in duration-200">
                    <p className="font-bold text-amber-800">Pay Upon Arrival at OPD Desk</p>
                    <p className="text-[11px]">
                      Your slot will be reserved immediately. Pay <strong>{currentDocFee}</strong> via Cash, UPI, or Card at the Mission Gastrocare reception counter 15 minutes before consultation.
                    </p>
                  </div>
                )}
              </div>

              <div className="bg-[#FAFBFB] border border-[#A9C3C9] p-4 rounded-xl flex items-center gap-3 text-xs text-[#64748B] font-medium">
                <Lock className="w-5 h-5 text-[#2E7D72] shrink-0" />
                <span>256-Bit SSL Encrypted Healthcare Payment Gateway compliant with Indian DPDP Norms.</span>
              </div>

              {submitError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
                  {submitError}
                </div>
              )}

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setStep(2)}
                  className="px-5 py-3 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-200 flex items-center gap-2 disabled:opacity-50"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3.5 rounded-xl text-white pastel-emerald-gradient font-bold text-xs flex items-center gap-2 hover:opacity-95 shadow-md active:scale-95 disabled:opacity-60"
                >
                  <CreditCard className="w-4 h-4 stroke-[2.5]" />
                  <span>
                    {isSubmitting
                      ? 'Reserving Slot...'
                      : paymentMethod === 'counter'
                      ? `Reserve Slot (Pay ${currentDocFee} at Counter)`
                      : `Reserve Slot (${currentDocFee} — Pay at OPD)`}
                  </span>
                </button>
              </div>

            </div>
          )}

        </form>
      )}

    </div>
  );
}
