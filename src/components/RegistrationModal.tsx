import { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  CreditCard,
  Mail,
  Phone,
  User,
  X,
} from 'lucide-react';
import type {
  RegistrationFormErrors,
  RegistrationFormValues,
  RegistrationRecord,
  RegistrationTarget,
} from '../types/academy';
import {
  formatShortDate,
  formatVnd,
  generateBookingCode,
  validateRegistrationForm,
} from '../utils/academyLogic';

interface RegistrationModalProps {
  target: RegistrationTarget | null;
  onClose: () => void;
  onComplete: (record: RegistrationRecord) => void;
}

const INITIAL_VALUES: RegistrationFormValues = {
  fullName: '',
  phone: '',
  email: '',
  note: '',
};

export function RegistrationModal({
  target,
  onClose,
  onComplete,
}: RegistrationModalProps) {
  const [values, setValues] = useState<RegistrationFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<RegistrationFormErrors>({});
  const [submittedRecord, setSubmittedRecord] = useState<RegistrationRecord | null>(
    null
  );

  // Reset form when target changes
  useEffect(() => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setSubmittedRecord(null);
  }, [target]);

  // Close on Escape key
  useEffect(() => {
    if (!target) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  const handleFieldChange = (
    field: keyof RegistrationFormValues,
    value: string
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (field === 'fullName' || field === 'phone' || field === 'email') {
      setErrors((prev) => {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validateRegistrationForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const record: RegistrationRecord = {
      bookingCode: generateBookingCode(),
      sourceId: target.sourceId,
      courseTitle: target.courseTitle,
      openingDate: target.openingDate,
      scheduleSummary: target.scheduleSummary,
      price: target.price,
      fullName: values.fullName.trim(),
      phone: values.phone.trim(),
      email: values.email.trim(),
      createdAt: new Date().toISOString(),
    };

    onComplete(record);
    setSubmittedRecord(record);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="registration-modal-title"
        className="w-full max-w-md bg-[var(--surface)] rounded-2xl shadow-2xl border border-[var(--line-strong)] overflow-hidden"
      >
        {/* Top Honey-Gold Accent Strip */}
        <div
          className="h-1 w-full bg-gradient-to-r from-[#ffdaa0] via-[#ffb748] to-[#f97316]"
          aria-hidden="true"
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-6 pt-5 pb-4 border-b border-[var(--line)]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--amber)]">
              TPP Academy
            </p>
            <h2
              id="registration-modal-title"
              className="text-lg font-extrabold text-[var(--ink)] mt-0.5"
            >
              {submittedRecord ? 'Đăng Ký Thành Công' : 'Đăng Ký Khóa Học Nhanh'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại đăng ký"
            className="p-1.5 rounded-lg text-[var(--muted-soft)] hover:text-[var(--ink)] hover:bg-[var(--input-bg)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedRecord ? (
          /* Success State */
          <div className="p-6" data-testid="registration-success">
            <div className="flex flex-col items-center text-center mb-5">
              <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-400 light:text-emerald-600 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <p className="text-base font-bold text-[var(--ink)]">
                Cảm ơn {submittedRecord.fullName}!
              </p>
              <p className="text-xs sm:text-sm text-[var(--muted)] mt-1 leading-relaxed">
                Yêu cầu giữ chỗ của bạn đã được ghi nhận. Tư vấn viên TPP Academy sẽ liên hệ qua số{' '}
                <strong className="text-[var(--ink)]">{submittedRecord.phone}</strong> trong ít phút.
              </p>
            </div>

            <div className="rounded-xl bg-[var(--input-bg)] border border-[var(--line)] p-4 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-[var(--muted)]">Mã giữ chỗ</span>
                <span className="font-bold text-[var(--ink)] tabular-nums">
                  {submittedRecord.bookingCode}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[var(--muted)] shrink-0">Khóa học</span>
                <span className="font-semibold text-[var(--ink)] text-right">
                  {submittedRecord.courseTitle}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[var(--muted)] shrink-0">Khai giảng</span>
                <span className="font-medium text-[var(--ink)] text-right tabular-nums">
                  {formatShortDate(submittedRecord.openingDate)}
                </span>
              </div>
              <div className="flex justify-between gap-3 pt-2 border-t border-[var(--line)]">
                <span className="text-[var(--muted)]">Học phí ưu đãi</span>
                <span className="font-extrabold text-[var(--amber)] tabular-nums">
                  {formatVnd(submittedRecord.price)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 w-full tpp-amber-cta text-sm font-bold py-2.5 rounded-full"
            >
              Hoàn tất
            </button>
          </div>
        ) : (
          /* Registration Form */
          <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
            {/* Pre-filled Course Summary Box */}
            <div className="rounded-xl bg-[var(--amber-soft-bg)] border border-[var(--amber-soft-border)] p-3.5 space-y-2">
              <p className="text-sm font-bold text-[var(--ink)] leading-snug">
                {target.courseTitle}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[var(--amber)] shrink-0" aria-hidden="true" />
                  <span>
                    Khai giảng:{' '}
                    <strong className="text-[var(--ink)]">
                      {formatShortDate(target.openingDate)}
                    </strong>
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-[var(--amber)] shrink-0" aria-hidden="true" />
                  {target.originalPrice && (
                    <span className="line-through text-[var(--muted-soft)]">
                      {formatVnd(target.originalPrice)}
                    </span>
                  )}
                  <strong className="text-[var(--amber)] text-sm">
                    {formatVnd(target.price)}
                  </strong>
                </span>
              </div>
              <p className="text-[11.5px] text-[var(--muted)]">
                Lịch dự kiến: {target.scheduleSummary}
              </p>
            </div>

            {/* Full Name */}
            <div>
              <label
                htmlFor="reg-fullname"
                className="block text-xs font-semibold text-[var(--muted)] mb-1.5"
              >
                Họ và tên <span className="text-[var(--amber)]">*</span>
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-[var(--muted-soft)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="reg-fullname"
                  type="text"
                  autoComplete="name"
                  value={values.fullName}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  placeholder="Nguyễn Minh Anh"
                  aria-invalid={Boolean(errors.fullName)}
                  className={`w-full h-10 pl-9 pr-3.5 rounded-xl border bg-[var(--input-bg)] text-sm text-[var(--ink)] placeholder:text-[var(--muted-soft)] focus:outline-none focus:ring-2 transition-all ${
                    errors.fullName
                      ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20'
                      : 'border-[var(--line)] focus:border-[var(--amber)] focus:ring-[var(--amber-soft-bg)]'
                  }`}
                />
              </div>
              {errors.fullName && (
                <p role="alert" className="text-xs text-red-400 light:text-red-600 mt-1">
                  {errors.fullName}
                </p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="reg-phone"
                className="block text-xs font-semibold text-[var(--muted)] mb-1.5"
              >
                Số điện thoại <span className="text-[var(--amber)]">*</span>
              </label>
              <div className="relative">
                <Phone
                  className="w-4 h-4 text-[var(--muted-soft)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="reg-phone"
                  type="tel"
                  autoComplete="tel"
                  value={values.phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  placeholder="0901 234 567"
                  aria-invalid={Boolean(errors.phone)}
                  className={`w-full h-10 pl-9 pr-3.5 rounded-xl border bg-[var(--input-bg)] text-sm text-[var(--ink)] placeholder:text-[var(--muted-soft)] focus:outline-none focus:ring-2 transition-all tabular-nums ${
                    errors.phone
                      ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20'
                      : 'border-[var(--line)] focus:border-[var(--amber)] focus:ring-[var(--amber-soft-bg)]'
                  }`}
                />
              </div>
              {errors.phone && (
                <p role="alert" className="text-xs text-red-400 light:text-red-600 mt-1">
                  {errors.phone}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-semibold text-[var(--muted)] mb-1.5"
              >
                Email <span className="text-[var(--amber)]">*</span>
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[var(--muted-soft)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  placeholder="minhanh@example.com"
                  aria-invalid={Boolean(errors.email)}
                  className={`w-full h-10 pl-9 pr-3.5 rounded-xl border bg-[var(--input-bg)] text-sm text-[var(--ink)] placeholder:text-[var(--muted-soft)] focus:outline-none focus:ring-2 transition-all ${
                    errors.email
                      ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20'
                      : 'border-[var(--line)] focus:border-[var(--amber)] focus:ring-[var(--amber-soft-bg)]'
                  }`}
                />
              </div>
              {errors.email && (
                <p role="alert" className="text-xs text-red-400 light:text-red-600 mt-1">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-1">
              <button
                type="submit"
                className="w-full tpp-amber-cta text-sm font-bold py-3 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
              >
                Xác nhận đăng ký ngay
              </button>
              <p className="text-[11px] text-center text-[var(--muted-soft)] mt-2.5">
                Giữ suất học phí ưu đãi &bull; Không mất phí tư vấn
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
