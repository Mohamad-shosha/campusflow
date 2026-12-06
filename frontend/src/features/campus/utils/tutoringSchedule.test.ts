import { describe, it, expect } from 'vitest';
import type { TutoringSession } from '../data/campusData';
import {
  dayHeading,
  durationLabel,
  seatsLeft,
  sessionDayKey,
  sessionTimeLabel,
} from './tutoringSchedule';

const session = (over: Partial<TutoringSession>): TutoringSession => ({
  id: 'TUT-1',
  tutorId: '',
  tutorName: 'لمى الشهري',
  tutorAvatarColor: '#116E63',
  tutorRole: '',
  courseCode: 'CS 111',
  courseName: 'مقدمة في البرمجة',
  courseNameEn: 'Intro to Programming',
  coveredLectures: '',
  coveredScope: '',
  hourlyRate: 70,
  durationHours: 1.5,
  totalPrice: 105,
  dateTime: 'الأحد 4:30 م',
  location: 'Library',
  category: 'programming',
  rating: null,
  reviewsCount: 0,
  status: 'open',
  enrolledStudents: [],
  ...over,
});

describe('tutoring schedule labels (campus time, Asia/Riyadh)', () => {
  // 21:30 UTC on Saturday 12 Dec is already 00:30 on Sunday 13 Dec in Riyadh.
  const lateSaturdayUtc = session({ startsAt: '2026-12-12T21:30:00Z' });

  it('groups by the campus day, not the device day', () => {
    expect(sessionDayKey(lateSaturdayUtc)).toBe('2026-12-13');
    expect(sessionDayKey(session({ startsAt: null }))).toBe('undated');
  });

  it('names today and tomorrow, and spells out other days', () => {
    const now = new Date('2026-12-13T09:00:00+03:00');
    expect(dayHeading('2026-12-13', false, now)).toMatch(/^Today · Sunday 13 December$/);
    expect(dayHeading('2026-12-14', true, now)).toMatch(/^غداً · /);
    expect(dayHeading('2026-12-16', false, now)).toBe('Wednesday 16 December');
    expect(dayHeading('2026-12-16', true, now)).toContain('16');
  });

  it('shows the start time in campus time, or the free-text label without one', () => {
    expect(sessionTimeLabel(session({ startsAt: '2026-12-13T13:30:00Z' }), false)).toMatch(
      /4:30\s?(PM|pm)/
    );
    expect(sessionTimeLabel(session({ startsAt: null }), true)).toBe('الأحد 4:30 م');
  });

  it('reads durations naturally', () => {
    expect(durationLabel(1, true)).toBe('ساعة واحدة');
    expect(durationLabel(2, true)).toBe('ساعتان');
    expect(durationLabel(1.5, false)).toBe('1.5 h');
    expect(durationLabel(0.5, true)).toBe('30 دقيقة');
  });

  it('counts seats left, never below zero', () => {
    expect(seatsLeft(session({ maxCapacity: 10, enrolledCount: 7 }))).toBe(3);
    expect(seatsLeft(session({ maxCapacity: 2, enrolledCount: 5 }))).toBe(0);
    expect(seatsLeft(session({ maxCapacity: undefined }))).toBeNull();
  });
});
