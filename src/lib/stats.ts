import { parseDate } from './date';
import type { PeriodBucketDef } from './period';
import type { Todo } from '../types';

export interface StatBucket {
  key: string;
  label: string;
  completed: number;
  total: number;
  /** 0-100, defined as 0 when the bucket has no todos. */
  rate: number;
}

export function computeBucketStats(todos: Todo[], buckets: PeriodBucketDef[]): StatBucket[] {
  return buckets.map((bucket) => {
    let completed = 0;
    let total = 0;

    for (const todo of todos) {
      const todoDate = parseDate(todo.date);
      if (todoDate >= bucket.rangeStart && todoDate <= bucket.rangeEnd) {
        total += 1;
        if (todo.completed) completed += 1;
      }
    }

    return {
      key: bucket.key,
      label: bucket.label,
      completed,
      total,
      rate: total > 0 ? (completed / total) * 100 : 0,
    };
  });
}
