import { useCallback, useEffect, useState } from 'react';
import { listTodosByDate } from '../api/todos';
import { toErrorMessage } from '../lib/errors';
import type { Todo } from '../types';

export function useTodos(date: string) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setTodos(await listTodosByDate(date));
    } catch (err) {
      setError(toErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { todos, loading, error, refresh };
}
