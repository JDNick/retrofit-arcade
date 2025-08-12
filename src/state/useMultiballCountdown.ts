import { useEffect, useState } from 'react';
import { useApp } from './store';
import { sfx } from '../utils/sound';
import { hSuccess, hWarning } from '../utils/haptics';

export function useMultiballCountdown() {
  const end = useApp(s => s.multiballEnd);
  const clear = useApp(s => s.clearMultiball);
  const [remaining, setRemaining] = useState(0);
  const [warned, setWarned] = useState(false);

  useEffect(() => {
    if (!end) { setRemaining(0); setWarned(false); return; }
    const startNow = Date.now();
    if (end - startNow > 0 && end - startNow <= 30*60*1000) { sfx('multiball'); hSuccess(); }
    const id = setInterval(() => {
      const left = Math.max(0, end - Date.now());
      setRemaining(left);
      if (!warned && left <= 10_000 && left > 0) { sfx('warning'); hWarning(); setWarned(true); }
      if (left === 0) clear();
    }, 250);
    return () => clearInterval(id);
  }, [end]);
  return remaining;
}
