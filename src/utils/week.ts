export function startOfLocalDay(d=new Date()){ return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
export function startOfWeek(d=new Date()){ const day=new Date(d); const dow=(day.getDay()+6)%7; const monday=new Date(day); monday.setDate(day.getDate()-dow); monday.setHours(0,0,0,0); return monday; }
export function weekKey(d=new Date()){ const start=startOfWeek(d); const y=start.getFullYear(); const oneJan=new Date(y,0,1); const week=Math.ceil((((start.getTime()-oneJan.getTime())/86400000)+oneJan.getDay()+1)/7); return `${y}-W${String(week).padStart(2,'0')}`; }
