import { BookOpen, CalendarDays, GraduationCap, RotateCcw } from 'lucide-react';
import type { Course, CourseFilter } from '../types/academy';
import { CourseCard } from './CourseCard';

interface CourseSectionProps {
  courses: Course[];
  categoryFilter: CourseFilter;
  onCategoryChange: (filter: CourseFilter) => void;
  searchQuery: string;
  onClearFilters: () => void;
  onJumpToScheduleGiaoTiep: () => void;
  registeredIds: Set<string>;
  onRegisterCourse: (course: Course) => void;
}

const FILTER_OPTIONS: { value: CourseFilter; label: string }[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'TOEIC', label: 'Khóa TOEIC' },
  { value: 'VSTEP', label: 'Khóa VSTEP' },
  { value: 'Giao tiếp', label: 'Giao tiếp' },
];

export function CourseSection({
  courses,
  categoryFilter,
  onCategoryChange,
  searchQuery,
  onClearFilters,
  onJumpToScheduleGiaoTiep,
  registeredIds,
  onRegisterCourse,
}: CourseSectionProps) {
  return (
    <section
      id="courses"
      aria-labelledby="courses-section-heading"
      className="scroll-mt-28 pt-8 sm:pt-11 pb-11 sm:pb-14"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
        <div className="flex items-start gap-3.5">
          <span
            className="w-10 h-10 rounded-xl bg-[var(--amber-soft-bg)] border border-[var(--amber-soft-border)] text-[var(--amber)] hidden sm:inline-grid place-items-center shrink-0 mt-0.5"
            aria-hidden="true"
          >
            <GraduationCap className="w-5 h-5" />
          </span>
          <div>
            <h1
              id="courses-section-heading"
              className="text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[var(--ink)] leading-tight"
            >
              1. Chương trình{' '}
              <span className="text-[var(--amber)]">Đào tạo</span>
            </h1>
            <p className="text-xs sm:text-[13.5px] text-[var(--muted)] mt-1">
              Lộ trình tinh gọn &bull; Cam kết đầu ra &bull; TPP Academy
            </p>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          role="group"
          aria-label="Lọc theo chương trình đào tạo"
          className="flex items-center flex-wrap gap-1.5 sm:gap-2"
        >
          {FILTER_OPTIONS.map((opt) => {
            const isActive = categoryFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onCategoryChange(opt.value)}
                className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)] ${
                  isActive
                    ? 'tpp-amber-cta'
                    : 'bg-[var(--input-bg)] border border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--line-strong)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Courses Grid or Empty State */}
      {courses.length > 0 ? (
        <div
          data-testid="courses-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
        >
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              isRegistered={registeredIds.has(course.id)}
              onRegister={onRegisterCourse}
            />
          ))}
        </div>
      ) : (
        <div
          data-testid="courses-empty-state"
          className="tpp-glass-card rounded-2xl py-12 px-6 text-center flex flex-col items-center justify-center"
        >
          <div className="w-12 h-12 rounded-2xl bg-[var(--amber-soft-bg)] border border-[var(--amber-soft-border)] text-[var(--amber)] flex items-center justify-center mb-3.5">
            <BookOpen className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-base font-bold text-[var(--ink)]">
            {categoryFilter === 'Giao tiếp' && !searchQuery
              ? 'Các lớp Giao tiếp đang mở tuyển sinh trong Lịch Khai Giảng'
              : 'Không tìm thấy khóa học phù hợp'}
          </h2>
          <p className="text-sm text-[var(--muted)] mt-1.5 max-w-md">
            {categoryFilter === 'Giao tiếp' && !searchQuery
              ? 'Lớp Tiếng Anh Giao Tiếp Thực Chiến & Phản Xạ hiện đã có lịch khai giảng tháng 12/2026 ở mục bên dưới.'
              : `Không có khóa học nào khớp với "${searchQuery || categoryFilter}". Hãy thử từ khóa khác hoặc xem toàn bộ chương trình.`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
            {categoryFilter === 'Giao tiếp' && (
              <button
                type="button"
                onClick={onJumpToScheduleGiaoTiep}
                className="tpp-amber-cta text-xs font-bold px-4 py-2.5 rounded-full inline-flex items-center gap-1.5"
              >
                <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
                Xem lịch khai giảng Giao tiếp
              </button>
            )}
            <button
              type="button"
              onClick={onClearFilters}
              className="bg-[var(--input-bg)] border border-[var(--line)] hover:border-[var(--line-strong)] text-[var(--ink)] text-xs font-semibold px-4 py-2.5 rounded-full inline-flex items-center gap-1.5 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Xem tất cả khóa học
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
