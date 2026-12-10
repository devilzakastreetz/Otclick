import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'kz.otclick',
  appName: 'Otclick',
  webDir: 'dist',
  backgroundColor: '#9FE870',
  android: {
    allowMixedContent: false,
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
