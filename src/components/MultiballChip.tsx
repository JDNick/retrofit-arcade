import React, { useEffect, useRef } from 'react';
import { View, Text } from 'react-native';
import { useMultiballCountdown } from '../state/useMultiballCountdown';
import { sfx } from '../utils/sound';

function mmss(ms: number) { const s=Math.floor(ms/1000); const m=Math.floor(s/60); const ss=String(s%60).padStart(2,'0'); return `${m}:${ss}`; }

export const MultiballChip = () => {
  const remaining = useMultiballCountdown();
  const lastSec = useRef(0);
  useEffect(() => { const sec = Math.floor(remaining/1000); if (remaining>0 && sec!==lastSec.current) { sfx('tick'); lastSec.current=sec; } }, [remaining]);
  if (remaining <= 0) return null;
  return (
    <View style={{ backgroundColor:'#111', borderColor:'#0ff', borderWidth:1, borderRadius:12, paddingVertical:6, paddingHorizontal:10 }}>
      <Text style={{ color:'#0ff', fontWeight:'700' }}>MULTIBALL {mmss(remaining)}</Text>
      <Text style={{ color:'#9ff', fontSize:12 }}>+0.5× on habits during window</Text>
    </View>
  );
};
