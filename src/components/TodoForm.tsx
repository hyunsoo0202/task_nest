import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Todo } from '../types';

interface TodoFormProps {
  initial?: Todo | null;
  onSubmit: (title: string) => Promise<void>;
  onCancel: () => void;
}

export function TodoForm({ initial, onSubmit, onCancel }: TodoFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(initial);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('제목을 입력해 주세요.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(trimmedTitle);
    } catch (err) {
      setError(err instanceof Error ? err.message : '할 일을 저장하지 못했습니다.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <h2>{isEditing ? '할 일 수정' : '새 할 일'}</h2>

      <label className="field">
        <span>제목 *</span>
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="무엇을 해야 하나요?"
          autoFocus
        />
      </label>

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? '저장 중...' : isEditing ? '변경 사항 저장' : '할 일 추가'}
        </button>
        <button type="button" className="btn" onClick={onCancel} disabled={submitting}>
          취소
        </button>
      </div>
    </form>
  );
}
