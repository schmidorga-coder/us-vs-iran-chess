// 10.0 World Order: one grand campaign from 1945 to 2050. Each era opens new systems
// (theatres, diplomacy, trade, UN, cyber, space) on top of the World War map. Pure logic, saved inside the world state.
import {WN,REGIONS,alive,mine} from './world.mjs';
export const ERAS=[
 {y:1945,end:1962,id:'recon',name:'Reconstruction',open:['land'],dip:[],
  intro:'Nineteen forty five. The guns fall silent, but the world map is still being drawn. Hold your ground and grow.',
  goal:{txt:'Hold 3 regions',ok:(w,n)=>mine(w).length>=3}},
 {y:1962,end:1991,id:'cold',name:'Cold War',open:['land','sea','air'],dip:['alliance','sanction'],
  intro:'Nineteen sixty two. Fleets and bombers now decide the balance. Find allies, or isolate your rivals.',
  goal:{txt:'Win a sea or air theatre, or form an alliance',ok:(w,n)=>(w.lt?.hist||[]).some(h=>h.n===n&&h.res==='win'&&(h.d==='sea'||h.d==='air'))||Object.entries(w.dip?.ally||{}).some(([k,t])=>k.split('|').includes(n)&&t>w.turn)}},
 {y:1991,end:2011,id:'new',name:'New Order',open:['land','sea','air'],dip:['alliance','sanction','trade','un'],
  intro:'Nineteen ninety one. The old blocs crack. Trade and the United Nations become weapons of their own.',
  goal:{txt:'Sign a trade deal or pass a UN vote',ok:(w,n)=>Object.entries(w.dip?.trade||{}).some(([k,t])=>k.split('|').includes(n)&&t>w.turn)||(w.dip?.votes||[]).some(v=>v.by===n&&v.pass)}},
 {y:2011,end:2035,id:'net',name:'Networked',open:['land','sea','air','cyber'],dip:['alliance','sanction','trade','un'],
  intro:'Twenty eleven. Every bank and power grid is online. The fifth board opens: cyber.',
  goal:{txt:'Reach cyber superiority 1',ok:(w,n)=>(w.lt?.sup?.[n]?.cyber||0)>=1}},
 {y:2035,end:2050,id:'frontier',name:'Frontier',open:['land','sea','air','cyber','space'],dip:['alliance','sanction','trade','un'],
  intro:'Twenty thirty five. Orbit is the new high ground. Whoever holds space sees everything.',
  goal:{txt:'Reach space superiority 1',ok:(w,n)=>(w.lt?.sup?.[n]?.space||0)>=1}},
 {y:2050,end:2050,id:'order',name:'World Order',open:['land','sea','air','cyber','space'],dip:['alliance','sanction','trade','un'],
  intro:'Twenty fifty. One last test. Shape the world order that comes after you.',
  goal:{txt:'Hold half of the world',ok:(w,n)=>mine(w).length*2>=REGIONS.length}}];
export const SYS={alliance:'Alliances',sanction:'Sanctions',trade:'Trade',un:'United Nations'};
export const TURNS=6; // turns per era before the calendar moves on regardless
export const BONUS=6;
// 1945 balance: the player starts behind a postwar truce and with full garrisons, and the 1945 AI is half as eager to strike the player
export const TRUCE=3,GARRISON=8,EARLY_AGGR=.5;
export function start(w){w.wo={era:0,year:1945,t0:w.turn,open:[...ERAS[0].open],dip:[...ERAS[0].dip],done:[],seen:-1};
 w.truce=w.truce||{};for(const n in w.cr)if(n!==w.player)w.truce[n]=Math.max(w.truce[n]||0,w.turn+TRUCE);
 for(const id in w.own)if(w.own[id]===w.player)w.army[id]=Math.max(w.army[id],GARRISON);return w;}
export const era=w=>ERAS[w.wo.era];
export const can=(w,sys)=>!w.wo||w.wo.dip.includes(sys);
// called after each end of turn: advance the year, check the goal, open the next era
export function tick(w){const o=w.wo;if(!o)return null;const E=ERAS[o.era];if(o.era>=ERAS.length-1){if(!o.won&&E.goal.ok(w,w.player)){o.won=w.turn;return {won:true};}return null;}
 const k=w.turn-o.t0,met=E.goal.ok(w,w.player);o.year=Math.min(E.end,E.y+Math.round((E.end-E.y)*k/TURNS));
 if(met||k>=TURNS){if(met){o.done.push(E.id);w.cr[w.player]+=BONUS;}o.era++;const N=ERAS[o.era];o.t0=w.turn;o.year=N.y;o.open=[...N.open];o.dip=[...N.dip];return {era:o.era,met,from:E.id};}
 return null;}
