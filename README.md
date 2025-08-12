# RetroFit Arcade — Starter (V1)

This ZIP contains the paste-ready code for Sections 7–15:
- Scoring engine with streaks, combos, Multiball, and diminishing returns.
- RN (Expo) scaffold with Cabinet, Log, Week View.
- Zustand state with week/strike/multiball/workoutMeta.
- HealthKit adapter (iOS).
- Watch bridge stubs (iOS native + RN wrapper).
- Exports (CSV/PDF), audio/haptics utilities, intensity badge.

## How to use

1. Create a fresh Expo app and install deps:
```bash
npx create-expo-app retrofit-arcade --template expo-template-blank-typescript
cd retrofit-arcade
npm i @kingstinct/react-native-healthkit zustand @react-navigation/native @react-navigation/native-stack expo-build-properties expo-av expo-haptics @react-native-async-storage/async-storage expo-notifications expo-print expo-sharing
```

2. Copy the files from this ZIP into your project root, **merging** folders.

3. Replace `app.config.ts` `bundleIdentifier` with your own.

4. iOS native:
```bash
cd ios && pod install && cd ..
```

5. Run:
```bash
npm start
```

> Note: the WAV files are placeholders — replace with short effects in `assets/sfx/`.


## CI: EAS Build via GitHub Actions

1. Commit this repo to GitHub.
2. In GitHub → Settings → Secrets and variables → Actions, add:
   - `EXPO_TOKEN` (from your Expo account settings → Access Tokens)
   - (Optional for auto-submit) `APPLE_ID`, `APPLE_TEAM_ID`, `ASC_APP_ID`
3. Tag a release locally:
   ```bash
   git tag v1.0.0 && git push --tags
   ```
4. The workflow at `.github/workflows/eas-ios.yml` will run on a macOS runner and trigger an **EAS cloud iOS build**.
5. Download the artifact from Expo once it completes (or enable auto-submit to TestFlight).
