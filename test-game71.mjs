// 3.0 Stability: crash log, save repair from backup, migration.
const m=new Map();globalThis.localStorage={get length(){return m.size},key:i=>[...m.keys()][i],getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};
const R=await import('./src/resilience.mjs');const ok=(c,t)=>{console.log((c?'PASS ':'FAIL ')+t);if(!c)process.exitCode=1;};
localStorage.setItem('usir.prog','{"a":1}');R.checkSaves();ok(localStorage.getItem('usir.saveVer')==='3','migrated to v3');
localStorage.setItem('usir.prog','{broken');const r=R.checkSaves();ok(r.repaired.includes('usir.prog')&&localStorage.getItem('usir.prog')==='{"a":1}','corrupt save restored');
localStorage.setItem('usir.new','{x');m.set('usir.backup','{}');const r2=R.checkSaves();ok(r2.dropped.includes('usir.new'),'unrecoverable save reset');
R.logCrash('error','boom','s');ok(R.crashLog().some(c=>c.msg==='boom'),'crash logged');
