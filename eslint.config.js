import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // Archivos generados automáticamente
  globalIgnores([
    'dist',
    'coverage',
    '.nyc_output',
    'public/mockServiceWorker.js',
    'cypress/videos',
    'cypress/screenshots',
  ]),

  // Configuración general de JavaScript y React
  {
    files: ['**/*.{js,jsx}'],

    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],

    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.jest,
      },

      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
  },

  // Configuración específica para Cypress
  {
    files: ['cypress/**/*.{js,jsx}'],

    languageOptions: {
      globals: {
        ...globals.mocha,

        // Variables globales proporcionadas por Cypress
        cy: 'readonly',
        Cypress: 'readonly',
      },
    },
  },
])
