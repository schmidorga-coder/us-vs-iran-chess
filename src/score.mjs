// 8.1 · Director's Cut score: a music state machine on top of the adaptive stems.
// Each tick takes the match reading {I, mood, phase, check, over} and moves between named states with hysteresis:
// a new state must hold for HOLD ticks (urgent states switch at once) and a state stays at least DWELL ticks.
export const STATES={
 calm:{theme:'game',floor:0,cap:.5,pri:0},
 tension:{theme:'game',floor:.45,cap:.8,pri:1},
 advantage:{theme:'game',floor:.4,cap:.9,pri:2,sting:'swing'},
 pressure:{theme:'game',floor:.5,cap:.95,pri:2},
 endgame:{theme:'endgame',floor:.35,cap:.9,pri:3},
 crisis:{theme:'battle',floor:.86,cap:1,pri:4,sting:'check',urgent:true},
 victory:{theme:null,floor:0,cap:0,pri:5,urgent:true},
 defeat:{theme:null,floor:0,cap:0,pri:5,urgent:true}};
export const HOLD=2,DWELL=3;
export function want(x){if(x.over==='win')return 'victory';if(x.over==='lose')return 'defeat';if(x.check)return 'crisis';
 if(x.phase==='endgame')return 'endgame';if((x.mood||0)<=-.4)return 'pressure';if((x.mood||0)>=.4)return 'advantage';if((x.I||0)>=.45)return 'tension';return 'calm';}
export function create(){return {st:'calm',cand:null,n:0,age:0,log:['calm']};}
// returns {state, changed, sting, I, theme}
export function step(m,x){const w=want(x),S=STATES;m.age++;let changed=false;
 if(w===m.st){m.cand=null;m.n=0;}
 else{if(m.cand!==w){m.cand=w;m.n=0;}m.n++;
  const urgent=S[w].urgent,up=S[w].pri>S[m.st].pri;
  if(urgent||(m.n>=HOLD&&(m.age>=DWELL||up))){m.st=w;m.cand=null;m.n=0;m.age=0;changed=true;m.log.push(w);if(m.log.length>40)m.log.shift();}}
 const s=S[m.st];const I=Math.max(s.floor,Math.min(s.cap,x.I||0));
 return {state:m.st,changed,sting:changed?s.sting||null:null,I,theme:s.theme};}
