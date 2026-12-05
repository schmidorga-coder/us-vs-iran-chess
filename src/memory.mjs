// 2.11.0 Memory Trainer: pure helpers. Positions come from the eight Classic Games, thinned out to the level's piece count.
export const LEVELS=[
 {id:'recruit',name:'Recruit',n:5,secs:12,desc:'Five pieces, twelve seconds to study them. A gentle start: the two kings and three pieces from a famous game.'},
 {id:'sergeant',name:'Sergeant',n:8,secs:15,desc:'Eight pieces in fifteen seconds. Look for pairs and patterns instead of single pieces.'},
 {id:'officer',name:'Officer',n:12,secs:20,desc:'Twelve pieces in twenty seconds. Group the pawns first, then the pieces around each king.'},
 {id:'general',name:'General',n:18,secs:25,desc:'Eighteen pieces in twenty-five seconds. Most of a middlegame from a real master game.'},
 {id:'marshal',name:'Field Marshal',n:26,secs:30,desc:'Up to twenty-six pieces in thirty seconds: the full position as the masters saw it. Only for the sharpest memories.'}];
export const KEY='usir.memory';
export const PIECES=['wK','wQ','wR','wB','wN','wP','bK','bQ','bR','bB','bN','bP'];
const FILES='abcdefgh';
export function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
// every position from ply 8 onwards in each classic game, as {sq:'wK'} maps
export function pool(Chess,games,parse){const out=[];for(const g of games){let mv;try{mv=parse(Chess,g);}catch(e){continue;}const c=new Chess();
 mv.forEach((m,i)=>{c.move(m.san);if(i<7)return;const b={};for(const row of c.board())for(const x of row)if(x)b[x.square]=x.color+x.type.toUpperCase();
  out.push({id:g.id,name:g.name,ply:i+1,san:m.san,board:b});});}return out;}
export function count(b){return Object.keys(b).length;}
// pick a position for a level: real game position with at least n pieces, thinned to n keeping both kings
export function pick(P,level,R,prevKey){const L=typeof level==='string'?LEVELS.find(l=>l.id===level):level;const n=L.n;
 let cand=P.filter(p=>count(p.board)>=n&&(p.id+p.ply)!==prevKey);if(!cand.length)cand=P;
 const p=cand[Math.floor(R()*cand.length)];const sqs=Object.keys(p.board);const kings=sqs.filter(s=>p.board[s][1]==='K'),rest=sqs.filter(s=>p.board[s][1]!=='K');
 for(let i=rest.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]];}
 const keep=[...kings,...rest.slice(0,Math.max(0,n-kings.length))];const board={};for(const s of keep)board[s]=p.board[s];
 return {id:p.id,name:p.name,ply:p.ply,san:p.san,key:p.id+p.ply,board};}
export function moveLabel(ply,san){const n=Math.ceil(ply/2);return ply%2?n+'. '+san:n+'… '+san;}
// compare the rebuilt board to the target
export function score(target,built){let right=0,wrong=0,missing=0;const marks={};
 for(const s of Object.keys(target)){if(built[s]===target[s]){right++;marks[s]='ok';}else{missing++;marks[s]=built[s]?'bad':'miss';}}
 for(const s of Object.keys(built))if(!(s in target)){wrong++;marks[s]='bad';}else if(built[s]!==target[s])wrong++;
 const n=count(target);const pct=Math.max(0,Math.round(100*(right-wrong*0.5)/n));return {right,wrong,missing,n,pct,perfect:right===n&&wrong===0,marks};}
export function grade(pct){return pct>=100?'PHOTOGRAPHIC':pct>=85?'GRANDMASTER':pct>=70?'MASTER':pct>=50?'EXPERT':pct>=30?'CLUB PLAYER':'STUDENT';}
export function load(ls){try{return JSON.parse(ls.getItem(KEY)||'{}')||{};}catch(e){return {};}}
export function record(ls,level,res,studyMs){const d=load(ls);const p=d[level]||{best:0,runs:0,perfect:0,sum:0,fast:null};p.runs++;p.sum+=res.pct;const newBest=res.pct>p.best||(p.runs===1&&res.pct>0);
 if(res.pct>p.best)p.best=res.pct;let fastBest=false;if(res.perfect){p.perfect++;if(p.fast==null||studyMs<p.fast){p.fast=Math.round(studyMs);fastBest=true;}}d[level]=p;try{ls.setItem(KEY,JSON.stringify(d));}catch(e){}
 return {...p,avg:Math.round(p.sum/p.runs),newBest,fastBest};}
export function sq(f,r){return FILES[f]+(r+1);}
