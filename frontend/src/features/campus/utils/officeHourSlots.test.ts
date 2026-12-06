import { describe, it, expect } from 'vitest';
import type { TimeSlot } from '../data/campusData';
import {
  dayShortLabel,
  facultyInitials,
  groupSlotsByDay,
  openSlotsWithin,
  slotDayKey,
} from './officeHourSlots';

const slot = (startTime: string | undefined, available = true): TimeSlot => ({
  id: startTime ?? 'static',
  startTime,
  time: '10:00 ص',
  timeEn: '10:00 AM',
  duration: '15 دقيقة',
  available,
});

describe('office-hour slot helpers (campus time, Asia/Riyadh)', () => {
  it('keys slots by the campus day, not the device day', () => {
    // 21:30 UTC Saturday is already Sunday 00:30 in Riyadh.
    expect(slotDayKey(slot('2026-12-12T21:30:00Z'))).toBe('2026-12-13');
    expect(slotDayKey(slot(undefined))).toBe('undated');
  });

  it('groups consecutive slots by day, keeping their order', () => {
    const days = groupSlotsByDay([
      slot('2026-12-13T07:00:00Z'),
      slot('2026-12-13T07:15:00Z'),
      slot('2026-12-15T07:00:00Z'),
    ]);
    expect(days.map(d => [d.key, d.slots.length])).toEqual([
      ['2026-12-13', 2],
      ['2026-12-15', 1],
    ]);
  });

  it('names today and tomorrow, and shortens other days', () => {
    const now = new Date('2026-12-13T09:00:00+03:00');
    expect(dayShortLabel('2026-12-13', false, now)).toBe('Today');
    expect(dayShortLabel('2026-12-14', true, now)).toBe('غداً');
    expect(dayShortLabel('2026-12-16', false, now)).toBe('Wed 16 Dec');
  });

  it('counts only open, upcoming slots inside the window', () => {
    const now = new Date('2026-12-13T09:00:00+03:00');
    const slots = [
      slot('2026-12-13T05:00:00Z'), // already started
      slot('2026-12-14T07:00:00Z'),
      slot('2026-12-14T07:15:00Z', false), // booked
      slot('2026-12-25T07:00:00Z'), // beyond 7 days
    ];
    expect(openSlotsWithin(slots, 7, now)).toBe(1);
  });

  it('builds initials without the title, kinship words or the article', () => {
    expect(facultyInitials('د. خالد بن سليمان العمري')).toBe('خع');
    expect(facultyInitials('Dr. Khalid S. Al-Omari')).toBe('KO');
    expect(facultyInitials('د. محمد مزهر')).toBe('مم');
  });
});
