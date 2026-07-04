import { useState } from 'react';
import { createTodo, deleteTodo, toggleTodoCompleted, updateTodo } from '../api/todos';
import { useTodos } from '../hooks/useTodos';
import { addDays, formatDate, formatDateLabel, parseDate, todayISO } from '../lib/date';
import { toErrorMessage } from '../lib/errors';
import type { Todo } from '../types';
import { TodoForm } from './TodoForm';
import { TodoList } from './TodoList';

export function TodoApp() {
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const { todos, loading, error, refresh: refreshTodos } = useTodos(selectedDate);

  const [showForm, setShowForm] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  function openCreateForm() {
    setEditingTodo(null);
    setShowForm(true);
  }

  function openEditForm(todo: Todo) {
    setEditingTodo(todo);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingTodo(null);
  }

  function goPrevDay() {
    setSelectedDate(formatDate(addDays(parseDate(selectedDate), -1)));
  }

  function goNextDay() {
    setSelectedDate(formatDate(addDays(parseDate(selectedDate), 1)));
  }

  function goToday() {
    setSelectedDate(todayISO());
  }

  async function handleSubmit(title: string) {
    if (editingTodo) {
      await updateTodo(editingTodo.id, { title });
    } else {
      await createTodo({ title, date: selectedDate });
    }
    closeForm();
    await refreshTodos();
  }

  async function handleToggle(todo: Todo) {
    setActionError(null);
    try {
      await toggleTodoCompleted(todo.id, !todo.completed);
      await refreshTodos();
    } catch (err) {
      setActionError(toErrorMessage(err));
    }
  }

  async function handleDelete(todo: Todo) {
    if (!window.confirm(`"${todo.title}" 항목을 삭제할까요?`)) return;
    setActionError(null);
    try {
      await deleteTodo(todo.id);
      await refreshTodos();
    } catch (err) {
      setActionError(toErrorMessage(err));
    }
  }

  return (
    <div>
      <div className="date-nav">
        <button type="button" className="btn btn-small" onClick={goPrevDay} aria-label="전날">
          &lsaquo;
        </button>
        <span className="date-nav-label">{formatDateLabel(selectedDate)}</span>
        <button type="button" className="btn btn-small" onClick={goNextDay} aria-label="다음날">
          &rsaquo;
        </button>
        <input
          type="date"
          className="date-nav-input"
          value={selectedDate}
          onChange={(event) => setSelectedDate(event.target.value)}
          aria-label="날짜 선택"
        />
        <button type="button" className="btn btn-small" onClick={goToday}>
          오늘
        </button>
        <button type="button" className="btn btn-primary" onClick={openCreateForm}>
          + 할 일 추가
        </button>
      </div>

      {actionError && <p className="form-error">{actionError}</p>}
      {error && <p className="form-error">{error}</p>}

      {loading ? (
        <p className="empty-state">할 일을 불러오는 중...</p>
      ) : (
        <TodoList todos={todos} onToggle={handleToggle} onEdit={openEditForm} onDelete={handleDelete} />
      )}

      {showForm && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <TodoForm
              key={editingTodo?.id ?? 'new'}
              initial={editingTodo}
              onSubmit={handleSubmit}
              onCancel={closeForm}
            />
          </div>
        </div>
      )}
    </div>
  );
}
