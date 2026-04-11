/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

/**
 * Vitest config for integration tests in ../testing/frontend/
 * Run with: npm run test:integration
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '../../frontend/src': path.resolve(__dirname, './src'),
      '@testing-library/react': path.resolve(__dirname, './node_modules/@testing-library/react'),
      '@testing-library/jest-dom': path.resolve(__dirname, './node_modules/@testing-library/jest-dom'),
      'react/jsx-runtime': path.resolve(__dirname, './node_modules/react/jsx-runtime'),
      'react/jsx-dev-runtime': path.resolve(__dirname, './node_modules/react/jsx-dev-runtime'),
      'react-dom/client': path.resolve(__dirname, './node_modules/react-dom/client'),
      'react-dom': path.resolve(__dirname, './node_modules/react-dom'),
      'react': path.resolve(__dirname, './node_modules/react'),
      'date-fns': path.resolve(__dirname, './node_modules/date-fns'),
      'react-router-dom': path.resolve(__dirname, './node_modules/react-router-dom'),
    },
  },
  server: {
    fs: {
      allow: ['..'],
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
    include: [
      '../testing/frontend/**/*.test.{ts,tsx}',
    ],
  },
});
