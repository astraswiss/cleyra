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

export type DayPeriod = 'morning' | 'afternoon' | 'evening';

export function dayPeriod(hourOfDay: number): DayPeriod {
  if (hourOfDay >= 5 && hourOfDay < 12) return 'morning';
  if (hourOfDay >= 12 && hourOfDay < 18) return 'afternoon';
  return 'evening';
}
