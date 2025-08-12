import React, { useState } from 'react';
import { View, Text, Button } from 'react-native';
import { scoreDay, type DayInput } from '../engine/scoring-engine';
import { useApp } from '../state/store';

export default function Log() {
  const { setToday, streaks, strikes, upsertDay, startMultiball } = useApp();
  const [msg, setMsg] = useState('');
  const today = new Date().toISOString().slice(0,10);

  function quickScore() {
    const nowISO = new Date().toISOString();
    const logs: DayInput['logs'] = [
      { key: 'workout_strength', value: 25, start: nowISO },
      { key: 'meditation', value: 12, start: nowISO },
      { key: 'journaling', value: 10, start: nowISO },
    ];
    const result = scoreDay({ date: today, logs, streaksIn: streaks, strikesIn: strikes, usedNudgeThisWeek: false, earlyBirdCutoff: '07:00' });
    setToday(result); upsertDay(result);
    if ((result.comboFlags?.length ?? 0) > 0) startMultiball();
    setMsg(`Scored: ${result.total} pts`);
  }

  return (
    <View style={{ flex:1, backgroundColor:'#111', padding:24 }}>
      <Text style={{ color:'#fff', fontSize:22, marginBottom:12 }}>Quick Log</Text>
      <Button title="Early Bird Triple" onPress={quickScore} />
      <Text style={{ color:'#fff', marginTop:16 }}>{msg}</Text>
    </View>
  );
}
