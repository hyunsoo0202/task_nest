export function ConfigError() {
  return (
    <div className="config-error">
      <h1>Task Nest가 아직 설정되지 않았습니다</h1>
      <p>
        이 앱은 할 일을 저장하기 위해 Supabase 프로젝트가 필요합니다. 환경 변수{' '}
        <code>VITE_SUPABASE_URL</code>와 <code>VITE_SUPABASE_ANON_KEY</code>가 없습니다.
      </p>
      <ol>
        <li>
          <a href="https://supabase.com" target="_blank" rel="noreferrer">
            supabase.com
          </a>
          에서 무료 프로젝트를 생성하세요.
        </li>
        <li>
          프로젝트의 SQL 편집기에서 <code>supabase/schema.sql</code>을 실행하세요.
        </li>
        <li>
          <code>.env.example</code>을 <code>.env.local</code>로 복사하고 Settings &rarr; API에서
          프로젝트 URL과 anon key를 입력하세요.
        </li>
        <li>개발 서버를 재시작하세요 (`npm run dev`).</li>
      </ol>
      <p>전체 설정 가이드는 README를 참고하세요.</p>
    </div>
  );
}
