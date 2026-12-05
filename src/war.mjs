// War Room: grand-strategy layer. Pure logic (no DOM) so it can be unit-tested in node.
// A fictional, game-like theatre: sector names are invented; nations are the four game factions.
export const NATIONS={us:{name:'United States',short:'US',col:'#4f86d9',trait:{aggr:.55,trust:.5,bluff:.35,treach:.15}},
 ir:{name:'Iran',short:'IRAN',col:'#3fa66a',trait:{aggr:.5,trust:.4,bluff:.55,treach:.25}},
 ru:{name:'Russia',short:'RUSSIA',col:'#d0504a',trait:{aggr:.65,trust:.35,bluff:.45,treach:.4}},
 cn:{name:'China',short:'CHINA',col:'#d9b35a',trait:{aggr:.4,trust:.55,bluff:.3,treach:.2}}};
export const NK=['us','ir','ru','cn'];
// Sites in a 1000x620 frame. sea:true cells are water (not playable) and shape the stylised gulf.
export const SECTORS=[
 {id:'s0',name:'Iron Coast',x:90,y:110,y0:2},{id:'s1',name:'Cedar Ridge',x:250,y:70,y0:1},{id:'s2',name:'Northgate',x:430,y:80,y0:2},{id:'s3',name:'Steppe Watch',x:620,y:70,y0:1},{id:'s4',name:'Frost Pass',x:820,y:95,y0:2},
 {id:'s5',name:'Amber Delta',x:150,y:260,y0:3},{id:'s6',name:'Twin Rivers',x:330,y:220,y0:2},{id:'s7',name:'Highland Spur',x:520,y:215,y0:2},{id:'s8',name:'Salt Plateau',x:700,y:230,y0:1},{id:'s9',name:'Jade Gate',x:900,y:250,y0:3},
 {id:'w0',name:'Pearl Sea',x:300,y:400,sea:true},{id:'w1',name:'Gulf of Embers',x:500,y:440,sea:true},{id:'w2',name:'Strait',x:640,y:400,sea:true},
 {id:'s10',name:'Dune Sea',x:120,y:450,y0:1},{id:'s11',name:'Oasis Line',x:160,y:580,y0:2},{id:'s12',name:'Copper Cape',x:380,y:570,y0:2},{id:'s13',name:'Ember Isles',x:640,y:560,y0:2},
 {id:'s14',name:'Saffron Hills',x:800,y:410,y0:2},{id:'s15',name:'Monsoon Bay',x:930,y:560,y0:3},{id:'w3',name:'Southern Sea',x:500,y:600,sea:true}];
export const W=1000,H=620;
function cell(i,S){let poly=[[0,0],[W,0],[W,H],[0,H]];const a=S[i];const nb=new Set();
 for(let j=0;j<S.length;j++){if(j===i)continue;const b=S[j],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,nx=b.x-a.x,ny=b.y-a.y;const side=p=>(p[0]-mx)*nx+(p[1]-my)*ny;
  const out=[];let cut=false;for(let k=0;k<poly.length;k++){const p=poly[k],q=poly[(k+1)%poly.length],sp=side(p),sq=side(q);if(sp<=0)out.push(p);if(sp*sq<0){const t=sp/(sp-sq);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);cut=true;}if(sp>0)cut=true;}
  poly=out;}
 return poly;}
// Map geometry: Voronoi cells + adjacency (cells that share an edge of real length).
export function geometry(){const polys=SECTORS.map((_,i)=>cell(i,SECTORS));const adj={};const key=p=>p[0].toFixed(1)+','+p[1].toFixed(1);
 for(let i=0;i<SECTORS.length;i++)for(let j=i+1;j<SECTORS.length;j++){const A=polys[i].map(key),B=new Set(polys[j].map(key));let shared=A.filter(k=>B.has(k));
   if(shared.length>=2){const [p,q]=shared.slice(0,2).map(s=>s.split(',').map(Number));if(Math.hypot(p[0]-q[0],p[1]-q[1])>12){(adj[SECTORS[i].id]??=[]).push(SECTORS[j].id);(adj[SECTORS[j].id]??=[]).push(SECTORS[i].id);}}}
 return {polys,adj};}
const GEO=geometry();
// land adjacency, plus sea lanes: two land sectors touching the same sea cell are connected (naval crossing).
export const ADJ=(()=>{const a={};for(const s of SECTORS)if(!s.sea)a[s.id]=new Set((GEO.adj[s.id]||[]).filter(x=>!SECTORS.find(t=>t.id===x).sea));
 for(const s of SECTORS)if(s.sea){const ls=(GEO.adj[s.id]||[]).filter(x=>!SECTORS.find(t=>t.id===x).sea);for(const x of ls)for(const y of ls)if(x!==y){a[x].add(y);}}
 const o={};for(const k in a)o[k]=[...a[k]].sort();return o;})();
export const LAND=SECTORS.filter(s=>!s.sea).map(s=>s.id);
export const START={us:['s0','s5','s10','s11'],ru:['s1','s2','s3','s6'],cn:['s4','s9','s8','s15'],ir:['s7','s12','s13','s14']};
export const CARDS={air:{name:'Air Strike',desc:'The enemy starts the battle without its h-pawn.'},drone:{name:'Drone Uplink',desc:'Your queen-side knight gets a free Drone module.'},
 intel:{name:'Field Intel',desc:'You gain 3 supply after the battle, win or lose.'},jam:{name:'Signal Jammer',desc:'Enemy special units are switched off for this battle.'}};
export const CK=Object.keys(CARDS);
export const COST={drone:3,sniper:4,fort:3,fighter:5,carrier:4,artillery:4,sf:2};
export const WIN_AT=12;
export function rng(seed){let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const pickR=(r,arr)=>arr[Math.floor(r()*arr.length)];
export function newWar(player,seed=Date.now()){const owner={};for(const n of NK)for(const s of START[n])owner[s]=n;
 const rel={us:{ir:-30,ru:-20,cn:-10},ir:{us:-30,ru:25,cn:15},ru:{us:-20,ir:25,cn:35},cn:{us:-10,ir:15,ru:35}};
 const st={v:1,seed,rs:seed,round:1,player,owner,supply:{us:4,ir:4,ru:4,cn:4},kit:{us:{},ir:{},ru:{},cn:{}},hand:{},deck:[],allies:[],rel,log:[],phase:'plan',over:null,stats:{won:0,lost:0,bluffs:0,calls:0}};
 for(const c of CK)for(let i=0;i<4;i++)st.deck.push(c);shuffle(st);for(const n of NK){st.hand[n]=[];draw(st,n,2);}
 say(st,'news',null,`Round 1. Four powers, ${LAND.length} sectors. First to hold ${WIN_AT} wins the war.`);return st;}
export function R(st){const r=rng(st.rs);const v=r();st.rs=(st.rs*1103515245+12345+Math.floor(v*1e6))>>>0;return v;}
function shuffle(st){for(let i=st.deck.length-1;i>0;i--){const j=Math.floor(R(st)*(i+1));[st.deck[i],st.deck[j]]=[st.deck[j],st.deck[i]];}}
export function draw(st,n,k=1){for(let i=0;i<k&&st.hand[n].length<3;i++){if(!st.deck.length){for(const c of CK)for(let j=0;j<4;j++)st.deck.push(c);shuffle(st);}st.hand[n].push(st.deck.pop());}}
export const owned=(st,n)=>LAND.filter(s=>st.owner[s]===n);
export const alive=(st,n)=>owned(st,n).length>0;
export const income=(st,n)=>owned(st,n).reduce((a,s)=>a+SECTORS.find(x=>x.id===s).y0,0);
export const allied=(st,a,b)=>st.allies.some(p=>p.includes(a)&&p.includes(b));
export const allyOf=(st,a)=>{const p=st.allies.find(p=>p.includes(a));return p?p.find(x=>x!==a):null;};
export const relOf=(st,a,b)=>a===b?100:(st.rel[a]?.[b]??0);
function bump(st,a,b,d){if(a===b)return;st.rel[a][b]=Math.max(-100,Math.min(100,relOf(st,a,b)+d));st.rel[b][a]=Math.max(-100,Math.min(100,relOf(st,b,a)+d));}
export function say(st,kind,who,text){st.log.unshift({r:st.round,kind,who,text});st.log.length=Math.min(st.log.length,60);}
export function targets(st,n){const out=[];for(const s of owned(st,n))for(const t of ADJ[s]){const o=st.owner[t];if(o!==n&&!allied(st,n,o)&&!out.some(x=>x.to===t))out.push({from:s,to:t,foe:o});}return out;}
export function strength(st,n){return owned(st,n).length*2+st.supply[n]*.5+Object.values(st.kit[n]).reduce((a,b)=>a+b,0);}
export function buy(st,n,k){if(!COST[k]||st.supply[n]<COST[k])return false;st.supply[n]-=COST[k];st.kit[n][k]=(st.kit[n][k]||0)+1;return true;}
// Difficulty of a battle against nation `foe`: 0..4 (maps onto the game's AI levels).
export const battleLevel=(st,foe)=>Math.max(0,Math.min(4,Math.round(owned(st,foe).length/2.2)));
// ---- Command Cards: Liar's Bar style. A side plays one card face-down and CLAIMS a type (true or not).
// The other side TRUSTS (the claimed effect happens, even if it was a bluff) or CALLS (the card is revealed):
//  liar caught  -> the claim fizzles, the liar loses 2 supply and starts without its a-pawn;
//  honest claim -> the effect happens AND the caller loses 2 supply and starts without its a-pawn.
export function playCard(st,n,cardIdx,claim){const card=st.hand[n].splice(cardIdx,1)[0];return {by:n,card,claim};}
export function resolveCard(st,play,called){const honest=play.card===play.claim,out={...play,called,honest,effect:null,penalty:null};
 if(!called){out.effect=play.claim;if(!honest)st.stats.bluffs+=play.by===st.player?1:0;}
 else{if(honest){out.effect=play.claim;out.penalty='caller';}else out.penalty='liar';if(play.by!==st.player)st.stats.calls++;}
 return out;}
// How likely an AI thinks a claim is a lie, Liar's Bar style: copies it can account for vs 4 in the deck.
export function aiCalls(st,ai,claim){const t=NATIONS[ai].trait,mine=st.hand[ai].filter(c=>c===claim).length,doubt=.18+mine*.22+(claim==='air'||claim==='jam'?.08:0)+(1-t.trust)*.25;return R(st)<Math.min(.85,doubt);}
export function aiPlay(st,ai,foe){const t=NATIONS[ai].trait,h=st.hand[ai];if(!h.length)return null;const pref=['air','jam','drone','intel'];
 let idx=h.findIndex(c=>c===pref.find(p=>h.includes(p)));if(idx<0)idx=0;let claim=h[idx];
 if(R(st)<t.bluff){const want=pref.find(p=>p!==claim&&!(p==='jam'&&!Object.keys(st.kit[foe]).length));if(want&&want!==claim){claim=want;idx=h.indexOf(h.slice().sort((a,b)=>pref.indexOf(b)-pref.indexOf(a))[0]);}}
 return playCard(st,ai,idx,claim);}
// ---- battles. Build the chess setup for a battle between attacker A and defender D from the player's view.
// Returns {fen, specials, notes, side}. The attacker is White, the defender Black.
export function battleSetup(st,A,D,res){const side={[A]:'w',[D]:'b'};// attacker always moves first
 const rows='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'.split('/').map(r=>r.replace(/8/g,'........').split(''));
 const put=(sq,ch)=>{rows[8-+sq[1]][sq.charCodeAt(0)-97]=ch;};const notes=[];const sp={};
 const home=c=>c==='w'?'1':'8',pawn=c=>c==='w'?'2':'7';
 const fx=(n,e)=>{const c=side[n],o=c==='w'?'b':'w',foe=n===A?D:A;if(e==='air'){put('h'+pawn(o),'.');notes.push(`${NATIONS[n].short} air strike: ${NATIONS[foe].short} loses its h-pawn`);}if(e==='drone'){sp['b'+home(c)]={k:'drone'};notes.push(`${NATIONS[n].short} drone uplink`);}if(e==='intel'){notes.push(`${NATIONS[n].short} field intel: +3 supply after the battle`);}};
 const pen=(n)=>{const c=side[n];put('a'+pawn(c),'.');st.supply[n]=Math.max(0,st.supply[n]-2);notes.push(`${NATIONS[n].short} penalised: -2 supply, starts without its a-pawn`);};
 const jammed={};for(const r of res||[])if(r.effect==='jam'){jammed[r.by===A?D:A]=true;notes.push(`${NATIONS[r.by].short} jams enemy special units`);}
 for(const n of [A,D]){const k=st.kit[n],c=side[n];if(jammed[n])continue;if(k.drone>0){sp['b'+home(c)]={k:'drone'};}if(k.sniper>0){sp['g'+home(c)]={k:'sniper',n:2};}if(k.fort>0){sp['d'+pawn(c)]={k:'fort',ttl:3};}if(k.fighter>0){sp['d'+home(c)]={k:'fighter',n:1};}if(k.carrier>0){sp['a'+home(c)]={k:'carrier'};}if(k.artillery>0){sp['h'+home(c)]={k:'artillery',n:1};}if(k.sf>0){sp['e'+pawn(c)]={k:'sf'};}}
 for(const r of res||[]){if(r.effect&&r.effect!=='jam'&&!(r.effect==='drone'&&jammed[r.by]))fx(r.by,r.effect);if(r.penalty)pen(r.penalty==='liar'?r.by:(r.by===A?D:A));}
 for(const s in sp)if(rows[8-+s[1]][s.charCodeAt(0)-97]==='.')delete sp[s];
 const fen=rows.map(r=>r.join('').replace(/\.+/g,m=>m.length)).join('/')+' w KQkq - 0 1';return {fen,specials:sp,notes,side};}
// Spend the specials used in a battle (one of each type deployed is consumed).
export function consumeKit(st,n,sp,side){for(const s in sp){const t=sp[s];const c=+s[1]<=2?'w':'b';if(c===side[n]&&st.kit[n][t.k]>0)st.kit[n][t.k]--;}}
export function applyBattle(st,b,result){// b={from,to,A,D,res,side}; result 'win'|'loss'|'draw' from the ATTACKER's view
 const {A,D}=b;let line;
 for(const r of b.res||[])if(r.effect==='intel')st.supply[r.by]+=3;
 if(result==='win'){const loot=Math.min(st.supply[D],2);st.owner[b.to]=A;st.supply[A]+=2+loot;st.supply[D]-=loot;line=`${NATIONS[A].short} takes ${name(b.to)} from ${NATIONS[D].short}`;if(A===st.player)st.stats.won++;if(D===st.player)st.stats.lost++;}
 else if(result==='loss'){st.supply[D]+=1;line=`${NATIONS[D].short} holds ${name(b.to)} against ${NATIONS[A].short}`;if(owned(st,A).length>1&&b.from&&(st.owner[b.from]===A)&&b.counter){st.owner[b.from]=D;line+=` and counter-captures ${name(b.from)}`;}if(A===st.player)st.stats.lost++;if(D===st.player)st.stats.won++;}
 else line=`Stalemate at ${name(b.to)}: no ground changes hands`;
 bump(st,A,D,-25);say(st,'battle',result==='win'?A:D,line);checkOver(st);return line;}
export const name=id=>SECTORS.find(s=>s.id===id)?.name||id;
export function checkOver(st){const p=st.player;if(!alive(st,p)){st.over='defeat';say(st,'news',null,'Your nation has fallen. The war is lost.');return st.over;}
 if(owned(st,p).length>=WIN_AT){st.over='victory';say(st,'news',p,`${NATIONS[p].short} controls ${owned(st,p).length} sectors. The war is won.`);return st.over;}
 for(const n of NK)if(n!==p&&!alive(st,n)&&!st.log.some(l=>l.kind==='elim'&&l.who===n)){say(st,'elim',n,`${NATIONS[n].name} has been knocked out of the war.`);st.allies=st.allies.filter(x=>!x.includes(n));}
 return null;}
// AI-vs-AI battle: weighted roll on strength.
export function autoResolve(st,A,D){const a=strength(st,A)+R(st)*6,d=strength(st,D)*1.1+R(st)*6;return a>d?'win':'loss';}
// ---- diplomacy, once per round before the player acts. Returns events; offers to the player are returned, not applied.
export function diplomacy(st){const ev=[],p=st.player;const lead=NK.filter(n=>alive(st,n)).sort((a,b)=>owned(st,b).length-owned(st,a).length)[0];
 // betrayals
 for(const pair of st.allies.slice()){for(const n of pair){if(n===p)continue;const o=pair.find(x=>x!==n),t=NATIONS[n].trait;const weak=owned(st,o).length<owned(st,n).length-2;const near=owned(st,n).length>=WIN_AT-3;
   if(R(st)<t.treach*.5*(.2+(weak?.35:0)+(near?.4:0))){st.allies=st.allies.filter(x=>x!==pair);bump(st,n,o,-60);say(st,'betray',n,`${NATIONS[n].short} breaks the alliance with ${NATIONS[o].short}.`);ev.push({t:'betray',by:n,vs:o});break;}}}
 // AI-AI alliances
 for(let i=0;i<NK.length;i++)for(let j=i+1;j<NK.length;j++){const a=NK[i],b=NK[j];if(a===p||b===p||!alive(st,a)||!alive(st,b)||allyOf(st,a)||allyOf(st,b))continue;
   if(relOf(st,a,b)>30&&R(st)<.35+(lead!==a&&lead!==b?.25:0)){st.allies.push([a,b]);bump(st,a,b,15);say(st,'ally',a,`${NATIONS[a].short} and ${NATIONS[b].short} sign a pact.`);ev.push({t:'ally',a,b});}}
 // an offer to the player
 if(!allyOf(st,p)&&st.round-(st.lastOffer??-9)>=3)for(const n of NK){if(n===p||!alive(st,n)||allyOf(st,n))continue;const common=lead&&lead!==p&&lead!==n;if(relOf(st,n,p)>-35&&R(st)<.3+(common?.3:0)){ev.push({t:'offer',by:n,vs:common?lead:null});st.lastOffer=st.round;break;}}
 // relations drift
 for(const a of NK)for(const b of NK)if(a<b){bump(st,a,b,allied(st,a,b)?3:(R(st)-.5)*6);}
 return ev;}
export function accept(st,n){const p=st.player;if(allyOf(st,p)||allyOf(st,n))return false;st.allies.push([p,n]);bump(st,p,n,25);say(st,'ally',n,`${NATIONS[n].short} and ${NATIONS[p].short} sign a pact.`);return true;}
export function decline(st,n){bump(st,st.player,n,-15);say(st,'news',n,`${NATIONS[n].short}'s offer of alliance is turned down.`);}
export function breakPact(st){const p=st.player,o=allyOf(st,p);if(!o)return false;st.allies=st.allies.filter(x=>!x.includes(p));bump(st,p,o,-60);say(st,'betray',p,`${NATIONS[p].short} breaks the alliance with ${NATIONS[o].short}.`);return o;}
// AI turn: income, shopping, and attack choices. Battles that hit the player are returned for the player to fight.
export function aiTurns(st){const out=[],p=st.player;
 for(const n of NK){if(n===p||!alive(st,n))continue;const t=NATIONS[n].trait;
  for(const k of ['sniper','drone','fort','fighter','carrier','artillery','sf'])if(st.supply[n]>=COST[k]+3&&R(st)<.5&&!(st.kit[n][k]>0))buy(st,n,k);
  if(R(st)>t.aggr+.15)continue;const ts=targets(st,n);if(!ts.length)continue;
  ts.sort((x,y)=>(strength(st,x.foe)-strength(st,y.foe))+(x.foe===p?-1.5:0));const tg=ts[0];
  if(tg.foe===p){if(!out.some(o=>o.A===n)&&out.length<1)out.push({A:n,D:p,from:tg.from,to:tg.to,counter:false});continue;}
  const r=autoResolve(st,n,tg.foe);applyBattle(st,{A:n,D:tg.foe,from:tg.from,to:tg.to},r);if(st.over)return out;}
 return out;}
export function endRound(st){st.round++;for(const n of NK)if(alive(st,n)){st.supply[n]+=income(st,n);draw(st,n,1);}st.phase='plan';say(st,'news',null,`Round ${st.round}. Supply arrives: +${income(st,st.player)} for you.`);}
export function standing(st,n){const r=NK.filter(x=>alive(st,x)).sort((a,b)=>owned(st,b).length-owned(st,a).length);return r.indexOf(n);}
// Commander reaction lines: what a nation's commander says about the overall war, by event and standing.
const LINES={lead:['The map is turning our colour. Keep the pressure on.','We hold the initiative. Do not waste it.','Every sector we take shortens this war.'],
 trail:['We are stretched thin. One good battle changes everything.','They think we are finished. Prove them wrong.','Hold the line. Then strike back.'],
 mid:['Even fight. The next table decides who leads.','Nobody blinks first. Make your move count.','The war is still anyone\'s.'],
 betray:['A pact is only as strong as the last handshake.','So that is how it ends. Noted.','I expected nothing less.'],
 ally:['Two flags, one table. Let us make it count.','Together, then. Watch the borders.'],
 bluffcaught:['A bold bluff. Not bold enough.','I could read that card from across the room.'],
 bluffwin:['You believed me. That was your mistake.','Never trust a face-down card.'],
 win:['Sector secured. Next.','Clean work. Raise the flag.'],loss:['A setback, not the end.','Regroup. We go again.']};
export function quip(st,n,ev){const k=ev||(()=>{const s=standing(st,n);return s===0?'lead':s>=2?'trail':'mid';})();const a=LINES[k]||LINES.mid;return a[Math.floor(R(st)*a.length)];}
export function serialize(st){return JSON.stringify(st);}
export function restore(s){const st=typeof s==='string'?JSON.parse(s):s;if(!st||st.v!==1||!st.owner)throw new Error('Not a War Room save');return st;}
