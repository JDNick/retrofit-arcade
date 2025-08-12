import React, { useMemo } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useApp } from '../state/store';
import { StreakLadder } from '../components/StreakLadder';
import { StrikeMeter } from '../components/StrikeMeter';
import { WizardBadge } from '../components/WizardBadge';

function weekDatesAround(d: Date) {
  const day = new Date(d);
  const dow = (day.getDay() + 6) % 7; // Monday start
  const monday = new Date(day); monday.setDate(day.getDate() - dow); monday.setHours(0,0,0,0);
  const dates: string[] = []; for (let i=0;i<7;i++){ const t=new Date(monday); t.setDate(monday.getDate()+i); dates.push(t.toISOString().slice(0,10)); }
  return dates;
}

export default function WeekView() {
  const { week, closeWeek, summaries, workoutMeta, profile } = useApp();
  const dates = useMemo(() => weekDatesAround(new Date()), []);
  const rows = dates.map(d => week[d]).filter(Boolean);
  const total = rows.reduce((s, r) => s + (r?.total ?? 0), 0);
  const strikes = rows.reduce((s, r) => s + (r?.strikesOut ?? 0), 0);
  const latest = rows[rows.length-1]; const streaks = (latest?.streaksOut ?? {}) as any;
  const wizardProgress = 5; // simplify
  const age = profile?.birthYear ? (new Date().getFullYear() - profile!.birthYear!) : undefined;

  return (
    <ScrollView style={{ flex:1, backgroundColor:'#000', padding:16 }}>
      <Text style={{ color:'#39ff14', fontSize:22, marginBottom:8 }}>WEEK VIEW</Text>
      <Text style={{ color:'#0f0', marginBottom:12 }}>Points: {total.toLocaleString()} • Strikes: {strikes} • Wizard pillars: {wizardProgress}/5</Text>

      <View style={{ flexDirection:'row', gap:12, marginBottom:16 }}>
        <View style={{ flex:1 }}><StrikeMeter strikes={strikes} /></View>
        <View style={{ flex:1 }}><WizardBadge progress={wizardProgress} /></View>
      </View>

      <View style={{ borderColor:'#0f0', borderWidth:1, padding:12, borderRadius:8, marginBottom:16 }}>
        <Text style={{ color:'#9f9', marginBottom:8 }}>Streak Ladders</Text>
        <StreakLadder label="Strength" current={streaks['workout_strength'] ?? 0} />
        <StreakLadder label="Cardio" current={streaks['workout_cardio'] ?? 0} />
        <StreakLadder label="Mobility" current={streaks['mobility'] ?? 0} />
        <StreakLadder label="Mindfulness" current={Math.max(streaks['meditation'] ?? 0, streaks['journaling'] ?? 0)} />
        <StreakLadder label="Recovery (Steps)" current={streaks['steps'] ?? 0} />
      </View>

      <View style={{ borderColor:'#ff0', borderWidth:1, padding:12, borderRadius:8 }}>
        <Text style={{ color:'#ff0', marginBottom:8 }}>Daily Breakdown</Text>
        {dates.map((d) => (
          <View key={d} style={{ paddingVertical:6, borderBottomColor:'#222', borderBottomWidth:1 }}>
            <View style={{ flexDirection:'row', justifyContent:'space-between' }}>
              <Text style={{ color:'#fff' }}>{d}</Text>
              <Text style={{ color:'#9f9' }}>{week[d]?.total ?? 0} pts</Text>
            </View>
            {(workoutMeta[d]||[]).map(w => (
              <Text key={w.id} style={{ color:'#aaa', fontSize:12, marginTop:2 }}>• {w.durMin}m {w.kind}{w.avgHr?` • ${w.avgHr} bpm`:''}{w.distanceM?` • ${(w.distanceM/1000).toFixed(1)} km`:''}</Text>
            ))}
          </View>
        ))}
      </View>

      <Pressable onPress={closeWeek} style={{ marginTop:16, alignSelf:'flex-end', borderWidth:1, borderColor:'#ff0', borderRadius:8, paddingVertical:8, paddingHorizontal:12 }}>
        <Text style={{ color:'#ff0', fontWeight:'700' }}>Close Week</Text>
      </Pressable>

      {summaries.length > 0 && (
        <View style={{ marginTop:20, borderTopColor:'#222', borderTopWidth:1, paddingTop:12 }}>
          <Text style={{ color:'#9f9', marginBottom:6 }}>Past Weeks</Text>
          {summaries.slice(-5).reverse().map(s => (
            <View key={s.key} style={{ flexDirection:'row', justifyContent:'space-between', paddingVertical:6 }}>
              <Text style={{ color:'#fff' }}>{s.key}</Text>
              <Text style={{ color: s.penaltyApplied ? '#f88' : '#9f9' }}>{s.total} pts</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
