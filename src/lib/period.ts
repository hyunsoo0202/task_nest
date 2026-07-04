import { addDays, formatDate, WEEKDAY_LABELS } from './date';

export type PeriodMode = 'week' | 'month' | 'quarter' | 'year';

export interface PeriodRange {
  start: Date;
  end: Date;
}

export interface PeriodBucketDef {
  key: string;
  label: string;
  rangeStart: Date;
  rangeEnd: Date;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** Inclusive start/end of the period (of `mode`) that contains `ref`. */
export function getPeriodRange(mode: PeriodMode, ref: Date): PeriodRange {
  switch (mode) {
    case 'week': {
      // Monday-first week: getDay() is 0=Sun..6=Sat, so days-since-Monday is (day+6)%7.
      const mondayOffset = (ref.getDay() + 6) % 7;
      const start = addDays(ref, -mondayOffset);
      return { start, end: addDays(start, 6) };
    }
    case 'month': {
      const start = new Date(ref.getFullYear(), ref.getMonth(), 1);
      // Day 0 of the next month rolls back to the last day of this month
      // (handles 28/29/30/31-day months, including leap Februaries).
      const end = new Date(ref.getFullYear(), ref.getMonth() + 1, 0);
      return { start, end };
    }
    case 'quarter': {
      const quarterStartMonth = Math.floor(ref.getMonth() / 3) * 3;
      const start = new Date(ref.getFullYear(), quarterStartMonth, 1);
      const end = new Date(ref.getFullYear(), quarterStartMonth + 3, 0);
      return { start, end };
    }
    case 'year': {
      return { start: new Date(ref.getFullYear(), 0, 1), end: new Date(ref.getFullYear(), 11, 31) };
    }
  }
}

/** Reference date for the next/previous period, derived from the current period's start. */
export function shiftPeriod(mode: PeriodMode, ref: Date, direction: 1 | -1): Date {
  const { start } = getPeriodRange(mode, ref);
  switch (mode) {
    case 'week':
      return addDays(start, 7 * direction);
    case 'month':
      return new Date(start.getFullYear(), start.getMonth() + direction, 1);
    case 'quarter':
      return new Date(start.getFullYear(), start.getMonth() + 3 * direction, 1);
    case 'year':
      return new Date(start.getFullYear() + direction, 0, 1);
  }
}

/**
 * One bucket per day for 주/월 (week/month), one bucket per month for 분기/년
 * (quarter/year) — always one granularity level finer than the period itself.
 */
export function getBuckets(mode: PeriodMode, range: PeriodRange): PeriodBucketDef[] {
  if (mode === 'week' || mode === 'month') {
    const buckets: PeriodBucketDef[] = [];
    for (let cursor = range.start; cursor <= range.end; cursor = addDays(cursor, 1)) {
      const label = mode === 'week' ? WEEKDAY_LABELS[cursor.getDay()] : String(cursor.getDate());
      buckets.push({ key: formatDate(cursor), label, rangeStart: cursor, rangeEnd: cursor });
    }
    return buckets;
  }

  const buckets: PeriodBucketDef[] = [];
  let cursor = new Date(range.start.getFullYear(), range.start.getMonth(), 1);
  while (cursor <= range.end) {
    const monthEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
    buckets.push({
      key: `${cursor.getFullYear()}-${pad2(cursor.getMonth() + 1)}`,
      label: `${cursor.getMonth() + 1}월`,
      rangeStart: cursor,
      rangeEnd: monthEnd,
    });
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
  }
  return buckets;
}

export function formatPeriodLabel(mode: PeriodMode, range: PeriodRange): string {
  switch (mode) {
    case 'week':
      return `${range.start.getFullYear()}년 ${range.start.getMonth() + 1}월 ${range.start.getDate()}일 ~ ${
        range.end.getMonth() + 1
      }월 ${range.end.getDate()}일`;
    case 'month':
      return `${range.start.getFullYear()}년 ${range.start.getMonth() + 1}월`;
    case 'quarter':
      return `${range.start.getFullYear()}년 ${Math.floor(range.start.getMonth() / 3) + 1}분기`;
    case 'year':
      return `${range.start.getFullYear()}년`;
  }
}
