// Cinematic capture cam: keyframed camera path, centripetal-free Catmull-Rom through position and target.
export const SPEED=2.5;// seconds per segment
function cr(a,b,c,d,u){const u2=u*u,u3=u2*u;return .5*(2*b+(-a+c)*u+(2*a-5*b+4*c-d)*u2+(-a+3*b-3*c+d)*u3);}
export function duration(keys,sp=SPEED){return Math.max(0,(keys.length-1)*sp);}
// keys: [{p:[x,y,z],t:[x,y,z]}]; time in seconds -> {p,t}
export function at(keys,time,sp=SPEED){const n=keys.length;if(!n)return null;if(n===1)return {p:[...keys[0].p],t:[...keys[0].t]};
 const T=Math.max(0,Math.min(duration(keys,sp),time))/sp;let i=Math.min(n-2,Math.floor(T));const u=T-i;
 const K=j=>keys[Math.max(0,Math.min(n-1,j))],o={p:[],t:[]};
 for(const f of ['p','t'])for(let c=0;c<3;c++)o[f][c]=cr(K(i-1)[f][c],K(i)[f][c],K(i+1)[f][c],K(i+2)[f][c],u);return o;}
