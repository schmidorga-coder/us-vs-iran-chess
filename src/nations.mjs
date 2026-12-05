// 7.1/7.2 · Nations' Stories: one branching campaign per nation, built from a shared chapter shape.
// Shape: ch1 scene → battle → decision A/B (flag) → ch2 branch scene → branch battle → decision (mercy|press) → ch3 final battle → 3 endings.
// Endings: gold = final won with flag A · silver = final won without A · bronze = final lost. All stories are fictional.
import {FACS} from './nations-cast.mjs';
const L=a=>a.map(([w,t,m])=>m?{w,t,m}:{w,t});
export function build(S){const A=S.flag,me=S.me;
 const CAST={nar:{name:'Narrator'},aide:{name:S.aide}};for(const k of Object.keys(FACS))CAST[k]={name:FACS[k]};
 const op=(f,ch,side)=>({title:f.title,foe:f.foe,side,lvl:f.lvl,...(f.specials?{specials:f.specials}:{}),me});
 const N={
  c1:{t:'scene',ch:1,bg:S.bg[0],lines:L(S.c1),next:'b1'},
  b1:{t:'battle',ch:1,op:op(S.f1,1,'w'),win:'c1w',lose:'c1l'},
  c1w:{t:'scene',ch:1,bg:S.bg[0],set:{w1:1},lines:L(S.w1),next:'k1'},
  c1l:{t:'scene',ch:1,bg:S.bg[0],lines:L(S.l1),next:'k1'},
  k1:{t:'choice',ch:1,prompt:S.k1[0],opts:[{t:S.k1[1],set:{[A]:1},next:'c2a'},{t:S.k1[2],set:{[S.flagB]:1},next:'c2b'}]},
  c2a:{t:'scene',ch:2,bg:S.bg[1],lines:L(S.c2a),next:'b2a'},
  c2b:{t:'scene',ch:2,bg:S.bg[1],lines:L(S.c2b),next:'b2b'},
  b2a:{t:'battle',ch:2,op:op(S.f2a,2,'b'),win:'c2w',lose:'c2l'},
  b2b:{t:'battle',ch:2,op:op(S.f2b,2,'b'),win:'c2w',lose:'c2l'},
  c2w:{t:'scene',ch:2,bg:S.bg[1],set:{w2:1},lines:L(S.w2),next:'k2'},
  c2l:{t:'scene',ch:2,bg:S.bg[1],lines:L(S.l2),next:'k2'},
  k2:{t:'choice',ch:2,prompt:S.k2[0],opts:[{t:S.k2[1],set:{mercy:1},next:'c3'},{t:S.k2[2],set:{press:1},next:'c3'}]},
  c3:{t:'scene',ch:3,bg:S.bg[2],lines:L(S.c3),next:[{if:'mercy',to:'c3m'},{to:'c3p'}]},
  c3m:{t:'scene',ch:3,bg:S.bg[2],lines:L(S.c3m),next:'b3'},
  c3p:{t:'scene',ch:3,bg:S.bg[2],lines:L(S.c3p),next:'b3'},
  b3:{t:'battle',ch:3,op:op(S.f3,3,'w'),win:'fin',lose:'eL'},
  fin:{t:'scene',ch:3,bg:S.bg[2],set:{won:1},lines:L(S.fin),next:[{if:A,to:'eG'},{to:'eS'}]},
  eG:{t:'end',ch:3,rank:'gold',...S.eG},eS:{t:'end',ch:3,rank:'silver',...S.eS},eL:{t:'end',ch:3,rank:'bronze',...S.eL}};
 return {id:S.id,me,key:'usir.ns.'+S.id,title:S.title,blurb:S.blurb,flag:A,flagB:S.flagB,CAST,CHAPTERS:S.ch.map((t,i)=>({n:i+1,title:t,at:['c1','c2a','c3'][i]})),NODES:N,start:'c1',side:{[me]:'l',aide:'l'},aideVoice:S.aideVoice};}
import S1 from './nations-text.mjs';import S2 from './nations-text2.mjs';const SPECS=[...S1,...S2];
export const BOOKS=Object.fromEntries(SPECS.map(s=>[s.id,build(s)]));
export const ORDER=SPECS.map(s=>s.id);
