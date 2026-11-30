export default [
  { ignores: ['dist/**', '.dist-build/**'] },
  {
    files: ['**/*.js'],
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      'no-unreachable': 'error',
      'no-unused-vars': ['error', { args: 'after-used' }],
      'no-duplicate-imports': 'error',
      'no-dupe-keys': 'error',
      'no-constant-condition': 'error',
      'no-undef': 'error',
      'no-redeclare': 'error',
    },
    languageOptions: {
      ecmaVersion: 'latest',
      globals: Object.fromEntries(['console', 'process', 'URL', 'URLSearchParams', 'fetch', 'AbortSignal', 'Request', 'Response', 'Headers', 'Buffer', 'setTimeout', 'clearTimeout', 'TextDecoder'].map(key => [key, 'readonly'])),
    },
  },
  {
    files: ['assets/*.js'],
    languageOptions: {
      globals: Object.fromEntries(['window', 'document', 'localStorage', 'sessionStorage', 'location', 'navigator', 'IntersectionObserver', 'requestAnimationFrame', 'FormData', 'crypto', 'Event', 'Element', 'Node', 'HTMLElement', 'HTMLAnchorElement', 'HTMLButtonElement', 'HTMLDetailsElement', 'HTMLSelectElement', 'HTMLFormElement'].map(key => [key, 'readonly'])),
    },
  },
];
