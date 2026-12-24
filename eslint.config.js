import globals from 'globals';
export default [
  {
    files: ['**/*.js', '**/*.mjs'],
    languageOptions: { ecmaVersion: 'latest', globals: globals.browser },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['error', { caughtErrors: 'none', args: 'none', varsIgnorePattern: '^_' }],
      'no-unreachable': 'error',
      'no-duplicate-imports': 'error',
      'no-redeclare': 'error',
      'no-import-assign': 'error',
      'no-const-assign': 'error',
      'no-func-assign': 'error',
      'no-dupe-keys': 'error',
      'no-dupe-args': 'error',
      'no-unsafe-optional-chaining': 'error',
    },
  },
  { files: ['scripts/**', 'tests/**'], languageOptions: { globals: globals.node } },
];
