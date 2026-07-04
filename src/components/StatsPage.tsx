import { useCallback, useEffect, useState } from 'react';
import { listTodosByDateRange } from '../api/todos';
import { formatDate } from '../lib/date';
import { toErrorMessage } from '../lib/errors';
import { formatPeriodLabel, getBuckets, getPeriodRange, shiftPeriod } from '../lib/period';
import type { PeriodMode } from '../lib/period';
import { computeBucketStats } from '../lib/stats';
import type { Todo } from '../types';
import { CountBarChart } from './CountBarChart';
import { RateLineChart } from './RateLineChart';
import { RateRing } from './RateRing';

const PERIOD_MODES: PeriodMode[] = ['week', 'month', 'quarter', 'year'];

const PERIOD_TAB_LABELS: Record<PeriodMode, string> = {
  week: '주',
  month: '월',
  quarter: '분기',
  year: '년',
};

const CURRENT_PERIOD_LABELS: Record<PeriodMode, string> = {
  week: '이번 주',
  month: '이번 달',
  quarter: '이번 분기',
  year: '올해',
};

export function StatsPage() {
  const [mode, setMode] = useState<PeriodMode>('week');
  const [anchor, setAnchor] = useState(() => new Date());
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const range = getPeriodRange(mode, anchor);
      setTodos(await listTodosByDateRange(formatDate(range.start), formatDate(range.end)));
    } catch (err) {
      setError(toErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [mode, anchor]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function handleModeChange(nextMode: PeriodMode) {
    setMode(nextMode);
    setAnchor(new Date());
  }

  function handlePrev() {
    setAnchor(shiftPeriod(mode, anchor, -1));
  }

  function handleNext() {
    setAnchor(shiftPeriod(mode, anchor, 1));
  }

  function handleCurrent() {
    setAnchor(new Date());
  }

  const range = getPeriodRange(mode, anchor);
  const buckets = getBuckets(mode, range);
  const stats = computeBucketStats(todos, buckets);
  const totalCount = todos.length;
  const completedCount = todos.filter((todo) => todo.completed).length;
  const rate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <section className="stats-page">
      <div className="period-tabs" role="tablist">
        {PERIOD_MODES.map((periodMode) => (
          <button
            key={periodMode}
            type="button"
            role="tab"
            aria-selected={mode === periodMode}
            className={`btn${mode === periodMode ? ' period-tab-active' : ''}`}
            onClick={() => handleModeChange(periodMode)}
          >
            {PERIOD_TAB_LABELS[periodMode]}
          </button>
        ))}
      </div>

      <div className="period-nav">
        <button type="button" className="btn btn-small" onClick={handlePrev} aria-label="이전 기간">
          &lsaquo;
        </button>
        <span className="period-label">{formatPeriodLabel(mode, range)}</span>
        <button type="button" className="btn btn-small" onClick={handleNext} aria-label="다음 기간">
          &rsaquo;
        </button>
        <button type="button" className="btn btn-small" onClick={handleCurrent}>
          {CURRENT_PERIOD_LABELS[mode]}
        </button>
      </div>

      {error && <p className="form-error">{error}</p>}

      {loading ? (
        <p className="empty-state">통계를 불러오는 중...</p>
      ) : totalCount === 0 ? (
        <p className="empty-state">할 일이 없습니다.</p>
      ) : (
        <>
          <div className="stat-headline">
            <RateRing rate={rate} />
            <div className="stat-headline-text">
              <span className="stat-headline-value">
                {completedCount} / {totalCount}
              </span>
              <span className="stat-headline-rate">완료율 {rate}%</span>
            </div>
          </div>

          <div className="chart-section">
            <h3>완료율 추이</h3>
            <RateLineChart buckets={stats} />
          </div>

          <div className="chart-section">
            <h3>완료 / 전체 개수</h3>
            <CountBarChart buckets={stats} />
          </div>
        </>
      )}
    </section>
  );
}
