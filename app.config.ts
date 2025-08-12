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
};
export default config;
