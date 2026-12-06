import type { TimeSlot } from '../data/campusData';

/** Stable identity of a slot. Time labels repeat across days, so never select by label alone. */
export const slotKey = (slot: TimeSlot): string => slot.id ?? slot.time;

/** Slots that have not started yet (slots without a timestamp are kept, e.g. static demo data). */
export const upcomingSlots = (slots: TimeSlot[], now: Date = new Date()): TimeSlot[] =>
  slots.filter(s => !s.startTime || new Date(s.startTime).getTime() > now.getTime());

/** Short day label such as "Tue, 17 Nov" / "الثلاثاء 17 نوفمبر" (Gregorian, Latin digits). */
export const slotDayLabel = (slot: TimeSlot, isAr: boolean): string => {
  if (!slot.startTime) return '';
  const date = new Date(slot.startTime);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(isAr ? 'ar-u-ca-gregory-nu-latn' : 'en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Riyadh',
  }).format(date);
};

const ZONE = 'Asia/Riyadh';

/** Campus day of a slot ("2026-12-13"), or 'undated' for slots without a timestamp. */
export const slotDayKey = (slot: TimeSlot): string => {
  if (!slot.startTime) return 'undated';
  const date = new Date(slot.startTime);
  if (Number.isNaN(date.getTime())) return 'undated';
  return new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(date);
};

export interface SlotDay {
  key: string;
  slots: TimeSlot[];
}

/** Slots grouped by campus day, in time order (the input is expected sorted, as the API sends it). */
export const groupSlotsByDay = (slots: TimeSlot[]): SlotDay[] => {
  const days: SlotDay[] = [];
  for (const slot of slots) {
    const key = slotDayKey(slot);
    const day = days.find(d => d.key === key);
    if (day) day.slots.push(slot);
    else days.push({ key, slots: [slot] });
  }
  return days;
};

/** Short heading of a day: "اليوم" / "غداً" / "Today" / "Tomorrow", else e.g. "Sun 13 Dec". */
export const dayShortLabel = (key: string, isAr: boolean, now: Date = new Date()): string => {
  if (key === 'undated') return isAr ? 'المواعيد' : 'Slots';
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(d);
  if (key === fmt(now)) return isAr ? 'اليوم' : 'Today';
  if (key === fmt(new Date(now.getTime() + 864e5))) return isAr ? 'غداً' : 'Tomorrow';
  return new Intl.DateTimeFormat(isAr ? 'ar-u-ca-gregory-nu-latn' : 'en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: ZONE,
  }).format(new Date(`${key}T12:00:00+03:00`));
};

/** Open slots starting within the next `days` days. */
export const openSlotsWithin = (slots: TimeSlot[], days: number, now: Date = new Date()): number =>
  upcomingSlots(slots, now).filter(
    s =>
      s.available &&
      (!s.startTime || new Date(s.startTime).getTime() < now.getTime() + days * 864e5)
  ).length;

/** Two-letter initials, ignoring the "د." / "Dr." title and the Arabic/English "ال" / "Al-" article. */
export const facultyInitials = (name: string): string => {
  const words = name
    .replace(/^(د\.|Dr\.?|Prof\.?)\s*/i, '')
    .split(/\s+/)
    .filter(w => w && !/^(بن|بنت|bin|bint)$/i.test(w) && !/^[A-Z]\.$/.test(w));
  const strip = (w: string) => w.replace(/^(ال|Al-)/i, '');
  const first = words[0] ? strip(words[0]).charAt(0) : '';
  const last = words.length > 1 ? strip(words[words.length - 1]!).charAt(0) : '';
  return (first + last).toUpperCase() || '؟';
};
