import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: ['node_modules/**'],
  },
  js.configs.recommended,
  {
    files: ['index.js'],
    languageOptions: {
      globals: globals.browser,
      sourceType: 'commonjs',
    },
  },
  {
    files: ['test/**/*.js'],
    languageOptions: {
      // the tests set a simulated page's document as a global
      globals: { ...globals.node, document: 'writable' },
      sourceType: 'commonjs',
    },
  },
];
