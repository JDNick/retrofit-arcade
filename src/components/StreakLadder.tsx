import React from 'react';
import { View, Text } from 'react-native';
export const StreakLadder: React.FC<{ label: string; current: number; cap?: number }>=({label,current,cap=7})=>{
  const cells=Array.from({length:cap},(_,i)=>i+1);
  return (
    <View style={{ marginVertical:8 }}>
      <Text style={{ color:'#fff', marginBottom:4 }}>{label} — {current}×</Text>
      <View style={{ flexDirection:'row', gap:6 }}>
        {cells.map(n=> (
          <View key={n} style={{ width:22, height:22, borderRadius:4, backgroundColor: n<=current?'#39ff14':'#222', borderWidth:1, borderColor:'#0f0' }} />
        ))}
      </View>
    </View>
  );
};
