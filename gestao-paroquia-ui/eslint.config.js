/**
 * ESLint (flat config) do frontend.
 *
 * Duas famílias de regras:
 * 1. Higiene geral (typescript-eslint recommended, react-hooks, jsx-a11y recommended).
 * 2. Fronteiras DDD/Hexagonal do AGENTS.md §4.1, via `no-restricted-imports`:
 *    - `domain/` e `application/` não conhecem React, MUI, TanStack Query, Zod nem Axios;
 *    - Axios só vive em `infrastructure/` (adapters HTTP de cada contexto e `shared/infrastructure`).
 *
 * Política de zero warnings: `npm run lint` executa `eslint . --max-warnings=0` e falha em
 * qualquer erro ou aviso no ambiente local, pre-commit e CI.
 */
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import prettier from 'eslint-config-prettier';

const bibliotecasDeUi = [
  'react',
  'react-dom',
  'react-dom/*',
  '@mui/*',
  '@tanstack/*',
  'zod',
  'axios',
  'react-hook-form',
];

const restringirUi = (camada) => ({
  patterns: [
    {
      group: bibliotecasDeUi,
      message: `${camada}/ é TypeScript puro: sem React, MUI, TanStack Query, Zod ou Axios (AGENTS.md §4.1).`,
    },
  ],
});

export default tseslint.config(
  { ignores: ['dist/**', 'coverage/**', 'node_modules/**', 'public/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  jsxA11y.flatConfigs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-empty': 'error',
      'no-useless-catch': 'error',
      'jsx-a11y/no-autofocus': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      // Axios e apiClient são exclusivos de infrastructure/ (adapters de contexto e shared/infrastructure).
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'axios', message: 'Axios é exclusivo de infrastructure/ (AGENTS.md §4.1).' },
            {
              name: '@/shared/infrastructure/http/client',
              message: 'apiClient é exclusivo de infrastructure/ (AGENTS.md §4.1).',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/infrastructure/**/*.{ts,tsx}', 'src/**/*.test.{ts,tsx}', 'src/app/setupTests.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    files: ['src/contextos/*/domain/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', restringirUi('domain')] },
  },
  {
    files: ['src/contextos/*/application/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', restringirUi('application')] },
  },
  {
    files: ['**/*.test.{ts,tsx}', 'src/app/setupTests.ts'],
    rules: { '@typescript-eslint/no-explicit-any': 'off' },
  },
  {
    // O logger estruturado é o único sink autorizado de console.* (AGENTS.md: sem console.log fora dele).
    files: ['src/shared/infrastructure/logging/logger.ts'],
    rules: { 'no-console': 'off' },
  },
  {
    files: ['*.config.{js,ts}'],
    languageOptions: { globals: globals.node },
  },
  prettier
);
