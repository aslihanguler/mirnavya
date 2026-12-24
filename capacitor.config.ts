import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // kimlik oyunun ilk adından kalma: değişirse telefon bunu ayrı bir uygulama sayar, kayıtlar eskisinde kalır
  appId: 'com.kedikasabasi.app',
  appName: 'Mirnavia',
  webDir: 'dist',
  backgroundColor: '#2a1f2e',
};

export default config;
