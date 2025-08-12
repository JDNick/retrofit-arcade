import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { loadSounds } from './src/utils/sound';
import { useApp } from './src/state/store';
import { startOfLocalDay } from './src/utils/week';
import Cabinet from './src/screens/Cabinet';
import Log from './src/screens/Log';
import WeekView from './src/screens/WeekView';
import { initWatchBridge } from './src/bridges/watch-scoring';

const Stack = createNativeStackNavigator();
export default function App() {
  const ensureWeek = useApp(s => s.ensureWeek);
  useEffect(() => {
    (async () => { try { await loadSounds(); } catch {} })();
    initWatchBridge();
    ensureWeek();
    let lastDay = startOfLocalDay().getTime();
    const id = setInterval(() => {
      const nowDay = startOfLocalDay().getTime();
      if (nowDay !== lastDay) { lastDay = nowDay; ensureWeek(); }
    }, 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Cabinet" component={Cabinet} />
        <Stack.Screen name="Log" component={Log} />
        <Stack.Screen name="Week" component={WeekView} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
