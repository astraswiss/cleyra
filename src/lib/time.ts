// Start time and duration as typed by the user.
// Keep this file free of imports: scripts/check-dates.mjs runs it directly with Node.
// "undefined" means the text is not valid; "null" means the field was left empty.

/** "8", "830", "08:30", "8.30" -> "08:30" */
export function parseTime(text: string): string | null | undefined {
  const value = text.trim();
  if (!value) return null;
  const match = /^(\d{1,2})(?:[:.h]?(\d{2}))?$/.exec(value);
  if (!match) return undefined;
  const hours = Number(match[1]);
  const minutes = Number(match[2] ?? 0);
  if (hours > 23 || minutes > 59) return undefined;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** Hours as "2", "1.5", "1,5" or "1:30" -> minutes (1 minute to 24 hours). */
export function parseDuration(text: string): number | null | undefined {
  const value = text.trim();
  if (!value) return null;
  const clock = /^(\d{1,2}):([0-5]\d)$/.exec(value);
  let minutes: number;
  if (clock) minutes = Number(clock[1]) * 60 + Number(clock[2]);
  else if (/^(\d{1,2}([.,]\d{0,2})?|[.,]\d{1,2})$/.test(value)) {
    minutes = Math.round(Number(value.replace(',', '.')) * 60);
  } else return undefined;
  return minutes >= 1 && minutes <= 1440 ? minutes : undefined;
}

/** Minutes -> the text shown in the duration field: 90 -> "1.5", 100 -> "1:40" */
export function durationToText(minutes: number) {
  // Multiples of 3 minutes are exact with two decimals; others are shown as h:mm.
  if (minutes % 3 === 0) return String(minutes / 60);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}
