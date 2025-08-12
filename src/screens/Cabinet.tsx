import React, { useState } from 'react';
import { View, Text, Button, Platform } from 'react-native';
import { hkAuthorize, hkSteps, hkWorkouts } from '../adapters/HealthAdapter';
import { scoreDay, HABITS, type DayInput } from '../engine/scoring-engine';
import { useApp } from '../state/store';
import { MultiballChip } from '../components/MultiballChip';
import { WorkoutList } from '../components/WorkoutList';

export default function Cabinet() {
  const { setToday, streaks, strikes, upsertDay, startMultiball, workoutMeta, profile } = useApp();
  const [authorized, setAuthorized] = useState(false);
  const [status, setStatus] = useState<string>('');
  const todayKey = new Date().toISOString().slice(0,10);

  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(start.getTime() + 24*60*60*1000);

  async function syncHealth() {
    if (Platform.OS !== 'ios') { setStatus('HealthKit not available on this platform.'); return; }
    try {
      setStatus('Authorizing…'); await hkAuthorize(); setAuthorized(true); setStatus('Reading…');
      const steps = await hkSteps({ startDate: start.toISOString(), endDate: end.toISOString() });
      const workouts = await hkWorkouts({ startDate: start.toISOString(), endDate: end.toISOString() });
      const logs: DayInput['logs'] = [];
      if (steps >= HABITS.steps.min) logs.push({ key: 'steps', value: steps, start: start.toISOString() });
      for (const w of workouts) {
        const durMin = (new Date(w.endDate).getTime() - new Date(w.startDate).getTime())/60000;
        if (durMin >= 20) logs.push({ key: 'workout_cardio', value: durMin, start: w.startDate, end: w.endDate });
      }
      const day = scoreDay({ date: todayKey, logs, streaksIn: streaks, strikesIn: strikes, usedNudgeThisWeek: false, earlyBirdCutoff: '07:00' });
      setToday(day); upsertDay(day);
      if ((day.comboFlags?.length ?? 0) > 0) startMultiball();
      setStatus('Scored!');
    } catch (e: any) { setStatus(`Health sync failed: ${e?.message ?? e}`); }
  }

  const age = profile?.birthYear ? (new Date().getFullYear() - profile!.birthYear!) : undefined;
  const list = workoutMeta[todayKey] || [];

  return (
    <View style={{ flex:1, backgroundColor:'#000', alignItems:'center', justifyContent:'center', padding:24 }}>
      <View style={{ position:'absolute', top:16, right:16 }}><MultiballChip /></View>
      <Text style={{ color:'#39ff14', fontSize:28, marginBottom:12 }}>RETROFIT ARCADE</Text>
      <Text style={{ color:'#0f0', marginBottom:16 }}>{authorized? 'HealthKit authorized' : 'Not authorized'}</Text>
      <Button title="Sync & Score" onPress={syncHealth} />
      <Text style={{ color:'#fff', marginTop:16 }}>{status}</Text>
      {list.length>0 && <WorkoutList items={list} age={age} title="Today’s Workouts" />}
    </View>
  );
}
