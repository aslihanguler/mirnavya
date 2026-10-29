import { defineConfig } from 'vite';

export default defineConfig({
  // Capacitor dosyaları file:// üzerinden yükler, bu yüzden göreli yol
  base: './',
  server: { host: true, port: 5173 },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 2000,
  },
});
