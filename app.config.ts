// app.config.ts
import { ExpoConfig } from 'expo-config';

const config: ExpoConfig = {
  name: 'RetroFit Arcade',
  slug: 'retrofit-arcade',
  scheme: 'retrofit',
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.jdn.retrofit', // ← change this
    infoPlist: {
      NSHealthShareUsageDescription: 'RetroFit reads your workouts, steps, heart rate, sleep, and mindfulness to score your habits.',
      NSHealthUpdateUsageDescription: 'RetroFit writes workouts, hydration, protein, and mindful sessions you log in the app.',
    },
  },
  plugins: [
    [
      'expo-build-properties',
      {
        ios: {
          useFrameworks: 'static',
          entitlements: { 'com.apple.developer.healthkit': true },
        },
      },
    ],
  ],
  extra: {
    eas: { projectId: 'd004c466-7721-4153-9a51-ac7b1b7c623c' }
  }
};
export default config;
