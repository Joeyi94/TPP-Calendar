import { useState } from 'react';
import { ArrowRight, Calendar, CheckCircle2, Users } from 'lucide-react';
import type { Course } from '../types/academy';
import { formatVnd } from '../utils/academyLogic';

interface CourseCardProps {
  course: Course;
  isRegistered: boolean;
  onRegister: (course: Course) => void;
}

export function CourseCard({ course, isRegistered, onRegister }: CourseCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article
      data-testid={`course-card-${course.id}`}
      className="tpp-glass-card-interactive rounded-2xl overflow-hidden flex flex-col"
    >
      {/* 16:9 Liquid Glass Course Art Stage (aligned with nextgen-tpp2.ai.studio) */}
      <div className="relative aspect-video overflow-hidden tpp-course-art select-none">
        {course.imageUrl && !imageFailed ? (
          <img
            src={course.imageUrl}
            alt={course.title}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full relative flex items-center justify-center">
            {/* Subtle glowing ambient core */}
            <div
              className="absolute w-44 h-44 rounded-full bg-[#ffc169]/12 blur-2xl pointer-events-none"
              aria-hidden="true"
            />
            {/* Signature Glass Orbit Ring */}
            <div
              className="tpp-course-orbit absolute w-[196px] h-[112px] rounded-full -rotate-[26deg] pointer-events-none"
              aria-hidden="true"
            />
            <div
              className="absolute w-[238px] h-[88px] rounded-full rotate-[18deg] border border-[#ffc169]/15 pointer-events-none"
              aria-hidden="true"
            />
            {/* Centered Warm Gold Course Code */}
            <span className="relative z-10 text-[44px] sm:text-[50px] font-extrabold tracking-[-0.04em] text-[#ffce87] drop-shadow-[0_6px_28px_rgba(255,185,75,0.24)] tabular-nums">
              {course.displayCode}
            </span>

            {/* Bottom-right category pill matching nextgen-tpp2 */}
            <span className="absolute bottom-3 right-3 z-10 px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase text-[#d6cab8] bg-white/[0.06] border border-white/15 backdrop-blur-sm">
              {course.category}
            </span>
          </div>
        )}

        {/* Promo Badge (Top Left) */}
        {course.badge && (
          <span
            className={`absolute top-3 left-3 z-20 text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap backdrop-blur-md ${
              course.badge === 'Mua nhiều'
                ? 'tpp-amber-cta'
                : 'bg-[#f97316]/25 border border-[#fb923c]/50 text-[#ffedd5]'
            }`}
          >
            {course.badge}
          </span>
        )}

        {/* Registered Indicator (Top Right) */}
        {isRegistered && (
          <span className="absolute top-3 right-3 z-20 bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 backdrop-blur-md text-[11px] font-semibold px-2.5 py-1 rounded-full inline-flex items-center gap-1 whitespace-nowrap">
            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
            Đã đăng ký
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        {/* Category Eyebrow */}
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--muted-soft)] mb-1.5">
          {course.eyebrow}
        </p>

        {/* Course Title */}
        <h3 className="text-[16px] sm:text-[17px] font-bold text-[var(--ink)] leading-snug mb-2.5">
          {course.title}
        </h3>

        {/* Sessions & Students Stats */}
        <div className="flex items-center gap-4 text-xs text-[var(--muted)] mb-4 tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[var(--amber)] shrink-0" aria-hidden="true" />
            <span>Buổi học: {course.sessions}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[var(--amber)] shrink-0" aria-hidden="true" />
            <span>Học viên: {course.students}</span>
          </span>
        </div>

        {/* Card Footer: Tuition Fee & Liquid Gold CTA */}
        <div className="mt-auto pt-3.5 border-t border-[var(--line)] flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[var(--muted-soft)] leading-none mb-1.5">
              Học phí:
            </p>
            <div className="flex items-center flex-nowrap gap-1.5 tabular-nums">
              {course.originalPrice && (
                <span className="text-[11px] text-[var(--muted-soft)] line-through whitespace-nowrap">
                  {formatVnd(course.originalPrice)}
                </span>
              )}
              <span className="text-[15.5px] font-extrabold text-[var(--amber)] tracking-tight whitespace-nowrap">
                {formatVnd(course.price)}
              </span>
              {course.discountPercent && (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-[var(--discount-bg)] text-[var(--discount-text)] text-[10.5px] font-bold leading-none whitespace-nowrap">
                  -{course.discountPercent}%
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRegister(course)}
            aria-label={`Đăng ký ngay ${course.title}`}
            className="tpp-amber-cta text-xs font-bold px-3.5 py-2 rounded-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
          >
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Đăng ký ngay</span>
          </button>
        </div>
      </div>
    </article>
  );
}
