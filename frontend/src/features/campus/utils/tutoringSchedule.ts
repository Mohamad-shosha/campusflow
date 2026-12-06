import type { TutoringSession } from '../data/campusData';

/** Campus time: sessions are shown in Riyadh time whatever the viewer's device zone is. */
const ZONE = 'Asia/Riyadh';
const locale = (isAr: boolean) => (isAr ? 'ar-u-ca-gregory-nu-latn' : 'en-GB');

const parse = (iso: string | null | undefined): Date | null => {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
};

/** Calendar day in campus time, e.g. "2026-12-13" (used to group sessions by day). */
export const campusDayKey = (date: Date): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(date);

/** Group key of a session: its campus day, or 'undated' for sessions without a real start. */
export const sessionDayKey = (s: TutoringSession): string => {
  const start = parse(s.startsAt);
  return start ? campusDayKey(start) : 'undated';
};

/** Heading of a day group: "Today", "Tomorrow" or e.g. "الأحد 13 ديسمبر" / "Sunday 13 December". */
export const dayHeading = (key: string, isAr: boolean, now: Date = new Date()): string => {
  if (key === 'undated') return isAr ? 'مواعيد يحددها المعلم' : 'Time set by the tutor';
  const today = campusDayKey(now);
  const tomorrow = campusDayKey(new Date(now.getTime() + 24 * 3600 * 1000));
  // Noon of that day, so the label never slips across midnight in any zone.
  const date = new Date(`${key}T12:00:00+03:00`);
  const full = new Intl.DateTimeFormat(locale(isAr), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: ZONE,
  }).format(date);
  if (key === today) return isAr ? `اليوم · ${full}` : `Today · ${full}`;
  if (key === tomorrow) return isAr ? `غداً · ${full}` : `Tomorrow · ${full}`;
  return full;
};

/** Start time such as "04:30 م" / "4:30 PM", or the free-text label for undated sessions. */
export const sessionTimeLabel = (s: TutoringSession, isAr: boolean): string => {
  const start = parse(s.startsAt);
  if (!start) return s.dateTime;
  return new Intl.DateTimeFormat(locale(isAr), {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: ZONE,
  }).format(start);
};

/** Duration such as "1.5 ساعة" / "1.5 h" / "90 دقيقة" for sub-hour sessions. */
export const durationLabel = (hours: number, isAr: boolean): string => {
  if (hours < 1) {
    const minutes = Math.round(hours * 60);
    return isAr ? `${minutes} دقيقة` : `${minutes} min`;
  }
  const value = Number.isInteger(hours) ? String(hours) : hours.toFixed(1);
  if (isAr) return hours === 1 ? 'ساعة واحدة' : hours === 2 ? 'ساعتان' : `${value} ساعة`;
  return `${value} h`;
};

/** Start instant for sorting; undated sessions sort last. */
export const startMillis = (s: TutoringSession): number =>
  parse(s.startsAt)?.getTime() ?? Number.MAX_SAFE_INTEGER;

/** Seats left (null when the capacity is unknown). */
export const seatsLeft = (s: TutoringSession): number | null => {
  if (!s.maxCapacity) return null;
  const enrolled = s.enrolledCount ?? s.enrolledStudents.length;
  return Math.max(0, s.maxCapacity - enrolled);
};
