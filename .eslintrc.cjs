const tsparser = require('@typescript-eslint/parser');
const tsplugin = require('@typescript-eslint/eslint-plugin');
const jsdoc = require('eslint-plugin-jsdoc');
const sonarjs = require('eslint-plugin-sonarjs');

module.exports = [
  {
    ignores: [
      'node_modules/**',
      'out/**',
      'coverage/**',
      'data/**',
      'testws/**',
      '**/*.d.ts',
      'dist/**',
      '__mocks__/**',
    ],
  },
  {
    files: ['**/*.ts'],
    languageOptions: {
      parser: tsparser,
      parserOptions: {
        ecmaVersion: 2021,
        sourceType: 'module',
      },
    },
    plugins: {
      jsdoc,
      sonarjs,
      '@typescript-eslint': tsplugin,
    },
    settings: {
      jsdoc: { mode: 'typescript' },
    },
    rules: {
      'eqeqeq': 'warn',
      'no-throw-literal': 'warn',
      'sonarjs/cognitive-complexity': ['error', 10],
      'jsdoc/require-jsdoc': [
        'error',
        {
          require: {
            FunctionDeclaration: true,
            MethodDefinition: true,
            ClassDeclaration: true,
            ArrowFunctionExpression: true,
            FunctionExpression: true,
          },
        },
      ],
      'jsdoc/require-param': 'error',
      'jsdoc/require-returns': 'error',
    },
  }
];
