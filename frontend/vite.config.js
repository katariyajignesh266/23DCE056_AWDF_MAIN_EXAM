import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const envDir = fileURLToPath(new URL('../', import.meta.url));
export default defineConfig(({ mode }) => {
  const { PORT = '5000' } = loadEnv(mode, envDir, '');
  const proxy = { '/api': { target: 'http://127.0.0.1:' + PORT } };
  return { plugins: [react()], envDir, server: { proxy }, preview: { proxy } };
});
