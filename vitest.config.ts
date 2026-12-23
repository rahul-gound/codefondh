import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      react: path.resolve(__dirname, 'apps/website/node_modules/react'),
      'react-dom': path.resolve(__dirname, 'apps/website/node_modules/react-dom'),
      '@codefondh/tokens': path.resolve(__dirname, 'packages/tokens/src/index.ts'),
      '@codefondh/react': path.resolve(__dirname, 'packages/react/src/index.ts'),
      '@codefondh/ai': path.resolve(__dirname, 'packages/ai/src/index.ts'),
      '@codefondh/renderer': path.resolve(__dirname, 'packages/renderer/src/index.ts'),
      '@codefondh/mcp': path.resolve(__dirname, 'packages/mcp/src/index.ts'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    testTimeout: 15000,
  },
});
