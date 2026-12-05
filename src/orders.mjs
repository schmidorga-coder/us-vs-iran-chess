// 2.3 Field Orders: three daily orders (one per category) plus one weekly order, all offline and saved in localStorage.
// Pure logic so it can be tested in node. The game feeds it events: match, rush, drill, lab, daily.
export const KEY='usir.orders';
const hash=str=>{let h=2166136261;for(const c of str){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
const rng=seed=>{let s=seed>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
export const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fromKey=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);};
export const weekKey=(d=new Date())=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-((x.getDay()+6)%7));return dayKey(x);};
const prevDay=k=>{const d=fromKey(k);d.setDate(d.getDate()-1);return dayKey(d);};
const win=e=>e.type==='match'&&e.result==='win';
// cat: battle = win a match a certain way, feat = something done during matches, train = Academy / Daily Puzzle
export const POOL=[
 {id:'win',cat:'battle',icon:'★',title:'Win a match',desc:'Win any 1v1 or 2v2 match against the AI or an online rival.',need:1,xp:120,f:e=>win(e)?1:0},
 {id:'winb',cat:'battle',icon:'♚',title:'Hold the dark side',desc:'Win a 1v1 match playing Black, moving second.',need:1,xp:170,f:e=>win(e)&&!e.team&&e.side==='b'?1:0},
 {id:'fast',cat:'battle',icon:'»',title:'Blitzkrieg',desc:'Win a match in 35 moves or fewer.',need:1,xp:180,f:e=>win(e)&&e.moves<=35?1:0},
 {id:'mate',cat:'battle',icon:'#',title:'Checkmate',desc:'Win a 1v1 match by delivering checkmate.',need:1,xp:150,f:e=>win(e)&&e.mate?1:0},
 {id:'hard',cat:'battle',icon:'▲',title:'Officer class',desc:'Beat the AI on Commander or General difficulty.',need:1,xp:220,f:e=>win(e)&&e.mode!=='net'&&e.diff>=4?1:0},
 {id:'team',cat:'battle',icon:'⚑',title:'Coalition victory',desc:'Win a 2v2 team match.',need:1,xp:180,f:e=>win(e)&&e.team?1:0},
 {id:'two',cat:'battle',icon:'II',title:'Back to back',desc:'Win two matches today.',need:2,xp:200,f:e=>win(e)?1:0},
 {id:'caps',cat:'feat',icon:'✕',title:'Attrition',desc:'Capture 12 enemy pieces across any matches.',need:12,xp:120,f:e=>e.type==='match'?e.caps:0},
 {id:'queen',cat:'feat',icon:'♛',title:'Decapitation strike',desc:'Capture the enemy queen in two matches.',need:2,xp:150,f:e=>e.type==='match'&&e.queen?1:0},
 {id:'promo',cat:'feat',icon:'↑',title:'Field promotion',desc:'Promote a pawn in any match.',need:1,xp:150,f:e=>e.type==='match'&&e.promos>0?1:0},
 {id:'grind',cat:'battle',icon:'⌛',title:'Long campaign',desc:'Win a match that lasts 60 moves or more.',need:1,xp:190,f:e=>win(e)&&e.moves>=60?1:0},
 {id:'rout',cat:'feat',icon:'⚔',title:'Rout',desc:'Capture 8 or more pieces in a single match you win.',need:1,xp:170,f:e=>win(e)&&e.caps>=8?1:0},
 {id:'qdown',cat:'battle',icon:'♕',title:'Queen hunter',desc:'Capture the enemy queen and win the same match.',need:1,xp:200,f:e=>win(e)&&e.queen?1:0},
 {id:'castle',cat:'feat',icon:'♜',title:'Secure the king',desc:'Castle in three matches.',need:3,xp:110,f:e=>e.type==='match'&&e.castled?1:0},
 {id:'long',cat:'feat',icon:'∞',title:'War of attrition',desc:'Play 120 moves across any matches.',need:120,xp:110,f:e=>e.type==='match'?e.moves:0},
 {id:'rush8',cat:'train',icon:'⚡',title:'Rapid fire',desc:'Score 8 points or more in a single Puzzle Rush run.',need:1,xp:150,f:e=>e.type==='rush'&&e.score>=8?1:0},
 {id:'rushp',cat:'train',icon:'◎',title:'Range practice',desc:'Solve 15 Puzzle Rush puzzles across any runs.',need:15,xp:120,f:e=>e.type==='rush'?e.solved:0},
 {id:'drill',cat:'train',icon:'✦',title:'Drill sergeant',desc:'Earn three stars in any Academy endgame drill.',need:1,xp:140,f:e=>e.type==='drill'&&e.stars>=3?1:0},
 {id:'lab',cat:'train',icon:'❏',title:'Book learning',desc:'Finish two Opening Lab drills.',need:2,xp:120,f:e=>e.type==='lab'&&e.mode==='drill'&&e.full?1:0},
 {id:'lab3',cat:'train',icon:'✓',title:'By the book',desc:'Drill any Opening Lab line with no mistakes.',need:1,xp:160,f:e=>e.type==='lab'&&e.mode==='drill'&&e.full&&e.mis===0?1:0},
 {id:'daily',cat:'train',icon:'☀',title:'Daily briefing',desc:'Solve today\'s Daily Puzzle.',need:1,xp:100,f:e=>e.type==='daily'?1:0},
];
export const WEEKLY=[
 {id:'wwins',icon:'★',title:'Campaign season',desc:'Win seven matches this week.',need:7,xp:900,f:e=>win(e)?1:0},
 {id:'wcaps',icon:'✕',title:'Total war',desc:'Capture 80 enemy pieces this week.',need:80,xp:800,f:e=>e.type==='match'?e.caps:0},
 {id:'wstars',icon:'✦',title:'Top of the class',desc:'Earn nine stars in the Academy this week, from endgame drills and Opening Lab drills.',need:9,xp:800,f:e=>e.type==='drill'||e.type==='lab'&&e.mode==='drill'?e.stars||0:0},
 {id:'wrush',icon:'⚡',title:'Marksman',desc:'Score 40 Puzzle Rush points this week.',need:40,xp:800,f:e=>e.type==='rush'?e.score:0},
 {id:'wmate',icon:'#',title:'Executioner',desc:'Win four 1v1 matches by checkmate this week.',need:4,xp:900,f:e=>win(e)&&e.mate?1:0},
];
export const CATS={battle:'Battle order',feat:'Field order',train:'Training order'};
export const SWEEP=250;
export const byId=id=>POOL.find(o=>o.id===id)||WEEKLY.find(o=>o.id===id);
export function pick(day){const r=rng(hash('usir-orders-'+day));return ['battle','feat','train'].map(c=>{const ps=POOL.filter(o=>o.cat===c);return ps[Math.floor(r()*ps.length)].id;});}
export function pickWeek(wk){const r=rng(hash('usir-weekly-'+wk));return WEEKLY[Math.floor(r()*WEEKLY.length)].id;}
export function blank(){return {day:null,ids:[],prog:{},done:{},rr:false,sweep:false,week:null,wid:null,wprog:0,wdone:false,streak:0,best:0,lastSweep:null,total:0,xp:0,hist:[]};}
export function load(ls){let o=null;try{o=JSON.parse(ls.getItem(KEY)||'null');}catch(e){}return Object.assign(blank(),o&&typeof o==='object'?o:{});}
export function save(ls,s){try{ls.setItem(KEY,JSON.stringify(s));}catch(e){}return s;}
// roll the day / week over; keeps the streak if yesterday was swept
export function sync(s,now=new Date()){const d=dayKey(now),w=weekKey(now);
 if(s.day!==d){s.day=d;s.ids=pick(d);s.prog={};s.done={};s.rr=false;s.sweep=false;}
 if(s.week!==w){s.week=w;s.wid=pickWeek(w);s.wprog=0;s.wdone=false;}
 if(s.lastSweep&&s.lastSweep!==d&&s.lastSweep!==prevDay(d))s.streak=0;
 return s;}
export function streakNow(s,now=new Date()){const d=dayKey(now);return s.lastSweep===d||s.lastSweep===prevDay(d)?s.streak:0;}
// apply an event; returns the list of orders completed by it (and the sweep bonus) with XP
export function event(s,ev,now=new Date()){sync(s,now);const out=[];
 for(const id of s.ids){if(s.done[id])continue;const o=byId(id),n=Math.max(0,Math.floor(o.f(ev)||0));if(!n)continue;s.prog[id]=Math.min(o.need,(s.prog[id]||0)+n);
  if(s.prog[id]>=o.need){s.done[id]=true;s.total++;s.xp+=o.xp;out.push({id,title:o.title,xp:o.xp,kind:'daily'});}}
 if(!s.wdone){const o=byId(s.wid),n=Math.max(0,Math.floor(o.f(ev)||0));if(n){s.wprog=Math.min(o.need,s.wprog+n);if(s.wprog>=o.need){s.wdone=true;s.total++;s.xp+=o.xp;out.push({id:o.id,title:o.title,xp:o.xp,kind:'weekly'});}}}
 if(!s.sweep&&s.ids.length&&s.ids.every(id=>s.done[id])){s.sweep=true;s.streak=(s.lastSweep===prevDay(s.day)?s.streak:0)+1;s.best=Math.max(s.best,s.streak);s.lastSweep=s.day;
  const xp=SWEEP+50*Math.min(s.streak-1,6);s.xp+=xp;out.push({id:'sweep',title:'All daily orders complete',xp,kind:'sweep',streak:s.streak});}
 for(const c of out){s.hist.unshift({d:s.day,t:c.title,xp:c.xp,k:c.kind});}s.hist=s.hist.slice(0,12);
 return out;}
// swap one unfinished daily order for another of the same category, once per day
export function reroll(s,id,now=new Date()){sync(s,now);if(s.rr||s.done[id]||!s.ids.includes(id))return null;const o=byId(id),r=rng(hash('usir-rr-'+s.day+id));
 const ps=POOL.filter(x=>x.cat===o.cat&&!s.ids.includes(x.id));if(!ps.length)return null;const n=ps[Math.floor(r()*ps.length)];s.ids=s.ids.map(x=>x===id?n.id:x);delete s.prog[id];s.rr=true;return n.id;}
export function msToReset(now=new Date()){const t=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);return t-now;}
export function msToWeek(now=new Date()){const t=fromKey(weekKey(now));t.setDate(t.getDate()+7);return t-now;}
export const doneCount=s=>s.ids.filter(id=>s.done[id]).length;
