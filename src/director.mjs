// Replay director: picks a camera shot for every ply from the drama in its meta, then frames it.
export const SHOTS=['wide','close','low','orbit','top'];
export function shotFor(m,i,run){if(m.mate)return 'orbit';if(m.promo)return 'low';if((m.v||0)>=5)return 'close';if((m.v||0)>=1)return i%2?'low':'close';if(m.chk)return 'top';return run>=3?'orbit':'wide';}
export function plan(meta){let run=0;return (meta||[]).map((m,i)=>{const s=shotFor(m||{},i,run);run=s==='wide'?run+1:0;return {s,hold:m&&m.mate?4:(m&&m.v||0)>=5?2.6:1.6};});}
// camera position + look target for a shot around square position at {x,z}; t = seconds into the shot; side = +1/-1 for whose view
export function frame(shot,at,t=0,side=1,wide=[0,12,11]){const x=at.x||0,z=at.z||0;
 switch(shot){
  case 'close':return {p:[x+2.6,3.3,z+3*side],t:[x,.5,z]};
  case 'low':return {p:[x+3.1,.9,z+.6*side],t:[x,.6,z]};
  case 'top':return {p:[x,14,z+.01*side],t:[x,0,z]};
  case 'orbit':{const a=t*.45,r=6.5;return {p:[x+Math.sin(a)*r,3.6,z+Math.cos(a)*r*side],t:[x,.4,z]};}
  default:return {p:[wide[0],wide[1],wide[2]*side],t:[0,0,0]};}}
