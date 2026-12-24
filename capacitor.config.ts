import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Google Play'deki kimlik: uygulama oluşturulduktan sonra değiştirilemez, değişirse telefon da oyunu ayrı bir uygulama sayar
  appId: 'com.moonbiegames.mirnavya',
  appName: 'Mirnavia',
  webDir: 'dist',
  backgroundColor: '#2a1f2e',
};

export default config;
