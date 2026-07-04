const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** Formats a local `Date` as `YYYY-MM-DD` (the Postgres `date` column format). */
export function formatDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** Parses a `YYYY-MM-DD` string into a local-midnight `Date` (avoids UTC/timezone shifting). */
export function parseDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function todayISO(): string {
  return formatDate(new Date());
}

/** Adds (or subtracts, for negative `amount`) whole days, safely crossing month/year boundaries. */
export function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

export function formatDateLabel(value: string): string {
  const date = parseDate(value);
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 (${WEEKDAY_LABELS[date.getDay()]})`;
}

export { WEEKDAY_LABELS };
