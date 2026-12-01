import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CourseOfferings } from './CourseOfferings';
import { api } from '../data/content';
import { CLASS_OPTIONS, DEMO_SLOTS, WHATSAPP_CONTACT_URL } from '../data/academyData';
import { AcademicBgMotifs } from './AcademicBgMotifs';
import { BrandLogo } from './BrandLogo';
import { FaqSection } from './FaqSection';
import { useModalFocus } from './Modals';
import { EASE_OUT_EXPO, ScrollReveal } from './MotionPrimitives';

interface ContactViewProps {
  prefillClass?: string;
  prefillNote?: string;
}

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  selectedClass?: string;
  demoSlot?: string;
  message?: string;
  turnstile?: string;
  form?: string;
}

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: Record<string, unknown>) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined)?.trim() || '';

interface BookingReceipt {
  referenceId: string;
  name: string;
  phone: string;
  selectedClass: string;
  demoSlot: string;
}

export function ContactView({ prefillClass, prefillNote }: ContactViewProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedClass, setSelectedClass] = useState(prefillClass || '');
  const [demoSlot, setDemoSlot] = useState(DEMO_SLOTS[0]);
  const [message, setMessage] = useState(prefillNote || '');
  const [errors, setErrors] = useState<FormErrors>({});
  const [receipt, setReceipt] = useState<BookingReceipt | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [website, setWebsite] = useState('');
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
  const turnstileWidgetId = useRef<string | null>(null);
  const verifyDialogRef = useModalFocus(verifyOpen, () => {
    if (!submitting) setVerifyOpen(false);
  });
  const submissionId = useRef(crypto.randomUUID());
  const submissionInProgress = useRef(false);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !verifyOpen || receipt) return;
    let cancelled = false;
    const renderWidget = () => {
      if (cancelled || !turnstileContainerRef.current || !window.turnstile) return;
      if (turnstileWidgetId.current) window.turnstile.remove(turnstileWidgetId.current);
      turnstileWidgetId.current = window.turnstile.render(turnstileContainerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'light',
        callback: (token: string) => {
          setTurnstileToken(token);
          setErrors((prev) => ({ ...prev, turnstile: undefined }));
        },
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };
    if (window.turnstile) {
      renderWidget();
    } else {
      let script = document.querySelector<HTMLScriptElement>('script[data-turnstile-script="true"]');
      if (!script) {
        script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.dataset.turnstileScript = 'true';
        document.head.appendChild(script);
      }
      script.addEventListener('load', renderWidget);
      return () => {
        cancelled = true;
        script?.removeEventListener('load', renderWidget);
        if (turnstileWidgetId.current) {
          window.turnstile?.remove(turnstileWidgetId.current);
          turnstileWidgetId.current = null;
        }
      };
    }
    return () => {
      cancelled = true;
      if (turnstileWidgetId.current) {
        window.turnstile?.remove(turnstileWidgetId.current);
        turnstileWidgetId.current = null;
      }
    };
  }, [verifyOpen, receipt]);

  useEffect(() => {
    submissionId.current = crypto.randomUUID();
    if (prefillClass) {
      setSelectedClass(prefillClass);
      setReceipt(null);
    }
    if (prefillNote) {
      setMessage(prefillNote);
      setReceipt(null);
    }
  }, [prefillClass, prefillNote]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (name.trim().length < 2 || name.trim().length > 100) {
      nextErrors.name = 'Please enter the student or parent full name.';
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      nextErrors.phone = 'Enter a 10-digit mobile number starting with 6, 7, 8, or 9.';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address or leave blank.';
    }
    if (!CLASS_OPTIONS.includes(selectedClass)) {
      nextErrors.selectedClass = 'Select the class you are enquiring for.';
    }
    if (message.trim().length < 5) {
      nextErrors.message = 'Please enter your school, subjects, or question (at least 5 characters).';
    } else if (message.trim().length > 500) {
      nextErrors.message = 'Keep your message under 500 characters.';
    }
    return nextErrors;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submissionInProgress.current) return;
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstInvalidId = validationErrors.name
        ? 'enquiry-name'
        : validationErrors.phone
          ? 'enquiry-phone'
          : validationErrors.email
            ? 'enquiry-email'
            : validationErrors.selectedClass
              ? 'enquiry-class'
              : validationErrors.message
                ? 'enquiry-message'
                : null;
      if (firstInvalidId) document.getElementById(firstInvalidId)?.focus();
      return;
    }
    setErrors({});
    setSubmitError('');
    setTurnstileToken('');
    setVerifyOpen(true);
  };

  const handleConfirmSend = async () => {
    if (submissionInProgress.current) return;
    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setErrors((prev) => ({
        ...prev,
        turnstile: 'Please complete the security verification check.',
      }));
      return;
    }
    setErrors({}); setSubmitError(''); setCopiedRef(false);
    submissionInProgress.current = true; setSubmitting(true);
    try {
      const result = await api<{referenceId:string}>('enquiries','POST', {
        submissionId:submissionId.current,name:name.trim(),phone:phone.trim(),email:email.trim(),
        selectedClass,demoSlot,message:message.trim(),website,
        ...(TURNSTILE_SITE_KEY ? { turnstileToken } : {}),
      });
      setVerifyOpen(false);
      setReceipt({referenceId:result.referenceId,name:name.trim(),phone:phone.trim(),selectedClass,demoSlot});
    } catch (error) {
      const failure = error as Error & {fields?:FormErrors};
      setErrors(failure.fields || {});
      setSubmitError(failure.message || 'Unable to send your enquiry. Please try again.');
      if (TURNSTILE_SITE_KEY && turnstileWidgetId.current) {
        setTurnstileToken('');
        window.turnstile?.reset(turnstileWidgetId.current);
      }
    } finally {submissionInProgress.current = false; setSubmitting(false);}
  };

  const handleCopyRef = async (refId: string) => {
    try {
      await navigator.clipboard.writeText(refId);
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      setCopiedRef(false);
    }
  };

  const handleReset = () => {
    submissionId.current = crypto.randomUUID();
    setSubmitError(''); setWebsite(''); setTurnstileToken('');
    setReceipt(null);
    setCopiedRef(false);
    setName('');
    setPhone('');
    setEmail('');
    setSelectedClass('');
    setMessage('');
    setDemoSlot(DEMO_SLOTS[0]);
    setErrors({});
  };

  return (
    <div className="bg-brand-canvas">
      {/* Editorial Header */}
      <section className="relative overflow-hidden bg-brand-ink text-white py-16 lg:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-dark-editorial-grid"
        />
        <AcademicBgMotifs preset="contact" variant="dark" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-[420px] h-[420px] rounded-full bg-brand-indigo/40 blur-3xl"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#FF8A84]">
            Admissions &amp; Free Demo Booking
          </p>
          <h1 className="mt-3 text-[clamp(2.25rem,4vw,3.5rem)] font-bold tracking-tight leading-[1.08] max-w-3xl">
            Questions today. Confidence tomorrow.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Schedule a free live demo class, ask about batch schedules and
            subject streams, or speak directly with our academic coordinator.
          </p>
        </div>
      </section>

      {/* 2-Column Contact Details + Demo Booking Form */}
      <section className="relative overflow-hidden py-16 lg:py-20">
        <AcademicBgMotifs preset="toppers" variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Campus Details */}
            <ScrollReveal className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-2xl border border-brand-border p-7 sm:p-8">
                <p className="text-xs font-semibold text-brand-indigo">
                  Campus Desk
                </p>
                <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-brand-ink">
                  Visit or reach us directly.
                </h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Walk-in counselling is welcome during office hours, or book a
                  preferred demo slot online.
                </p>

                <div className="mt-7 divide-y divide-brand-border">
                  <div className="py-4 flex items-start gap-3.5">
                    <MapPin
                      className="w-5 h-5 text-brand-indigo mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-brand-ink">
                        Academy Campus
                      </h3>
                      <p className="mt-0.5 text-sm text-slate-600">
                        2225, Shraddha Society, Near Ambikanagar, Gotri Road, Vadodara, Gujarat 390021
                      </p>
                    </div>
                  </div>

                  <div className="py-4 flex items-start gap-3.5">
                    <Phone
                      className="w-5 h-5 text-brand-indigo mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-brand-ink">
                        Admissions Helpline
                      </h3>
                      <p className="mt-0.5 text-sm font-mono text-slate-700 tabular-nums">
                        <a
                          href="tel:+919016546909"
                          className="hover:text-brand-indigo underline-offset-4 hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo"
                        >
                          +91 90165 46909
                        </a>
                      </p>
                    </div>
                  </div>

                  <div className="py-4 flex items-start gap-3.5">
                    <MessageCircle
                      className="w-5 h-5 text-green-700 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-brand-ink">
                        WhatsApp Admissions
                      </h3>
                      <a
                        href={WHATSAPP_CONTACT_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2"
                      >
                        Chat on WhatsApp
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </div>
                  </div>

                  <div className="py-4 flex items-start gap-3.5">
                    <Mail
                      className="w-5 h-5 text-brand-indigo mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-brand-ink">
                        Email Desk
                      </h3>
                      <p className="mt-0.5 text-sm text-slate-600">
                        <a
                          href="mailto:arunkumarpatel2225@gmail.com"
                          className="hover:text-brand-indigo underline-offset-4 hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo"
                        >
                          arunkumarpatel2225@gmail.com
                        </a>
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 flex items-start gap-3.5">
                    <Clock
                      className="w-5 h-5 text-brand-indigo mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-brand-ink">
                        Office &amp; Counselling Hours
                      </h3>
                      <p className="mt-0.5 text-sm text-slate-600">
                        Monday – Saturday · 9:00 AM – 9:00 PM
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-brand-border p-7">
                <h3 className="text-base font-bold text-brand-ink">
                  What happens in your Free Demo Class?
                </h3>
                <ol className="mt-4 space-y-3 text-sm text-slate-600">
                  <li className="flex gap-3">
                    <span className="font-mono text-xs font-semibold text-brand-red mt-0.5 tabular-nums">
                      01.
                    </span>
                    <span>
                      Attend a live 45-minute concept session in your target
                      subject.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-xs font-semibold text-brand-red mt-0.5 tabular-nums">
                      02.
                    </span>
                    <span>
                      Review sample chapter worksheets, formula notes, and mock
                      papers.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-xs font-semibold text-brand-red mt-0.5 tabular-nums">
                      03.
                    </span>
                    <span>
                      15-minute parent-mentor discussion on study plan and batch
                      fit.
                    </span>
                  </li>
                </ol>
              </div>

              <div className="bg-white rounded-2xl border border-brand-border p-7">
                <h3 className="text-base font-bold text-brand-ink">
                  Available Batches &amp; Mediums
                </h3>
                <CourseOfferings />
              </div>
            </ScrollReveal>

            {/* Right Column: Interactive Admission & Demo Form */}
            <ScrollReveal
              delay={0.08}
              className="lg:col-span-7 bg-white rounded-2xl border border-brand-border p-7 sm:p-9 shadow-sm shadow-brand-indigo/[0.04]"
            >
              <AnimatePresence mode="wait">
                {receipt ? (
                  <motion.div
                    key="booking-receipt"
                    initial={{ opacity: 0, scale: 0.98, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                    className="py-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <motion.div
                        initial={{ scale: 0.9 }}
                        animate={{ scale: 1 }}
                        transition={{
                          type: 'spring',
                          stiffness: 360,
                          damping: 22,
                        }}
                        className="flex items-center gap-2.5 text-brand-indigo"
                      >
                        <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                        <span className="text-sm font-semibold">
                          Enquiry Received
                        </span>
                      </motion.div>
                      <BrandLogo size="sm" />
                    </div>

                    <h2 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-brand-ink">
                      Thank you, {receipt.name}.
                    </h2>
                    <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                      Your admission enquiry has been received. Our academic
                      coordinator will contact you to confirm your preferred demo
                      session.
                    </p>

                    <div className="mt-7 p-6 rounded-xl bg-brand-canvas border border-brand-border grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
                      <div>
                        <span className="block text-xs text-slate-500">
                          Enquiry Reference
                        </span>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="font-mono font-semibold text-brand-indigo tabular-nums">
                            {receipt.referenceId}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyRef(receipt.referenceId)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:text-brand-indigo bg-white border border-brand-border rounded-md transition-colors"
                          >
                            {copiedRef ? (
                              <>
                                <Check className="w-3 h-3 text-brand-indigo" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                      <div>
                        <span className="block text-xs text-slate-500">
                          Selected Class
                        </span>
                        <span className="mt-1 block font-semibold text-brand-ink">
                          {receipt.selectedClass}
                        </span>
                      </div>
                      <div>
                        <span className="block text-xs text-slate-500">
                          Preferred Demo Slot
                        </span>
                        <span className="mt-1 block font-semibold text-brand-ink text-center">
                          {receipt.demoSlot}
                        </span>
                      </div>
                      <div>
                        <span className="block text-xs text-slate-500">
                          Contact Mobile
                        </span>
                        <span className="mt-1 block font-mono font-semibold text-brand-ink tabular-nums">
                          {receipt.phone}
                        </span>
                      </div>
                    </div>

                    <div className="mt-7">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="px-5 py-2.5 text-sm font-semibold text-brand-indigo border border-brand-border hover:bg-brand-indigo-soft rounded-xl transition-colors"
                      >
                        Submit Another Enquiry
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="booking-form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    onSubmit={handleSubmit}
                    noValidate
                  >
                    <p className="text-xs font-semibold text-brand-indigo">
                      Admission Enquiry Form
                    </p>
                    <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-brand-ink">
                      Reserve a free demo class.
                    </h2>
                    <p className="mt-2 text-sm text-slate-600">
                      Fill in your details below and choose a convenient demo
                      time slot.
                    </p>

                    {submitError && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-800">{submitError}{errors.form ? ` ${errors.form}` : ''}</p>}
                    <fieldset disabled={submitting} className="contents">
                    <div className="hidden" aria-hidden="true">
                      <label>Website<input type="text" value={website} onChange={e => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" /></label>
                    </div>
                    <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="enquiry-name"
                          className="block text-xs font-semibold text-brand-ink mb-1.5"
                        >
                          Parent or Student Name *
                        </label>
                        <input
                          id="enquiry-name"
                          maxLength={100}
                          autoComplete="name"
                          type="text"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (errors.name)
                              setErrors((prev) => ({
                                ...prev,
                                name: undefined,
                              }));
                          }}
                          placeholder="Enter full name"
                          aria-invalid={Boolean(errors.name)}
                          className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-brand-canvas focus:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-brand-indigo/25 ${
                            errors.name
                              ? 'border-brand-red focus:border-brand-red'
                              : 'border-brand-border focus:border-brand-indigo'
                          }`}
                        />
                        {errors.name && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-brand-red">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{errors.name}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="enquiry-phone"
                          className="block text-xs font-semibold text-brand-ink mb-1.5"
                        >
                          Mobile Number *
                        </label>
                        <input
                          id="enquiry-phone"
                          maxLength={10}
                          autoComplete="tel-national"
                          inputMode="numeric"
                          type="tel"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                            if (errors.phone)
                              setErrors((prev) => ({
                                ...prev,
                                phone: undefined,
                              }));
                          }}
                          onPaste={(e) => {
                            e.preventDefault();
                            const digits = e.clipboardData.getData('text').replace(/\D/g, '');
                            const national = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
                            setPhone(national.slice(0, 10));
                            setErrors((prev) => ({...prev, phone: undefined}));
                          }}
                          placeholder="9016546909"
                          aria-invalid={Boolean(errors.phone)}
                          className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-brand-canvas focus:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-brand-indigo/25 font-mono tabular-nums ${
                            errors.phone
                              ? 'border-brand-red focus:border-brand-red'
                              : 'border-brand-border focus:border-brand-indigo'
                          }`}
                        />
                        {errors.phone && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-brand-red">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{errors.phone}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="enquiry-email"
                          className="block text-xs font-semibold text-brand-ink mb-1.5"
                        >
                          Email Address (Optional)
                        </label>
                        <input
                          id="enquiry-email"
                          maxLength={254}
                          autoComplete="email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email)
                              setErrors((prev) => ({
                                ...prev,
                                email: undefined,
                              }));
                          }}
                          placeholder="parent@example.com"
                          aria-invalid={Boolean(errors.email)}
                          className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-brand-canvas focus:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-brand-indigo/25 ${
                            errors.email
                              ? 'border-brand-red focus:border-brand-red'
                              : 'border-brand-border focus:border-brand-indigo'
                          }`}
                        />
                        {errors.email && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-brand-red">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{errors.email}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="enquiry-class"
                          className="block text-xs font-semibold text-brand-ink mb-1.5"
                        >
                          Interested Class *
                        </label>
                        <select
                          id="enquiry-class"
                          value={selectedClass}
                          onChange={(e) => {
                            setSelectedClass(e.target.value);
                            if (errors.selectedClass)
                              setErrors((prev) => ({
                                ...prev,
                                selectedClass: undefined,
                              }));
                          }}
                          aria-invalid={Boolean(errors.selectedClass)}
                          className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-brand-canvas focus:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-brand-indigo/25 ${
                            errors.selectedClass
                              ? 'border-brand-red focus:border-brand-red'
                              : 'border-brand-border focus:border-brand-indigo'
                          }`}
                        >
                          <option value="">Select class</option>
                          {CLASS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        {errors.selectedClass && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-brand-red">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{errors.selectedClass}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Interactive Preferred Demo Slot Selector */}
                    <div className="mt-6">
                      <span className="block text-xs font-semibold text-brand-ink mb-2">
                        Preferred Demo Slot
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {DEMO_SLOTS.map((slot) => {
                          const active = demoSlot === slot;
                          return (
                            <motion.button
                              key={slot}
                              type="button"
                              whileTap={{ scale: 0.98 }}
                              onClick={() => setDemoSlot(slot)}
                              aria-pressed={active}
                              className={`relative px-3.5 py-2.5 text-xs font-semibold rounded-xl border text-left transition-colors ${
                                active
                                  ? 'text-white border-brand-indigo'
                                  : 'bg-brand-canvas text-slate-700 border-brand-border hover:border-brand-indigo/40'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="demo-slot-active"
                                  transition={{
                                    type: 'spring',
                                    stiffness: 420,
                                    damping: 32,
                                  }}
                                  className="absolute inset-0 rounded-[11px] bg-brand-indigo"
                                />
                              )}
                              <span className="relative z-10">{slot}</span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-6">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <label
                          htmlFor="enquiry-message"
                          className="block text-xs font-semibold text-brand-ink"
                        >
                          School, Subjects, or Questions *
                        </label>
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            message.length >= 475 ? 'text-brand-red font-semibold' : 'text-slate-500'
                          }`}
                        >
                          {message.length} / 500
                        </span>
                      </div>
                      <textarea
                        id="enquiry-message"
                        required
                        aria-required="true"
                        aria-invalid={Boolean(errors.message)}
                        maxLength={500}
                        rows={3}
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (errors.message)
                            setErrors((prev) => ({
                              ...prev,
                              message: undefined,
                            }));
                        }}
                        placeholder="Share your child's school, board (GSEB / CBSE), medium (English / Gujarati), subjects, or questions..."
                        className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-brand-canvas focus:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-brand-indigo/25 resize-y ${
                          errors.message
                            ? 'border-brand-red focus:border-brand-red'
                            : 'border-brand-border focus:border-brand-indigo'
                        }`}
                      />
                      {errors.message && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-brand-red">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.message}</span>
                        </p>
                      )}
                    </div>

                    {errors.demoSlot && <p className="mt-2 text-sm text-brand-red">{errors.demoSlot}</p>}
                    <div className="mt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <p className="text-xs text-slate-500">
                        We use your details to respond to your enquiry and arrange a demo.
                      </p>
                      <motion.button
                        type="submit"
                        disabled={submitting}
                        aria-busy={submitting}
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.98 }}
                        className="px-6 py-3 text-sm font-semibold text-white bg-brand-red hover:bg-brand-red-dark rounded-xl shadow-md shadow-brand-red/20 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo focus-visible:ring-offset-2"
                      >
                        {submitting ? 'Submitting…' : 'Submit Enquiry'}
                      </motion.button>
                    </div>
                    </fieldset>
                  </motion.form>
                )}
              </AnimatePresence>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Categorized FAQ Accordion Section */}
      <FaqSection
        id="contact-faq"
        layoutIdPrefix="contact-faq"
        onContactAction={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        contactActionLabel="Back to Enquiry Form"
      />

      {/* Review & Security Verification Modal */}
      <AnimatePresence>
        {verifyOpen && (
          <motion.div
            ref={verifyDialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="verify-enquiry-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => {
              if (!submitting) setVerifyOpen(false);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-brand-ink/65 backdrop-blur-sm p-4 sm:p-6 focus:outline-none"
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl bg-white border border-brand-border shadow-2xl p-6 sm:p-7 max-h-[calc(100dvh-3rem)] overflow-y-auto"
            >
              <p className="text-xs font-semibold text-brand-indigo">
                Confirm Your Details
              </p>
              <h2
                id="verify-enquiry-title"
                className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-brand-ink"
              >
                Review &amp; send enquiry
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Please verify your entered details before sending your demo class request.
              </p>

              <dl className="mt-5 rounded-xl bg-brand-canvas border border-brand-border p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Student / Parent</dt>
                  <dd className="mt-0.5 font-semibold text-brand-ink">{name.trim()}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Mobile Number</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-brand-ink tabular-nums">{phone.trim()}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Interested Class</dt>
                  <dd className="mt-0.5 font-semibold text-brand-ink">{selectedClass}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Preferred Demo Slot</dt>
                  <dd className="mt-0.5 font-semibold text-brand-ink">{demoSlot}</dd>
                </div>
                {email.trim() && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-slate-500">Email Address</dt>
                    <dd className="mt-0.5 font-medium text-brand-ink break-all">{email.trim()}</dd>
                  </div>
                )}
                {message.trim() && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-slate-500">Note</dt>
                    <dd className="mt-0.5 text-slate-700">{message.trim()}</dd>
                  </div>
                )}
              </dl>

              {TURNSTILE_SITE_KEY && (
                <div className="mt-5">
                  <div ref={turnstileContainerRef} className="min-h-[65px]" />
                  {errors.turnstile && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-brand-red">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.turnstile}</span>
                    </p>
                  )}
                </div>
              )}

              {submitError && (
                <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
                  {submitError}
                </p>
              )}

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setVerifyOpen(false)}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-brand-ink rounded-xl border border-brand-border hover:bg-brand-canvas transition-colors disabled:opacity-50"
                >
                  Edit Details
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  aria-busy={submitting}
                  onClick={handleConfirmSend}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-brand-red hover:bg-brand-red-dark rounded-xl shadow-md shadow-brand-red/20 transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Sending…' : 'Send Enquiry'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
