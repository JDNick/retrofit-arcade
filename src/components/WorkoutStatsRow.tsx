import React from 'react';
import { View, Text } from 'react-native';
import { IntensityBadge } from './IntensityBadge';
import { formatDistance } from '../utils/intensity';
export const WorkoutStatsRow: React.FC<{ kind:'cardio'|'strength'; durMin:number; avgHr?:number; distanceM?:number; age?:number }> = ({ kind, durMin, avgHr, distanceM, age }) => {
  const distance = formatDistance(distanceM); const label = kind==='strength'?'Strength':'Cardio';
  return (
    <View style={{ flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingVertical:6 }}>
      <Text style={{ color:'#fff' }}>{durMin}m {label}{distance?` • ${distance}`:''}{avgHr?` • ${avgHr} bpm`:''}</Text>
      {kind==='cardio' && <IntensityBadge avgHr={avgHr} age={age} />}
    </View>
  );
};
