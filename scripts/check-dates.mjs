// Checks src/lib/dates.ts against Node's full time zone database.
// Run with: npm run test:dates
import assert from 'node:assert/strict';

import {
  addDays,
  addMonths,
  dayPeriod,
  formatDate,
  formatDayMonth,
  formatTime,
  isDate,
  monthWeeks,
  weekdayKey,
  weekdayKeys,
  zurichDate,
  zurichHour,
} from '../src/lib/dates.ts';
import { durationToText, parseDuration, parseTime } from '../src/lib/time.ts';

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

assert.equal(formatDate('2026-11-07'), '07.11.2026');
assert.equal(weekdayKey('2026-11-27'), 'fri');
assert.equal(weekdayKey('2027-01-03'), 'sun');
assert.equal(addMonths('2026-12-15', 1), '2027-01-01');
assert.equal(addMonths('2027-01-31', -1), '2026-12-01');
// Every month from 2025 to 2035: complete weeks, each day once, under the right weekday.
for (let month = '2025-01-01'; month < '2036-01-01'; month = addMonths(month, 1)) {
  const weeks = monthWeeks(month);
  const days = weeks.flat().filter(Boolean);
  const length = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();
  assert.equal(days.length, length, month);
  assert.equal(new Set(days).size, length, month);
  for (const week of weeks) {
    assert.equal(week.length, 7, month);
    week.forEach((day, column) => day && assert.equal(weekdayKeys.indexOf(weekdayKey(day)), column, day));
  }
}

// Dates coming from web links are checked before use.
for (let day = '2025-01-01'; day < '2036-01-01'; day = addDays(day, 1)) assert.ok(isDate(day), day);
for (const value of ['2026-02-29', '2026-13-01', '2026-1-1', 'abc', '', undefined, ['2026-01-01']]) {
  assert.equal(isDate(value), false, String(value));
}

// Start time and duration as typed by the user.
const times = { '': null, 8: '08:00', 830: '08:30', '0830': '08:30', 123: '01:23', '8:30': '08:30', '8.30': '08:30', '23:59': '23:59' };
for (const [text, expected] of Object.entries(times)) assert.equal(parseTime(text), expected, `time ${text}`);
for (const text of ['24', '8:60', '8:5', 'abc', '12345', '-1']) assert.equal(parseTime(text), undefined, `time ${text}`);
const durations = { '': null, 2: 120, '1.5': 90, '1,5': 90, '1:30': 90, '.5': 30, '2.': 120, '0,25': 15, 24: 1440 };
for (const [text, expected] of Object.entries(durations)) assert.equal(parseDuration(text), expected, `duration ${text}`);
for (const text of ['0', '25', '24:01', 'abc', '1:75', '-2']) assert.equal(parseDuration(text), undefined, `duration ${text}`);
// Showing a saved duration and saving it again never changes it.
for (let minutes = 1; minutes <= 1440; minutes += 1) assert.equal(parseDuration(durationToText(minutes)), minutes);

console.log(`Dates OK: ${checked} points in time match Europe/Zurich; calendar and time input OK`);
