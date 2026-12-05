// 2.1 Puzzle Rush: solve as many mate puzzles as you can before the clock or your strikes run out.
// Pure data + logic (no DOM) so it can be unit-tested in node.
export const MODES=[
 {id:'m3',name:'Three Minutes',code:'RUSH 3:00',time:180,strikes:3,brief:'The classic. Three minutes on the clock and three strikes. Puzzles start easy and get harder the further you go.'},
 {id:'m5',name:'Five Minutes',code:'RUSH 5:00',time:300,strikes:3,brief:'More time to think. Five minutes on the clock and three strikes, so the deep mate-in-two puzzles come into reach.'},
 {id:'surv',name:'Survival',code:'SURVIVAL',time:0,strikes:3,brief:'No clock at all. Take as long as you need, but the third wrong move ends the run.'}];
export const KEY='usir.rush';
// mulberry32
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
// order: six mate-in-1 warm-ups, then mixed with mate-in-2 gradually taking over
export function order(puzzles,seed){const r=rng(seed),one=shuffle(puzzles.filter(p=>p.n===1),r),two=shuffle(puzzles.filter(p=>p.n===2),r),out=[];
 out.push(...one.splice(0,6));while(one.length||two.length){const k=out.length,p2=Math.min(.85,.35+k*.03);if(two.length&&(r()<p2||!one.length))out.push(two.shift());else out.push(one.shift());}
 return out;}
// is a move (SAN) correct? mate-in-1 accepts any mating move; mate-in-2 needs the verified key move
export const correct=(p,san,mate)=>p.n===1?!!mate:san.replace(/[+#]/g,'')===p.sol[0].replace(/[+#]/g,'');
export function load(ls){try{const d=JSON.parse(ls.getItem(KEY)||'{}');return {best:d.best||{},runs:d.runs||0,hist:d.hist||[]};}catch(e){return {best:{},runs:0,hist:[]};}}
export function save(ls,d){try{ls.setItem(KEY,JSON.stringify(d));}catch(e){}}
// record a finished run -> {best, isBest}
export function record(ls,mode,score,solved,ms,date){const d=load(ls),prev=d.best[mode]||0,isBest=score>prev;if(isBest)d.best[mode]=score;d.runs++;
 d.hist.unshift({mode,score,solved,ms:Math.round(ms),date});d.hist=d.hist.slice(0,8);save(ls,d);return {best:Math.max(prev,score),isBest,prev,runs:d.runs};}
// a mate-in-2 is worth 2 points, a mate-in-1 1 point
export const points=p=>p.n;
export const GRADES=[[0,'Recruit'],[5,'Sharpshooter'],[12,'Tactician'],[20,'Strategist'],[30,'Field Marshal']];
export const grade=s=>{let g=GRADES[0][1];for(const [a,n] of GRADES)if(s>=a)g=n;return g;};
