module.exports = {
  root: true,
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react/recommended'
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: { jsx: true },
  },
  plugins: ['@typescript-eslint', 'react'],
  settings: { react: { version: 'detect' } },
  rules: {
    // Using the new JSX transform; React import not required
    'react/react-in-jsx-scope': 'off',
    // TypeScript provides typing; disable prop-types rule for TSX files
    'react/prop-types': 'off',
    // Allow `any` where necessary during migration; consider enabling later
    '@typescript-eslint/no-explicit-any': 'off',
    // Ignore unused args starting with underscore; make it a warning to reduce CI failures while we fix code
    '@typescript-eslint/no-unused-vars': ['warn', { 'argsIgnorePattern': '^_' }],
    // Some projects use unescaped entities; allow them for now
    'react/no-unescaped-entities': 'off',
    // Allow catch blocks that rethrow for explicit logging patterns
    'no-useless-catch': 'off'
  },
};
