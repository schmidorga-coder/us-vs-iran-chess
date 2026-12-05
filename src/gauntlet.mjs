// Rival Gauntlet: a ten-rung ladder of world commanders with an offline battle rating (Elo). Pure state, no DOM.
export const KEY='usir.gauntlet';
export const START=800;
// every commander of the world; the ladder uses the first ten that are not your own nation
export const RIVALS=[
 {f:'kp',name:'Gen. Ryang',call:'The Iron Wall',style:'Stubborn and slow. Ryang hides behind his pawns and waits for you to overreach.'},
 {f:'br',name:'Gen. Cardoso',call:'The Samba',style:'Plays for beauty, not safety. Loves a piece sacrifice and attacks the king from move ten.'},
 {f:'sa',name:'Gen. Al-Rashid',call:'The Falcon',style:'Rich in pieces, poor in patience. He throws his knights forward early and often leaves them hanging.'},
 {f:'tr',name:'Gen. Aydin',call:'The Bosphorus Gate',style:'Holds the centre with a wall of pawns and strikes on the wings once you commit.'},
 {f:'in',name:'Gen. Rao',call:'The Monsoon',style:'Patient manoeuvring that slowly builds into a storm on the king side.'},
 {f:'fr',name:'Gén. Moreau',call:'The Fencer',style:'Quick, sharp and precise. Moreau loves an open position and punishes loose pieces.'},
 {f:'uk',name:'Brig. Ashford',call:'The Old Guard',style:'Classical and tidy. Develops every piece, castles early and grinds small edges into endgames.'},
 {f:'il',name:'Gen. Adler',call:'The Iron Dome',style:'Defends everything twice, then counterattacks the moment you run out of ideas.'},
 {f:'cn',name:'Gen. Zhao',call:'The Long March',style:'Positional squeeze. Zhao takes space a square at a time until your pieces have nowhere to go.'},
 {f:'ru',name:'Gen. Volkov',call:'The Bear',style:'Shock assault. Volkov sacrifices material for the initiative and goes straight for your king.'},
 {f:'ir',name:'Gen. Farahani',call:'The Mountain',style:'A fortress that never cracks. Farahani calculates deep and rarely makes the same mistake twice.'},
 {f:'us',name:'Col. Hayes',call:'The Eagle',style:'Combined arms at full strength. Hayes coordinates every piece and converts the smallest advantage.'}];
export const TIERS=['Qualifiers','Theatre Command','High Command'];
// rung strength: lvl = base AI level for XP and status, eng = engine settings, elo = rating of the rival
export const RUNGS=[
 {tier:0,lvl:0,elo:500, side:'w',eng:{skill:0,depth:1,ms:50,rand:.35}},
 {tier:0,lvl:0,elo:650, side:'b',eng:{skill:1,depth:1,ms:60,rand:.2}},
 {tier:0,lvl:1,elo:800, side:'w',eng:{skill:3,depth:2,ms:120,rand:.1}},
 {tier:1,lvl:1,elo:950, side:'b',eng:{skill:5,depth:3,ms:200,rand:.05}},
 {tier:1,lvl:2,elo:1150,side:'w',eng:{skill:8,depth:5,ms:350}},
 {tier:1,lvl:2,elo:1350,side:'b',eng:{skill:10,depth:7,ms:500}},
 {tier:2,lvl:3,elo:1550,side:'w',eng:{skill:13,depth:9,ms:750}},
 {tier:2,lvl:3,elo:1750,side:'b',eng:{skill:15,depth:11,ms:1000}},
 {tier:2,lvl:4,elo:1950,side:'w',eng:{skill:18,depth:14,ms:1500}},
 {tier:2,lvl:4,elo:2200,side:'b',eng:{skill:20,depth:22,ms:2500}}];
export const FAST=40; // moves for the second star
export const RANKS=[[0,'Cadet'],[700,'Lieutenant'],[900,'Captain'],[1100,'Major'],[1300,'Colonel'],[1500,'Brigadier'],[1700,'Major General'],[1900,'Lieutenant General'],[2100,'General'],[2300,'Field Marshal']];
export function rankOf(r){let o=RANKS[0];for(const x of RANKS)if(r>=x[0])o=x;const i=RANKS.indexOf(o),n=RANKS[i+1];return{name:o[1],i,next:n?n[1]:null,at:n?n[0]:null};}
export function ladder(my){const L=RIVALS.filter(r=>r.f!==my).slice(0,RUNGS.length);return L.map((r,i)=>({...r,i,...RUNGS[i],id:'g'+(i+1)}));}
export function blank(){return{rating:START,peak:START,games:0,w:0,d:0,l:0,hist:[],r:{},champ:0};}
export function load(ls){try{const s=JSON.parse(ls.getItem(KEY)||'null');if(s&&typeof s.rating==='number')return{...blank(),...s};}catch(e){}return blank();}
export function save(ls,s){try{ls.setItem(KEY,JSON.stringify(s));}catch(e){}}
export const kOf=s=>s.games<10?40:24;
export const expect=(a,b)=>1/(1+Math.pow(10,(b-a)/400));
export function delta(s,elo,score){return Math.round(kOf(s)*(score-expect(s.rating,elo)));}
export function preview(s,elo){return{win:delta(s,elo,1),draw:delta(s,elo,.5),loss:delta(s,elo,0)};}
export const rec=(s,i)=>s.r[i]||{w:0,d:0,l:0,stars:0,best:0};
export function open(s,i){return i===0||rec(s,i-1).w>0;}
export function cleared(s){let n=0;for(let i=0;i<RUNGS.length;i++)if(rec(s,i).w>0)n++;return n;}
export function totalStars(s){let n=0;for(let i=0;i<RUNGS.length;i++)n+=rec(s,i).stars;return n;}
export const firstXP=i=>100+40*i;
// stars: 1 = victory, 2 = in FAST moves or fewer, 3 = without losing your queen
export function starsOf(win,moves,queenLost){return win?1+(moves<=FAST?1:0)+(queenLost?0:1):0;}
export function starList(win,moves,queenLost){return[!!win,!!win&&moves<=FAST,!!win&&!queenLost];}
// result: 'win'|'draw'|'loss'. returns a summary for the end card
export function record(s,i,result,moves,queenLost,t=Date.now()){const R=RUNGS[i];if(!R)return null;const score=result==='win'?1:result==='draw'?.5:0;
 const d=delta(s,R.elo,score),before=s.rating,rk0=rankOf(before);s.rating=Math.max(100,before+d);s.peak=Math.max(s.peak,s.rating);s.games++;s[result[0]]++;
 const r={...rec(s,i)},fresh=result==='win'&&!r.w,st=starsOf(result==='win',moves,queenLost),better=st>r.stars;r[result[0]]++;if(better)r.stars=st;if(result==='win'&&(!r.best||moves<r.best))r.best=moves;s.r[i]=r;
 const champ=result==='win'&&i===RUNGS.length-1&&!s.champ;if(champ)s.champ=t;
 s.hist.push({t,i,res:result[0],d,r:s.rating});if(s.hist.length>40)s.hist=s.hist.slice(-40);
 const rk1=rankOf(s.rating);
 return{i,result,d:s.rating-before,before,after:s.rating,fresh,stars:st,list:starList(result==='win',moves,queenLost),better:better&&!fresh,xp:fresh?firstXP(i):0,unlock:fresh&&i+1<RUNGS.length?i+1:null,champ,promo:rk1.i>rk0.i?rk1.name:null,rank:rk1.name};}
