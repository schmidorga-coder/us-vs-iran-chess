// 12.0 Tactics Pack generator (offline, dev only). Usage:
//   node tools/gen-tactics.mjs <lichess_puzzles.csv> [perTheme=24] [jobs=4]
// Source: the Lichess puzzle database (https://database.lichess.org/#puzzles), released under Creative Commons CC0.
// Picks popular, well-rated puzzles per theme across the rating range, then re-verifies every solution step with our own
// Stockfish (src/sf.asm.txt, run in node): the solution move must be the engine's best move and clearly better than the
// second-best (unique solution), or a mate. Writes src/tactics-pack.mjs.
import fs from 'fs';import os from 'os';import path from 'path';import {spawn} from 'child_process';import {Chess} from 'chess.js';
const [,,CSV,PER='24',JOBS='4']=process.argv;if(!CSV){console.error('usage: node tools/gen-tactics.mjs <csv> [perTheme] [jobs]');process.exit(2);}
// our themes, in priority order (first match wins), with the Lichess theme tags that map to them
export const THEMES=[
 ['mate3',['mateIn3']],['backrank',['backRankMate']],['mate2',['mateIn2']],['fork',['fork']],['pin',['pin']],['skewer',['skewer']],
 ['discovered',['discoveredAttack']],['deflection',['deflection','attraction']],['promotion',['promotion','advancedPawn']],
 ['defend',['defensiveMove']],['material',['hangingPiece','trappedPiece','capturingDefender']],['endgame',['endgame']]];
const rows=fs.readFileSync(CSV,'utf8').split('\n').slice(1).filter(l=>l.split(',').length>=9).map(l=>{const c=l.split(',');return{id:c[0],fen:c[1],moves:c[2].split(' '),r:+c[3],rd:+c[4],pop:+c[5],plays:+c[6],tags:c[7].split(' ')};});
const good=rows.filter(p=>p.pop>=88&&p.plays>=800&&p.rd<=85&&p.moves.length>=2&&p.moves.length<=6&&p.r>=500&&p.r<=2500);
const byTheme={};for(const p of good){const t=THEMES.find(([,tags])=>tags.some(x=>p.tags.includes(x)));if(!t)continue;(byTheme[t[0]]||(byTheme[t[0]]=[])).push(p);}
// stratified pick: N rating bands per theme, the most popular puzzle in each band (2x candidates to survive verification)
function pickBand(list,n){const out=[];const lo=600,hi=2400,step=(hi-lo)/n;for(let i=0;i<n;i++){const a=lo+i*step,b=a+step;const c=list.filter(p=>p.r>=a&&p.r<b).sort((x,y)=>y.pop-x.pop||y.plays-x.plays);out.push(...c.slice(0,2).map((p,k)=>({...p,band:i,alt:k})));}return out;}
const want=+PER,cands=[];for(const [t] of THEMES){if(byTheme[t])cands.push(...pickBand(byTheme[t],want).map(p=>({...p,theme:t})));}
console.log('csv',rows.length,'good',good.length,'candidates',cands.length,Object.fromEntries(Object.entries(byTheme).map(([k,v])=>[k,v.length])));
// engine pool
const sfPath=path.join(os.tmpdir(),'usir-sf.js');fs.copyFileSync(new URL('../src/sf.asm.txt',import.meta.url),sfPath);
function engine(){const p=spawn(process.execPath,[sfPath]);let buf='',cb=null,lines=[];p.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);lines.push(l);if(l.startsWith('bestmove')&&cb){const c=cb;cb=null;c(lines);lines=[];}}});
 const send=s=>p.stdin.write(s+'\n');send('uci');send('setoption name Hash value 32');send('setoption name MultiPV value 2');
 return{analyse:(fen,depth)=>new Promise(res=>{lines=[];cb=ls=>{const pv={};for(const l of ls){const m=l.match(/ depth (\d+) .*multipv (\d+) score (cp|mate) (-?\d+).* pv (\S+)/);if(m&&!/bound/.test(l))pv[m[2]]={d:+m[1],t:m[3],v:+m[4],mv:m[5]};}res(pv);};send('ucinewgame');send('position fen '+fen);send(`go depth ${depth}`);}),quit:()=>{send('quit');setTimeout(()=>p.kill(),500);}};}
const score=e=>!e?-1e9:e.t==='mate'?(e.v>0?100000-e.v*100:-100000-e.v*100):e.v;
// verify: after the opponent's setup move, every player move must be best and unique (or deliver mate)
async function verify(E,p){const g=new Chess(p.fen);try{g.move({from:p.moves[0].slice(0,2),to:p.moves[0].slice(2,4),promotion:p.moves[0][4]});}catch(e){return 'setup';}
 for(let i=1;i<p.moves.length;i+=2){const mv=p.moves[i];const last=i===p.moves.length-1;
  // the final move may be any mate (the game accepts every mating move), so only check it is legal and mates or wins
  const pv=await E.analyse(g.fen(),last?12:16);const b=pv[1],s2=pv[2];
  let m;try{m=g.move({from:mv.slice(0,2),to:mv.slice(2,4),promotion:mv[4]});}catch(e){return 'illegal';}
  if(last&&g.isCheckmate())return null;g.undo();
  if(!b)return 'noeval';if(b.mv!==mv)return 'notbest '+b.mv+'!='+mv;
  const sb=score(b),ss=s2?score(s2):-1e9;
  if(b.t==='mate'&&b.v>0){if(s2&&s2.t==='mate'&&s2.v>0&&s2.v<=b.v+1&&!last)return 'twomates';}
  else if(!(sb-ss>=180||(sb>=250&&ss<=80)||(sb>=-50&&ss<=sb-250)))return 'gap '+sb+'/'+ss;
  g.move({from:mv.slice(0,2),to:mv.slice(2,4),promotion:mv[4]});if(i+1<p.moves.length){const r=p.moves[i+1];try{g.move({from:r.slice(0,2),to:r.slice(2,4),promotion:r[4]});}catch(e){return 'reply';}}}
 return null;}
const J=Math.max(1,+JOBS),engs=[...Array(J)].map(engine),res=[];let k=0,rej={};const t0=Date.now();
await Promise.all(engs.map(async E=>{while(k<cands.length){const p=cands[k++];const why=await verify(E,p);if(why){const w=why.split(' ')[0];rej[w]=(rej[w]||0)+1;}else res.push(p);}E.quit();}));
// keep one per band per theme (the first that verified, preferring the more popular)
const keep=[];for(const [t] of THEMES){for(let b=0;b<want;b++){const c=res.filter(p=>p.theme===t&&p.band===b).sort((x,y)=>x.alt-y.alt)[0];if(c)keep.push(c);}}
keep.sort((a,b)=>THEMES.findIndex(t=>t[0]===a.theme)-THEMES.findIndex(t=>t[0]===b.theme)||a.r-b.r);
const out=keep.map(p=>({id:p.id,fen:p.fen,m:p.moves.join(' '),r:p.r,th:p.theme}));
fs.writeFileSync(new URL('../src/tactics-pack.mjs',import.meta.url),
`// 12.0 Tactics Pack: ${out.length} themed puzzles. Generated by tools/gen-tactics.mjs on ${new Date().toISOString().slice(0,10)}.
// Source: Lichess puzzle database (database.lichess.org), Creative Commons CC0 1.0 (public domain dedication); every
// solution re-verified with Stockfish for a unique best move. id = Lichess puzzle id. fen = position before the
// opponent's setup move; m = setup move then the solution (UCI), alternating; r = Lichess puzzle rating; th = theme.
export default ${JSON.stringify(out).replace(/\},\{/g,'},\n{')};
`);
console.log('verified',res.length,'kept',keep.length,'rejected',JSON.stringify(rej),'in',Math.round((Date.now()-t0)/1000)+'s');
console.log(Object.fromEntries(THEMES.map(([t])=>[t,keep.filter(p=>p.theme===t).length])));
