import type { Todo } from '../types';

interface TodoItemProps {
  todo: Todo;
  onToggle: (todo: Todo) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
}

export function TodoItem({ todo, onToggle, onEdit, onDelete }: TodoItemProps) {
  return (
    <li className={`todo-item${todo.completed ? ' todo-item-completed' : ''}`}>
      <label className="todo-check">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo)}
          aria-label={`"${todo.title}"을(를) ${todo.completed ? '미완료' : '완료'}로 표시`}
        />
        <span className="todo-check-mark" aria-hidden="true" />
      </label>

      <div className="todo-item-body">
        <div className="todo-item-header">
          <span className="todo-item-title">{todo.title}</span>
        </div>
      </div>

      <div className="todo-item-actions">
        <button type="button" className="btn btn-small" onClick={() => onEdit(todo)}>
          수정
        </button>
        <button
          type="button"
          className="btn btn-small btn-danger"
          onClick={() => onDelete(todo)}
        >
          삭제
        </button>
      </div>
    </li>
  );
}
