export function estimateHrMax(age?: number){ if(!age) return undefined; return 180 - age; }
export type Intensity='below'|'z2'|'z3'|'z4plus'|'unknown';
export function classifyIntensity(avgHr?:number, age?:number):Intensity{ if(!avgHr||!age) return 'unknown'; const max=estimateHrMax(age)!; const pct=avgHr/max; if(pct<0.60) return 'below'; if(pct<0.75) return 'z2'; if(pct<0.85) return 'z3'; return 'z4plus'; }
export function formatDistance(m?:number){ if(!m||m<=0) return undefined; const km=m/1000; return (km>=1)?`${km.toFixed(1)} km`:`${Math.round(m)} m`; }
