// Import base ESlint recommended rules
import js from '@eslint/js'
// Import global variables (browser, etc. )
import globals from 'globals'
// React hooks linting rules
import reactHooks from 'eslint-plugin-react-hooks'
// React refresh
import reactRefresh from 'eslint-plugin-react-refresh'
// ESLint config helpers
import { defineConfig, globalIgnores } from 'eslint/config'

// Export ESLint configuration
export default defineConfig([
  
  // Ignore build output folder
  globalIgnores(['dist']),
  {
    // Apply rules to JS and JSX files
    files: ['**/*.{js,jsx}'],
    
    // Extend recommended rule sets
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],

    // Language settings
    languageOptions: {
      ecmaVersion: 2020, // JS version
      globals: globals.browser, // browser globals (window, document)
      
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true }, // enable JSX
        sourceType: 'module',
      },
    },

    // Custom rules
    rules: {
      // Error if variables are unused (except constants like ALL_CAPS)
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
    },
  },
])
