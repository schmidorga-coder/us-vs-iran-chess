// 12.0 Human-like mistakes + Match my level: unit test of src/human.mjs and src/adapt.mjs (node, no browser)
import {Chess} from 'chess.js';import * as H from './src/human.mjs';import * as A from './src/adapt.mjs';
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++;};
let seed=7;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/2**32;
// 1. mistakes look human: in the opening, over many samples, few king walks / rook lifts / undeveloping moves
{const G=new Chess('r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3');let odd=0,N=300;const seen={};
 for(let i=0;i<N;i++){const r=H.humanMistake(G,rnd,{sloppy:.4});const m=G.moves({verbose:true}).find(x=>x.from+x.to===r.uci.slice(0,4));seen[m.san]=(seen[m.san]||0)+1;if(m.piece==='k'||m.piece==='r'||m.to==='g1')odd++;}
 ok(odd/N<.05,'opening mistakes avoid king walks, rook lifts and undeveloping: '+(odd/N*100).toFixed(1)+'% '+JSON.stringify(Object.entries(seen).sort((a,b)=>b[1]-a[1]).slice(0,6)));
 // compare with uniform random over legal moves
 const legal=G.moves({verbose:true});const oddU=legal.filter(m=>m.piece==='k'||m.piece==='r'||m.to==='g1').length/legal.length;ok(oddU>odd/N*3,'far fewer odd moves than uniform random ('+(oddU*100).toFixed(0)+'%)');}
// 2. a free queen on the board: the mistake is overlooking it (kind missed) - it never takes it
{const G=new Chess('4k3/8/8/3q4/8/8/3R4/4K3 w - - 0 1');const r=H.humanMistake(G,rnd);ok(r.kind==='missed'&&r.uci!=='d2d5','overlooks the hanging queen: '+r.uci+' '+r.kind);}
// 3. never "misses" a mate in one by playing it, and avoid excludes the engine move
{const G=new Chess('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1');for(let i=0;i<40;i++){const r=H.humanMistake(G,rnd,{avoid:'g1f1'});if(r.uci==='a1a8'||r.uci==='g1f1'){ok(false,'mistake played mate or the avoided move '+r.uci);break;}}ok(true,'mistakes skip the mate and the avoided engine move');}
// 4. sloppy players hang pieces more often than careful ones
{const G=new Chess('r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4');let hs=0,hc=0;
 for(let i=0;i<300;i++){if(H.humanMistake(G,rnd,{sloppy:.9}).kind==='hung')hs++;if(H.humanMistake(G,rnd,{sloppy:0}).kind==='hung')hc++;}ok(hs>hc,'sloppy hangs more pieces than careful ('+hs+' vs '+hc+')');}
// 5. error rate rises with complexity, falls in check
{const quiet=new Chess('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1'),busy=new Chess('r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 6 5');
 const chk=new Chess('4k3/8/8/8/8/8/4q3/4K3 w - - 0 1');const a=H.errorRate(.3,quiet),b=H.errorRate(.3,busy),c=H.errorRate(.3,chk);ok(b>a&&c<b&&H.errorRate(0,busy)===0,'error rate quiet '+a.toFixed(2)+' busy '+b.toFixed(2)+' in check '+c.toFixed(2));}
// 6. G is untouched
{const G=new Chess();const f=G.fen();H.humanMistake(G,rnd);H.errorRate(.4,G);ok(G.fen()===f,'game state untouched');}
// adapt
{const m={};const ls={getItem:k=>m[k]??null,setItem:(k,v)=>m[k]=v};let s=A.load(ls);ok(s.r===900&&s.n===0,'adaptive rating starts at 900');
 const r1=A.record(s,'win');ok(r1.delta===24,'first win at equal rating +24 (K 48): '+r1.delta);const r2=A.record(s,'loss');ok(r2.delta<0&&s.n===2&&s.w===1&&s.l===1,'loss lowers it');A.save(ls,s);ok(A.load(ls).r===s.r,'saved and loaded');
 for(let i=0;i<200;i++)A.record(s,'win');ok(s.r===2400&&s.peak===2400,'clamped at 2400');for(let i=0;i<300;i++)A.record(s,'loss');ok(s.r===400,'clamped at 400');ok(s.hist.length===50,'history capped at 50');}
{const e4=A.engFor(400),e9=A.engFor(900),e15=A.engFor(1550),e24=A.engFor(2400);ok(e4.rand===.5&&e9.rand>0&&!('rand' in e15)&&e24.skill===20&&e24.depth===30,'engine settings scale '+JSON.stringify([e4,e9,e15,e24]));
 let mono=true,prev=-1;for(let r=400;r<=2400;r+=25){const e=A.engFor(r);const v=e.skill*100+e.depth;if(v<prev)mono=false;prev=v;}ok(mono,'strength never drops as rating rises');
 ok(A.lvlFor(500)===0&&A.lvlFor(900)===1&&A.lvlFor(1200)===2&&A.lvlFor(1600)===3&&A.lvlFor(2000)===4,'nearest classic level');}
console.log(fail?`FAILED ${fail}`:'ALL PASS');process.exit(fail?1:0);
