export type Pillar = 'strength'|'cardio'|'mobility'|'recovery'|'mindfulness'|'nutrition';
export type HabitKey = 'workout_strength'|'workout_cardio'|'mobility'|'steps'|'hydration'|'sleep'|'meditation'|'journaling'|'protein';

export interface HabitDef { key: HabitKey; pillar: Pillar; base: number; min: number; unit: 'min'|'bool'|'count'|'grams'|'liters'|'hours'; streakCap?: number; }
export const HABITS: Record<HabitKey, HabitDef> = {
  workout_strength:{key:'workout_strength',pillar:'strength',base:100,min:20,unit:'min',streakCap:7},
  workout_cardio:{key:'workout_cardio',pillar:'cardio',base:80,min:20,unit:'min',streakCap:7},
  mobility:{key:'mobility',pillar:'mobility',base:40,min:10,unit:'min',streakCap:7},
  steps:{key:'steps',pillar:'recovery',base:60,min:6000,unit:'count',streakCap:7},
  hydration:{key:'hydration',pillar:'recovery',base:20,min:2,unit:'liters',streakCap:7},
  sleep:{key:'sleep',pillar:'recovery',base:60,min:7.5,unit:'hours',streakCap:7},
  meditation:{key:'meditation',pillar:'mindfulness',base:50,min:10,unit:'min',streakCap:7},
  journaling:{key:'journaling',pillar:'mindfulness',base:30,min:10,unit:'min',streakCap:7},
  protein:{key:'protein',pillar:'nutrition',base:60,min:120,unit:'grams',streakCap:7},
};

export interface HabitLog { key: HabitKey; value: number; start?: string; end?: string; }
export interface DayInput { date: string; logs: HabitLog[]; streaksIn: Partial<Record<HabitKey, number>>; strikesIn: number; usedNudgeThisWeek: boolean; earlyBirdCutoff?: string; tiltActive?: boolean; }
export interface DayScore {
  date: string; basePoints: number; streakBonus: number; comboBonus: number; multiballBonus: number; tiltPenalty: number; total: number;
  streaksOut: Partial<Record<HabitKey, number>>; strikesOut: number; comboFlags: string[];
}

export const timeIsBefore = (iso?: string, cutoff='07:00') => {
  if (!iso) return false;
  const t=new Date(iso);
  const hh=`${t.getHours()}`.padStart(2,'0');
  const mm=`${t.getMinutes()}`.padStart(2,'0');
  return `${hh}:${mm}`<cutoff;
};

const isWorkout=(k:HabitKey)=>k==='workout_strength'||k==='workout_cardio';

function partialCredit(def: HabitDef, value: number): number {
  if (value >= def.min) return 1;
  const pct = value / def.min;
  if (!isWorkout(def.key) && pct >= 0.5) return 0.5; // workouts strict
  return 0;
}

function scoreWorkoutsWithDR(logs: HabitLog[], def: HabitDef, prevStreak: number) {
  const qualifying = logs.filter(l => l.value >= def.min).sort((a,b)=>(a.start||'').localeCompare(b.start||''));
  if (qualifying.length===0) return { base:0, streakBonus:0, extraBaseFromDR:0, streakOut:0, early:false };
  const cap=def.streakCap??7; const k=Math.min(prevStreak+1,cap);
  const firstBase=def.base; const firstWithStreak=firstBase*k; const streakBonus=firstWithStreak-firstBase;
  let extraBaseFromDR=0; for (let i=1;i<qualifying.length;i++){ extraBaseFromDR += def.base * (i===1?0.5:0.25); }
  const early = qualifying.some(l=>timeIsBefore(l.start));
  return { base:firstBase, streakBonus, extraBaseFromDR, streakOut:k, early };
}

export function scoreDay(input: DayInput): DayScore {
  const cutoff = input.earlyBirdCutoff ?? '07:00';
  let base=0, streakBonus=0, comboBonus=0, multiballBonus=0, tiltPenalty=0; const flags:string[]=[];
  const streaksOut:Partial<Record<HabitKey,number>>={...input.streaksIn};
  const byKey=new Map<HabitKey,HabitLog[]>(); input.logs.forEach(l=>{ const a=byKey.get(l.key)||[]; a.push(l); byKey.set(l.key,a); });
  const completedEarly=new Set<HabitKey>(); const completed=new Set<HabitKey>();

  for(const key of Object.keys(HABITS) as HabitKey[]) {
    const def=HABITS[key]; const logs=byKey.get(key)||[];

    if (isWorkout(key)) {
      const prev=input.streaksIn[key]??0;
      const out = scoreWorkoutsWithDR(logs, def, prev);
      if (out.streakOut>0){
        base += out.base + out.extraBaseFromDR;
        streakBonus += out.streakBonus;
        streaksOut[key] = out.streakOut;
        completed.add(key);
        if (out.early) completedEarly.add(key);
      } else {
        streaksOut[key]=0;
      }
      continue;
    }

    if (logs.length===0){streaksOut[key]=0; continue;}
    const totalValue=logs.reduce((s,l)=>s+l.value,0); const credit=partialCredit(def,totalValue); if(credit===0){streaksOut[key]=0; continue;}
    const earned=def.base*credit; base+=earned; const prev=input.streaksIn[key]??0; const cap=def.streakCap??7; const k=Math.min(prev+1,cap);
    const withStreak=earned*k; streakBonus+=withStreak-earned; streaksOut[key]=k; completed.add(key);
    if (logs.some(l=>timeIsBefore(l.start,cutoff))) completedEarly.add(key);
  }

  // Combos
  const didWorkoutEarly = completedEarly.has('workout_strength') || completedEarly.has('workout_cardio');
  const didMeditationEarly = completedEarly.has('meditation');
  const didJournalEarly = completedEarly.has('journaling');
  const earlyCount = Number(didWorkoutEarly)+Number(didMeditationEarly)+Number(didJournalEarly);
  let multiballActive=false;
  if(earlyCount>=2){
    let add=0;
    if (didWorkoutEarly) add+=HABITS.workout_strength.base; // treat as strength base for early bird add
    if (didMeditationEarly) add+=HABITS.meditation.base;
    if (didJournalEarly) add+=HABITS.journaling.base;
    comboBonus += add*(2.5-1); flags.push('Early Bird Skill Shot'); multiballActive=true;
    if(earlyCount===3){ comboBonus+=250; flags.push('Early Bird Triple'); }
  }
  const hasStrength=completed.has('workout_strength'); const hasCardio=completed.has('workout_cardio');
  if(hasStrength&&hasCardio){ comboBonus += (HABITS.workout_strength.base+HABITS.workout_cardio.base)*0.5; flags.push('Ramp Shot'); multiballActive=true; }
  const hasMeditation=completed.has('meditation'); const hasJournal=completed.has('journaling'); const hasSteps=completed.has('steps');
  if(hasMeditation&&hasJournal&&hasSteps){ comboBonus += (HABITS.meditation.base+HABITS.journaling.base+HABITS.steps.base)*0.4; flags.push('Zen Stack'); multiballActive=true; }
  if(completed.has('protein') && (hasStrength||hasCardio)){ comboBonus += 150; flags.push('Protein Powerup'); }

  if(multiballActive){ multiballBonus = Math.min(base*0.5, base*1.5); }
  if(input.tiltActive){ tiltPenalty = Math.round((base+streakBonus+comboBonus+multiballBonus)*0.10)*-1; }
  const total=Math.max(0, Math.round(base+streakBonus+comboBonus+multiballBonus+tiltPenalty));
  return { date: input.date, basePoints:Math.round(base), streakBonus:Math.round(streakBonus), comboBonus:Math.round(comboBonus), multiballBonus:Math.round(multiballBonus), tiltPenalty, total, streaksOut, strikesOut: input.strikesIn, comboFlags: flags };
}
