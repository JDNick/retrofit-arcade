import React from 'react';
import { View, Text } from 'react-native';
import { classifyIntensity, type Intensity } from '../utils/intensity';
export const IntensityBadge: React.FC<{ avgHr?: number; age?: number }> = ({ avgHr, age }) => {
  const level: Intensity = classifyIntensity(avgHr, age);
  const map = { unknown:{label:'—',bg:'#333',fg:'#bbb'}, below:{label:'Below Z2',bg:'#332222',fg:'#ff8888'}, z2:{label:'Z2',bg:'#223322',fg:'#9f9'}, z3:{label:'Z3',bg:'#223044',fg:'#8fd3ff'}, z4plus:{label:'Z4+',bg:'#40223a',fg:'#ff9ff3'}, } as const;
  const s = map[level];
  return (<View style={{ backgroundColor:s.bg, borderColor:s.fg, borderWidth:1, paddingVertical:4, paddingHorizontal:8, borderRadius:6 }}><Text style={{ color:s.fg, fontWeight:'700', fontSize:12 }}>{s.label}</Text></View>);
};
