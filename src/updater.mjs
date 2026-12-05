// M37 · Updater stub. Reads a release feed ({v,date,url,notes}) from a local URL only (file:// or 127.0.0.1);
// it never downloads or installs anything, it only tells the player a newer build exists.
export function cmpVer(a,b){const p=s=>String(s).split('-')[0].split('.').map(n=>+n||0);const x=p(a),y=p(b);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)>(y[i]||0)?1:-1;}return 0;}
export function localOnly(u,base=globalThis.location?.href){if(!/^[a-z]+:/i.test(u)&&!base)return true;try{const U=new URL(u,base);return U.protocol==='file:'||U.hostname==='127.0.0.1'||U.hostname==='localhost';}catch(e){return false;}}
export async function check(current,feed='latest.json',get=u=>fetch(u,{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();})){
 if(!localOnly(feed))return{status:'blocked',current};
 try{const f=await get(feed);if(!f||!f.v)return{status:'offline',current};const c=cmpVer(f.v,current);return{status:c>0?'available':'current',current,latest:f};}
 catch(e){return{status:'offline',current};}}
