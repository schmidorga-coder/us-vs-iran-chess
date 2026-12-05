// 7.0 Headquarters: pure layout, movement and station logic for the walk-around HQ hub.
export const W=16,D=12; // room size in metres, centred on the origin
export const STATIONS=[
 {id:'trophy',name:'Trophy Hall',x:-5.2,z:-3.4,hw:2.2,hd:.6,desc:'Your unlocked medals on display'},
 {id:'wardrobe',name:'Wardrobe',x:5.2,z:-3.4,hw:1.4,hd:.7,desc:'Change your piece skin and commander outfit'},
 {id:'table',name:'War Table',x:0,z:-1.2,hw:1.6,hd:1.1,desc:'Start a quick match'},
 {id:'comms',name:'Comms Desk',x:-6.8,z:1.8,hw:.8,hd:.35,desc:'Service record and daily orders'},
 {id:'paths',name:'Paths Terminal',x:5.6,z:2.6,hw:.7,hd:.7,desc:'Spend XP on Commander Paths'},
 {id:'exit',name:'Exit',x:0,z:5.6,hw:1.2,hd:.15,desc:'Back to the main menu',walk:true}];
export const START={x:0,z:3.4};
const R=.35; // avatar radius
export function blocked(x,z){if(Math.abs(x)>W/2-R-.3||Math.abs(z)>D/2-R-.3)return true;
 for(const s of STATIONS){if(s.walk)continue;if(Math.abs(x-s.x)<s.hw+R&&Math.abs(z-s.z)<s.hd+R)return true;}return false;}
// move by (dx,dz) metres with wall sliding: each axis is tried on its own
export function step(p,dx,dz){let {x,z}=p;if(!blocked(x+dx,z))x+=dx;if(!blocked(x,z+dz))z+=dz;return {x,z};}
// distance from the avatar to the edge of a station's footprint
export function dist(p,s){const ex=Math.max(0,Math.abs(p.x-s.x)-s.hw),ez=Math.max(0,Math.abs(p.z-s.z)-s.hd);return Math.hypot(ex,ez);}
export function near(p,r=1.1){let b=null,bd=r;for(const s of STATIONS){const d=dist(p,s);if(d<=bd){b=s;bd=d;}}return b;}
// a free floor point next to a station, for click-to-walk targets
export function approach(s){const c=[[0,s.hd+.6],[0,-s.hd-.6],[s.hw+.6,0],[-s.hw-.6,0]].map(([a,b])=>({x:s.x+a,z:s.z+b})).filter(q=>!blocked(q.x,q.z));
 c.sort((a,b)=>Math.hypot(a.x-START.x,a.z-START.z)-Math.hypot(b.x-START.x,b.z-START.z));return c[0]||{...START};}
export const tier=pts=>pts>=25?'gold':pts>=10?'silver':'bronze';
export const TIERC={gold:0xffcf55,silver:0xd6dde4,bronze:0xc0814a};
// unlocked achievements, newest first, each with a shelf slot
export function trophies(S,ACH,max=24){const t=ACH.filter(a=>S&&S.u&&S.u[a.id]).map(a=>({id:a.id,name:a.name,pts:a.pts,tier:tier(a.pts),at:S.u[a.id]})).sort((a,b)=>b.at-a.at||b.pts-a.pts);
 return {total:t.length,shown:t.slice(0,max).map((a,i)=>({...a,slot:slot(i)}))};}
export function slot(i){const row=Math.floor(i/8),col=i%8,s=STATIONS[0];return {x:s.x-s.hw+.28+col*((s.hw*2-.56)/7),y:.55+row*.62,z:s.z};}
// wardrobe entries for skins and outfits: base items are always available
export function wardrobe(UNLOCKS,eq,isUnlocked){const out=[];for(const [kind,base,bn] of [['skin','std','Standard'],['outfit','field','Field Kit']]){
 out.push({kind,id:base,name:bn,locked:false,on:eq[kind]===base});
 for(const u of UNLOCKS)if(u.kind===kind)out.push({kind,id:u.id,name:u.name,lvl:u.lvl,locked:!isUnlocked(u),on:eq[kind]===u.id});}return out;}
