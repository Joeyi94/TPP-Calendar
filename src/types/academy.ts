export type CourseCategory = 'TOEIC' | 'VSTEP' | 'Giao tiếp';
export type CourseFilter = 'ALL' | CourseCategory;

export type StudyFormat = 'Online' | 'Offline';
export type FormatFilter = 'ALL' | StudyFormat;

export type CampusName = 'Cơ sở 1 - Quận 3' | 'Cơ sở 2 - Thủ Đức' | 'Học Online';
export type CampusFilter = 'ALL' | CampusName;

export type PromoBadgeType = 'Mua nhiều' | 'Giá tốt';

export interface Course {
  id: string;
  displayCode: string;
  title: string;
  eyebrow: string;
  category: CourseCategory;
  badge?: PromoBadgeType;
  sessions: number;
  students: string;
  originalPrice?: number;
  price: number;
  discountPercent?: number;
  imageUrl?: string;
  nextOpeningDate: string; // YYYY-MM-DD
  defaultScheduleLabel: string;
}

export interface ScheduleClass {
  id: string;
  courseId?: string;
  date: string; // YYYY-MM-DD
  format: StudyFormat;
  title: string;
  timeRange: string;
  scheduleDetail: string; // e.g. "T2 - T4 - T6" or "Cơ sở 1 - Quận 3"
  campus: CampusName;
  category: CourseCategory;
  price: number;
  originalPrice?: number;
  spotsLeft: number;
}

export interface RegistrationTarget {
  sourceType: 'course' | 'schedule';
  sourceId: string;
  courseTitle: string;
  openingDate: string; // YYYY-MM-DD
  scheduleSummary: string;
  format?: StudyFormat;
  campus?: CampusName;
  price: number;
  originalPrice?: number;
}

export interface RegistrationFormValues {
  fullName: string;
  phone: string;
  email: string;
  note: string;
}

export interface RegistrationFormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
}

export interface RegistrationRecord {
  bookingCode: string;
  sourceId: string;
  courseTitle: string;
  openingDate: string;
  scheduleSummary: string;
  price: number;
  fullName: string;
  phone: string;
  email: string;
  createdAt: string;
}
