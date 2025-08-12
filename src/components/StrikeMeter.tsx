import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useApp } from '../state/store';
import { sfx } from '../utils/sound';
import { hSuccess } from '../utils/haptics';

export const StrikeMeter: React.FC<{ strikes: number }> = ({ strikes }) => {
  const { strikeProtectActive, removeOneStrike } = useApp();
  const lights = [1,2,3].map(i => i <= strikes);
  return (
    <View style={{ padding:12, borderWidth:1, borderColor: strikeProtectActive?'#3f6':'#f55', borderRadius:8, backgroundColor: strikeProtectActive?'#001a0a':'#190000' }}>
      <Text style={{ color: strikeProtectActive?'#9f9':'#faa', marginBottom:8, fontWeight:'700' }}>STRIKES {strikeProtectActive ? '— PROTECT READY' : ''}</Text>
      <View style={{ flexDirection:'row', gap:8, alignItems:'center' }}>
        {lights.map((on, idx) => (
          <View key={idx} style={{ width:16, height:16, borderRadius:8, backgroundColor: on?'#ff3333':'#330000', borderWidth:1, borderColor:'#ff6666' }} />
        ))}
        <Text style={{ color:'#fff', marginLeft:8 }}>({strikes}/3)</Text>
      </View>
      {strikeProtectActive && strikes > 0 && (
        <Pressable onPress={() => { removeOneStrike(); sfx('coin'); hSuccess(); }} style={{ marginTop:10, paddingVertical:6, paddingHorizontal:10, borderWidth:1, borderColor:'#3f6', borderRadius:6 }}>
          <Text style={{ color:'#9f9' }}>Use Protect to remove one strike</Text>
        </Pressable>
      )}
    </View>
  );
};
