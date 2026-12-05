// 1.9 measure: doctrine-styled team vs neutral team in 2v2 self-play (node, no browser)
import * as F from '../src/four2.js';
if(process.env.K)F.setStyleK(+process.env.K);const lvl=+(process.argv[2]??1),games=+(process.argv[3]??2),styledTeam=+(process.argv[4]??0),pair=(process.argv[5]||'us,ir,ru,cn').split(',');
const Vv=[1,3,3,5,9,0];const mat=(b,tm)=>{let s=0;for(let i=0;i<196;i++){const p=b[i];if(p>0){const seat=((p-1)/6)|0;s+=(F.TEAM[seat]===tm?1:-1)*Vv[(p-1)%6];}}return s;};
for(let g=0;g<games;g++){let b=Int8Array.from(F.initial()),s=0,ply=0,res='draw';const sty=[0,1,2,3].map(i=>F.TEAM[i]===styledTeam?F.STYLES[pair[i]]:null);
 while(ply<240){const ms=F.legal(b,s);if(!ms.length){res=F.inCheck(b,s)?'mate:'+F.TEAM[s]:'stale';break;}
  const m=F.best(b,s,lvl,{style:sty});F.make(b,m);ply++;s=(s+1)%4;if(F.kingSq(b,s)<0){res='king:'+F.TEAM[s];break;}}
 console.log(JSON.stringify({g,styledTeam,res,ply,mat0:mat(b,0)}));}
