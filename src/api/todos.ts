import { requireSupabase } from '../lib/supabase';
import type { NewTodoInput, Todo, UpdateTodoInput } from '../types';

export async function listTodosByDate(date: string): Promise<Todo[]> {
  const { data, error } = await requireSupabase()
    .from('todos')
    .select('*')
    .eq('date', date)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Todo[];
}

/** Inclusive date range, used by the statistics page. */
export async function listTodosByDateRange(start: string, end: string): Promise<Todo[]> {
  const { data, error } = await requireSupabase()
    .from('todos')
    .select('*')
    .gte('date', start)
    .lte('date', end)
    .order('date', { ascending: true });

  if (error) throw error;
  return data as Todo[];
}

export async function createTodo(input: NewTodoInput): Promise<Todo> {
  const { data, error } = await requireSupabase()
    .from('todos')
    .insert({ title: input.title, date: input.date })
    .select('*')
    .single();

  if (error) throw error;
  return data as Todo;
}

export async function updateTodo(id: string, patch: UpdateTodoInput): Promise<Todo> {
  const { data, error } = await requireSupabase()
    .from('todos')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return data as Todo;
}

export async function toggleTodoCompleted(id: string, completed: boolean): Promise<Todo> {
  return updateTodo(id, { completed });
}

export async function deleteTodo(id: string): Promise<void> {
  const { error } = await requireSupabase().from('todos').delete().eq('id', id);
  if (error) throw error;
}
