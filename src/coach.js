// Coach mode: post-game review. Pure logic; the engine is injected as analyse(fen)->Promise<{cp,mate,best}>
// cp/mate are from the side to move's point of view (UCI convention).
export const KINDS=['best','good','inaccuracy','mistake','blunder'];
export const LABEL={best:'Best',good:'Good',inaccuracy:'Inaccuracy',mistake:'Mistake',blunder:'Blunder'};
const MATE=10000;
export function toCp(s){if(!s)return 0;if(s.mate!=null&&s.mate!==undefined)return s.mate>0?MATE-s.mate*10:s.mate<0?-MATE-s.mate*10:-MATE;return s.cp||0;}
const clampE=x=>Math.max(-1500,Math.min(1500,x));
export function winPct(cp){return 50+50*(2/(1+Math.exp(-0.00368208*clampE(cp)))-1);}
export function classify(loss,isBest){if(isBest||loss<=10)return 'best';if(loss<50)return 'good';if(loss<120)return 'inaccuracy';if(loss<300)return 'mistake';return 'blunder';}
// accuracy from win% drop (lichess-style)
export function moveAcc(before,after){const d=Math.max(0,winPct(before)-winPct(after));return Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*d)-3.1669));}
export const LINES={
 best:['Textbook. Exactly what the manual says.','Clean execution, commander.','That is the move I would have ordered.'],
 good:['Solid. The line holds.','Acceptable. Nothing lost.'],
 inaccuracy:['Loose. We could have kept more pressure.','We gave ground there.'],
 mistake:['That cost us, commander.','A mistake. Intel had a better order ready.'],
 blunder:['Disaster on the board.','We handed them the initiative.'],
 mateMissed:['There was a forced mate. We let it slip.'],
 intro:['Debrief time, commander. Let us review the battle.'],
 good_game:['A sharp operation. I am proud of this one.'],
 bad_game:['Rough day in the field. We learn and go again.'],
 mid_game:['Not bad. A few orders to tighten up.']};
export const ALL_LINES=Object.values(LINES).flat();
// say = fixed voiced phrase; text = phrase + the concrete better move
export function coachLine(m,seed=0){const pool=m.missedMate?LINES.mateMissed:LINES[m.kind];const say=pool[(seed+m.ply)%pool.length];
 const alt=m.kind==='best'||m.kind==='good'?'':` Best was ${m.bestSan||m.best||'another move'}.`;return {say,text:say+alt};}
export function summaryLine(a){return a>=82?LINES.good_game[0]:a>=60?LINES.mid_game[0]:LINES.bad_game[0];}
// moves: [{from,to,promotion,san,color,fenBefore,fenAfter}], analyse(fen) for each position
export async function review(moves,analyse,onProgress){const evals=[];const fens=[moves[0].fenBefore,...moves.map(m=>m.fenAfter)];
 for(let i=0;i<fens.length;i++){evals.push(await analyse(fens[i]));onProgress&&onProgress(i+1,fens.length);}
 const out=[];const acc={w:[],b:[]};const cnt={w:{},b:{}};for(const k of KINDS){cnt.w[k]=0;cnt.b[k]=0;}
 for(let i=0;i<moves.length;i++){const m=moves[i],e0=evals[i],e1=evals[i+1];
  const before=toCp(e0),after=-toCp(e1);// both from mover's POV
  const uci=m.from+m.to+(m.promotion||''),isBest=!!e0.best&&e0.best===uci;
  const terminal=e1.terminal;const aft=terminal==='mate'?MATE:terminal==='draw'?0:after;
  const loss=Math.max(0,before-aft);const kind=terminal==='mate'?'best':classify(loss,isBest);
  const missedMate=e0.mate>0&&!(e1.mate<0)&&terminal!=='mate';
  const r={ply:i,san:m.san,color:m.color,kind,loss:Math.round(loss),before:Math.round(before),after:Math.round(aft),best:e0.best,bestSan:e0.bestSan,missedMate};
  out.push(r);acc[m.color].push(moveAcc(before,aft));cnt[m.color][kind]++;}
 const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length*10)/10:100;
 const key=out.filter(r=>r.kind==='blunder'||r.kind==='mistake'||r.missedMate).sort((a,b)=>b.loss-a.loss).slice(0,6).sort((a,b)=>a.ply-b.ply);
 return {moves:out,acc:{w:avg(acc.w),b:avg(acc.b)},count:cnt,key,evals:evals.map(e=>e.terminal==='mate'?null:toCp(e))};}
export function verdict(a){return a>=92?'OUTSTANDING':a>=82?'EXCELLENT':a>=70?'SOLID':a>=55?'SHAKY':'ROUGH';}
