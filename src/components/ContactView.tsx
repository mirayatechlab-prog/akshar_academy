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
  form?: string;
}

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
  const submissionId = useRef(crypto.randomUUID());
  const submissionInProgress = useRef(false);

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
    const digitsOnly = phone.replace(/\D/g, '');
    if (!/^(?:91)?[6-9]\d{9}$/.test(digitsOnly)) {
      nextErrors.phone = 'Enter a valid 10-digit mobile number.';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address or leave blank.';
    }
    if (!CLASS_OPTIONS.includes(selectedClass)) {
      nextErrors.selectedClass = 'Select the class you are enquiring for.';
    }
    if (message.trim().length > 2000) nextErrors.message = 'Keep your message under 2,000 characters.';
    return nextErrors;
  };

  const handleSubmit = async (e: FormEvent) => {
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
    setErrors({}); setSubmitError(''); setCopiedRef(false);
    submissionInProgress.current = true; setSubmitting(true);
    try {
      const result = await api<{referenceId:string}>('enquiries','POST', {
        submissionId:submissionId.current,name:name.trim(),phone:phone.trim(),email:email.trim(),
        selectedClass,demoSlot,message:message.trim(),website,
      });
      setReceipt({referenceId:result.referenceId,name:name.trim(),phone:phone.trim(),selectedClass,demoSlot});
    } catch (error) {
      const failure = error as Error & {fields?:FormErrors};
      setErrors(failure.fields || {});
      setSubmitError(failure.message || 'Unable to send your enquiry. Please try again.');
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
    setSubmitError(''); setWebsite('');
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
                          maxLength={20}
                          autoComplete="tel"
                          inputMode="tel"
                          type="tel"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (errors.phone)
                              setErrors((prev) => ({
                                ...prev,
                                phone: undefined,
                              }));
                          }}
                          placeholder="+91 90165 46909"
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
                      <label
                        htmlFor="enquiry-message"
                        className="block text-xs font-semibold text-brand-ink mb-1.5"
                      >
                        School, Subjects, or Questions
                      </label>
                      <textarea
                        id="enquiry-message"
                        maxLength={2000}
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share your child's board (GSEB / CBSE), medium (English / Gujarati), subjects, or preferred timing..."
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-brand-border bg-brand-canvas focus:bg-white focus:border-brand-indigo focus:outline-none focus:ring-2 focus:ring-brand-indigo/25 resize-y"
                      />
                    </div>

                    {errors.message && <p className="mt-2 text-sm text-brand-red">{errors.message}</p>}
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
    </div>
  );
}
