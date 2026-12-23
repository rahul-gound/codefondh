import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@codefondh/tokens/tokens.css': path.resolve(__dirname, '../../packages/tokens/src/tokens.css'),
      '@codefondh/tokens': path.resolve(__dirname, '../../packages/tokens/src/index.ts'),
      '@codefondh/react': path.resolve(__dirname, '../../packages/react/src/index.ts'),
      '@codefondh/ai': path.resolve(__dirname, '../../packages/ai/src/index.ts'),
      '@codefondh/renderer': path.resolve(__dirname, '../../packages/renderer/src/index.ts'),
    },
  },
  server: {
    port: 5173,
    host: '0.0.0.0',
    allowedHosts: true,
  },
  preview: {
    port: 4173,
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
