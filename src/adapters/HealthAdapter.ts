import AppleHealthKit, {
  HealthKitPermissions,
  HealthValue,
  HKQuantityTypeIdentifier,
  HKUnit,
  Workout,
} from '@kingstinct/react-native-healthkit';

export type HealthRange = { startDate: string; endDate: string };

const perms: HealthKitPermissions = {
  permissions: {
    read: [
      'HeartRate',
      'StepCount',
      'ActiveEnergyBurned',
      'SleepAnalysis',
      'MindfulSession',
      'DietaryWater',
      'DietaryProtein',
      'Workout',
      'ActivitySummary',
    ],
    write: ['MindfulSession', 'DietaryWater', 'DietaryProtein', 'Workout'],
  },
};

export async function hkAuthorize(): Promise<boolean> {
  return new Promise((resolve, reject) => {
    AppleHealthKit.initHealthKit(perms, (err) => {
      if (err) return reject(err);
      resolve(true);
    });
  });
}

export async function hkSteps(range: HealthRange): Promise<number> {
  return new Promise((resolve, reject) => {
    AppleHealthKit.getDailyStepCountSamples(
      { startDate: range.startDate, endDate: range.endDate },
      (err, results?: HealthValue[]) => {
        if (err || !results) return reject(err ?? new Error('No steps'));
        const total = results.reduce((s, r) => s + (r.value ?? 0), 0);
        resolve(total);
      }
    );
  });
}

export async function hkWorkouts(range: HealthRange): Promise<Workout[]> {
  return new Promise((resolve, reject) => {
    AppleHealthKit.getWorkouts(
      { startDate: range.startDate, endDate: range.endDate },
      (err, results?: Workout[]) => {
        if (err || !results) return reject(err ?? new Error('No workouts'));
        resolve(results);
      }
    );
  });
}

export async function hkSleep(range: HealthRange) {
  return new Promise((resolve, reject) => {
    AppleHealthKit.getSleepSamples(
      { startDate: range.startDate, endDate: range.endDate },
      (err, results) => (err ? reject(err) : resolve(results))
    );
  });
}

export async function hkWriteMindful(startDate: string, endDate: string, metadata?: Record<string, any>) {
  return new Promise((resolve, reject) => {
    AppleHealthKit.saveMindfulSession({ startDate, endDate, metadata }, (err) =>
      err ? reject(err) : resolve(true)
    );
  });
}

export async function hkWriteWater(liters: number, dateISO: string) {
  const unit = HKUnit.liter();
  return new Promise((resolve, reject) => {
    AppleHealthKit.saveQuantitySample(
      HKQuantityTypeIdentifier.DietaryWater,
      unit(liters),
      { start: dateISO, end: dateISO },
      (err) => (err ? reject(err) : resolve(true))
    );
  });
}
