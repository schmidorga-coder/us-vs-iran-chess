// 3.0 Stability: crash log, save integrity (validation, rolling backup, auto-repair) and versioned save migration.
export const SAVE_VERSION=3;
const LS=()=>{try{return globalThis.localStorage||null;}catch(e){return null;}};
const CK='usir.crashlog',BK='usir.backup',VK='usir.saveVer';
const RAW=new Set(['usir.wtoken','usir.srv','usir.saveVer']); // keys that are not JSON
export function crashLog(){try{return JSON.parse(LS().getItem(CK)||'[]');}catch(e){return [];}}
export function logCrash(kind,msg,stack){const s=LS();if(!s)return;const L=crashLog();L.push({t:new Date().toISOString(),kind,msg:String(msg).slice(0,400),stack:String(stack||'').slice(0,1200),v:globalThis.__usirVersion||'?'});while(L.length>50)L.shift();try{s.setItem(CK,JSON.stringify(L));}catch(e){}}
export function clearCrashLog(){try{LS().removeItem(CK);}catch(e){}}
export function crashText(){return crashLog().map(c=>`[${c.t}] v${c.v} ${c.kind}: ${c.msg}\n${c.stack}`).join('\n\n')||'No crashes recorded.';}
const keys=s=>{const o=[];for(let i=0;i<s.length;i++){const k=s.key(i);if(k&&k.startsWith('usir.')&&k!==BK&&k!==CK)o.push(k);}return o;};
const valid=(k,v)=>{if(RAW.has(k))return true;try{JSON.parse(v);return true;}catch(e){return false;}};
// Repairs any corrupt save key from the last good backup, then takes a fresh backup. Returns a report.
export function checkSaves(){const s=LS();const rep={checked:0,repaired:[],dropped:[]};if(!s)return rep;let bk={};try{bk=JSON.parse(s.getItem(BK)||'{}')||{};}catch(e){bk={};}
 for(const k of keys(s)){rep.checked++;const v=s.getItem(k);if(valid(k,v))continue;if(bk[k]!=null&&valid(k,bk[k])){s.setItem(k,bk[k]);rep.repaired.push(k);}else{s.removeItem(k);rep.dropped.push(k);}logCrash('save',`corrupt save ${k} ${bk[k]!=null?'restored from backup':'reset'}`);}
 migrate(s);backup();return rep;}
export function backup(){const s=LS();if(!s)return;const o={};for(const k of keys(s)){const v=s.getItem(k);if(valid(k,v))o[k]=v;}try{s.setItem(BK,JSON.stringify(o));}catch(e){}}
export const MIGRATIONS={ // from -> to; each step must be idempotent
 1:s=>{},2:s=>{}};
export function migrate(s=LS()){if(!s)return 0;let v=+s.getItem(VK)||1;const from=v;while(v<SAVE_VERSION){try{MIGRATIONS[v]&&MIGRATIONS[v](s);}catch(e){logCrash('migrate',e.message,e.stack);}v++;}s.setItem(VK,String(SAVE_VERSION));return from;}
export function install(){const g=globalThis;if(g.__usirRes)return;g.__usirRes=true;
 g.addEventListener&&g.addEventListener('error',e=>logCrash('error',e.message||'error',(e.error&&e.error.stack)||`${e.filename}:${e.lineno}`));
 g.addEventListener&&g.addEventListener('unhandledrejection',e=>logCrash('promise',(e.reason&&e.reason.message)||e.reason,e.reason&&e.reason.stack));
 g.__saveReport=checkSaves();setInterval(backup,60000);g.addEventListener&&g.addEventListener('beforeunload',backup);
 g.__usirCrash={log:crashLog,text:crashText,clear:clearCrashLog};}
