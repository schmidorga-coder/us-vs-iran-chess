// Daily puzzle: date-seeded pick, fictional briefing + twist, streaks and rewards. Saved in localStorage.
export const KEY='usir.daily';
const LS=()=>{try{return globalThis.localStorage||null;}catch(e){return null;}};
export const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export function hash(str){let h=2166136261;for(const c of str){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
export function rng(seed){let s=seed>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const A=['IRON','SILENT','RED','COBALT','DESERT','NORTHERN','GLASS','THUNDER','MIDNIGHT','STONE','EMBER','ARCTIC','HOLLOW','GOLDEN'];
const B=['LANTERN','FALCON','GAMBIT','ANVIL','TIDE','SPARROW','CITADEL','COMPASS','HARBOR','WOLF','MIRAGE','BEACON','RAVEN','KEEP'];
const OPEN=['Recon has found the enemy king cut off from his guards.','A captured map shows the enemy king hiding behind his own pawns.','Our scouts report a gap in the enemy\'s back rank.','The enemy commander has left his king alone for tea.','A decoy convoy pulled the enemy defenders out of position.','Fog has lifted over the board and the enemy king is in plain sight.'];
export const TWISTS=[
 {id:'none',name:'Standard orders',desc:'Three attempts. A wrong move resets the position.',lives:3},
 {id:'clock',name:'Under the clock',desc:'Reinforcements arrive in 60 seconds. Solve it before the timer runs out.',lives:3,time:60},
 {id:'oneshot',name:'One shot',desc:'The radio battery is almost dead. You get one attempt.',lives:1},
 {id:'silent',name:'Radio silence',desc:'Hints are jammed for this puzzle.',lives:3,nohint:true},
 {id:'night',name:'Night raid',desc:'The strike happens after dark on the Night Ops board.',lives:3,theme:'nightops'},
 {id:'double',name:'Double agent',desc:'Intel says the obvious capture is a trap. Look for the quiet move.',lives:2},
];
export function forDay(list,day=dayKey()){const r=rng(hash('usir-daily-'+day)),i=Math.floor(r()*list.length),P=list[i];
 const tw=TWISTS[Math.floor(r()*TWISTS.length)],code=A[Math.floor(r()*A.length)]+' '+B[Math.floor(r()*B.length)];
 const brief=OPEN[Math.floor(r()*OPEN.length)]+` Deliver checkmate in ${P.n} move${P.n>1?'s':''}.`;
 const side=P.fen.split(' ')[1];return {day,idx:i,fen:P.fen,n:P.n,sol:P.sol,side,code:'OPERATION '+code,brief,twist:tw};}
export function load(){const s=LS();let o=null;try{o=JSON.parse(s&&s.getItem(KEY)||'null');}catch(e){}o=o&&typeof o==='object'?o:{};return {last:o.last||null,streak:+o.streak||0,best:+o.best||0,solved:o.solved&&typeof o.solved==='object'?o.solved:{},failed:o.failed&&typeof o.failed==='object'?o.failed:{}};}
export function save(d){const s=LS();if(s)try{s.setItem(KEY,JSON.stringify(d));}catch(e){}return d;}
const prevDay=day=>{const [y,m,d]=day.split('-').map(Number);return dayKey(new Date(y,m-1,d-1));};
export function current(d=load(),day=dayKey()){return d.last===day||d.last===prevDay(day)?d.streak:0;}
export const MILESTONES=[3,7,14,30,60,100];
export function rewardFor(streak){return 100+25*Math.min(streak,8)+(MILESTONES.includes(streak)?200:0);}
// returns {already, streak, best, xp, milestone}
export function solve(day=dayKey(),d=load()){if(d.solved[day])return {already:true,streak:current(d,day),best:d.best,xp:0,milestone:false};
 const st=d.last===prevDay(day)?d.streak+1:1;d.streak=st;d.best=Math.max(d.best,st);d.last=day;d.solved[day]=1;
 const ks=Object.keys(d.solved).sort();if(ks.length>120)for(const k of ks.slice(0,ks.length-120))delete d.solved[k];save(d);
 return {already:false,streak:st,best:d.best,xp:rewardFor(st),milestone:MILESTONES.includes(st)};}
export function fail(day=dayKey(),d=load()){d.failed[day]=(d.failed[day]||0)+1;save(d);return d.failed[day];}
