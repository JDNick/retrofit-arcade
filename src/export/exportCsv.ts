import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useApp } from '../state/store';
export async function exportWeekCsv(weekKey: string){
  const { summaries } = useApp.getState();
  const sum = summaries.find((s)=>s.key===weekKey);
  if(!sum) throw new Error('Week not found');
  const headers=['date','points'];
  const rows=Object.entries(sum.days).map(([d,pts])=>`${d},${pts}`);
  const csv=[headers.join(','),...rows].join('\n');
  const path=FileSystem.cacheDirectory+`retrofit-${weekKey}.csv`;
  await FileSystem.writeAsStringAsync(path,csv);
  if(await Sharing.isAvailableAsync()) await Sharing.shareAsync(path);
  return path;
}
