import { useMemo } from 'react';
import {
  ArrowUpRight,
  CalendarDays,
  CalendarX2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { CAMPUS_OPTIONS, TODAY_ISO } from '../data/academyData';
import type {
  CampusFilter,
  FormatFilter,
  ScheduleClass,
} from '../types/academy';
import {
  buildMonthCalendarGrid,
  findNearestAvailableDate,
  formatShortDayMonth,
  formatVietnameseDayHeader,
  parseIsoDate,
} from '../utils/academyLogic';

interface ScheduleSectionProps {
  filteredClasses: ScheduleClass[];
  formatFilter: FormatFilter;
  onFormatFilterChange: (filter: FormatFilter) => void;
  campusFilter: CampusFilter;
  onCampusFilterChange: (campus: CampusFilter) => void;
  searchQuery: string;
  onResetFilters: () => void;
  viewYear: number;
  viewMonthIndex: number; // 0-indexed
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (isoDate: string) => void;
  onChangeMonth: (year: number, monthIndex: number) => void;
  onJumpToToday: () => void;
  registeredIds: Set<string>;
  onSelectClass: (item: ScheduleClass) => void;
}

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const FORMAT_OPTIONS: { value: FormatFilter; label: string }[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'Online', label: 'Online' },
  { value: 'Offline', label: 'Offline' },
];

export function ScheduleSection({
  filteredClasses,
  formatFilter,
  onFormatFilterChange,
  campusFilter,
  onCampusFilterChange,
  searchQuery,
  onResetFilters,
  viewYear,
  viewMonthIndex,
  selectedDate,
  onSelectDate,
  onChangeMonth,
  onJumpToToday,
  registeredIds,
  onSelectClass,
}: ScheduleSectionProps) {
  const calendarCells = useMemo(
    () => buildMonthCalendarGrid(viewYear, viewMonthIndex),
    [viewYear, viewMonthIndex]
  );

  // Map YYYY-MM-DD -> filtered classes on that date
  const classesByDate = useMemo(() => {
    const map = new Map<string, ScheduleClass[]>();
    for (const item of filteredClasses) {
      const existing = map.get(item.date);
      if (existing) {
        existing.push(item);
      } else {
        map.set(item.date, [item]);
      }
    }
    return map;
  }, [filteredClasses]);

  const selectedDayClasses = classesByDate.get(selectedDate) ?? [];
  const allAvailableDates = useMemo(
    () => Array.from(classesByDate.keys()),
    [classesByDate]
  );
  const nearestDate = useMemo(
    () => findNearestAvailableDate(selectedDate, allAvailableDates),
    [selectedDate, allAvailableDates]
  );

  const handlePrevMonth = () => {
    if (viewMonthIndex === 0) {
      onChangeMonth(viewYear - 1, 11);
    } else {
      onChangeMonth(viewYear, viewMonthIndex - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonthIndex === 11) {
      onChangeMonth(viewYear + 1, 0);
    } else {
      onChangeMonth(viewYear, viewMonthIndex + 1);
    }
  };

  const handleJumpToNearest = () => {
    if (!nearestDate) return;
    const { year, monthIndex } = parseIsoDate(nearestDate);
    onChangeMonth(year, monthIndex);
    onSelectDate(nearestDate);
  };

  const hasActiveFilters =
    formatFilter !== 'ALL' || campusFilter !== 'ALL' || searchQuery.trim().length > 0;

  return (
    <section
      id="schedule"
      aria-labelledby="schedule-section-heading"
      className="scroll-mt-28 pt-8 sm:pt-10 pb-16 border-t border-[var(--line)]"
    >
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
        <div className="flex items-start gap-3.5">
          <span
            className="w-10 h-10 rounded-xl bg-[var(--amber-soft-bg)] border border-[var(--amber-soft-border)] text-[var(--amber)] hidden sm:inline-grid place-items-center shrink-0 mt-0.5"
            aria-hidden="true"
          >
            <CalendarDays className="w-5 h-5" />
          </span>
          <div>
            <h2
              id="schedule-section-heading"
              className="text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[var(--ink)] leading-tight"
            >
              2. Lịch Khai Giảng{' '}
              <span className="text-[var(--amber)]">Theo Tháng</span>
            </h2>
            <p className="text-xs sm:text-[13.5px] text-[var(--muted)] mt-1">
              Chọn ngày trên lịch để xem và đăng ký các khóa học đang tuyển sinh
            </p>
          </div>
        </div>

        {/* Format Pills + Campus Select */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Lọc theo hình thức học"
            className="inline-flex items-center gap-1.5"
          >
            {FORMAT_OPTIONS.map((opt) => {
              const isActive = formatFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onFormatFilterChange(opt.value)}
                  className={`px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)] ${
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

          <div className="relative">
            <select
              aria-label="Chọn cơ sở học"
              value={campusFilter}
              onChange={(e) => onCampusFilterChange(e.target.value as CampusFilter)}
              className="appearance-none bg-[var(--surface)] border border-[var(--line)] rounded-xl pl-3.5 pr-9 py-1.5 text-xs sm:text-[13px] font-medium text-[var(--ink)] hover:border-[var(--line-strong)] focus:outline-none focus:border-[var(--amber)] focus:ring-2 focus:ring-[var(--amber-soft-bg)] transition-all"
            >
              {CAMPUS_OPTIONS.map((opt) => (
                <option
                  key={opt.value}
                  value={opt.value}
                  className="bg-[var(--surface)] text-[var(--ink)]"
                >
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-4 h-4 text-[var(--muted-soft)] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Split-View Container: Desktop 58% (7/12) Left / 42% (5/12) Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Monthly Calendar */}
        <div className="lg:col-span-7 tpp-glass-card rounded-2xl p-4 sm:p-6 flex flex-col">
          {/* Calendar Toolbar */}
          <div className="flex items-center justify-between gap-3 mb-5">
            <h3
              data-testid="calendar-month-label"
              className="text-base sm:text-lg font-extrabold text-[var(--ink)] tabular-nums"
            >
              Tháng {viewMonthIndex + 1}, {viewYear}
            </h3>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Tháng trước"
                className="w-8 h-8 rounded-lg border border-[var(--line)] bg-[var(--input-bg)] text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)] inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Tháng sau"
                className="w-8 h-8 rounded-lg border border-[var(--line)] bg-[var(--input-bg)] text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)] inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onJumpToToday}
                className="h-8 px-3 rounded-lg border border-[var(--line)] bg-[var(--input-bg)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--amber-soft-border)] hover:text-[var(--amber)] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)]"
              >
                Hôm nay
              </button>
            </div>
          </div>

          {/* 7-Column Calendar Grid */}
          <div className="border border-[var(--line)] rounded-xl overflow-hidden flex-1 flex flex-col">
            {/* Weekday Header */}
            <div className="grid grid-cols-7 bg-[var(--pill-track-bg)] border-b border-[var(--line)]">
              {WEEKDAYS.map((dayLabel) => (
                <div
                  key={dayLabel}
                  className="py-2.5 text-center text-[11.5px] font-semibold text-[var(--muted-soft)]"
                >
                  {dayLabel}
                </div>
              ))}
            </div>

            {/* Day Cells */}
            <div
              role="grid"
              aria-label={`Lịch khai giảng tháng ${viewMonthIndex + 1} năm ${viewYear}`}
              className="grid grid-cols-7 flex-1"
            >
              {calendarCells.map((cell, idx) => {
                const dayClasses = classesByDate.get(cell.isoDate) ?? [];
                const isSelected = cell.isoDate === selectedDate;
                const isToday = cell.isoDate === TODAY_ISO;
                const isLastCol = (idx + 1) % 7 === 0;
                const isLastRow = idx >= calendarCells.length - 7;

                // Show up to 3 dots below day number
                const dots = dayClasses.slice(0, 3);

                return (
                  <div
                    key={cell.isoDate}
                    role="gridcell"
                    className={`min-h-[64px] sm:min-h-[78px] p-1 sm:p-1.5 flex items-center justify-center ${
                      !isLastCol ? 'border-r border-[var(--line)]' : ''
                    } ${!isLastRow ? 'border-b border-[var(--line)]' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (!cell.inCurrentMonth) {
                          const parsed = parseIsoDate(cell.isoDate);
                          onChangeMonth(parsed.year, parsed.monthIndex);
                        }
                        onSelectDate(cell.isoDate);
                      }}
                      aria-label={`Ngày ${cell.dayNumber} tháng ${parseIsoDate(cell.isoDate).monthIndex + 1}${
                        dayClasses.length > 0 ? `, có ${dayClasses.length} khóa học khai giảng` : ', chưa có lịch khai giảng'
                      }`}
                      aria-pressed={isSelected}
                      data-date={cell.isoDate}
                      className={`w-full h-full min-h-[54px] sm:min-h-[64px] rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)] ${
                        isSelected
                          ? 'tpp-amber-cta'
                          : cell.inCurrentMonth
                          ? 'text-[var(--ink)] hover:bg-[var(--input-bg)]'
                          : 'text-[var(--muted-soft)]/45 hover:bg-[var(--input-bg)]'
                      } ${!isSelected && isToday ? 'ring-1 ring-[var(--amber)]/50 bg-[var(--amber-soft-bg)]' : ''}`}
                    >
                      <span
                        className={`text-sm sm:text-[15px] tabular-nums leading-none ${
                          isSelected ? 'font-extrabold' : 'font-semibold'
                        }`}
                      >
                        {cell.dayNumber}
                      </span>

                      <span className="h-2 flex items-center justify-center gap-1" aria-hidden="true">
                        {dots.map((cls) => (
                          <span
                            key={cls.id}
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected
                                ? 'bg-[#271905]/80'
                                : !cell.inCurrentMonth
                                ? 'bg-[var(--muted-soft)]/40'
                                : cls.format === 'Online'
                                ? 'bg-[var(--dot-online)]'
                                : 'bg-[var(--dot-offline)]'
                            }`}
                          />
                        ))}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Subtle Dot Legend */}
          <div className="flex items-center justify-end gap-4 mt-3.5 text-[11px] text-[var(--muted-soft)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--dot-online)]" aria-hidden="true" />
              Lớp Online
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--dot-offline)]" aria-hidden="true" />
              Lớp Offline
            </span>
          </div>
        </div>

        {/* Right Column: Selected Day Class List */}
        <div className="lg:col-span-5 tpp-glass-card rounded-2xl p-4 sm:p-6 flex flex-col">
          {/* Dynamic Date Heading + Course Count Badge */}
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center flex-wrap gap-2.5">
              <h3
                data-testid="selected-day-heading"
                className="text-base sm:text-lg font-extrabold text-[var(--ink)] tabular-nums"
              >
                {formatVietnameseDayHeader(selectedDate)}
              </h3>
              <span
                data-testid="selected-day-count"
                className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[var(--amber-soft-bg)] border border-[var(--amber-soft-border)] text-[var(--amber)] text-xs font-bold tabular-nums whitespace-nowrap"
              >
                {selectedDayClasses.length} khóa học
              </span>
            </div>
          </div>

          {/* Class Cards Stack or Empty State */}
          {selectedDayClasses.length > 0 ? (
            <div
              data-testid="schedule-class-list"
              className="space-y-3.5 flex-1"
            >
              {selectedDayClasses.map((cls) => {
                const isRegistered = registeredIds.has(cls.id);
                const isOnline = cls.format === 'Online';

                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => onSelectClass(cls)}
                    aria-label={`Đăng ký lớp ${cls.title} (${cls.format}, ${cls.timeRange})`}
                    className="w-full text-left bg-[var(--input-bg)] hover:bg-[var(--raised)] rounded-xl border border-[var(--line)] hover:border-[var(--amber-soft-border)] p-4 transition-all duration-150 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${
                          isOnline
                            ? 'bg-[var(--online-bg)] border-[var(--online-border)] text-[var(--online-text)]'
                            : 'bg-[var(--offline-bg)] border-[var(--offline-border)] text-[var(--offline-text)]'
                        }`}
                      >
                        {cls.format}
                      </span>

                      {isRegistered ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 light:text-emerald-600">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Đã đăng ký
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[var(--muted-soft)] group-hover:text-[var(--amber)] transition-colors">
                          Đăng ký
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      )}
                    </div>

                    <h4 className="text-[15px] font-bold text-[var(--ink)] mt-2.5 group-hover:text-[var(--amber)] transition-colors">
                      {cls.title}
                    </h4>

                    <p className="text-xs text-[var(--muted)] mt-1.5 flex items-center gap-1.5 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[var(--amber)]/80 shrink-0" aria-hidden="true" />
                      <span>
                        {cls.timeRange} &bull; {cls.scheduleDetail}
                      </span>
                    </p>
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              data-testid="schedule-empty-state"
              className="flex-1 flex flex-col items-center justify-center text-center rounded-xl bg-[var(--input-bg)] border border-dashed border-[var(--line-strong)] px-5 py-10"
            >
              <div className="w-11 h-11 rounded-2xl bg-[var(--amber-soft-bg)] border border-[var(--amber-soft-border)] text-[var(--amber)] flex items-center justify-center mb-3">
                <CalendarX2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-bold text-[var(--ink)]">
                Ngày này chưa có lịch khai giảng
              </p>
              <p className="text-xs text-[var(--muted)] mt-1.5 max-w-[260px] leading-relaxed">
                {nearestDate
                  ? 'Hãy chọn một ngày có chấm màu trên lịch hoặc chuyển nhanh đến ngày khai giảng gần nhất.'
                  : 'Không có lịch khai giảng nào khớp với bộ lọc hiện tại.'}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                {nearestDate && (
                  <button
                    type="button"
                    onClick={handleJumpToNearest}
                    className="tpp-amber-cta text-xs font-bold px-4 py-2 rounded-full whitespace-nowrap"
                  >
                    Tới ngày gần nhất ({formatShortDayMonth(nearestDate)})
                  </button>
                )}
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="bg-[var(--input-bg)] border border-[var(--line)] text-[var(--ink)] hover:border-[var(--line-strong)] text-xs font-semibold px-3.5 py-2 rounded-full inline-flex items-center gap-1.5 transition-all"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Xóa bộ lọc
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
