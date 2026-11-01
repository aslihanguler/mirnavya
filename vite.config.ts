import { defineConfig } from 'vite';

export default defineConfig({
  // Capacitor dosyaları file:// üzerinden yükler, bu yüzden göreli yol
  base: './',
  server: { host: true, port: 5173 },
  build: {
    // Android 7+ cihazlardaki eski WebView'lar (Chrome 61+) için söz dizimini dönüştür
    target: ['es2015', 'chrome61'],
    cssTarget: 'chrome61',
    chunkSizeWarningLimit: 2000,
  },
});
