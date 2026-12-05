// M37 · Cloud-save abstraction. A backend is anything with write(file,text) / read(file) / files().
// Backends: platform (Steam Remote Storage, or its local stub offline), localStorage, memory (tests).
// Every slot is wrapped as {v,t,data}; sync() keeps the newer copy and writes it back to the other side.
export function memBackend(){const m={};return{write:(f,t)=>{m[f]=String(t);return true;},read:f=>m[f]??null,files:()=>Object.keys(m),_m:m};}
export function lsBackend(prefix='usir.cloud.'){const L=globalThis.localStorage;return{write:(f,t)=>{try{L.setItem(prefix+f,t);return true;}catch(e){return false;}},read:f=>L?.getItem(prefix+f)??null,files:()=>L?Object.keys(L).filter(k=>k.startsWith(prefix)).map(k=>k.slice(prefix.length)):[]};}
export function platformBackend(P){return{write:(f,t)=>P.cloud.enabled()&&P.cloud.write(f,t),read:f=>P.cloud.read(f),files:()=>P.cloud.files()};}
export function makeCloud(B){
 const pull=slot=>{try{const e=JSON.parse(B.read(slot+'.json'));return e&&e.v===1?e:null;}catch(e){return null;}};
 const put=(slot,e)=>B.write(slot+'.json',JSON.stringify(e));
 return{backend:B,
  push(slot,data,t=Date.now()){const e={v:1,t,data};return put(slot,e)?t:0;},
  pull,
  // local: {t,data} or null. Returns {src:'local'|'cloud',t,data} or null when neither side has the slot.
  sync(slot,local){const r=pull(slot);if(!local&&!r)return null;
   if(!r||(local&&local.t>=r.t)){put(slot,{v:1,t:local.t,data:local.data});return{src:'local',t:local.t,data:local.data};}
   return{src:'cloud',t:r.t,data:r.data};},
  slots:()=>B.files().filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5))};}
