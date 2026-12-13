const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function pad(value: number): string {
  return value.toString().padStart(2, '0');
}

/**
 * Dates in frontmatter are treated as wall-clock times and stored as UTC by
 * the content layer, so every formatter uses UTC getters. This keeps the
 * displayed time identical in dev, in CI, and on any build machine.
 */

/** e.g. "13" — the day of the month, shown large in diary cards */
export function formatDayOfMonth(date: Date): string {
  return pad(date.getUTCDate());
}

/** e.g. "Sun" */
export function formatWeekday(date: Date): string {
  return WEEKDAYS[date.getUTCDay()];
}

/** e.g. "13 Sat" */
export function formatDay(date: Date): string {
  return `${formatDayOfMonth(date)} ${formatWeekday(date)}`;
}

/** e.g. "22:10" (24-hour clock) */
export function formatTime(date: Date): string {
  return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
}

/** e.g. "December 2026" */
export function formatMonthYear(date: Date): string {
  return `${MONTH_NAMES[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** e.g. "December 13, 2026" */
export function formatFullDate(date: Date): string {
  return `${MONTH_NAMES[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

/** e.g. "December 13, 2026 · 22:10" */
export function formatDateTime(date: Date): string {
  return `${formatFullDate(date)} · ${formatTime(date)}`;
}

/** Stable key for grouping entries by month, e.g. "2026-12" */
export function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;
}
