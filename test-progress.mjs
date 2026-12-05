const mem={};globalThis.localStorage={getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>mem[k]=String(v),removeItem:k=>delete mem[k]};
const fs=await import('fs');fs.copyFileSync('src/progress.js','/tmp/progress-t.mjs');const P=await import('/tmp/progress-t.mjs');let ok=0,bad=0;const t=(n,c)=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n);};
t('fresh level 1',P.levelOf(0).lvl===1);t('curve',P.levelOf(250).lvl===2&&P.levelOf(249).lvl===1&&P.levelOf(250+350).lvl===3);
t('starter theme open',!P.themeLocked('desert')&&!P.themeLocked('random'));t('night ops locked',P.themeLocked('nightops'));
t('cannot equip locked',P.equip('skin','gold')===false);
t('win > loss xp',P.xpFor({result:'win'})>P.xpFor({result:'loss'}));t('hot-seat halves',P.xpFor({result:'win',mode:'hot'})<P.xpFor({result:'win'}));
let r=P.award({result:'win',caps:8,moves:40,diff:3});t('award adds',r.gain>0&&P.load().xp===r.gain&&P.load().wins===1);
let n=0;while(P.levelOf(P.load().xp).lvl<4&&n<50){r=P.award({result:'win',diff:5,caps:10,moves:50});n++;}
t('reaches L4',P.levelOf(P.load().xp).lvl>=4);t('carrier+nightops open',!P.themeLocked('carrier')&&!P.themeLocked('nightops'));
t('equip gold',P.equip('skin','gold')&&P.load().eq.skin==='gold');t('equip outfit',P.equip('outfit','dress')&&P.load().eq.outfit==='dress');
t('voice toggle',P.equip('voice','vpA')&&P.load().eq.voice.includes('vpA'));
const F={lines:{cap:['a'],win:['w'],idle:['i'],vpA:['X'],vpB:['Y']}};const o=P.look(F);t('look merges',o.jk===0xe9e6dc&&o.lines.cap.includes('X')&&o.lines.win.includes('X')&&!o.lines.idle);
P.equip('voice','vpA');t('voice untoggle',!P.load().eq.voice.length);t('back to std',P.equip('skin','std')&&P.load().eq.skin==='std');
mem[P.KEY]='garbage{';t('corrupt safe',P.load().xp===0);
let fr=[];mem[P.KEY]=JSON.stringify({xp:0});for(let i=0;i<60;i++)fr.push(...P.award({result:'win',diff:5,caps:20,moves:60}).fresh);t('all unlocks announced once',fr.length===P.UNLOCKS.filter(u=>!P.STARTER_THEMES.includes(u.id)).length&&new Set(fr).size===fr.length);
console.log(`${ok} passed, ${bad} failed`);process.exit(bad?1:0);
