// 2.10.0 Board Vision: pure helpers for the coordinate / colour / knight-route trainer.
export const FILES='abcdefgh';
export const MODES=[
 {id:'find',name:'Find the Square',kicker:'COORDINATES',secs:30,desc:'A coordinate appears. Click that square on the board as fast as you can. A wrong click costs two seconds.'},
 {id:'name',name:'Name the Square',kicker:'COORDINATES',secs:30,desc:'One square lights up. Pick its name from four choices, or press 1 to 4. A wrong answer costs two seconds.'},
 {id:'color',name:'Light or Dark',kicker:'BLINDFOLD',secs:30,desc:'No board this time. A coordinate appears: say whether the square is light or dark with L and D, or ← and →.'},
 {id:'knight',name:'Knight Routes',kicker:'PIECE PATHS',secs:60,desc:'Guide the knight to the flag in as few jumps as possible. Click each landing square in turn. Every shortest route scores.'}];
export const KEY='usir.vision';
export function sq(f,r){return FILES[f]+(r+1);}
export function fr(s){return [FILES.indexOf(s[0]),+s[1]-1];}
export function isLight(s){const [f,r]=fr(s);return (f+r)%2===1;}
export function knightHops(s){const [f,r]=fr(s),o=[];for(const [a,b] of [[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]]){const x=f+a,y=r+b;if(x>=0&&x<8&&y>=0&&y<8)o.push(sq(x,y));}return o;}
export function knightDist(a,b){if(a===b)return 0;const seen=new Set([a]);let fr0=[a],d=0;while(fr0.length){d++;const nx=[];for(const s of fr0)for(const t of knightHops(s)){if(t===b)return d;if(!seen.has(t)){seen.add(t);nx.push(t);}}fr0=nx;}return -1;}
// mulberry32: small seeded RNG so runs and tests are reproducible
export function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
export function randSq(R,not){let s;do{s=sq(Math.floor(R()*8),Math.floor(R()*8));}while(not&&not.includes(s));return s;}
// one question for a mode; never repeats the previous target
export function question(mode,R,prev){
 if(mode==='find'||mode==='color'){const s=randSq(R,prev?[prev.sq]:null);return {mode,sq:s,light:isLight(s)};}
 if(mode==='name'){const s=randSq(R,prev?[prev.sq]:null);const [f,r]=fr(s);const pool=new Set([s]);
  // distractors: same file or rank and near-mirror squares, so it is not trivial
  const cand=[sq(f,7-r),sq(7-f,r),sq(f,Math.min(7,r+1)),sq(f,Math.max(0,r-1)),sq(Math.min(7,f+1),r),sq(Math.max(0,f-1),r),sq(7-f,7-r)];
  for(const c of cand){if(pool.size>=4)break;pool.add(c);}while(pool.size<4)pool.add(randSq(R));
  const opts=[...pool];for(let i=opts.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]];}return {mode,sq:s,opts};}
 if(mode==='knight'){let a,b,d;do{a=randSq(R);b=randSq(R,[a]);d=knightDist(a,b);}while(d<2||d>4);return {mode,from:a,sq:b,dist:d};}
 throw new Error('mode '+mode);}
// a knight hop is good when it keeps a shortest route alive
export function goodHop(cur,to,target,left){return knightHops(cur).includes(to)&&knightDist(to,target)===left-1;}
export function check(q,ans){if(q.mode==='find'||q.mode==='name')return ans===q.sq;if(q.mode==='color')return ans===(q.light?'light':'dark');return false;}
// points: 1 per right answer, knight routes are worth their length
export function worth(q){return q.mode==='knight'?q.dist:1;}
export function grade(mode,score){const t=mode==='knight'?[40,28,18,10]:mode==='color'?[30,22,15,8]:[28,20,13,7];
 return score>=t[0]?'GRANDMASTER':score>=t[1]?'MASTER':score>=t[2]?'EXPERT':score>=t[3]?'CLUB PLAYER':'STUDENT';}
export function load(ls){try{return JSON.parse(ls.getItem(KEY)||'{}')||{};}catch(e){return {};}}
// best per mode and side ("find-w", "find-b"); also keeps run count, total answers and accuracy
export function record(ls,mode,side,score,right,wrong){const d=load(ls),k=mode+'-'+side;const p=d[k]||{best:0,runs:0,right:0,wrong:0};
 p.runs++;p.right+=right;p.wrong+=wrong;const nb=score>p.best;if(nb)p.best=score;p.last=score;d[k]=p;try{ls.setItem(KEY,JSON.stringify(d));}catch(e){}return {...p,newBest:nb};}
