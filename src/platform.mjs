// M27 · Platform layer (Steamworks abstraction). The game only talks to this API.
// Backends: 'steam' wraps a steamworks.js-style client exposed by a desktop shell (globalThis.__steamworks),
// 'stub' is an offline, localStorage-backed stand-in so every call path runs and can be tested without Steam.
// No network access, no accounts: the stub never leaves the device.
export const APP_ID=480; // Valve's public Spacewar test id. Replace with the real App ID once one is issued.
const LS=()=>{try{return globalThis.localStorage||null;}catch(e){return null;}};
const SK='usir.steamstub';
export const achApi=id=>'ACH_'+String(id).replace(/[^a-z0-9]/gi,'_').toUpperCase();
function stub(){const s=LS();let D;try{D=JSON.parse(s&&s.getItem(SK)||'null');}catch(e){}D=D&&typeof D==='object'?D:{ach:{},stats:{},cloud:{},rp:{},board:{}};
 const sv=()=>{try{s&&s.setItem(SK,JSON.stringify(D));}catch(e){}};const log=[];const L=(k,a)=>{log.push([k,a]);if(log.length>200)log.shift();};
 return {kind:'stub',log,data:D,
  user:()=>({name:'Offline Commander',id:'0',online:false}),
  achievement:{activate:n=>{L('ach',n);if(!D.ach[n]){D.ach[n]=Date.now();sv();}return true;},isActivated:n=>!!D.ach[n],clear:n=>{delete D.ach[n];sv();return true;},list:()=>Object.keys(D.ach)},
  stats:{getInt:k=>D.stats[k]|0,setInt:(k,v)=>{D.stats[k]=v|0;L('stat',[k,v]);return true;},store:()=>{sv();return true;}},
  cloud:{enabled:()=>true,write:(f,t)=>{D.cloud[f]=String(t);sv();return true;},read:f=>D.cloud[f]??null,del:f=>{delete D.cloud[f];sv();return true;},files:()=>Object.keys(D.cloud)},
  presence:{set:(k,v)=>{D.rp[k]=v;L('rp',[k,v]);return true;},clear:()=>{D.rp={};return true;},get:()=>({...D.rp})},
  overlay:{open:d=>{L('overlay',d);return false;}},
  board:{upload:(b,score)=>{const o=D.board[b]=D.board[b]||[];o.push(score);o.sort((a,c)=>c-a);o.length=Math.min(o.length,10);sv();return {rank:o.indexOf(score)+1};},top:b=>(D.board[b]||[]).slice()},
  reset:()=>{D.ach={};D.stats={};D.cloud={};D.rp={};D.board={};sv();}};}
function steam(c){const t=f=>{try{return f();}catch(e){return null;}};
 return {kind:'steam',log:[],
  user:()=>t(()=>({name:c.localplayer.getName(),id:String(c.localplayer.getSteamId().steamId64),online:true}))||{name:'Steam user',id:'?',online:true},
  achievement:{activate:n=>!!t(()=>c.achievement.activate(n)),isActivated:n=>!!t(()=>c.achievement.isActivated(n)),clear:n=>!!t(()=>c.achievement.clear(n)),list:()=>[]},
  stats:{getInt:k=>t(()=>c.stats.getInt(k))|0,setInt:(k,v)=>!!t(()=>c.stats.setInt(k,v|0)),store:()=>!!t(()=>c.stats.store())},
  cloud:{enabled:()=>!!t(()=>c.cloud.isEnabledForApp()),write:(f,s)=>!!t(()=>c.cloud.writeFile(f,s)),read:f=>t(()=>c.cloud.readFile(f)),del:f=>!!t(()=>c.cloud.deleteFile(f)),files:()=>[]},
  presence:{set:(k,v)=>!!t(()=>c.localplayer.setRichPresence(k,v)),clear:()=>!!t(()=>c.localplayer.setRichPresence('steam_display',null)),get:()=>({})},
  overlay:{open:d=>!!t(()=>c.overlay.activateDialog(d))},
  board:{upload:()=>({rank:0}),top:()=>[]},reset:()=>{}};}
let P=null;
export function init(force){if(P&&!force)return P;const c=globalThis.__steamworks;P=c&&c.achievement&&force!=='stub'?steam(c):stub();return P;}
export const get=()=>P||init();
// helpers used by the game
export function syncAchievements(unlockedIds){const p=get();let n=0;for(const id of unlockedIds){const a=achApi(id);if(!p.achievement.isActivated(a)){p.achievement.activate(a);n++;}}return n;}
export function pushStats(S){const p=get();const m={games:'STAT_GAMES',wins:'STAT_WINS',caps:'STAT_CAPTURES',mates:'STAT_MATES',bestStreak:'STAT_BEST_STREAK',photos:'STAT_PHOTOS'};for(const k in m)p.stats.setInt(m[k],+S.c[k]||0);return p.stats.store();}
export const STATS=['STAT_GAMES','STAT_WINS','STAT_CAPTURES','STAT_MATES','STAT_BEST_STREAK','STAT_PHOTOS'];
