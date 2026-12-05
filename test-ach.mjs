// M26 node unit test for achievements logic
const store={};globalThis.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]};
const A=await import('./src/achievements.mjs');let f=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)f=1;};
ok(A.ACH.length>=50,'50+ achievements ('+A.ACH.length+')');ok(new Set(A.ACH.map(a=>a.id)).size===A.ACH.length,'unique ids');
ok(A.ACH.every(a=>A.CATS.some(c=>c[0]===a.cat)&&a.goal>0&&a.pts>0&&a.name&&a.desc),'every achievement well formed');
let S=A.load();ok(A.summary(S).unlocked===0,'fresh profile empty');
let fr=A.game(S,{result:'win',mode:'ai',diff:5,moves:11,caps:2,lost:0,lostQ:false,mate:true,theme:'desert',fac:'us',hour:2,ms:600000});
const ids=fr.map(a=>a.id);for(const k of['first','w1','mate1','fast','fast12','flaw','d3','d5','owl','pacifist'])ok(ids.includes(k),'win unlocks '+k);
ok(!ids.includes('g10'),'g10 not yet');A.save(S);S=A.load();ok(S.u.first&&S.best.fast===11,'persisted');
for(let i=0;i<9;i++)A.game(S,{result:'win',mode:'ai',diff:1+(i%5),moves:40,caps:9,lost:3,theme:'t'+i,fac:['us','ir','ru','cn'][i%4],hour:14,ms:1e5});
ok(S.u.g10&&S.u.str3&&S.u.str10&&S.u.dall&&S.u.th5&&S.u.fac4,'counters and sets unlock g10/str3/str10/dall/th5/fac4');
A.game(S,{result:'loss',mode:'hot',diff:1,moves:90,caps:1,lost:9,theme:'x',fac:'us',hour:12});ok(S.c.streak===0&&S.c.bestStreak===10&&S.u.long&&S.u.hot,'loss resets streak, long+hot');
ok(A.prog(S,A.ACH.find(a=>a.id==='g50')).pct===22,'progress pct');
const s=A.summary(S);ok(s.games===11&&s.wins===10&&s.rate===91,'summary '+JSON.stringify(s));
S.u=Object.fromEntries(A.ACH.slice(0,41).filter(a=>a.id!=='comp').map(a=>[a.id,1]));ok(A.check(S).some(a=>a.id==='comp'),'completionist after 40');
process.exit(f);
