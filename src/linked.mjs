// 9.0 · Linked Theatres: land, sea, air, space and cyber boards. Superiority won on one board buffs or debuffs the others.
// Pure logic (no DOM). State lives in w.lt; world.mjs reads w.lt.sup for clash, defence and income.
import {WN,REGIONS,rng,alive} from './world.mjs';
export const MAX=3;
export const DOM={
 land:{name:'Land',ic:'⛰',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',board:'Armoured columns on open ground.',buff:'Each level: +0.5 defence in every region you hold.'},
 sea:{name:'Sea',ic:'⚓',fen:'rrbqkbrr/pppppppp/8/8/8/8/PPPPPPPP/RRBQKBRR w - - 0 1',board:'Fleets: knights become rooks.',buff:'Each level: +1 credit per turn. A fleet two levels ahead blockades you for −1.'},
 air:{name:'Air',ic:'✈',fen:'rbbqkbbr/pppppppp/8/8/8/8/PPPPPPPP/RBBQKBBR w - - 0 1',board:'Squadrons: knights become bishops.',buff:'Each level: +0.5 attack in every battle on the map.'},
 space:{name:'Space',ic:'🛰',fen:'rnqqkqnr/pppppppp/8/8/8/8/PPPPPPPP/RNQQKQNR w - - 0 1',board:'Orbital lances: bishops become queens.',buff:'Each level: research costs 2 credits less, and air and cyber ops start with +1.'},
 cyber:{name:'Cyber',ic:'⌁',fen:'rnbqkbnr/pp4pp/8/8/8/8/PP4PP/RNBQKBNR w KQkq - 0 1',board:'Network war: only four pawns each.',buff:'A win drains 3 credits from the rival and cuts its sea and air superiority by 1.'}};
export const DK=Object.keys(DOM);
// which other boards a result on `d` touches (shown in the UI as link arrows)
export const LINKS={land:['sea'],sea:['land','air'],air:['land','sea'],space:['air','cyber'],cyber:['sea','air','space']};
export function lt(w){if(!w.lt){const sup={};for(const n in WN)sup[n]=Object.fromEntries(DK.map(d=>[d,0]));w.lt={sup,used:-1,pend:null,hist:[]};}return w.lt;}
export const sup=(w,n,d)=>lt(w).sup[n]?.[d]||0;
const add=(w,n,d,k)=>{const s=lt(w).sup[n];s[d]=Math.max(0,Math.min(MAX,s[d]+k));};
export const canOp=w=>lt(w).used!==w.turn;
// the rival on a board: the living nation with the most superiority there, ties broken by size
export function rival(w,d,n=w.player){const D=w.dip,al=alive(w).filter(x=>x!==n&&!(D&&(D.ally[[n,x].sort().join('|')]||0)>=w.turn));const sz=x=>REGIONS.filter(r=>w.own[r.id]===x).length;return al.sort((a,b)=>sup(w,b,d)-sup(w,a,d)||sz(b)-sz(a))[0]||null;}
export function level(w,d,n=w.player){const f=rival(w,d,n);return Math.max(1,Math.min(8,2+sup(w,f,d)-sup(w,n,d)+Math.floor(w.turn/6)));}
export function operation(w,d){const D=DOM[d];if(!D)return null;const foe=rival(w,d);return {d,foe,fen:D.fen,lvl:level(w,d),title:`${D.name} theatre`,specials:{},start:d==='air'||d==='cyber'?Math.min(1,sup(w,w.player,'space')):0};}
export const isOpen=(w,d)=>!w.wo||w.wo.open.includes(d);
export function launch(w,d){if(!canOp(w)||!DOM[d]||!isOpen(w,d))return null;const o=operation(w,d);if(!o.foe)return null;lt(w).used=w.turn;lt(w).pend={d,foe:o.foe};return o;}
// apply a result on board d between n and foe, with all cross-board effects. Returns the list of effects.
export function apply(w,n,foe,d,res){const fx=[];const lg=t=>{fx.push(t);};
 if(res==='win'){add(w,n,d,1);add(w,foe,d,-1);lg(`${DOM[d].name} superiority +1`);
  if(d==='cyber'){w.cr[foe]=Math.max(0,w.cr[foe]-3);add(w,foe,'sea',-1);add(w,foe,'air',-1);lg('Rival loses 3 credits, sea −1, air −1');}
  if(d==='space'){add(w,n,'air',sup(w,n,'air')<1?1:0);lg('Orbital recon: air cover');}
  if(d==='sea'){lg('Blockade: rival income −1');}
  if(d==='air'){lg('Air cover: +0.5 attack on the map');}
  if(d==='land'){const cap=REGIONS.find(r=>r.home===n&&w.own[r.id]===n)||REGIONS.find(r=>w.own[r.id]===n);if(cap){w.army[cap.id]++;lg('+1 army at '+cap.name);}}}
 else if(res==='loss'){add(w,n,d,-1);add(w,foe,d,1);lg(`${DOM[d].name} superiority −1`);if(d==='sea'){add(w,n,'land',-1);lg('Supply lines cut: land −1');}if(d==='air'&&sup(w,n,'land')>0){add(w,n,'land',-1);lg('No air cover: land −1');}}
 else lg('Stalemate: no change');
 lt(w).hist.unshift({t:w.turn,n,foe,d,res,fx});lt(w).hist.length=Math.min(lt(w).hist.length,10);
 w.log.push({t:w.turn,txt:`${DOM[d].name} theatre: ${WN[n].name} ${res==='win'?'beats':res==='loss'?'loses to':'draws with'} ${WN[foe].name}.`});return fx;}
export function resolve(w,res){const p=lt(w).pend;if(!p)return null;lt(w).pend=null;return {d:p.d,res,fx:apply(w,w.player,p.foe,p.d,res)};}
export function auto(w,d,R=Math.random){const o=launch(w,d);if(!o)return null;const a=sup(w,w.player,d)+o.start+1,b=sup(w,o.foe,d)+1;return resolve(w,R()<a/(a+b)?'win':'loss');}
// world.mjs hooks
export const atkBonus=(w,n)=>sup(w,n,'air')*.5;
export const defBonus=(w,n)=>sup(w,n,'land')*.5;
export function incomeMod(w,n){const me=sup(w,n,'sea');return me-(Object.keys(WN).some(m=>m!==n&&sup(w,m,'sea')-me>=2)?1:0);}
export const techDiscount=(w,n)=>sup(w,n,'space')*2;
// AI theatre war once per turn: every living AI fights one board against its rival there
export function tick(w,R=rng(w.seed+w.turn*4111)){lt(w);const ev=[];for(const n of alive(w)){if(n===w.player||w.humans?.includes(n))continue;if(R()>.45)continue;
  const d=DK[Math.floor(R()*DK.length)],foe=rival(w,d,n);if(!foe||!isOpen(w,d))continue;const a=sup(w,n,d)+1,b=sup(w,foe,d)+1;const res=R()<a/(a+b)?'win':'loss';apply(w,n,foe,d,res);ev.push({n,foe,d,res});}
 if(w.turn%4===0)for(const n in WN)for(const d of DK)if(R()<.25)add(w,n,d,-1);return ev;}
