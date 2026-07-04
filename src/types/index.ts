export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  /** ISO `YYYY-MM-DD`. Fixed at creation time; never changed by an edit. */
  date: string;
  created_at: string;
  updated_at: string;
}

export interface NewTodoInput {
  title: string;
  date: string;
}

export interface UpdateTodoInput {
  title?: string;
  completed?: boolean;
}
