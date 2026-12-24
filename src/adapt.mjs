// 12.0 Match my level: an adaptive AI whose strength follows your own duel rating. Pure state, no DOM.
export const KEY='usir.adapt',START=900,MIN=400,MAX=2400;
export function load(ls){try{const s=JSON.parse(ls.getItem(KEY)||'null');if(s&&typeof s.r==='number')return{r:s.r,n:s.n||0,w:s.w||0,d:s.d||0,l:s.l||0,peak:s.peak||s.r,hist:s.hist||[]};}catch(e){}
 return{r:START,n:0,w:0,d:0,l:0,peak:START,hist:[]};}
export function save(ls,s){ls.setItem(KEY,JSON.stringify(s));}
// engine strength by rating: interpolated between calibration points (the Rival Gauntlet rungs plus both ends)
const PTS=[[400,{skill:0,depth:1,ms:40,rand:.5}],[500,{skill:0,depth:1,ms:50,rand:.35}],[650,{skill:1,depth:1,ms:60,rand:.2}],[800,{skill:3,depth:2,ms:120,rand:.1}],
 [950,{skill:5,depth:3,ms:200,rand:.05}],[1150,{skill:8,depth:5,ms:350,rand:0}],[1350,{skill:10,depth:7,ms:500,rand:0}],[1550,{skill:13,depth:9,ms:750,rand:0}],
 [1750,{skill:15,depth:11,ms:1000,rand:0}],[1950,{skill:18,depth:14,ms:1500,rand:0}],[2200,{skill:20,depth:22,ms:2500,rand:0}],[2400,{skill:20,depth:30,ms:3000,rand:0}]];
export function engFor(elo){const e=Math.max(MIN,Math.min(MAX,elo));let i=0;while(i<PTS.length-2&&e>PTS[i+1][0])i++;const[a,A]=PTS[i],[b,B]=PTS[i+1],t=(e-a)/(b-a),L=(x,y)=>x+(y-x)*t;
 const o={skill:Math.round(L(A.skill,B.skill)),depth:Math.max(1,Math.round(L(A.depth,B.depth))),ms:Math.round(L(A.ms,B.ms))};const r=L(A.rand,B.rand);if(r>.005)o.rand=Math.round(r*1000)/1000;return o;}
// nearest classic level for XP, campaign-style labels and the HUD pips
export const lvlFor=elo=>elo<700?0:elo<1000?1:elo<1400?2:elo<1850?3:4;
// result 'win'|'draw'|'loss' from your side against an AI set to aiElo; returns the change
export function record(s,result,aiElo=s.r){const sc=result==='win'?1:result==='draw'?.5:0,K=s.n<10?48:24,exp=1/(1+10**((aiElo-s.r)/400));
 const before=s.r;s.r=Math.max(MIN,Math.min(MAX,Math.round(s.r+K*(sc-exp))));s.n++;s[result==='win'?'w':result==='draw'?'d':'l']++;s.peak=Math.max(s.peak,s.r);
 s.hist.push({r:s.r,res:result[0],t:Date.now()});if(s.hist.length>50)s.hist.splice(0,s.hist.length-50);return{before,after:s.r,delta:s.r-before};}
