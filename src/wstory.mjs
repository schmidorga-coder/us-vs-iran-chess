// M32 · World War story: "Global Conflict", a branching, voiced narrative that reacts to the campaign.
// Pure logic (no DOM). Everything is fictional: an invented world, invented regions, a board-game war.
// Beat: {id, when(w,ctx), lines:[{w,t}], opts:[{t, fx:{cr,army,truce,tech,intel,flag}, say}]}. One beat at most per check.
import {REGIONS,WN,ADJ,mine,byId,TECH,has} from './world.mjs';
export const WCAST={nar:{name:'Narrator'},aide:{name:'Maj. Quinn'},envoy:{name:'The Envoy'}};
const N=w=>WN[w.player].name,cnt=w=>mine(w).length;
const rival=w=>{const c={};for(const id of mine(w))for(const a of ADJ[id]){const o=w.own[a];if(o!==w.player)c[o]=(c[o]||0)+1;}return Object.entries(c).sort((a,b)=>b[1]-a[1])[0]?.[0]||Object.keys(WN).find(n=>n!==w.player);};
export const BEATS=[
 {id:'open',when:w=>w.turn>=1,lines:[{w:'nar',t:'The Grand Board has been unfolded. Seven years of quiet ended with a single move.'},{w:'aide',t:'Commander, our home region is secure. The world is watching what we do first.'}],
  prompt:'How do you open the campaign?',opts:[
  {t:'Fortify the homeland',d:'+2 armies at home',fx:{army:2,flag:'guard'},say:'Wise. Strong walls first, then the world.'},
  {t:'Fund the war chest',d:'+12 credits',fx:{cr:12,flag:'gold'},say:'Coin wins long wars. I will open the treasury.'}]},
 {id:'first',when:w=>cnt(w)>=2,lines:[{w:'nar',t:'The first border has moved. The map remembers every line you redraw.'},{w:'aide',t:'The local garrison surrendered its pieces. What do we do with them?'}],
  prompt:'The defeated garrison awaits your decision.',opts:[
  {t:'Send them home with honour',d:'Your nearest rival agrees to a 3-turn truce',fx:{truce:3,flag:'mercy'},say:'Word of this will travel. Some doors may open.'},
  {t:'Press them into service',d:'+1 army in every border region',fx:{border:1,flag:'iron'},say:'More hands on the front line. The others will take note.'}]},
 {id:'envoy',when:w=>cnt(w)>=4,lines:[{w:'envoy',t:'Commander. I speak for the Neutral Academy. The other powers fear your rise.'},{w:'envoy',t:'We offer knowledge, or we offer silence. Choose.'}],
  prompt:'The Envoy makes an offer.',opts:[
  {t:'Accept the shared research',d:'Free Logistics research, but rivals gain 6 credits each',fx:{tech:'logi',rivalcr:6,flag:'mercy'},say:'Knowledge shared is power doubled. Or so they say.'},
  {t:'Refuse and send spies',d:'Every enemy region on your border loses 1 army',fx:{intel:1,flag:'iron'},say:'Our agents are already moving. Quietly.'}]},
 {id:'loss',when:(w,c)=>c.lost,lines:[{w:'aide',t:'Commander, we lost ground. The front line is bending.'},{w:'nar',t:'Every great campaign has a night like this one.'}],
  prompt:'Morale is shaken.',opts:[
  {t:'Rally the troops in person',d:'+2 armies on your weakest border',fx:{weak:2,flag:'guard'},say:'They saw you at the front. They will hold.'},
  {t:'Offer a cease-fire',d:'4-turn truce with the attacker',fx:{truce:4,flag:'mercy'},say:'A pause. Let us use it well.'}]},
 {id:'half',when:w=>cnt(w)>=10,lines:[{w:'nar',t:'Half the globe now flies one colour. History books are being rewritten in pencil.'},{w:'aide',t:'The remaining powers are talking about a coalition against us.'}],
  prompt:'A coalition is forming.',opts:[
  {t:'Divide them with diplomacy',d:'5-turn truce with your largest rival',fx:{truce:5,flag:'mercy'},say:'Let them argue among themselves.'},
  {t:'Strike before they unite',d:'+20 credits and an extra offensive this turn',fx:{cr:20,att:-1,flag:'iron'},say:'Speed is our ally. Move now.'}]},
 {id:'final',when:w=>cnt(w)>=18,lines:[{w:'envoy',t:'The last capitals are wavering, Commander. One more push ends this game.'},{w:'aide',t:'Whatever you choose now is what they will remember.'}],
  prompt:'The final push.',opts:[
  {t:'Promise a fair peace',d:'All rivals: 3-turn truce, +2 armies at home',fx:{truce:3,all:true,army:2,flag:'mercy'},say:'A board where everyone can play again. I like it.'},
  {t:'Total victory',d:'+30 credits',fx:{cr:30,flag:'iron'},say:'Then we finish it. Every square.'}]}];
export const ENDINGS={peace:{title:'The Peacemaker',text:'You won the world and kept your word. The Grand Board is folded away, and for once every player shakes hands.'},
 iron:{title:'The Iron Marshal',text:'You won the world by force and nerve. Your name is carved above the academy gate, and nobody dares to play you twice.'},
 sage:{title:'The Grand Strategist',text:'You balanced mercy and steel, and the world followed you for both. The board is yours, and so is its respect.'},
 fall:{title:'The Long Night',text:'Your colours have left the map. But every war game ends, and every board can be set up again.'}};
export function sst(w){return w.story||(w.story={seen:[],flags:{},pick:[]});}
export function pending(w,ctx={}){const s=sst(w);return BEATS.find(b=>!s.seen.includes(b.id)&&b.when(w,ctx))||null;}
export function truced(w,n){return (w.truce?.[n]||0)>w.turn;}
export function choose(w,id,i){const s=sst(w),b=BEATS.find(x=>x.id===id),o=b?.opts[i];if(!o||s.seen.includes(id))return null;s.seen.push(id);s.pick.push(id+':'+i);
 const f=o.fx,p=w.player,home=REGIONS.find(r=>r.home===p&&w.own[r.id]===p)?.id||mine(w)[0],riv=rival(w);
 if(f.cr)w.cr[p]+=f.cr;if(f.army&&home)w.army[home]+=f.army;if(f.att)w.att+=f.att;
 if(f.border)for(const id2 of mine(w))if(ADJ[id2].some(a=>w.own[a]!==p))w.army[id2]+=f.border;
 if(f.weak){const b2=mine(w).filter(x=>ADJ[x].some(a=>w.own[a]!==p)).sort((a,c)=>w.army[a]-w.army[c])[0];if(b2)w.army[b2]+=f.weak;}
 if(f.intel)for(const id2 of new Set(mine(w).flatMap(x=>ADJ[x])))if(w.own[id2]!==p)w.army[id2]=Math.max(1,w.army[id2]-f.intel);
 if(f.tech&&!has(w,p,f.tech))w.tech[p].push(f.tech);
 if(f.rivalcr)for(const n in WN)if(n!==p)w.cr[n]+=f.rivalcr;
 if(f.truce){w.truce=w.truce||{};for(const n of (f.all?Object.keys(WN).filter(n=>n!==p):[riv]))w.truce[n]=w.turn+f.truce;}
 if(f.flag)s.flags[f.flag]=(s.flags[f.flag]||0)+1;
 w.log.push({t:w.turn,txt:`${b.prompt.replace(/\.$/,'')}: ${o.t}${f.truce&&!f.all?` (${WN[riv].name})`:''}.`});return {beat:b,opt:o,rival:riv};}
export function ending(w,o){if(o==='defeat')return 'fall';const f=sst(w).flags,m=(f.mercy||0)+(f.guard||0)*.5,i=(f.iron||0)+(f.gold||0)*.5;return Math.abs(m-i)<1?'sage':m>i?'peace':'iron';}
export function allLines(){const o=[];for(const b of BEATS){o.push(...b.lines);for(const x of b.opts)o.push({w:'aide',t:x.say});}for(const e of Object.values(ENDINGS))o.push({w:'nar',t:e.text});return o;}
