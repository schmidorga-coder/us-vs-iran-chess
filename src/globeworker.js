// 10.41: builds the World War globe textures off the main thread (see globe.js prep()).
import {bake,detail,paintRGBA,normalRGBA,roughRGBA,cloudRGBA} from './globepaint.mjs';
onmessage=e=>{const m=e.data;
 if(m.t==='init'){const B=bake();detail();const land=B.land.slice(),near=B.near.slice(),n=normalRGBA(),r=roughRGBA(),p=paintRGBA(null,null),c=cloudRGBA();
  postMessage({id:m.id,land,near,n,r,p,c},[land.buffer,near.buffer,n.buffer,r.buffer,p.buffer,c.buffer]);}
 else if(m.t==='paint'){const p=paintRGBA(m.own,m.hi?new Set(m.hi):null);postMessage({id:m.id,p},[p.buffer]);}};
