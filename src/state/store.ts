import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DayInput, DayScore } from '../engine/scoring-engine';

export interface DayWorkoutMeta {
  id: string;
  kind: 'cardio'|'strength';
  durMin: number;
  avgHr?: number;
  distanceM?: number;
  kcal?: number;
}

export interface WeekSummary {
  key: string; total: number; strikes: number; wizardPillars: number; wizardApplied: boolean; penaltyApplied: boolean; days: Record<string, number>;
}

interface AppState {
  today?: DayScore;
  streaks: DayInput['streaksIn'];
  strikes: number;
  week: Record<string, DayScore>;
  multiballEnd?: number;
  workoutMeta: Record<string, DayWorkoutMeta[]|undefined>;
  extraBallEarnedDate?: string;
  strikeProtectActive: boolean;
  summaries: WeekSummary[];
  currentWeek: string;
  profile?: { birthYear?: number };

  setToday: (d: DayScore) => void;
  setStreaks: (s: DayInput['streaksIn']) => void;
  setStrikes: (n: number) => void;
  upsertDay: (d: DayScore) => void;
  startMultiball: (ms?: number) => void;
  clearMultiball: () => void;
  upsertWorkoutMeta: (date: string, meta: DayWorkoutMeta) => void;
  removeWorkoutMeta: (date: string, id: string) => void;
  grantExtraBall: (dateISO: string) => void;
  consumeStrikeProtect: () => void;
  removeOneStrike: () => void;
  closeWeek: () => void;
  ensureWeek: () => void;
  setProfile: (p: AppState['profile']) => void;
}

export const MULTIBALL_MS = 30*60*1000;

import { weekKey } from '../utils/week';
export const useApp = create<AppState>()(persist((set, get) => ({
  today: undefined,
  streaks: {},
  strikes: 0,
  week: {},
  multiballEnd: undefined,
  workoutMeta: {},
  extraBallEarnedDate: undefined,
  strikeProtectActive: false,
  summaries: [],
  currentWeek: weekKey(new Date()),
  profile: {},

  setToday: (today) => set({ today }),
  setStreaks: (s) => set({ streaks: s }),
  setStrikes: (n) => set({ strikes: n }),
  upsertDay: (d) => set({ week: { ...get().week, [d.date]: d } }),
  startMultiball: (ms = MULTIBALL_MS) => set({ multiballEnd: Date.now() + ms }),
  clearMultiball: () => set({ multiballEnd: undefined }),
  upsertWorkoutMeta: (date, meta) => set(s => {
    const list = s.workoutMeta[date] ? [...(s.workoutMeta[date] as DayWorkoutMeta[])] : [];
    const idx = list.findIndex(w => w.id === meta.id);
    if (idx >= 0) list[idx] = meta; else list.push(meta);
    return { workoutMeta: { ...s.workoutMeta, [date]: list } };
  }),
  removeWorkoutMeta: (date, id) => set(s => ({ workoutMeta: { ...s.workoutMeta, [date]: s.workoutMeta[date]?.filter(w => w.id !== id) } })),

  grantExtraBall: (dateISO) => {
    const { strikes, strikeProtectActive } = get();
    const last = get().extraBallEarnedDate;
    if (last === dateISO) return;
    if (strikes > 0) { set({ strikes: Math.max(0, strikes - 1), extraBallEarnedDate: dateISO }); }
    else if (!strikeProtectActive) { set({ strikeProtectActive: true, extraBallEarnedDate: dateISO }); }
  },
  consumeStrikeProtect: () => { if (get().strikeProtectActive) set({ strikeProtectActive: false }); },
  removeOneStrike: () => set(s => ({ strikes: Math.max(0, s.strikes - 1) })),

  closeWeek: () => {
    const state = get();
    const rows = Object.values(state.week);
    if (rows.length === 0) return;
    const totalPre = rows.reduce((s, r) => s + (r?.total ?? 0), 0);
    const strikes = rows.reduce((s, r) => s + (r?.strikesOut ?? 0), 0);
    const wizardPillars = 5; // simplify for v1
    let total = totalPre; let penaltyApplied = false; let wizardApplied = wizardPillars===5;
    if (strikes >= 3) { total = Math.round(total * 0.5); penaltyApplied = true; }
    const days: Record<string, number> = {}; rows.forEach(r => { days[r.date] = r.total; });
    const summary = { key: state.currentWeek, total, strikes, wizardPillars, wizardApplied, penaltyApplied, days };
    set({ summaries: [...state.summaries, summary], week: {}, strikes: 0, strikeProtectActive: false, extraBallEarnedDate: undefined, currentWeek: weekKey(new Date()) });
  },
  ensureWeek: () => { const wk = weekKey(new Date()); if (wk !== get().currentWeek) { get().closeWeek(); set({ currentWeek: wk }); } },
  setProfile: (p) => set({ profile: { ...(get().profile||{}), ...(p||{}) } }),
}), { name: 'retrofit-store', storage: createJSONStorage(() => AsyncStorage) }));
