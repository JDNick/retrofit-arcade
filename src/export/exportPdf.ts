import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useApp } from '../state/store';
export async function exportWeekPdf(weekKey: string){
  const { summaries } = useApp.getState();
  const sum = summaries.find(s=>s.key===weekKey);
  if(!sum) throw new Error('Week not found');
  const rowsHtml = Object.entries(sum.days).map(([d,pts])=>`<tr><td>${d}</td><td style="text-align:right">${pts}</td></tr>`).join('');
  const html=`<html><head><style>body{font-family:-apple-system,Helvetica,Arial}table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:6px;font-size:12px}th{background:#eee}</style></head><body><h1>Weekly Health Summary</h1><table><thead><tr><th>Date</th><th>Points</th></tr></thead><tbody>${rowsHtml}</tbody></table></body></html>`;
  const file=await Print.printToFileAsync({ html });
  if(await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri);
  return file.uri;
}
