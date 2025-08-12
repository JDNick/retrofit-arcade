import React from 'react';
import { View, Text } from 'react-native';
import { WorkoutStatsRow } from './WorkoutStatsRow';
import { DayWorkoutMeta } from '../state/store';
export const WorkoutList: React.FC<{ items: DayWorkoutMeta[]; age?: number; title?: string }> = ({ items, age, title='Workouts' }) => {
  if (!items || items.length === 0) return null; const totalMin = items.reduce((s,w)=>s+(w.durMin||0),0);
  return (
    <View style={{ marginTop:12, borderColor:'#0f0', borderWidth:1, borderRadius:8, padding:10 }}>
      <Text style={{ color:'#9f9', marginBottom:6 }}>{title} • {totalMin} min total</Text>
      {items.map(w => (<WorkoutStatsRow key={w.id} kind={w.kind} durMin={w.durMin} avgHr={w.avgHr} distanceM={w.distanceM} age={age} />))}
    </View>
  );
};
