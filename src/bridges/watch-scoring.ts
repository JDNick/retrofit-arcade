import { addWatchListener, sendToWatch } from '../native/RetrofitWatchBridge';
import { scoreDay, type DayInput } from '../engine/scoring-engine';
import { useApp } from '../state/store';

let unsub:any; export function initWatchBridge(){ if (unsub) return; unsub = addWatchListener((msg:any)=>{
  try{
    const state = useApp.getState(); const date = new Date().toISOString().slice(0,10); const logs: DayInput['logs']=[];
    switch(msg.type){
      case 'habit_done': logs.push({ key: msg.key, value: 10, start: msg.start }); break;
      case 'workout_stop': {
        const kindNum:number=msg.kind;
        const durMin=Math.max(0,Math.round((msg.durationSec??0)/60));
        const avgHr=Number(msg.avgHr??0);
        const startIso=msg.start; const endIso=msg.end;
        const STRENGTH=63;
        const key = (kindNum===STRENGTH)?'workout_strength':'workout_cardio';
        logs.push({ key, value: durMin, start: startIso, end: endIso });
        const id=`${startIso??''}__${endIso??durMin}`; const kindName = key==='workout_strength'?'strength':'cardio';
        state.upsertWorkoutMeta(date, { id, kind:kindName as any, durMin, avgHr: avgHr||undefined, distanceM: Number.isFinite(msg.distanceM)?msg.distanceM:undefined, kcal: Number.isFinite(msg.kcal)?msg.kcal:undefined });
        break;
      }
      default: return;
    }
    if (logs.length){
      const result=scoreDay({ date, logs, streaksIn: state.streaks, strikesIn: state.strikes, usedNudgeThisWeek:false, earlyBirdCutoff:'07:00' });
      state.setToday(result); state.upsertDay(result);
      if ((result.comboFlags?.length??0)>0){ const endsAt=Date.now()+30*60*1000; state.startMultiball(); sendToWatch({ type:'multiball', state:'start', endsAt }); }
    }
  }catch(e){ console.warn('watch msg handling failed', e); }
}); }
