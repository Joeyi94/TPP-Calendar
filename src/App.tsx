/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CourseSection } from './components/CourseSection';
import { Header, type ActiveNavSection, type ThemeMode } from './components/Header';
import { RegistrationModal } from './components/RegistrationModal';
import { ScheduleSection } from './components/ScheduleSection';
import { COURSES, SCHEDULE_CLASSES, TODAY_ISO } from './data/academyData';
import type {
  CampusFilter,
  Course,
  CourseFilter,
  FormatFilter,
  RegistrationRecord,
  RegistrationTarget,
  ScheduleClass,
} from './types/academy';
import {
  filterCourses,
  filterScheduleClasses,
  parseIsoDate,
} from './utils/academyLogic';

const REGISTRATIONS_STORAGE_KEY = 'tpp_academy_registrations_v1';
const THEME_STORAGE_KEY = 'tpp_academy_theme_v1';

function loadStoredRegistrations(): RegistrationRecord[] {
  try {
    const raw = window.localStorage.getItem(REGISTRATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark') return raw;
  } catch {
    // Ignore storage access issues
  }
  return 'dark';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadStoredTheme());
  const [activeSection, setActiveSection] = useState<ActiveNavSection>('courses');
  const [searchQuery, setSearchQuery] = useState('');

  // Section 1 filters
  const [categoryFilter, setCategoryFilter] = useState<CourseFilter>('ALL');

  // Section 2 filters & calendar state (default Dec 2026, day 24 selected)
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('ALL');
  const [campusFilter, setCampusFilter] = useState<CampusFilter>('ALL');
  const defaultParsed = parseIsoDate(TODAY_ISO);
  const [viewYear, setViewYear] = useState(defaultParsed.year);
  const [viewMonthIndex, setViewMonthIndex] = useState(defaultParsed.monthIndex);
  const [selectedDate, setSelectedDate] = useState(TODAY_ISO);

  // Registration modal & persisted registrations
  const [modalTarget, setModalTarget] = useState<RegistrationTarget | null>(null);
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>(() =>
    loadStoredRegistrations()
  );

  // Sync Liquid Glass theme attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access issues
    }
  }, [theme]);

  const registeredIds = useMemo(
    () => new Set(registrations.map((r) => r.sourceId)),
    [registrations]
  );

  const filteredCourses = useMemo(
    () => filterCourses(COURSES, categoryFilter, searchQuery),
    [categoryFilter, searchQuery]
  );

  const filteredScheduleClasses = useMemo(
    () =>
      filterScheduleClasses(
        SCHEDULE_CLASSES,
        formatFilter,
        campusFilter,
        searchQuery
      ),
    [formatFilter, campusFilter, searchQuery]
  );

  // Scroll-spy to automatically update active nav pill based on scroll position
  useEffect(() => {
    const handleScroll = () => {
      const scheduleEl = document.getElementById('schedule');
      if (!scheduleEl) return;
      const rect = scheduleEl.getBoundingClientRect();
      if (rect.top <= 240) {
        setActiveSection('schedule');
      } else {
        setActiveSection('courses');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavigate = useCallback((section: ActiveNavSection) => {
    setActiveSection(section);
    const targetEl = document.getElementById(section);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleOpenCourseRegistration = useCallback((course: Course) => {
    setModalTarget({
      sourceType: 'course',
      sourceId: course.id,
      courseTitle: course.title,
      openingDate: course.nextOpeningDate,
      scheduleSummary: course.defaultScheduleLabel,
      price: course.price,
      originalPrice: course.originalPrice,
    });
  }, []);

  const handleOpenScheduleRegistration = useCallback((item: ScheduleClass) => {
    setModalTarget({
      sourceType: 'schedule',
      sourceId: item.id,
      courseTitle: item.title,
      openingDate: item.date,
      scheduleSummary: `${item.timeRange} • ${item.scheduleDetail} (${item.format})`,
      format: item.format,
      campus: item.campus,
      price: item.price,
      originalPrice: item.originalPrice,
    });
  }, []);

  const handleCompleteRegistration = useCallback((record: RegistrationRecord) => {
    setRegistrations((prev) => {
      const next = [record, ...prev];
      try {
        window.localStorage.setItem(
          REGISTRATIONS_STORAGE_KEY,
          JSON.stringify(next)
        );
      } catch {
        // Ignore storage quota issues
      }
      return next;
    });
  }, []);

  const handleJumpToToday = useCallback(() => {
    const today = parseIsoDate(TODAY_ISO);
    setViewYear(today.year);
    setViewMonthIndex(today.monthIndex);
    setSelectedDate(TODAY_ISO);
  }, []);

  const handleJumpToScheduleGiaoTiep = useCallback(() => {
    setFormatFilter('ALL');
    setCampusFilter('ALL');
    const today = parseIsoDate(TODAY_ISO);
    setViewYear(today.year);
    setViewMonthIndex(today.monthIndex);
    setSelectedDate(TODAY_ISO);
    handleNavigate('schedule');
  }, [handleNavigate]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col relative">
      {/* Ambient Liquid Glass radial background glow */}
      <div className="tpp-ambient" aria-hidden="true">
        <span className="tpp-ambient-orb-warm" />
        <span className="tpp-ambient-orb-cool" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header
          activeSection={activeSection}
          onNavigate={handleNavigate}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8">
          <CourseSection
            courses={filteredCourses}
            categoryFilter={categoryFilter}
            onCategoryChange={setCategoryFilter}
            searchQuery={searchQuery}
            onClearFilters={() => {
              setCategoryFilter('ALL');
              setSearchQuery('');
            }}
            onJumpToScheduleGiaoTiep={handleJumpToScheduleGiaoTiep}
            registeredIds={registeredIds}
            onRegisterCourse={handleOpenCourseRegistration}
          />

          <ScheduleSection
            filteredClasses={filteredScheduleClasses}
            formatFilter={formatFilter}
            onFormatFilterChange={setFormatFilter}
            campusFilter={campusFilter}
            onCampusFilterChange={setCampusFilter}
            searchQuery={searchQuery}
            onResetFilters={() => {
              setFormatFilter('ALL');
              setCampusFilter('ALL');
              setSearchQuery('');
            }}
            viewYear={viewYear}
            viewMonthIndex={viewMonthIndex}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onChangeMonth={(year, monthIndex) => {
              setViewYear(year);
              setViewMonthIndex(monthIndex);
            }}
            onJumpToToday={handleJumpToToday}
            registeredIds={registeredIds}
            onSelectClass={handleOpenScheduleRegistration}
          />
        </main>

        <footer className="border-t border-[var(--line)] bg-[var(--surface)]/75 backdrop-blur-md">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--muted)]">
            <div className="flex items-center gap-3">
              <span className="w-[62px] h-5 overflow-hidden flex items-center justify-center shrink-0">
                <img
                  src="/assets/aistudio/TPP_logo_PNG_a9220181.png"
                  alt="TPP Academy"
                  referrerPolicy="no-referrer"
                  className="w-[126%] max-w-none h-auto select-none"
                />
              </span>
              <span className="text-[var(--muted)]">
                &copy; 2026 TPP Academy &bull; Học Khôn Ngoan – Không Gian Nan
              </span>
            </div>
            <p className="text-[var(--muted-soft)] text-center sm:text-right">
              Cơ sở 1: Quận 3 &bull; Cơ sở 2: Thủ Đức &bull; Lớp học trực tuyến toàn quốc
            </p>
          </div>
        </footer>
      </div>

      <RegistrationModal
        target={modalTarget}
        onClose={() => setModalTarget(null)}
        onComplete={handleCompleteRegistration}
      />
    </div>
  );
}
