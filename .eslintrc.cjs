module.exports = {
  root: true,
  env: {
    browser: true,
    es2021: true,
  },
  parser: 'vue-eslint-parser',
  parserOptions: {
    parser: '@typescript-eslint/parser',
    ecmaVersion: 2021,
    sourceType: 'module',
  },
  extends: [
    'eslint:recommended',
    'plugin:vue/vue3-recommended',
    'plugin:@typescript-eslint/recommended',
  ],
  rules: {
    // Report TypeScript errors as ESLint errors
    '@typescript-eslint/no-explicit-any': 'error', // Disallow "any" type
    '@typescript-eslint/no-unused-vars': ['error'], // Disallow unused variables
    '@typescript-eslint/explicit-function-return-type': ['error'], // Enforce explicit return types
    '@typescript-eslint/no-non-null-assertion': 'error', // Disallow non-null assertions (!)
    'vue/multi-word-component-names': 'off', // Example: adjust based on your needs
  },
};
