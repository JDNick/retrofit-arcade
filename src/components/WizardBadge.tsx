import React, { useEffect, useRef } from 'react';
import { View, Text, Animated } from 'react-native';
export const WizardBadge: React.FC<{ progress: number; target?: number }> = ({ progress, target = 5 }) => {
  const glow = useRef(new Animated.Value(0)).current; const complete = progress >= target;
  useEffect(()=>{ if(complete){ const loop=Animated.loop(Animated.sequence([
    Animated.timing(glow,{toValue:1,duration:800,useNativeDriver:false}),
    Animated.timing(glow,{toValue:0,duration:800,useNativeDriver:false}),
  ])); loop.start(); return ()=>loop.stop(); } },[complete]);
  const color = complete ? '#39ff14' : '#444';
  return (
    <Animated.View style={{ padding:12, borderWidth:1, borderColor:'#39ff14', borderRadius:10, backgroundColor:'#001900' }}>
      <Text style={{ color:'#9f9', fontWeight:'700', marginBottom:6 }}>WIZARD MODE</Text>
      <View style={{ flexDirection:'row', alignItems:'center', gap:8 }}>
        {Array.from({ length: target }, (_, i) => (
          <View key={i} style={{ width:18, height:18, borderRadius:4, backgroundColor: i < progress ? color : '#112', borderWidth:1, borderColor:'#3c3' }} />
        ))}
        <Text style={{ color:'#9f9', marginLeft:8 }}>{progress}/{target} pillars</Text>
      </View>
      {complete && <Text style={{ color:'#cfc', marginTop:8 }}>Wizard bonus ready: 2× weekly combo bonus!</Text>}
    </Animated.View>
  );
};
