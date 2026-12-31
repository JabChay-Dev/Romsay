import { defineConfig } from 'vite';

export default defineConfig({
  server: { proxy: { '/api/sora': 'http://127.0.0.1:5000' } },
  esbuild: { jsx: 'automatic' },
});
