import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite doesn't read .gitignore. Full paths, so source folders named `runs` are still watched.
const ignored = ['.isaac-venv', 'runs'].map((dir) => resolve(import.meta.dirname, dir));

export default defineConfig({
  plugins: [react()],
  server: { hmr: false, ws: false, watch: { ignored } },
});
