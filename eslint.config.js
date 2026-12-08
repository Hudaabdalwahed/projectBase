import js from '@eslint/js';
import vue from 'eslint-plugin-vue';
import vueParser from 'vue-eslint-parser';
import tsParser from '@typescript-eslint/parser';
import tseslint from '@typescript-eslint/eslint-plugin';
import prettier from 'eslint-plugin-prettier';
import checkFile from 'eslint-plugin-check-file';
import prettierConfig from 'eslint-config-prettier';
import globals from 'globals';

export default [
  /* ==================================================
   * Global ignores
   * ================================================== */
  {
    ignores: ['dist/**', 'node_modules/**', '*.config.*', '*.d.ts'],
  },

  js.configs.recommended,
  { files: ['scripts/**/*.mjs'], languageOptions: { globals: globals.node } },

  /* ==================================================
   * TypeScript files (.ts, .tsx)
   * ================================================== */
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        project: ['./tsconfig.eslint.json'],
        tsconfigRootDir: process.cwd(),
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.es2021,
      },
    },
    plugins: {
      '@typescript-eslint': tseslint,
      'check-file': checkFile,
      prettier,
    },
    rules: {
      /* ── TypeScript practical rules ── */
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/strict-boolean-expressions': 'off',
      '@typescript-eslint/no-non-null-assertion': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],

      /* ── File naming conventions ── */
      'check-file/filename-naming-convention': [
        'error',
        {
          '**/*.store.ts': 'KEBAB_CASE',     // user.store.ts
          '**/*.api.ts': 'KEBAB_CASE',       // users.api.ts
          '**/*.schema.ts': 'KEBAB_CASE',    // user.schema.ts
          '**/*.dto.ts': 'KEBAB_CASE',       // user.dto.ts
          '**/*.spec.ts': 'KEBAB_CASE',
          '**/*.ts': 'KEBAB_CASE',
        },
      ],

      /* ── Naming conventions ── */
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: ['variable', 'function'],
          format: ['camelCase'],
          leadingUnderscore: 'allowSingleOrDouble',
          trailingUnderscore: 'allowSingleOrDouble',
        },
        {
          selector: 'variable',
          modifiers: ['const'],
          format: ['UPPER_CASE', 'camelCase'],
          leadingUnderscore: 'allow',
        },
        {
          selector: ['typeLike', 'interface', 'class'],
          format: ['PascalCase'],
        },
        {
          selector: 'function',
          format: ['camelCase'],
          filter: {
            regex: '^use[A-Z]',
            match: true,
          },
          leadingUnderscore: 'forbid',
        },
      ],

      /* ── General JS rules ── */
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'no-debugger': 'error',
      'no-unused-vars': 'off',

      /* ── Prettier ── */
      'prettier/prettier': [
        'error',
        {
          singleQuote: true,
          semi: true,
          trailingComma: 'es5',
          printWidth: 100,
          tabWidth: 2,
          useTabs: false,
          bracketSpacing: true,
          arrowParens: 'always',
        },
      ],
    },
  },

  /* ==================================================
   * Vue files (*.vue)
   * ================================================== */
  {
    files: ['**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tsParser,
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
      globals: {
        ...globals.browser,
        ...globals.es2021,
      },
    },
    plugins: {
      vue,
      prettier,
      'check-file': checkFile,
      '@typescript-eslint': tseslint,
    },
    rules: {
      /* ── Vue rules ── */
      'vue/multi-word-component-names': 'off',
      'vue/component-name-in-template-casing': ['error', 'PascalCase'],
      'vue/no-unused-vars': 'warn',
      'vue/no-mutating-props': 'error',
      'vue/no-side-effects-in-computed-properties': 'error',
      'vue/no-v-html': 'warn',
      'no-undef': 'off',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': 'error',
      'vue/require-default-prop': 'warn',
      'vue/require-prop-types': 'warn',

      /* ── TS inside Vue ── */
      '@typescript-eslint/no-explicit-any': 'off',

      /* ── File naming for Vue ── */
      'check-file/filename-naming-convention': [
        'error',
        {
          '*.vue': 'PASCAL_CASE',            // UserProfile.vue
          '**/views/*.vue': 'PASCAL_CASE',   // UsersListView.vue
          '**/layout/*.vue': 'PASCAL_CASE',
        },
      ],

      /* ── Prettier ── */
      'prettier/prettier': 'error',
    },
  },

  /* ==================================================
   * Prettier override (must be last)
   * ================================================== */
  prettierConfig,
];
