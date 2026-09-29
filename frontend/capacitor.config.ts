import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'org.pashupulse.app',
  appName: 'PashuPulse',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;

