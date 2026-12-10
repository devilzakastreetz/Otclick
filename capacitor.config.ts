import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'kz.otclick',
  appName: 'Otclick',
  webDir: 'dist',
  backgroundColor: '#0EA5E9',
  android: {
    allowMixedContent: false,
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
