// 9.1 · Living World: AI personalities with memory, world events and the GNN news network. Pure logic (no DOM).
// State: w.pers (personality per nation), w.mem (what each nation remembers), w.news (headlines), w.evx (running event effects).
import {WN,REGIONS,rng,alive,byId,setMemOp} from './world.mjs';
export const TRAITS={
 Hawk:{aggr:.9,grudge:1.2,loyal:.5,greed:.5,desc:'Attacks often and hits the weakest neighbour.'},
 Guardian:{aggr:.45,grudge:1,loyal:1,greed:.4,desc:'Defends its allies and rarely starts a war.'},
 Merchant:{aggr:.4,grudge:.6,loyal:.7,greed:1,desc:'Loves trade and forgives quickly when it pays.'},
 Vengeful:{aggr:.7,grudge:2,loyal:.6,greed:.4,desc:'Never forgets an attack and strikes back.'},
 Opportunist:{aggr:.75,grudge:.8,loyal:.3,greed:.8,desc:'Breaks promises when a chance appears.'},
 Isolationist:{aggr:.3,grudge:1,loyal:.4,greed:.3,desc:'Keeps to itself and dislikes foreign deals.'}};
export const BASE={us:'Guardian',ir:'Vengeful',ru:'Hawk',cn:'Merchant',il:'Vengeful',uk:'Guardian',kp:'Isolationist',fr:'Merchant',tr:'Opportunist',in:'Guardian',sa:'Merchant',br:'Opportunist'};
// how much each remembered act moves opinion (negative = hostile)
export const ACTS={attacked:-3,took:-6,sanctioned:-4,censured:-3,allied:4,traded:2,aided:5,voted:1,betrayed:-8,helped:3};
export function ensureLiving(w){if(!w.pers){w.pers={};for(const n in WN){const t=BASE[n]||'Opportunist';w.pers[n]={trait:t,...TRAITS[t]};}}w.mem=w.mem||{};w.news=w.news||[];w.evx=w.evx||{};return w;}
// n remembers that `who` did `kind` to it
export function remember(w,n,who,kind,t=w.turn){ensureLiving(w);if(!n||!who||n===who||!(kind in ACTS))return;const m=w.mem[n]=w.mem[n]||[];
 if(kind==='attacked'&&w.dip&&(w.dip.ally[[n,who].sort().join('|')]||-1)>=t-1)kind='betrayed';m.unshift({t,who,kind});if(m.length>24)m.length=24;}
// opinion of n about m from memory: recent acts weigh more; a grudge trait multiplies hostile ones
export function opinion(w,n,m){ensureLiving(w);const P=w.pers[n];let s=0;for(const e of w.mem[n]||[])if(e.who===m){const v=ACTS[e.kind],age=Math.max(0,w.turn-e.t);s+=v*Math.pow(.88,age)*(v<0?P.grudge:1);}return Math.round(s*10)/10;}
export function memories(w,n,m){ensureLiving(w);return (w.mem[n]||[]).filter(e=>!m||e.who===m);}
// world events: chance per turn, applied to the world, each makes a headline
export const EVENTS={
 quake:{w:3,head:'Earthquake strikes {r}',body:'{n} loses an army in the rubble.',big:true,go(w,R){const r=pick(REGIONS.filter(x=>w.army[x.id]>1),R);if(!r)return null;w.army[r.id]--;return {r:r.name,n:WN[w.own[r.id]].name,who:w.own[r.id]};}},
 oil:{w:3,head:'Oil boom in {n}',body:'New fields pay 5 credits.',go(w,R){const n=pick(alive(w),R);w.cr[n]+=5;return {n:WN[n].name,who:n};}},
 pandemic:{w:2,head:'Pandemic spreads worldwide',body:'Every nation earns 1 credit less for 2 turns.',big:true,go(w){w.evx.pand=w.turn+2;return {};}},
 harvest:{w:3,head:'Record harvest',body:'Every nation gains 2 credits.',go(w){for(const n of alive(w))w.cr[n]+=2;return {};}},
 summit:{w:2,head:'Summit in {r}: {n} and {m} shake hands',body:'Their relations improve.',go(w,R){const a=alive(w);const n=pick(a,R),m=pick(a.filter(x=>x!==n),R);if(!m)return null;remember(w,n,m,'helped');remember(w,m,n,'helped');if(w.dip){const k=[n,m].sort().join('|');w.dip.rel[k]=Math.min(100,(w.dip.rel[k]||0)+20);}return {n:WN[n].name,m:WN[m].name,r:pick(REGIONS,R).name,who:n};}},
 solar:{w:1,head:'Solar storm blinds the satellites',body:'Every nation loses 1 space superiority.',big:true,go(w){if(w.lt)for(const n in w.lt.sup)w.lt.sup[n].space=Math.max(0,w.lt.sup[n].space-1);return {};}},
 hack:{w:2,head:'Cyber outage hits {n}',body:'Banks offline: 3 credits lost.',go(w,R){const n=pick(alive(w),R);w.cr[n]=Math.max(0,w.cr[n]-3);return {n:WN[n].name,who:n};}},
 election:{w:2,head:'Election upset in {n}',body:'The new government is {t}.',big:true,go(w,R){const n=pick(alive(w).filter(x=>x!==w.player),R);if(!n)return null;const t=pick(Object.keys(TRAITS).filter(x=>x!==w.pers[n].trait),R);w.pers[n]={trait:t,...TRAITS[t]};return {n:WN[n].name,t,who:n};}},
 volunteers:{w:2,head:'Volunteers rally in {r}',body:'{n} gains an army.',go(w,R){const r=pick(REGIONS,R);w.army[r.id]++;return {r:r.name,n:WN[w.own[r.id]].name,who:w.own[r.id]};}}};
const pick=(a,R)=>a.length?a[Math.floor(R()*a.length)]:null;
const fill=(s,v)=>s.replace(/\{(\w)\}/g,(_,k)=>v[k]??'');
export function headline(w,kind,head,body,extra={}){ensureLiving(w);const e={t:w.turn,kind,head,body,...extra};w.news.unshift(e);if(w.news.length>40)w.news.length=40;return e;}
export function fire(w,k,R=Math.random){ensureLiving(w);const E=EVENTS[k];const v=E.go(w,R);if(!v)return null;return headline(w,k,fill(E.head,v),fill(E.body,v),{big:!!E.big,who:v.who||null});}
// once per turn after the AI phase: remember what happened, run events, write the news
export function tick(w,R=rng(w.seed*3+w.turn*6151)){ensureLiving(w);const out=[];
 for(const e of w.last||[]){if(!e.foe)continue;remember(w,e.foe,e.by,e.win?'took':'attacked');if(e.win&&REGIONS.find(r=>r.id===e.to)?.home===e.foe)out.push(headline(w,'capital',`${WN[e.by].name} captures the capital of ${WN[e.foe].name}`,`${byId(e.to).name} falls after heavy fighting.`,{big:true,who:e.by}));
  else if(e.win&&e.foe===w.player)out.push(headline(w,'front',`${WN[e.by].name} seizes ${byId(e.to).name}`,'Your border has been broken.',{who:e.by}));}
 for(const n of Object.keys(w.alive0||{}))if(!alive(w).includes(n)&&w.alive0[n]){out.push(headline(w,'fallen',`${WN[n].name} has fallen`,'The nation no longer holds any region.',{big:true,who:n}));}
 w.alive0=Object.fromEntries(Object.keys(WN).map(n=>[n,alive(w).includes(n)]));
 if(w.dip){const v=w.dip.votes[0];if(v&&v.turn===w.turn-1&&!v.news){v.news=1;out.push(headline(w,'un',`UN ${v.pass?'passes':'rejects'} ${v.res} resolution`,`Vote ${v.tally.yes.length}–${v.tally.no.length}.`,{who:v.by}));}}
 if((w.evx.pand||0)>=w.turn)for(const n of alive(w))w.cr[n]=Math.max(0,w.cr[n]-1);
 if(R()<.4){const ks=Object.keys(EVENTS),tot=ks.reduce((s,k)=>s+EVENTS[k].w,0);let x=R()*tot,k=ks[0];for(const q of ks){x-=EVENTS[q].w;if(x<=0){k=q;break;}}const e=fire(w,k,R);if(e)out.push(e);}
 // grudges: vengeful nations sour on whoever hurt them
 if(w.dip)for(const n of alive(w))for(const m of alive(w))if(n<m){const o=(opinion(w,n,m)+opinion(w,m,n))/2;if(o<-3){const k=n+'|'+m;w.dip.rel[k]=Math.max(-100,(w.dip.rel[k]||0)-2);}}
 return out;}
// fixed anchor lines that are voiced (news-voice.js); headlines themselves are text
export const ANCHOR={big:'This is GNN with breaking news.',quake:'An earthquake has struck.',pandemic:'A pandemic is spreading across the world.',solar:'A solar storm has hit our satellites.',election:'Voters have chosen a new government.',capital:'A capital city has fallen.',fallen:'A nation has fallen.',un:'The United Nations has voted.',oil:'Oil prices are on the move.',harvest:'Farmers report a record harvest.',summit:'World leaders meet at a summit.',hack:'A cyber attack has taken banks offline.',volunteers:'Volunteers are joining the army.',front:'Fighting has broken out on our border.'};
setMemOp(opinion);
