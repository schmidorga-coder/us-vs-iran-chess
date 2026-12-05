// 5.1 Theatre Map: strategy world-map layer. Pure logic (no DOM), testable in node.
// Fictional theatre: 24 invented regions on a 6x4 grid, four powers, three resources.
export const NAT={us:{name:'United States',col:'#4f86d9'},ir:{name:'Iran',col:'#3fa66a'},ru:{name:'Russia',col:'#d0504a'},cn:{name:'China',col:'#d9b35a'}};
export const NK=['us','ir','ru','cn'];
export const RES=['oil','steel','funds'];
const NAMES=['Iron Coast','Cedar Ridge','Northgate','Steppe Watch','Frost Pass','Ember Bay','Amber Delta','Twin Rivers','Highland Spur','Salt Plateau','Jade Gate','Copper Cape','Dune Sea','Oasis Line','Basalt Fields','Hollow Crown','Sable Marsh','Granite Reach','Pearl Shore','Mirage Flats','Black Mesa','Lantern Isles','Thorn Valley','Last Harbour'];
export const COLS=6,ROWS=4,CLAIM=30,WIN=12;
export const HOMES={us:0,ru:5,ir:18,cn:23};
const hash=n=>{let h=(n+1)*2654435761>>>0;return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return(h>>>0)/4294967296;};};
export const REGIONS=NAMES.map((name,i)=>{const r=hash(i),c=i%COLS,y=Math.floor(i/COLS);const kind=['oil','steel','funds'][Math.floor(r()*3)];
 const y0={oil:1+Math.floor(r()*2),steel:1+Math.floor(r()*2),funds:4+Math.floor(r()*4)};y0[kind]+=2;
 return {id:'t'+i,i,name,c,r:y,kind,yld:y0,terrain:['plains','hills','desert','forest','coast'][Math.floor(r()*5)]};});
export function adj(i){const c=i%COLS,r=Math.floor(i/COLS),o=[];if(c>0)o.push(i-1);if(c<COLS-1)o.push(i+1);if(r>0)o.push(i-COLS);if(r<ROWS-1)o.push(i+COLS);
 // offset rows: diagonal link makes it a hex-like map
 const d=r%2?1:-1;if(c+d>=0&&c+d<COLS){if(r>0)o.push(i-COLS+d);if(r<ROWS-1)o.push(i+COLS+d);}return o;}
export function newTheatre(player){const own=Array(24).fill(null);for(const n of NK)own[HOMES[n]]=n;
 const res={};for(const n of NK)res[n]={oil:5,steel:5,funds:40};const bases=Array(24).fill(false);for(const n of NK)bases[HOMES[n]]=true;return {v:3,tech:{us:[],ir:[],ru:[],cn:[]},player,turn:1,own,res,bases,armies:[],aid:1,pend:null,log:[`Turn 1: ${NAT[player].name} takes command of the theatre.`],over:null};}
export const owned=(s,n)=>s.own.map((o,i)=>o===n?i:-1).filter(i=>i>=0);
export function income(s,n){const t={oil:0,steel:0,funds:0};for(const i of owned(s,n))for(const k of RES)t[k]+=REGIONS[i].yld[k];
 if(has(s,n,'ind1'))t.oil=Math.round(t.oil*1.25);if(has(s,n,'ind2'))t.steel=Math.round(t.steel*1.25);if(has(s,n,'ind3'))t.funds=Math.round(t.funds*1.25);if(has(s,n,'log5'))t.funds+=4*owned(s,n).filter(i=>s.bases?.[i]).length;return t;}
export const claimable=(s,n)=>[...new Set(owned(s,n).flatMap(adj))].filter(i=>s.own[i]===null);
export function claim(s,n,i){if(s.over||s.own[i]!==null||!claimable(s,n).includes(i)||s.res[n].funds<claimCost(s,n))return false;s.res[n].funds-=claimCost(s,n);s.own[i]=n;s.log.unshift(`${NAT[n].name} claims ${REGIONS[i].name}.`);check(s);return true;}
function check(s){if(s.over)return;let w=NK.find(n=>owned(s,n).length>=winAt(s,n));
 const alive=NK.filter(n=>owned(s,n).length);if(!w&&alive.length===1)w=alive[0];
 if(!w&&!s.own.includes(null)&&s.turn>=40){const sc=n=>owned(s,n).length*1000+income(s,n).funds;w=[...NK].sort((a,b)=>sc(b)-sc(a))[0];}
 if(w){s.over={winner:w};s.log.unshift(`${NAT[w].name} controls the theatre.`);}}
// AI: claim the best-yield neutral neighbour while it can afford one, one claim per turn.
export function aiTurn(s,n){if((s.turn+NK.indexOf(n))%(owned(s,n).length>=6?3:2))return null;const c=claimable(s,n);if(!c.length||s.res[n].funds<claimCost(s,n))return null;const v=i=>REGIONS[i].yld.funds+REGIONS[i].yld.oil*2+REGIONS[i].yld.steel*2;c.sort((a,b)=>v(b)-v(a)||a-b);claim(s,n,c[0]);return c[0];}
export function endTurn(s){if(s.over||s.pend)return s;for(const n of NK){if(n!==s.player&&owned(s,n).length){aiTurn(s,n);aiWar(s,n);}}for(const a of s.armies)a.moved=false;for(const n of NK){const inc=income(s,n);for(const k of RES)s.res[n][k]+=inc[k];}s.turn++;s.log.unshift(`Turn ${s.turn}: income collected.`);s.log.length=Math.min(s.log.length,40);check(s);return s;}
export const serialize=s=>JSON.stringify(s);
export function parse(t){try{const s=JSON.parse(t);if(s&&s.v===1){s.v=2;s.bases=Array(24).fill(false);for(const n of NK)s.bases[HOMES[n]]=true;s.armies=[];s.aid=1;s.pend=null;}
 if(s&&s.v===2){s.v=3;s.tech={us:[],ir:[],ru:[],cn:[]};}
 if(!s||s.v<1||!Array.isArray(s.own)||s.own.length!==24||!NAT[s.player])return null;return s;}catch(e){return null;}}

// 5.2 Bases & Armies -----------------------------------------------------------
export const BASE={steel:8,funds:25},RAISE={oil:3,steel:4,funds:15},MAXSTR=5;
const pay=(s,n,c)=>{for(const k in c)if(s.res[n][k]<c[k])return false;for(const k in c)s.res[n][k]-=c[k];return true;};
export const canPay=(s,n,c)=>Object.keys(c).every(k=>s.res[n][k]>=c[k]);
export function buildBase(s,n,i){if(s.over||s.own[i]!==n||s.bases[i]||!pay(s,n,baseCost(s,n)))return false;s.bases[i]=true;s.log.unshift(`${NAT[n].name} builds a base in ${REGIONS[i].name}.`);return true;}
export const armyAt=(s,i)=>s.armies.find(a=>a.at===i)||null;
export function raise(s,n,i){if(s.over||s.own[i]!==n||!s.bases[i])return null;const a0=armyAt(s,i);if(a0&&(a0.n!==n||a0.str>=maxStr(s,n)))return null;if(!pay(s,n,raiseCost(s,n)))return null;
 if(a0){a0.str++;s.log.unshift(`${NAT[n].name} reinforces its army in ${REGIONS[i].name} (strength ${a0.str}).`);return a0;}
 const a={id:s.aid++,n,at:i,str:has(s,n,'doc5')?2:1,moved:true,units:{}};s.armies.push(a);s.log.unshift(`${NAT[n].name} raises an army in ${REGIONS[i].name}.`);return a;}
// Defence of a region: defending army strength plus 1 for a base.
export const defence=(s,i)=>(armyAt(s,i)?.str||0)+(s.bases[i]?1:0)+(s.own[i]&&has(s,s.own[i],'doc2')?1:0);
// Chess difficulty of a player battle: 0..4 from the defence.
export const battleLevel=(s,i)=>Math.max(0,Math.min(4,defence(s,i)));
function take(s,a,to){const d=armyAt(s,to);if(d)s.armies=s.armies.filter(x=>x!==d);const was=s.own[to];s.own[to]=a.n;s.bases[to]=false;a.at=to;a.moved=true;return was;}
export function moveArmy(s,id,to){const a=s.armies.find(x=>x.id===id);if(!a||s.over||s.pend||a.moved||!adj(a.at).includes(to))return null;const o=s.own[to];const there=armyAt(s,to);
 if(o===a.n){const free=has(s,a.n,'log2');if(there){if(there.str+a.str>maxStr(s,a.n))return null;there.str+=a.str;for(const k in a.units||{})there.units[k]=Math.min(MAXU,(there.units[k]||0)+a.units[k]);there.moved=!free;s.armies=s.armies.filter(x=>x!==a);}else{a.at=to;a.moved=!free;}return {type:'move'};}
 if(o===null){const oc=occCost(s,a.n);if(s.res[a.n].funds<oc)return null;s.res[a.n].funds-=oc;s.own[to]=a.n;a.at=to;a.moved=true;s.log.unshift(`${NAT[a.n].name} occupies ${REGIONS[to].name}.`);check(s);return {type:'claim'};}
 if(a.n===s.player){s.pend={id,to,foe:o,lvl:Math.max(0,battleLevel(s,to)-(has(s,a.n,'doc4')?1:0))};return {type:'battle',...s.pend};}
 return autoBattle(s,a,to);}
// Player battle result: 'win' | 'loss' | 'draw'.
export function resolve(s,res){const p=s.pend;if(!p)return null;s.pend=null;const a=s.armies.find(x=>x.id===p.id);if(!a)return null;const R=REGIONS[p.to];
 if(res==='win'){take(s,a,p.to);s.log.unshift(`Victory at ${R.name}: ${NAT[a.n].name} takes it from ${NAT[p.foe].name}.`);}
 else if(res==='loss'){a.str--;{const k=Object.keys(a.units||{}).find(k=>a.units[k]>0);if(k)a.units[k]--;}a.moved=true;if(a.str<=0)s.armies=s.armies.filter(x=>x!==a);s.log.unshift(`Defeat at ${R.name}: the attack is thrown back.`);}
 else{a.moved=true;s.log.unshift(`Stalemate at ${R.name}: the line holds.`);}
 check(s);return {res,to:p.to};}
// AI-vs-anyone battles are auto-resolved with a seeded roll: attack strength vs defence.
function roll(s,i){let h=(s.turn*977+i*131+s.aid*17)>>>0;h^=h<<13;h^=h>>>17;h^=h<<5;return(h>>>0)/4294967296;}
function autoBattle(s,a,to){const d=defence(s,to),win=a.str+roll(s,to)*2>d+1;const foe=s.own[to];
 if(win){take(s,a,to);s.log.unshift(`${NAT[a.n].name} storms ${REGIONS[to].name} from ${NAT[foe].name}.`);}else{a.str--;a.moved=true;if(a.str<=0)s.armies=s.armies.filter(x=>x!==a);const dd=armyAt(s,to);const loseU=x=>{const k=Object.keys(x.units||{}).find(k=>x.units[k]>0);if(k)x.units[k]--;};if(a.str>0)loseU(a);if(dd&&dd.str>1&&win===false&&roll(s,to+7)<.3)dd.str--;s.log.unshift(`${NAT[foe].name} holds ${REGIONS[to].name} against ${NAT[a.n].name}.`);}
 check(s);return {type:'auto',win};}
// AI military turn: raise at bases when affordable, then attack the weakest adjacent enemy region if strong enough.
export function aiWar(s,n){if(s.turn<AIWAR)return;aiTech(s,n);for(const a of s.armies.filter(x=>x.n===n&&s.bases[x.at]))if(unitCount(a)<2){const ks=Object.keys(UNITS);train(s,n,a.at,ks[(s.turn+a.id)%ks.length]);}
 for(const i of owned(s,n))if(s.bases[i]&&canPay(s,n,RAISE)&&(armyAt(s,i)?.str||0)<(s.turn<15?2:3)&&s.armies.filter(a=>a.n===n).length<1+Math.floor(s.turn/8))raise(s,n,i);
 if(canPay(s,n,{steel:BASE.steel+6,funds:BASE.funds+40})){const c=owned(s,n).filter(i=>!s.bases[i]&&adj(i).some(j=>s.own[j]&&s.own[j]!==n));if(c.length)buildBase(s,n,c[0]);}
 let hits=(s.turn+NK.indexOf(n))%2?0:1;for(const a of s.armies.filter(x=>x.n===n&&!x.moved)){const t=adj(a.at).filter(j=>s.own[j]!==n).sort((x,y)=>defence(s,x)-defence(s,y))[0];if(t==null)continue;
  if(s.own[t]!==null&&hits<=0)continue;if(s.own[t]!==null)hits--;if(s.own[t]===null||a.str>=defence(s,t)+2+(s.own[t]&&has(s,s.own[t],'doc6')?2:0))moveArmy(s,a.id,t);if(s.over)return;}}

// 5.3 Order of Battle ------------------------------------------------------------
export const UNITS={cav:{name:'Cavalry',piece:'n',cost:{oil:2,funds:20}},art:{name:'Artillery',piece:'b',cost:{steel:5,funds:20}},arm:{name:'Armour',piece:'r',cost:{oil:4,steel:6,funds:30}}};
export const MAXU=4;
export const unitCount=a=>Object.values(a?.units||{}).reduce((x,y)=>x+y,0);
export function train(s,n,i,k){const a=armyAt(s,i);if(!a||a.n!==n||!s.bases[i]||!UNITS[k]||unitCount(a)>=maxU(s,n)||!unitOk(s,n,k)||(UNITS[k].coast&&!coastal(i))||!pay(s,n,UNITS[k].cost))return false;a.units[k]=(a.units[k]||0)+1;s.log.unshift(`${NAT[n].name} adds ${UNITS[k].name} to its army in ${REGIONS[i].name}.`);return true;}
// Each unit swaps one pawn for its piece, filling files d,e,c,f,b,g,a,h. Missing strength removes pawns from the defender's edge.
const ORDER=[3,4,2,5,1,6,0,7];
function rank2(a,lostP){const r=Array(8).fill('p');let k=0;for(const u of ['arm','art','cav'])for(let j=0;j<(a?.units?.[u]||0);j++)r[ORDER[k++]]=UNITS[u].piece;
 for(let j=0;j<lostP;j++){const f=[0,7,1,6][j];if(f!=null&&r[f]==='p')r[f]='1';}return r;}
const pack=r=>r.join('').replace(/1+/g,m=>String(m.length));
export function battleFen(s,id,to){const a=s.armies.find(x=>x.id===id),d=armyAt(s,to);
 const w=rank2(a,Math.max(0,3-(a?.str||1))),b=rank2(d,d?0:2);
 return `rnbqkbnr/${pack(b)}/8/8/8/8/${pack(w).toUpperCase()}/RNBQKBNR w KQkq - 0 1`;}

// 5.4 Tech Tree ---------------------------------------------------------------------
export const AIWAR=8;
export const BRANCHES={ind:'Industry',log:'Logistics',doc:'Doctrine'};
export const TECHS=[
 ['ind1','Refineries','+25% oil income.'],['ind2','Steelworks','+25% steel income.'],['ind3','Banking','+25% funds income.'],['ind4','Arsenal','Unlocks Artillery units.'],['ind5','Heavy Industry','Unlocks Armour units.'],['ind6','War Economy','Raising and reinforcing armies costs 30% less.'],
 ['log1','Surveyors','Claiming a region costs 10 funds less.'],['log2','Railways','Moving inside your own territory does not use the army\'s march.'],['log3','Depots','Armies can reach strength 7.'],['log4','Forward Bases','Bases cost 40% less.'],['log5','Supply Lines','+4 funds per turn for every base.'],['log6','Blitz','Win the theatre with 10 regions instead of 12.'],
 ['doc1','Drill','Unlocks Cavalry units.'],['doc2','Entrenchment','+1 defence in all your regions.'],['doc3','Combined Arms','Armies can hold 6 units.'],['doc4','Shock Troops','Your chess battles are one level easier.'],['doc5','Staff College','New armies start at strength 2.'],['doc6','Grand Strategy','Rival powers need 2 more defence margin to attack you.']
].map(([id,name,desc])=>{const b=id.slice(0,3),t=+id[3];return {id,b,t,name,desc,req:t>1?b+(t-1):null,cost:{funds:20+15*t,steel:2*t,oil:t}};});
export const TECH=Object.fromEntries(TECHS.map(t=>[t.id,t]));
export const has=(s,n,id)=>!!s.tech?.[n]?.includes(id);
export const canResearch=(s,n,id)=>{const t=TECH[id];return !!t&&!has(s,n,id)&&(!t.req||has(s,n,t.req))&&canPay(s,n,t.cost);};
export function research(s,n,id){if(s.over||!canResearch(s,n,id))return false;pay(s,n,TECH[id].cost);(s.tech[n]=s.tech[n]||[]).push(id);s.log.unshift(`${NAT[n].name} researches ${TECH[id].name}.`);check(s);return true;}
const scale=(c,f)=>Object.fromEntries(Object.entries(c).map(([k,v])=>[k,Math.ceil(v*f)]));
export const claimCost=(s,n)=>CLAIM-(has(s,n,'log1')?10:0);
export const baseCost=(s,n)=>has(s,n,'log4')?scale(BASE,.6):BASE;
export const raiseCost=(s,n)=>has(s,n,'ind6')?scale(RAISE,.7):RAISE;
export const maxStr=(s,n)=>has(s,n,'log3')?7:MAXSTR;
export const maxU=(s,n)=>has(s,n,'doc3')?6:MAXU;
export const winAt=(s,n)=>has(s,n,'log6')?10:WIN;
export const UNLOCK={cav:'doc1',art:'ind4',arm:'ind5'};
export const unitOk=(s,n,k)=>!UNLOCK[k]||has(s,n,UNLOCK[k]);
function aiTech(s,n){if(s.res[n].funds<90)return;const o=TECHS.filter(t=>canResearch(s,n,t.id)).sort((a,b)=>a.t-b.t)[0];if(o)research(s,n,o.id);}
export const occCost=(s,n)=>Math.ceil(claimCost(s,n)/2);

// 6.0 New Classes -------------------------------------------------------------------
// Class units tag pieces with special rules instead of adding pieces. Naval groups need a coastal region.
Object.assign(UNITS,{drone:{name:'Drone Wing',tag:'drone',on:'n',cost:{oil:4,steel:3,funds:25}},battery:{name:'Gun Battery',tag:'artillery',on:'r',cost:{steel:6,funds:25}},eng:{name:'Engineers',tag:'eng',on:'p',cost:{steel:3,funds:15}},sfo:{name:'Special Forces',tag:'sf',on:'p',cost:{oil:2,funds:25}},navy:{name:'Naval Group',tag:'carrier',on:'r',cost:{oil:6,steel:6,funds:35},coast:true}});
Object.assign(UNLOCK,{drone:'log2',battery:'ind4',eng:'ind1',sfo:'doc2',navy:'log1'});
export const CLASSES=['drone','battery','eng','sfo','navy'];
export const coastal=i=>REGIONS[i].terrain==='coast';
export const unitAt=(i,k)=>!UNITS[k].coast||coastal(i);
function tagsFor(a,c,fen){const out={};if(!a)return out;const rows=fen.split(' ')[0].split('/'),row=c==='w'?rows[6]:rows[1],exp=[];for(const ch of row)if(/\d/.test(ch))for(let j=0;j<+ch;j++)exp.push('1');else exp.push(ch);
 const r1=c==='w'?'1':'8',r2=c==='w'?'2':'7',pawnF=ORDER.filter(f=>exp[f].toLowerCase()==='p');const free={n:['g','b'],r:['h','a'],p:pawnF.map(f=>'abcdefgh'[f])};
 for(const k of CLASSES){const U=UNITS[k];for(let j=0;j<(a.units?.[k]||0);j++){const f=free[U.on].shift();if(!f)break;out[f+(U.on==='p'?r2:r1)]={k:U.tag,...(U.tag==='artillery'?{n:1}:{})};}}return out;}
export function battleSpecials(s,id,to){const a=s.armies.find(x=>x.id===id),d=armyAt(s,to),fen=battleFen(s,id,to);return {...tagsFor(a,'w',fen),...tagsFor(d,'b',fen),'@t':battleTerrain(s,to)};}

// 6.1 Terrain & Weather ---------------------------------------------------------------
export const WX={clear:{name:'Clear',desc:'No weather effects.'},rain:{name:'Rain',desc:'Drones are grounded.'},snow:{name:'Snow',desc:'Pawns cannot make double steps.'},sand:{name:'Sandstorm',desc:'Snipers, artillery and air strikes are silenced.'}};
export const TERRAIN={plains:{name:'Plains',river:['d5','e4']},hills:{name:'Hills',hills:['c3','f3','c6','f6']},desert:{name:'Desert',mud:['c4','f5','d6','e3']},forest:{name:'Forest',forest:['b4','c5','f5','g4']},coast:{name:'Coast',river:['a4','a5','h4','h5']}};
// Weather changes every theatre turn and differs by terrain: deserts see sandstorms, hills snow, coasts rain.
export function weather(s,i){const R=REGIONS[i];let h=(s.turn*2654435761+i*40503)>>>0;h^=h>>>15;const r=(h%100)/100;const bias={desert:'sand',hills:'snow',coast:'rain',forest:'rain',plains:'rain'}[R.terrain];return r<.45?'clear':r<.75?bias:r<.9?'rain':(R.terrain==='desert'?'sand':'snow');}
export function battleTerrain(s,to){const t=TERRAIN[REGIONS[to].terrain]||{};return {k:'terrain',name:t.name,forest:t.forest||[],river:t.river||[],hills:t.hills||[],mud:t.mud||[],wx:weather(s,to)};}
