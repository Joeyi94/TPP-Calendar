import type {
  CampusFilter,
  Course,
  CourseFilter,
  FormatFilter,
  RegistrationFormErrors,
  RegistrationFormValues,
  ScheduleClass,
} from '../types/academy';

/**
 * Strips Vietnamese diacritics for forgiving real-time search matching.
 */
export function normalizeVietnamese(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function formatVnd(amount: number): string {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}đ`;
}

export function filterCourses(
  courses: Course[],
  categoryFilter: CourseFilter,
  searchQuery: string
): Course[] {
  const normalizedQuery = normalizeVietnamese(searchQuery);

  return courses.filter((course) => {
    if (categoryFilter !== 'ALL' && course.category !== categoryFilter) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = normalizeVietnamese(
      `${course.title} ${course.eyebrow} ${course.category} ${course.badge ?? ''}`
    );
    return haystack.includes(normalizedQuery);
  });
}

export function filterScheduleClasses(
  classes: ScheduleClass[],
  formatFilter: FormatFilter,
  campusFilter: CampusFilter,
  searchQuery: string
): ScheduleClass[] {
  const normalizedQuery = normalizeVietnamese(searchQuery);

  return classes.filter((item) => {
    if (formatFilter !== 'ALL' && item.format !== formatFilter) {
      return false;
    }

    if (campusFilter !== 'ALL' && item.campus !== campusFilter) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = normalizeVietnamese(
      `${item.title} ${item.category} ${item.format} ${item.campus} ${item.scheduleDetail}`
    );
    return haystack.includes(normalizedQuery);
  });
}

export interface CalendarCell {
  isoDate: string; // YYYY-MM-DD
  dayNumber: number;
  inCurrentMonth: boolean;
}

export function toIsoDate(year: number, monthIndex: number, day: number): string {
  const date = new Date(Date.UTC(year, monthIndex, day));
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(isoDate: string): { year: number; monthIndex: number; day: number } {
  const [y, m, d] = isoDate.split('-').map(Number);
  return { year: y, monthIndex: m - 1, day: d };
}

/**
 * Generates a Monday-first calendar grid (complete weeks of 7 days) for the given year & 0-indexed month.
 */
export function buildMonthCalendarGrid(year: number, monthIndex: number): CalendarCell[] {
  const firstDayUtc = new Date(Date.UTC(year, monthIndex, 1));
  // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstDayUtc.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const totalSlots = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalSlots; i++) {
    const dayOffset = i - startOffset + 1;
    const cellDate = new Date(Date.UTC(year, monthIndex, dayOffset));
    const cellYear = cellDate.getUTCFullYear();
    const cellMonth = cellDate.getUTCMonth();
    const cellDay = cellDate.getUTCDate();

    cells.push({
      isoDate: toIsoDate(cellYear, cellMonth, cellDay),
      dayNumber: cellDay,
      inCurrentMonth: cellYear === year && cellMonth === monthIndex,
    });
  }

  return cells;
}

/**
 * Formats YYYY-MM-DD to Vietnamese day header, e.g. "Thứ 5, 24/12" or "Chủ nhật, 27/12".
 */
export function formatVietnameseDayHeader(isoDate: string): string {
  const { year, monthIndex, day } = parseIsoDate(isoDate);
  const utcDate = new Date(Date.UTC(year, monthIndex, day));
  const weekday = utcDate.getUTCDay();
  const weekdayLabels = [
    'Chủ nhật',
    'Thứ 2',
    'Thứ 3',
    'Thứ 4',
    'Thứ 5',
    'Thứ 6',
    'Thứ 7',
  ];
  const dd = String(day).padStart(2, '0');
  const mm = String(monthIndex + 1).padStart(2, '0');
  return `${weekdayLabels[weekday]}, ${dd}/${mm}`;
}

export function formatShortDate(isoDate: string): string {
  const { year, monthIndex, day } = parseIsoDate(isoDate);
  const dd = String(day).padStart(2, '0');
  const mm = String(monthIndex + 1).padStart(2, '0');
  return `${dd}/${mm}/${year}`;
}

export function formatShortDayMonth(isoDate: string): string {
  const { monthIndex, day } = parseIsoDate(isoDate);
  const dd = String(day).padStart(2, '0');
  const mm = String(monthIndex + 1).padStart(2, '0');
  return `${dd}/${mm}`;
}

/**
 * Finds the nearest ISO date in availableDates to targetIsoDate.
 * Prefers upcoming dates when equidistant.
 */
export function findNearestAvailableDate(
  targetIsoDate: string,
  availableDates: string[]
): string | null {
  if (availableDates.length === 0) {
    return null;
  }

  const uniqueDates = Array.from(new Set(availableDates)).sort();
  const targetMs = Date.parse(`${targetIsoDate}T00:00:00Z`);

  let bestDate = uniqueDates[0];
  let bestDistance = Math.abs(Date.parse(`${bestDate}T00:00:00Z`) - targetMs);

  for (let i = 1; i < uniqueDates.length; i++) {
    const candidate = uniqueDates[i];
    const candidateMs = Date.parse(`${candidate}T00:00:00Z`);
    const distance = Math.abs(candidateMs - targetMs);

    if (
      distance < bestDistance ||
      (distance === bestDistance && candidateMs >= targetMs)
    ) {
      bestDate = candidate;
      bestDistance = distance;
    }
  }

  return bestDate;
}

export function validateRegistrationForm(
  values: RegistrationFormValues
): RegistrationFormErrors {
  const errors: RegistrationFormErrors = {};

  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Vui lòng nhập họ và tên đầy đủ.';
  }

  const digitsOnly = values.phone.replace(/[\s.-]/g, '');
  if (!digitsOnly) {
    errors.phone = 'Vui lòng nhập số điện thoại liên hệ.';
  } else if (!/^(0|\+84)\d{8,10}$/.test(digitsOnly)) {
    errors.phone = 'Số điện thoại không hợp lệ (VD: 0901 234 567).';
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = 'Vui lòng nhập địa chỉ email.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Địa chỉ email chưa đúng định dạng.';
  }

  return errors;
}

export function generateBookingCode(seed = Date.now()): string {
  const suffix = String(seed).slice(-5);
  return `TPP-${suffix}`;
}
