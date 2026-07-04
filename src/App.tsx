import { useState } from 'react';
import { ConfigError } from './components/ConfigError';
import { StatsPage } from './components/StatsPage';
import { TodoApp } from './components/TodoApp';
import { isSupabaseConfigured } from './lib/supabase';

type View = 'day' | 'stats';

function App() {
  const [view, setView] = useState<View>('day');

  if (!isSupabaseConfigured) {
    return <ConfigError />;
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">
          <svg className="logo-mark" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <circle cx="14" cy="15" r="10" stroke="currentColor" strokeWidth="2" opacity="0.9" />
            <path
              d="M4.5 12.5c3-4 6-6 9.5-6s6.5 2 9.5 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.55"
              fill="none"
            />
            <circle cx="14" cy="15" r="3.2" fill="currentColor" />
          </svg>
          <h1 className="logo-wordmark">Task Nest</h1>
        </div>
        <nav className="view-tabs">
          <button
            type="button"
            className={`btn${view === 'day' ? ' view-tab-active' : ''}`}
            onClick={() => setView('day')}
          >
            오늘의 할 일
          </button>
          <button
            type="button"
            className={`btn${view === 'stats' ? ' view-tab-active' : ''}`}
            onClick={() => setView('stats')}
          >
            통계
          </button>
        </nav>
      </header>

      <div className="app-view" key={view}>
        {view === 'day' ? <TodoApp /> : <StatsPage />}
      </div>
    </div>
  );
}

export default App;
