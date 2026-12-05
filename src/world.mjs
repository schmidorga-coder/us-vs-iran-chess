// World War: the global campaign layer. Pure logic (no DOM), unit-testable in node.
// Every region name is invented; the globe is a stylised game world, not a real map.
export const WN={us:{name:'United States',col:'#4f86d9'},ir:{name:'Iran',col:'#3fa66a'},ru:{name:'Russia',col:'#d0504a'},cn:{name:'China',col:'#d9b35a'},
 il:{name:'Israel',col:'#6fb0e8'},uk:{name:'United Kingdom',col:'#9a7ad0'},kp:{name:'North Korea',col:'#c86a8a'},
 fr:{name:'France',col:'#5a6ee0'},tr:{name:'Turkey',col:'#e0605a'},in:{name:'India',col:'#e8963a'},sa:{name:'Saudi Arabia',col:'#2aa070'},br:{name:'Brazil',col:'#f0d040'}};
// lat/lon in degrees; terr: plains|desert|mountain|forest|arctic|islands|urban
export const REGIONS=[
 {id:'r0',name:'Iron Coast',lat:48,lon:-118,terr:'forest',home:'us'},{id:'r1',name:'Liberty Plains',lat:38,lon:-96,terr:'plains'},{id:'r2',name:'Harbor Reach',lat:30,lon:-78,terr:'urban'},
 {id:'r3',name:'Glacier Crown',lat:68,lon:-60,terr:'arctic'},{id:'r4',name:'Emerald Basin',lat:-6,lon:-62,terr:'forest',home:'br'},{id:'r5',name:'Condor Spine',lat:-30,lon:-70,terr:'mountain'},
 {id:'r6',name:'Granite Isles',lat:55,lon:-4,terr:'islands',home:'uk'},{id:'r7',name:'Rhine March',lat:48,lon:12,terr:'plains',home:'fr'},{id:'r8',name:'Amber Delta',lat:38,lon:28,terr:'urban',home:'tr'},
 {id:'r9',name:'Cedar Ridge',lat:32,lon:36,terr:'mountain',home:'il'},{id:'r10',name:'Saffron Hills',lat:32,lon:54,terr:'desert',home:'ir'},{id:'r11',name:'Dune Sea',lat:20,lon:44,terr:'desert',home:'sa'},
 {id:'r12',name:'Gulf of Embers',lat:16,lon:62,terr:'islands'},{id:'r13',name:'Sahel Gate',lat:12,lon:4,terr:'desert'},{id:'r14',name:'Copper Cape',lat:-26,lon:24,terr:'plains'},
 {id:'r15',name:'Steppe Watch',lat:56,lon:50,terr:'plains',home:'ru'},{id:'r16',name:'Frost Pass',lat:66,lon:100,terr:'arctic'},{id:'r17',name:'Jade Gate',lat:34,lon:108,terr:'urban',home:'cn'},
 {id:'r18',name:'Monsoon Bay',lat:18,lon:82,terr:'forest',home:'in'},{id:'r19',name:'Lotus Strait',lat:2,lon:106,terr:'islands'},{id:'r20',name:'Pine Peninsula',lat:40,lon:127,terr:'mountain',home:'kp'},
 {id:'r21',name:'Coral Reach',lat:-24,lon:134,terr:'desert'},{id:'r22',name:'Ember Isles',lat:-40,lon:172,terr:'islands'},{id:'r23',name:'Polar Station',lat:-72,lon:20,terr:'arctic'}];
export const TERR={plains:{name:'Plains',fx:'Open ground: no modifier.'},desert:{name:'Desert',fx:'Heat haze: the enemy starts without a knight.',drop:'n'},
 mountain:{name:'Mountains',fx:'Narrow passes: both sides lose their a- and h-pawns.',pawns:'ah'},forest:{name:'Forest',fx:'Cover: your d-pawn is fortified.',fort:true},
 arctic:{name:'Arctic',fx:'Whiteout: the enemy loses a bishop.',drop:'b'},islands:{name:'Islands',fx:'Amphibious: your queen-side knight carries a drone.',drone:true},
 urban:{name:'Urban',fx:'Street fighting: your king-side knight is a sniper.',sniper:true}};
const RAD=Math.PI/180;
export function vec(r,R=1){const la=r.lat*RAD,lo=r.lon*RAD;return[R*Math.cos(la)*Math.cos(lo),R*Math.sin(la),-R*Math.cos(la)*Math.sin(lo)];}
export function arc(a,b){const p=vec(a),q=vec(b);return Math.acos(Math.max(-1,Math.min(1,p[0]*q[0]+p[1]*q[1]+p[2]*q[2])));}
// adjacency: each region links to its 3 nearest neighbours (symmetrised), plus anything within 30 degrees.
export const ADJ=(()=>{const A={};REGIONS.forEach(r=>A[r.id]=new Set());REGIONS.forEach(r=>{const d=REGIONS.filter(o=>o!==r).map(o=>[arc(r,o),o.id]).sort((x,y)=>x[0]-y[0]);
 d.forEach(([a,id],i)=>{if(i<3||a<30*RAD){A[r.id].add(id);A[id].add(r.id);}});});const o={};for(const k in A)o[k]=[...A[k]].sort((a,b)=>+a.slice(1)-+b.slice(1));return o;})();
export const byId=id=>REGIONS.find(r=>r.id===id);
export function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
// New campaign: player's home region is owned; every other region is held by its home nation or the nearest home nation.
export function newWorld(player,seed=Date.now()){const homes={};REGIONS.forEach(r=>{if(r.home)homes[r.home]=r.id;});
 const own={};REGIONS.forEach(r=>{let best=null,bd=9;for(const n in homes){if(n===player&&r.home!==player)continue;const d=arc(r,byId(homes[n]));if(d<bd){bd=d;best=n;}}own[r.id]=r.home||best;});
 if(!homes[player])throw new Error('unknown nation '+player);
 return ensure({v:1,player,seed,turn:1,own,won:[],lost:0,log:[{t:1,txt:`Campaign opened from ${byId(homes[player]).name}.`}],pend:null});}
export const owner=(w,id)=>w.own[id];
export const mine=(w)=>REGIONS.filter(r=>w.own[r.id]===w.player).map(r=>r.id);
// A region is a valid target when it is foreign and borders one of the player's regions.
export function targets(w){const m=new Set(mine(w));return REGIONS.filter(r=>!m.has(r.id)&&ADJ[r.id].some(a=>m.has(a))).map(r=>r.id);}
export function level(w,id){const r=byId(id),f=w.own[id];return Math.min(8,1+Math.floor(w.won.length/3)+(r.home===f?2:0)+(r.terr==='mountain'||r.terr==='arctic'?1:0));}
const BASE='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
function edit(board,f){const rows=board.split('/').map(r=>r.replace(/\d/g,d=>'.'.repeat(+d)).split(''));f(rows);return rows.map(r=>r.join('').replace(/\.+/g,m=>m.length)).join('/');}
// Operation briefing + battle setup. The player always plays white and moves first.
export function operation(w,id){const r=byId(id),T=TERR[r.terr],foe=w.own[id];
 const board=edit(BASE,rows=>{if(T.drop==='n')rows[0][6]='.';if(T.drop==='b')rows[0][5]='.';if(T.pawns){for(const c of T.pawns){const x=c.charCodeAt(0)-97;rows[1][x]='.';rows[6][x]='.';}}});
 const specials={};if(T.fort)specials.d2={k:'fort',ttl:3};if(T.drone)specials.b1={k:'drone'};if(T.sniper)specials.g1={k:'sniper',n:2};
 return{id,name:r.name,terr:T.name,fx:T.fx,foe,home:r.home===foe,lvl:level(w,id),fen:board+' w KQkq - 0 1',specials,
  brief:`${WN[foe].name} forces hold ${r.name}. ${T.fx} Take the region by winning the battle.`};}
export function launch(w,id){if(!targets(w).includes(id))return null;w.pend=id;return operation(w,id);}
// result: 'win' | 'loss' | 'draw'
export function resolve(w,res){const id=w.pend;if(!id)return null;w.pend=null;const r=byId(id),foe=w.own[id];w.turn++;
 if(res==='win'){w.own[id]=w.player;w.won.push(id);w.log.push({t:w.turn,txt:`${r.name} taken from ${WN[foe].name}.`});}
 else{w.lost++;w.log.push({t:w.turn,txt:res==='draw'?`Stalemate at ${r.name}.`:`Repelled at ${r.name}.`});}
 return{id,res,over:over(w)};}
export function over(w){const m=mine(w).length;return m===REGIONS.length?'victory':m===0?'defeat':null;}
export function serialize(w){return JSON.parse(JSON.stringify(w));}
export function restore(s){if(!s||!s.v)return null;return ensure(s);}
// ---------- M29 grand strategy: economy, armies, research and AI turns ----------
export const YIELD={plains:3,desert:2,mountain:1,forest:2,arctic:1,islands:2,urban:4};
export const TECH={logi:{name:'Logistics',cost:12,br:0,desc:'+1 credit from every region you hold.'},
 air:{name:'Air Doctrine',cost:14,br:1,desc:'Every battle you fight opens with an air strike: the enemy loses its h-pawn.'},
 drone:{name:'Drone Corps',cost:16,req:'air',br:1,desc:'Your queen-side knight carries a drone in every battle.'},
 armor:{name:'Armoured Divisions',cost:18,req:'logi',br:0,desc:'Recruits arrive two at a time.'}};
export const RECRUIT=6,ATTACKS=1;
export function ensure(w){if(w.v>=2)return w;w.v=2;w.cr={};w.army={};w.tech={};w.att=0;
 for(const n in WN){w.cr[n]=8;w.tech[n]=[];}for(const r of REGIONS)w.army[r.id]=r.home?3:1;return w;}
export function income(w,n){let s=0;for(const r of REGIONS)if(w.own[r.id]===n)s+=YIELD[r.terr]+(w.tech[n].includes('logi')?1:0);if(w.lt){const me=ltSup(w,n,'sea');s+=me;if(Object.keys(WN).some(m=>m!==n&&ltSup(w,m,'sea')-me>=2))s-=1;}return Math.max(0,s);}
export const has=(w,n,t)=>w.tech[n].includes(t);
export function research(w,n,t){ensure(w);const T=TECH[t];const cost=Math.max(2,(T?.cost||0)-ltSup(w,n,'space')*2);if(!T||has(w,n,t)||w.cr[n]<cost||(T.req&&!has(w,n,T.req)))return false;w.cr[n]-=cost;w.tech[n].push(t);if(n===w.player)w.log.push({t:w.turn,txt:`${T.name} researched.`});return true;}
export function recruit(w,n,id){ensure(w);if(w.own[id]!==n||w.cr[n]<RECRUIT)return false;w.cr[n]-=RECRUIT;w.army[id]+=has(w,n,'armor')?2:1;return true;}
// Move armies between two adjacent regions you own (keeps at least one behind).
export function move(w,n,a,b,k=1){if(w.own[a]!==n||w.own[b]!==n||!ADJ[a].includes(b)||w.army[a]-k<1)return false;w.army[a]-=k;w.army[b]+=k;return true;}
// Best launch point: the bordering region you own with the largest army.
export function staging(w,id){return ADJ[id].filter(a=>w.own[a]===w.player).sort((x,y)=>w.army[y]-w.army[x])[0]||null;}
export function canAttack(w,id){ensure(w);const s=staging(w,id);return w.own[id]!==w.player&&!dipBlock(w,w.player,w.own[id])&&!!s&&w.army[s]>=2&&w.att<ATTACKS;}
// 8.3: alliances and UN ceasefires (state lives in w.dip, see diplo.mjs)
// 9.0 linked theatres (see linked.mjs)
// 9.1 living world: memory opinion hook, set by living.mjs
export let MEMOP=null;export const setMemOp=f=>{MEMOP=f;};
export const ltSup=(w,n,d)=>w.lt?.sup?.[n]?.[d]||0;
export function dipBlock(w,a,b){const D=w.dip;if(!D||!b||a===b)return false;return (D.cease||0)>=w.turn||(D.ally[[a,b].sort().join('|')]||0)>=w.turn;}
// Battle difficulty also reflects the armies: outnumber the defender to face a weaker commander.
const _level=level;
export function level2(w,id){ensure(w);const s=staging(w,id),a=s?w.army[s]-1:0,d=w.army[id];return Math.max(0,Math.min(8,_level(w,id)+Math.sign(d-a)+(d-a>=3?1:0)+WXFX[wxAt(w,id)].def+Math.min(3,w.ng||0)));}
export function operation2(w,id){const o=operation(w,id);ensure(w);o.lvl=level2(w,id);o.def=w.army[id];o.atk=staging(w,id)?w.army[staging(w,id)]-1:0;
 const n=w.player;if(has(w,n,'air')){const r=o.fen.split(' ');const rows=r[0].split('/');rows[1]=edit(rows[1]+'/8',x=>{x[0][7]='.';}).split('/')[0];r[0]=rows.join('/');o.fen=r.join(' ');}
 if(has(w,n,'drone'))o.specials.b1={k:'drone'};const vs=vetSpecials(w,o.fen);for(const q in vs){const c=o.specials[q];o.specials[q]=c?{...c,vet:vs[q].vet}:vs[q];}o.wx=wxAt(w,id);o.tod=todAt(w,id);return o;}
export function launch2(w,id){ensure(w);if(!canAttack(w,id))return null;w.pend=id;w.from=staging(w,id);w.att++;return operation2(w,id);}
export function resolve2(w,res){ensure(w);const id=w.pend,from=w.from;if(!id)return null;w.pend=null;const r=byId(id),foe=w.own[id];
 if(res==='win'){const k=Math.max(1,w.army[from]-1);w.own[id]=w.player;w.won.push(id);w.army[id]=k;w.army[from]-=k;w.log.push({t:w.turn,txt:`${r.name} taken from ${WN[foe].name}.`});}
 else{w.lost++;w.army[from]=Math.max(1,w.army[from]-(res==='loss'?1:0));w.army[id]=Math.max(1,w.army[id]-(res==='draw'?1:0));w.log.push({t:w.turn,txt:res==='draw'?`Stalemate at ${r.name}.`:`Repelled at ${r.name}.`});}
 return{id,res,over:over(w)};}
// Auto-resolve for AI fronts: dice weighted by army size.
export function clash(w,a,d,R){const A=w.army[a]-1,D=w.army[d]+(byId(d).terr==='mountain'?1:0)+WXFX[wxAt(w,d)].def+(todAt(w,d)==='night'?.5:0);const A2=A+ltSup(w,w.own[a],'air')*.5,D2=D+ltSup(w,w.own[d],'land')*.5;return R()<(A2+.5)/(A2+D2+1);}
export function aiPhase(w,R=rng(w.seed+w.turn*977)){ensure(w);const ev=[];
 for(const n in WN){if(n===w.player||w.humans?.includes(n)||!REGIONS.some(r=>w.own[r.id]===n))continue;
  const tl=Object.keys(TECH).filter(t=>!has(w,n,t));if(tl.length&&w.cr[n]>=24)research(w,n,tl[Math.floor(R()*tl.length)]);
  const mineN=REGIONS.filter(r=>w.own[r.id]===n);
  // reinforce the most threatened border
  while(w.cr[n]>=RECRUIT){const fr=mineN.map(r=>[ADJ[r.id].filter(a=>w.own[a]!==n).reduce((s,a)=>s+w.army[a],0)-w.army[r.id],r.id]).sort((x,y)=>y[0]-x[0])[0];if(!fr||!recruit(w,n,fr[1]))break;}
  // one attack per nation per turn, only with a real edge
  const opts=[];for(const r of mineN)for(const a of ADJ[r.id])if(w.own[a]!==n&&!(w.own[a]===w.player&&(w.truce?.[n]||0)>w.turn)&&!dipBlock(w,n,w.own[a])&&w.army[r.id]>=3&&w.army[r.id]-1>w.army[a])opts.push([w.army[r.id]-w.army[a]+(w.own[a]===w.player?.5:0)+R()-(MEMOP&&w.mem?Math.min(0,MEMOP(w,n,w.own[a]))*.3:0),r.id,a]);
  opts.sort((x,y)=>y[0]-x[0]);const o=opts[0];if(o&&R()<(w.pers?.[n]?.aggr??.7)*(w.wo&&w.wo.era===0&&w.own[o[2]]===w.player?.5:1)){const [,s,t]=o,foe=w.own[t],win=clash(w,s,t,R);
   if(win){const k=Math.max(1,w.army[s]-1);w.own[t]=n;w.army[t]=k;w.army[s]-=k;}else{w.army[s]=Math.max(1,w.army[s]-1);}
   const e={by:n,from:s,to:t,foe,win};ev.push(e);if(foe===w.player||win)w.log.push({t:w.turn,txt:`${WN[n].name} ${win?'seized':'failed to take'} ${byId(t).name}${foe===w.player?' from you':''}.`});}}
 return ev;}
export function endTurn(w){ensure(w);const ev=aiPhase(w);w.turn++;w.att=0;for(const n in WN)w.cr[n]+=income(w,n);w.last=ev;return ev;}
export function alive(w){return Object.keys(WN).filter(n=>REGIONS.some(r=>w.own[r.id]===n));}
// ---------- M30 veteran pieces ----------
// Your pieces are tracked by their starting square. They earn XP for surviving battles (+1), captures (+2) and victories (+1).
export const RANKS=[{name:'Recruit',xp:0},{name:'Veteran',xp:3},{name:'Elite',xp:7},{name:'Hero',xp:12},{name:'Legend',xp:20}];
const FIRST=['Kade','Rook','Mara','Juno','Tess','Bram','Ivo','Nash','Lyra','Odin','Sora','Vale','Wren','Zane','Ari','Cole'];
const START={a1:'r',b1:'n',c1:'b',d1:'q',e1:'k',f1:'b',g1:'n',h1:'r'};for(const f of 'abcdefgh')START[f+'2']='p';
export const PNAME={p:'Pawn',n:'Knight',b:'Bishop',r:'Rook',q:'Queen',k:'King'};
export function rankOf(xp){let r=0;RANKS.forEach((k,i)=>{if(xp>=k.xp)r=i;});return r;}
export function roster(w){ensure(w);if(!w.vet){w.vet={};let i=0;const R=rng(w.seed+31);const nm=[...FIRST].sort(()=>R()-.5);for(const sq in START)w.vet[sq]={name:nm[i++%nm.length],t:START[sq],xp:0,kills:0,battles:0,fallen:0};}return w.vet;}
// Perks: rank >= Elite gives knights a drone, bishops a sniper, pawns and rooks a fortress; every rank shows chevrons.
export function vetSpecials(w,fen){const V=roster(w),sp={},rows=fen.split(' ')[0].split('/');const at=s=>{const row=rows[8-+s[1]].replace(/\d/g,d=>'.'.repeat(+d));return row[s.charCodeAt(0)-97];};
 for(const sq in V){const v=V[sq],r=rankOf(v.xp);if(!r||at(sq)!==v.t.toUpperCase())continue;let k='vet';if(r>=2){if(v.t==='n')k='drone';else if(v.t==='b')k='sniper';else if(v.t==='p'||v.t==='r')k='fort';}
  sp[sq]=k==='drone'?{k,vet:r}:k==='sniper'?{k,n:2,vet:r}:k==='fort'?{k,ttl:3,vet:r}:{k,vet:r};}return sp;}
// Replay the battle's move segments, following each of your pieces from its starting square.
export function trackXP(segs,side='w'){const id={},xp={},kills={},alive={};for(const sq in START){const s=side==='w'?sq:sq[0]+(9-+sq[1]);id[s]=sq;xp[sq]=0;kills[sq]=0;alive[sq]=true;}
 let first=true;for(const g of segs||[]){if(!first&&g.start){const b=boardOf(g.start);for(const s in id)if(!b[s]||b[s].c!==side)delete id[s];}first=false;
  for(const m of g.hv||[]){const victim=id[m.to];if(m.captured&&m.color!==side&&victim){alive[victim]=false;delete id[m.to];}
   if(m.flags&&m.flags.includes('e')&&m.color!==side){const s=m.to[0]+m.from[1];if(id[s]){alive[id[s]]=false;delete id[s];}}
   if(m.color!==side)continue;const who=id[m.from];if(!who)continue;if(m.captured){kills[who]++;xp[who]+=2;}
   if(m.flags?.includes('s')&&m.captured){}else{delete id[m.from];id[m.to]=who;}
   if(m.flags&&(m.flags.includes('k')||m.flags.includes('q'))){const rk=m.flags.includes('k')?['h','f']:['a','d'],r=m.from[1];const rw=id[rk[0]+r];if(rw){delete id[rk[0]+r];id[rk[1]+r]=rw;}}}}
 for(const s in id)if(!alive[id[s]])alive[id[s]]=false;const surv=new Set(Object.values(id));for(const sq in START)alive[sq]=surv.has(sq);
 return{xp,kills,alive};}
function boardOf(fen){const b={};fen.split(' ')[0].split('/').forEach((row,i)=>{let f=0;for(const ch of row){if(/\d/.test(ch))f+=+ch;else{b['abcdefgh'[f]+(8-i)]={c:ch===ch.toUpperCase()?'w':'b',t:ch.toLowerCase()};f++;}}});return b;}
export function award(w,segs,res){const V=roster(w),T=trackXP(segs,'w'),up=[];
 for(const sq in V){const v=V[sq],r0=rankOf(v.xp);v.battles++;v.kills+=T.kills[sq];v.xp+=T.xp[sq]+(T.alive[sq]?1:0)+(T.alive[sq]&&res==='win'?1:0);if(!T.alive[sq])v.fallen++;
  const r1=rankOf(v.xp);if(r1>r0){up.push({sq,name:v.name,t:v.t,rank:RANKS[r1].name});w.log.push({t:w.turn,txt:`${PNAME[v.t]} ${v.name} promoted to ${RANKS[r1].name}.`});}}
 w.promos=up;return up;}

// M34 · day/night and weather. The sun sweeps 45° of longitude per turn (a full day every 8 turns);
// each region rolls weather from its terrain every turn. Storms, snow and sandstorms help defenders; night gives cover.
export const WXFX={clear:{n:'Clear',ic:'☀',def:0},rain:{n:'Rain',ic:'☂',def:0},storm:{n:'Storm',ic:'⚡',def:1},snow:{n:'Snow',ic:'❄',def:1},sand:{n:'Sandstorm',ic:'≋',def:1},fog:{n:'Fog',ic:'☁',def:0}};
const WXPOOL={arctic:['snow','snow','clear','fog'],desert:['sand','clear','clear','clear'],forest:['rain','fog','clear','clear'],islands:['storm','rain','clear','clear'],mountain:['snow','fog','clear','clear'],plains:['clear','clear','rain','storm'],urban:['clear','rain','fog','clear']};
export function sunLon(w){const h=REGIONS.find(r=>r.home===w.player),b=h?h.lon:-180;return (((b+180+(w.turn-1)*45)%360)+360)%360-180;}
export function sunVec(w){const lo=sunLon(w)*RAD;return [Math.cos(lo),0,-Math.sin(lo)];}
export function todAt(w,id){const r=byId(id);let d=((r.lon-sunLon(w))%360+540)%360-180;const a=Math.abs(d);return a<55?'day':a<95?(d>0?'dusk':'dawn'):'night';}
export function wxAt(w,id){const r=byId(id),i=REGIONS.indexOf(r),R=rng((w.seed>>>0)*31+w.turn*7919+i*104729);R();const p=WXPOOL[r.terr]||WXPOOL.plains;return p[Math.floor(R()*p.length)];}
export function forecast(w){const o={};for(const r of REGIONS)o[r.id]={wx:wxAt(w,r.id),tod:todAt(w,r.id)};return o;}

// M36 · New Game+ and Endless War
// NG+: a fresh world for the same nation; veterans and researched tech carry over, every rival gets stronger.
export const NG_MAX=9;
export function newGamePlus(w,seed=Date.now()){ensure(w);const ng=Math.min(NG_MAX,(w.ng||0)+1),n=w.player,x=newWorld(n,seed);x.ng=ng;
 if(w.vet){x.vet={};for(const k in w.vet){const v=w.vet[k];x.vet[k]={...v,alive:true};}}
 x.tech[n]=[...(w.tech[n]||[])];x.best=Math.max(w.best||0,w.wave||0);
 for(const r of REGIONS)if(x.own[r.id]!==n)x.army[r.id]+=ng*2;for(const k in WN)if(k!==n)x.cr[k]+=ng*10;
 x.log=[{t:1,txt:`New Game+ ${ng}: veterans and research carried over. Rivals are stronger.`}];return x;}
// Endless War: after a victory, liberation movements rise in the regions farthest from home and the war goes on in waves.
export function startWave(w){ensure(w);const n=w.player,home=REGIONS.find(r=>r.home===n),wave=(w.wave||0)+1;
 const orig=newWorld(n,w.seed).own,cand=REGIONS.filter(r=>w.own[r.id]===n&&r.home!==n).sort((a,b)=>arc(b,home)-arc(a,home));
 const k=Math.min(cand.length,2+wave*2),flip=[];
 for(const r of cand.slice(0,k)){let f=orig[r.id];if(f===n)f=Object.keys(WN).find(q=>q!==n&&REGIONS.find(z=>z.home===q).id===r.id)||Object.keys(WN).filter(q=>q!==n)[flip.length%(Object.keys(WN).length-1)];
  w.own[r.id]=f;w.army[r.id]=2+wave;flip.push(r.id);}
 for(const q in WN)if(q!==n)w.cr[q]+=10*wave;w.endless=true;w.wave=wave;w.best=Math.max(w.best||0,wave);w.endK=null;
 w.log.push({t:w.turn,txt:`Endless War · wave ${wave}: ${flip.length} regions rise against you.`});return flip;}
