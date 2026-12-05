// Live weather: a seeded Markov sim of passing fronts. Each front has a kind, ramps in, holds, then hands over.
// Pure data so it runs in node tests; game.js feeds the kind/level to the weather renderer.
export const FRONTS={
 clear:{next:{clear:.45,fog:.15,rain:.3,sand:.1},min:40},
 fog:{next:{clear:.6,rain:.4},min:30},
 rain:{next:{storm:.35,clear:.45,fog:.2},min:35},
 storm:{next:{rain:.8,clear:.2},min:25},
 snow:{next:{snow:.35,clear:.45,fog:.2},min:40},
 sand:{next:{clear:.7,sand:.3},min:30}};
// climate swaps for themes: cold maps snow instead of rain, dry maps blow sand
const CLIMATE={arctic:{rain:'snow',storm:'snow'},snowglobe:{rain:'snow',storm:'snow'},desert:{rain:'sand',storm:'sand',fog:'sand'},mars:{rain:'sand',storm:'sand',fog:'sand'}};
export const RAMP=6;
function rng(s){s.seed=(s.seed+0x6D2B79F5)|0;let t=s.seed;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;}
export function climate(kind,theme){return (CLIMATE[theme]||{})[kind]||kind;}
export function make(start='clear',seed=1,theme=''){return {kind:climate(start,theme),age:0,level:start==='clear'?0:1,wind:0,seed:seed|0,theme,out:false};}
function pick(s){const t=FRONTS[s.kind]||FRONTS.clear;let r=rng(s),k='clear';for(const [n,p] of Object.entries(t.next)){if((r-=p)<=0){k=n;break;}}return climate(k,s.theme);}
// advance dt seconds; returns the new kind when the front changes, else null
export function step(s,dt){s.age+=dt;const f=FRONTS[s.kind]||FRONTS.clear;s.wind=Math.sin(s.age*.11+s.seed)*.5+.5;
 let changed=null;
 if(!s.out&&s.age>=f.min&&rng(s)<dt/20)s.out=true;
 if(s.out){s.level=Math.max(0,s.level-dt/RAMP);if(s.level===0){const n=pick(s);s.out=false;s.age=0;if(n!==s.kind){s.kind=n;changed=n;}}}
 else s.level=s.kind==='clear'?0:Math.min(1,s.level+dt/RAMP);
 return changed;}
// next n fronts without touching the live state
export function forecast(s,n=3){const c={...s},o=[];let g=0;while(o.length<n&&g++<20000){if(step(c,1))o.push(c.kind);}return o;}
