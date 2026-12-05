import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative asset paths also work when GitHub Pages serves a project subpath.
  base: './',
});
