import { Audio } from 'expo-av';
let coin: Audio.Sound | null = null; let multiballStart: Audio.Sound | null = null; let tick: Audio.Sound | null = null; let warning: Audio.Sound | null = null;
export async function loadSounds(){
  await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
  try {
    const [c]=await Audio.Sound.createAsync(require('../../assets/sfx/coin.wav'));
    const [m]=await Audio.Sound.createAsync(require('../../assets/sfx/multiball.wav'));
    const [t]=await Audio.Sound.createAsync(require('../../assets/sfx/tick.wav'));
    const [w]=await Audio.Sound.createAsync(require('../../assets/sfx/warning.wav'));
    coin=c; multiballStart=m; tick=t; warning=w;
  } catch {}
}
export async function sfx(name:'coin'|'multiball'|'tick'|'warning'){ const map={coin,multiball:multiballStart,tick,warning} as const; const snd=map[name]; try{ await snd?.replayAsync(); }catch{} }
