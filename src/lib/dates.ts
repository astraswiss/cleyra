// All dates and times in Cleyra are Swiss (Europe/Zurich).
// Computed from the European summer time rule, so every device behaves the same.
// Keep this file free of imports: scripts/check-dates.mjs runs it directly with Node.

const hour = 3_600_000;

// Summer time starts and ends at 01:00 UTC on the last Sunday of March / October.
function lastSunday(year: number, month: number) {
  const date = new Date(Date.UTC(year, month + 1, 0, 1));
  date.setUTCDate(date.getUTCDate() - date.getUTCDay());
  return date.getTime();
}

// A Date whose UTC fields show the wall clock in Zurich.
function zurichClock(now: Date) {
  const time = now.getTime();
  const year = now.getUTCFullYear();
  const summer = time >= lastSunday(year, 2) && time < lastSunday(year, 9);
  return new Date(time + (summer ? 2 : 1) * hour);
}

/** Today in Switzerland as "YYYY-MM-DD" (the format of jobs.date). */
export function zurichDate(now = new Date()) {
  return zurichClock(now).toISOString().slice(0, 10);
}

export function zurichHour(now = new Date()) {
  return zurichClock(now).getUTCHours();
}

export function addDays(date: string, days: number) {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

/** "2026-11-27" -> "27.11." */
export function formatDayMonth(date: string) {
  const [, month, day] = date.split('-');
  return `${day}.${month}.`;
}

/** "08:30:00" -> "08:30" */
export function formatTime(time: string) {
  return time.slice(0, 5);
}

/** "2026-11-27" -> "27.11.2026" */
export function formatDate(date: string) {
  const [year, month, day] = date.split('-');
  return `${day}.${month}.${year}`;
}

export const weekdayKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export const monthKeys = [
  'jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec',
] as const;

/** Day of the week of a date, Monday first. */
export function weekdayKey(date: string) {
  return weekdayKeys[(new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7];
}

/** True for a real date written as "YYYY-MM-DD" (e.g. a value coming from a web link). */
export function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(value);
}

export function startOfMonth(date: string) {
  return `${date.slice(0, 7)}-01`;
}

/** First day of the month `count` months before or after the given one. */
export function addMonths(date: string, count: number) {
  const result = new Date(`${startOfMonth(date)}T00:00:00Z`);
  result.setUTCMonth(result.getUTCMonth() + count);
  return result.toISOString().slice(0, 10);
}

/** The weeks of a month for a calendar grid (Monday first, null = empty cell). */
export function monthWeeks(date: string) {
  const first = startOfMonth(date);
  const days: (string | null)[] = Array(weekdayKeys.indexOf(weekdayKey(first))).fill(null);
  for (let day = first; day < addMonths(first, 1); day = addDays(day, 1)) days.push(day);
  while (days.length % 7 !== 0) days.push(null);
  return Array.from({ length: days.length / 7 }, (_, week) => days.slice(week * 7, week * 7 + 7));
}

export type DayPeriod = 'morning' | 'afternoon' | 'evening';

export function dayPeriod(hourOfDay: number): DayPeriod {
  if (hourOfDay >= 5 && hourOfDay < 12) return 'morning';
  if (hourOfDay >= 12 && hourOfDay < 18) return 'afternoon';
  return 'evening';
}
