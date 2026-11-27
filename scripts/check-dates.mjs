// Checks src/lib/dates.ts against Node's full time zone database.
// Run with: npm run test:dates
import assert from 'node:assert/strict';

import { addDays, dayPeriod, formatDayMonth, formatTime, zurichDate, zurichHour } from '../src/lib/dates.ts';

const reference = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Zurich',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23',
});

// Every half hour from 2025 to 2035, including all summer time changes.
let checked = 0;
for (let time = Date.UTC(2025, 0, 1); time < Date.UTC(2036, 0, 1); time += 1_800_000) {
  const now = new Date(time);
  const parts = Object.fromEntries(reference.formatToParts(now).map((p) => [p.type, p.value]));
  const expected = `${parts.year}-${parts.month}-${parts.day} ${Number(parts.hour)}`;
  const actual = `${zurichDate(now)} ${zurichHour(now)}`;
  assert.equal(actual, expected, now.toISOString());
  checked += 1;
}

assert.equal(addDays('2026-12-31', 1), '2027-01-01');
assert.equal(addDays('2028-02-28', 1), '2028-02-29');
assert.equal(addDays('2026-03-29', 1), '2026-03-30');
assert.equal(addDays('2026-03-01', -1), '2026-02-28');
assert.equal(formatDayMonth('2026-11-07'), '07.11.');
assert.equal(formatTime('08:30:00'), '08:30');
assert.deepEqual(
  [4, 5, 11, 12, 17, 18, 23].map(dayPeriod),
  ['evening', 'morning', 'morning', 'afternoon', 'afternoon', 'evening', 'evening'],
);

console.log(`Dates OK: ${checked} points in time match Europe/Zurich`);
