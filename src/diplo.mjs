// 8.3 · Diplomacy for World War: relations, alliances, trade, sanctions and UN votes. Pure logic (no DOM), unit-testable in node.
import {WN,REGIONS} from './world.mjs';import {remember,opinion} from './living.mjs';
export const ALLY_T=6,TRADE_T=5,SANC_T=4,SANC_COST=4,UN_COST=5,UN_EVERY=5,TRADE_CR=2,SANC_CR=3,AID_CR=6;
export const RES={ceasefire:{name:'Global ceasefire',desc:'No nation may attack for 2 turns.'},sanction:{name:'Sanctions',desc:'Every nation sanctions the target for 4 turns.'},aid:{name:'Reconstruction aid',desc:'The target receives 6 credits.'},censure:{name:'Censure',desc:'Every nation trusts the target less.'}};
const K=(a,b)=>a<b?a+'|'+b:b+'|'+a;
const alive=w=>Object.keys(WN).filter(n=>REGIONS.some(r=>w.own[r.id]===n));
const size=(w,n)=>REGIONS.filter(r=>w.own[r.id]===n).length;
export function dip(w){if(!w.dip){const rel={};const N=Object.keys(WN);for(const a of N)for(const b of N)if(a<b)rel[K(a,b)]=0;w.dip={rel,ally:{},trade:{},sanc:{},cease:0,acted:-1,votes:[],next:UN_EVERY};}return w.dip;}
export const rel=(w,a,b)=>dip(w).rel[K(a,b)]??0;
export function bump(w,a,b,d){const D=dip(w),k=K(a,b);D.rel[k]=Math.max(-100,Math.min(100,(D.rel[k]??0)+d));}
export const allied=(w,a,b)=>a!==b&&(dip(w).ally[K(a,b)]||0)>=w.turn;
export const trading=(w,a,b)=>(dip(w).trade[K(a,b)]||0)>=w.turn;
export const sanctioned=(w,by,t)=>(dip(w).sanc[by+'>'+t]||0)>=w.turn;
export const ceasefire=w=>(dip(w).cease||0)>=w.turn;
// may `a` attack a region owned by `b`?
export const mayAttack=(w,a,b)=>!b||a===b?true:!allied(w,a,b)&&!ceasefire(w);
export const canAct=w=>dip(w).acted!==w.turn;
const log=(w,txt)=>w.log.push({t:w.turn,txt});
// AI's willingness: relations, plus fear of a bigger player for alliances, minus its own appetite.
export function willing(w,ai,kind,from=w.player){const r=rel(w,from,ai)+(w.mem?opinion(w,ai,from)*3:0),big=size(w,from)-size(w,ai);
 if(kind==='alliance')return r+10+Math.max(0,big)*4-(sanctioned(w,from,ai)?60:0)>=20;
 if(kind==='trade')return r+25-(sanctioned(w,from,ai)||sanctioned(w,ai,from)?60:0)>=10;return false;}
export function propose(w,to,kind,from=w.player){dip(w);if(from===w.player&&!canAct(w))return {ok:false,why:'One diplomatic action per turn.'};
 if(!alive(w).includes(to)||to===from)return {ok:false,why:'No such nation.'};
 if(kind==='alliance'&&allied(w,from,to))return {ok:false,why:'Already allied.'};if(kind==='trade'&&trading(w,from,to))return {ok:false,why:'Already trading.'};
 if(from===w.player)w.dip.acted=w.turn;const yes=willing(w,to,kind,from);
 if(yes){if(kind==='alliance')w.dip.ally[K(from,to)]=w.turn+ALLY_T;else w.dip.trade[K(from,to)]=w.turn+TRADE_T;const kk=kind==='alliance'?'allied':'traded';remember(w,to,from,kk);remember(w,from,to,kk);bump(w,from,to,15);delete w.dip.sanc[from+'>'+to];delete w.dip.sanc[to+'>'+from];
  log(w,`${WN[to].name} ${kind==='alliance'?'signs an alliance':'signs a trade pact'} with ${WN[from].name}.`);}
 else{bump(w,from,to,-5);log(w,`${WN[to].name} rejects the ${kind==='alliance'?'alliance':'trade pact'}.`);}
 return {ok:yes,why:yes?'Accepted':'Rejected'};}
export function sanction(w,to,from=w.player){dip(w);if(from===w.player&&!canAct(w))return {ok:false,why:'One diplomatic action per turn.'};
 if(w.cr[from]<SANC_COST)return {ok:false,why:'Not enough credits.'};if(allied(w,from,to))return {ok:false,why:'You cannot sanction an ally.'};
 w.cr[from]-=SANC_COST;if(from===w.player)w.dip.acted=w.turn;w.dip.sanc[from+'>'+to]=w.turn+SANC_T;remember(w,to,from,'sanctioned');delete w.dip.trade[K(from,to)];bump(w,from,to,-30);
 log(w,`${WN[from].name} sanctions ${WN[to].name} for ${SANC_T} turns.`);return {ok:true};}
// UN vote: every living nation votes. Yes if it likes the proposer more than the target, never against itself or an ally.
export function vote(w,res,target,from=w.player){dip(w);if(!RES[res])return null;const tally={yes:[],no:[],abstain:[]};
 for(const n of alive(w)){if(n===from){tally.yes.push(n);continue;}
  let s=rel(w,n,from)-(target?rel(w,n,target):0)+(res==='ceasefire'?20:0)+(res==='aid'&&target===n?100:0);
  if(target===n&&res!=='aid'||target&&allied(w,n,target)&&res!=='aid')s=-100;
  if(target&&allied(w,n,target)&&res==='aid')s+=60;if(allied(w,n,from))s+=40;
  (s>5?tally.yes:s<-5?tally.no:tally.abstain).push(n);}
 const pass=tally.yes.length>tally.no.length;const v={turn:w.turn,res,target:target||null,by:from,pass,tally};w.dip.votes.unshift(v);w.dip.votes.length=Math.min(w.dip.votes.length,12);
 if(pass){if(res==='ceasefire')w.dip.cease=w.turn+2;
  if(res==='sanction')for(const n of alive(w))if(n!==target&&!allied(w,n,target))w.dip.sanc[n+'>'+target]=w.turn+SANC_T;
  if(res==='aid'){w.cr[target]+=AID_CR;remember(w,target,from,'aided');}if(res==='sanction'||res==='censure')for(const y of tally.yes)remember(w,target,y,res==='sanction'?'sanctioned':'censured');if(res==='censure')for(const n of alive(w))if(n!==target)bump(w,n,target,-20);}
 for(const n of tally.yes)if(n!==from)bump(w,n,from,3);
 log(w,`UN vote on ${RES[res].name}${target?' ('+WN[target].name+')':''}: ${pass?'PASSED':'FAILED'} ${tally.yes.length}–${tally.no.length}.`);return v;}
export function callVote(w,res,target){dip(w);if(!canAct(w))return {ok:false,why:'One diplomatic action per turn.'};if(w.cr[w.player]<UN_COST)return {ok:false,why:'Not enough credits.'};
 if(res!=='ceasefire'&&!target)return {ok:false,why:'Choose a target nation.'};w.cr[w.player]-=UN_COST;w.dip.acted=w.turn;return {ok:true,vote:vote(w,res,target)};}
// once per turn, after the AI phase: treaty income, sanction costs, expiry, drift, AI-called votes.
export function tick(w,R=Math.random){const D=dip(w),N=alive(w),ev=[];if(w.wo&&!w.wo.dip.includes("alliance"))return ev;/* 10.0: no diplomacy before 1962 */
 for(const k in D.trade){if(D.trade[k]<w.turn){delete D.trade[k];continue;}const [a,b]=k.split('|');w.cr[a]+=TRADE_CR;w.cr[b]+=TRADE_CR;bump(w,a,b,2);}
 for(const k in D.sanc){if(D.sanc[k]<w.turn){delete D.sanc[k];continue;}const t=k.split('>')[1];w.cr[t]=Math.max(0,w.cr[t]-SANC_CR);}
 for(const k in D.ally)if(D.ally[k]<w.turn){const [a,b]=k.split('|');delete D.ally[k];log(w,`The alliance of ${WN[a].name} and ${WN[b].name} expires.`);}
 for(const e of (w.last||[]))if(e.foe&&e.by)bump(w,e.by,e.foe,-15);
 for(const k in D.rel)D.rel[k]=Math.round(D.rel[k]*.95);
 // AI diplomacy: occasional pacts between nations that like each other
 for(const a of N)if(a!==w.player&&R()<.15){const b=N.filter(x=>x!==a&&x!==w.player).sort((x,y)=>rel(w,a,y)-rel(w,a,x))[0];if(b&&!trading(w,a,b)&&willing(w,b,'trade',a)){D.trade[K(a,b)]=w.turn+TRADE_T;ev.push({k:'trade',a,b});}}
 if(w.turn>=D.next){D.next=w.turn+UN_EVERY;const ai=N.filter(n=>n!==w.player);if(ai.length){const by=ai[Math.floor(R()*ai.length)],big=N.slice().sort((x,y)=>size(w,y)-size(w,x))[0];
  const v=big!==by?vote(w,'sanction',big,by):vote(w,'ceasefire',null,by);ev.push({k:'un',v});}}
 return ev;}
