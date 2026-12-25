import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES, SCHEDULE_CLASSES } from '../data/academyData';
import {
  buildMonthCalendarGrid,
  filterCourses,
  filterScheduleClasses,
  findNearestAvailableDate,
  formatVietnameseDayHeader,
  formatVnd,
  normalizeVietnamese,
  validateRegistrationForm,
} from './academyLogic';

test('normalizeVietnamese removes accents and lowercases text', () => {
  assert.equal(normalizeVietnamese('Tiếng Anh Giao Tiếp'), 'tieng anh giao tiep');
  assert.equal(normalizeVietnamese('Đào tạo VSTEP'), 'dao tao vstep');
});

test('formatVnd formats Vietnamese currency accurately', () => {
  assert.equal(formatVnd(5800000), '5.800.000đ');
  assert.equal(formatVnd(7500000), '7.500.000đ');
});

test('filterCourses filters by category and accent-insensitive search', () => {
  assert.equal(filterCourses(COURSES, 'ALL', '').length, 6);
  assert.equal(filterCourses(COURSES, 'TOEIC', '').length, 3);
  assert.equal(filterCourses(COURSES, 'VSTEP', '').length, 3);
  assert.equal(filterCourses(COURSES, 'ALL', 'ky nang 750').length, 0);
  assert.equal(filterCourses(COURSES, 'ALL', '750').length, 1);
  assert.equal(filterCourses(COURSES, 'ALL', 'vstep b2')[0].id, 'vstep-b2');
});

test('filterScheduleClasses filters by format, campus, and search query', () => {
  const dec24All = filterScheduleClasses(SCHEDULE_CLASSES, 'ALL', 'ALL', '').filter(
    (c) => c.date === '2026-12-24'
  );
  assert.equal(dec24All.length, 3);

  const dec24Offline = filterScheduleClasses(SCHEDULE_CLASSES, 'Offline', 'ALL', '').filter(
    (c) => c.date === '2026-12-24'
  );
  assert.equal(dec24Offline.length, 1);
  assert.equal(dec24Offline[0].title, 'Luyện Thi VSTEP B1');

  const campus1 = filterScheduleClasses(
    SCHEDULE_CLASSES,
    'ALL',
    'Cơ sở 1 - Quận 3',
    ''
  );
  assert.ok(campus1.length > 0);
  assert.ok(campus1.every((item) => item.campus === 'Cơ sở 1 - Quận 3'));

  const giaoTiepSearch = filterScheduleClasses(
    SCHEDULE_CLASSES,
    'ALL',
    'ALL',
    'giao tiep'
  );
  assert.ok(giaoTiepSearch.some((item) => item.date === '2026-12-24'));
});

test('buildMonthCalendarGrid produces accurate Dec 2026 Monday-first layout', () => {
  const cells = buildMonthCalendarGrid(2026, 11); // December 2026
  assert.equal(cells.length, 35); // 5 full weeks: Nov 30 .. Jan 3
  assert.equal(cells[0].isoDate, '2026-11-30');
  assert.equal(cells[0].inCurrentMonth, false);
  assert.equal(cells[1].isoDate, '2026-12-01');
  assert.equal(cells[1].inCurrentMonth, true);
  assert.equal(cells[34].isoDate, '2027-01-03');
  assert.equal(cells[34].inCurrentMonth, false);
});

test('formatVietnameseDayHeader returns accurate weekday and DD/MM', () => {
  assert.equal(formatVietnameseDayHeader('2026-12-24'), 'Thứ 5, 24/12');
  assert.equal(formatVietnameseDayHeader('2026-12-27'), 'Chủ nhật, 27/12');
  assert.equal(formatVietnameseDayHeader('2026-12-02'), 'Thứ 4, 02/12');
});

test('findNearestAvailableDate selects nearest class day and prefers upcoming on ties', () => {
  const dates = ['2026-12-08', '2026-12-11', '2026-12-15'];
  assert.equal(findNearestAvailableDate('2026-12-10', dates), '2026-12-11');
  assert.equal(findNearestAvailableDate('2026-12-13', dates), '2026-12-15');
  assert.equal(findNearestAvailableDate('2026-12-01', dates), '2026-12-08');
  assert.equal(findNearestAvailableDate('2026-12-10', []), null);
});

test('validateRegistrationForm catches empty and invalid inputs', () => {
  const emptyErrors = validateRegistrationForm({
    fullName: '',
    phone: '',
    email: '',
    note: '',
  });
  assert.ok(emptyErrors.fullName);
  assert.ok(emptyErrors.phone);
  assert.ok(emptyErrors.email);

  const invalidErrors = validateRegistrationForm({
    fullName: 'A',
    phone: '12345',
    email: 'invalid-email',
    note: '',
  });
  assert.ok(invalidErrors.fullName);
  assert.ok(invalidErrors.phone);
  assert.ok(invalidErrors.email);

  const validErrors = validateRegistrationForm({
    fullName: 'Nguyễn Minh Anh',
    phone: '0901 234 567',
    email: 'minhanh@example.com',
    note: '',
  });
  assert.deepEqual(validErrors, {});
});
