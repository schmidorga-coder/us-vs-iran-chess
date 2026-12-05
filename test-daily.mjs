const mem={};globalThis.localStorage={getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>mem[k]=String(v),removeItem:k=>delete mem[k]};
const fs=await import('fs');fs.copyFileSync('src/daily.js','/tmp/daily-t.mjs');const D=await import('/tmp/daily-t.mjs');
fs.copyFileSync('src/puzzles.js','/tmp/puzzles-t.mjs');const PZ=(await import('/tmp/puzzles-t.mjs')).default;const {Chess}=await import('chess.js');
let ok=0,bad=0;const t=(n,c)=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n);};
t('puzzle set size',PZ.length>=6);
let valid=true;for(const p of PZ){const c=new Chess(p.fen);c.move(p.sol[0]);if(p.n===1&&!c.isCheckmate())valid=false;if(p.n===2){if(c.isGameOver())valid=false;for(const r of c.moves()){c.move(r);if(!c.moves().some(m=>{c.move(m);const k=c.isCheckmate();c.undo();return k;}))valid=false;c.undo();}}}
t('every key move forces mate',valid);
const a=D.forDay(PZ,'2026-10-28'),b=D.forDay(PZ,'2026-10-28'),c=D.forDay(PZ,'2026-10-29');t('same day same puzzle',JSON.stringify(a)===JSON.stringify(b));t('has story + twist',/OPERATION/.test(a.code)&&a.brief.length>20&&a.twist.id);
let diff=new Set();for(let i=1;i<=28;i++)diff.add(D.forDay(PZ,'2026-02-'+String(i).padStart(2,'0')).idx);t('varies by day',diff.size>3);
let r=D.solve('2026-10-26');t('first solve streak 1',r.streak===1&&r.xp===125);t('repeat same day no xp',D.solve('2026-10-26').already);
r=D.solve('2026-10-27');t('consecutive +1',r.streak===2);r=D.solve('2026-10-28');t('milestone 3',r.streak===3&&r.milestone&&r.xp===100+75+200);
t('current streak',D.current(D.load(),'2026-10-29')===3&&D.current(D.load(),'2026-10-30')===0);
r=D.solve('2026-10-31');t('gap resets',r.streak===1&&D.load().best===3);
t('month boundary',D.solve('2026-11-01').streak===2);
t('fail counter',D.fail('2026-11-02')===1&&D.fail('2026-11-02')===2);
mem[D.KEY]='{bad';t('corrupt safe',D.load().streak===0);
console.log(`${ok} passed, ${bad} failed`);process.exit(bad?1:0);
