import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.fixmycity.coimbatore',
  appName: 'Fix My City',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
