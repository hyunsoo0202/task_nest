import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // The data hooks (src/hooks/*) intentionally fetch on mount by calling
      // an async function from `useEffect`, the pattern documented at
      // https://react.dev/reference/react/useEffect#fetching-data-with-effects.
      // This app has no data-fetching library, so this rule is disabled
      // rather than restructuring working code to satisfy it.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
])
