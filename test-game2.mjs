import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:720}});await p.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');});});p.setDefaultTimeout(120000);
const errs=[];p.on('console',m=>{if(['error','warning'].includes(m.type()))errs.push(m.type()+': '+m.text())});p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.goto('file://'+process.cwd()+'/game.html');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});
const S=()=>p.evaluate(()=>__dbg.state());const shot=n=>p.screenshot({path:`game2-${n}.png`,timeout:120000});const sleep=ms=>p.waitForTimeout(ms);
const click=async sq=>{const c=await p.evaluate(s=>__dbg.scr(s),sq);await p.mouse.click(c.x,c.y);await sleep(150);};
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
await sleep(2000);await shot('01-start-duel');
await p.click('[data-g="mode"][data-v="team"]');await sleep(300);await shot('02-start-team');
// ---- 1v1 Russia vs China via the UI ----
await p.click('[data-g="mode"][data-v="duel"]');await p.click('[data-g="dy"][data-v="ru"]');await p.click('[data-g="de"][data-v="cn"]');await p.click('[data-g="dc"][data-v="w"]');await p.click('[data-lvl="1"]');
console.log('title',await p.textContent('#ttl'));await p.click('#begin');await sleep(1200);
await click('e2');await click('e4');await p.waitForFunction(()=>__dbg.state().hist.length>=2&&!__dbg.state().busy,null,{timeout:180000,polling:200});
await click('g1');await click('f3');await p.waitForFunction(()=>__dbg.state().hist.length>=4&&!__dbg.state().busy,null,{timeout:180000,polling:200});
let s=await S();ok(s.fac.w==='ru'&&s.fac.b==='cn','1v1 RUSSIA(white) vs CHINA: '+s.hist.join(' ')+' engine='+s.engine);await sleep(500);await shot('03-duel-russia-vs-china');
// ---- faction close-ups ----
for(const f of ['us','ir','ru','cn']){await p.evaluate(f=>{__dbg.spawn(f,['p','n','b','r','q','k']);__dbg.cam([0,2.3,7.6],[0,.75,0]);},f);await sleep(700);await shot('04-faction-'+f);
 await p.evaluate(f=>{__dbg.spawn(f,['r','q','k']);__dbg.cam([0.6,1.35,3.9],[0,.8,0]);},f);await sleep(700);await shot('05-closeup-'+f);}
// ---- 2v2 via the UI ----
await p.click('#bnew');await sleep(300);await p.click('[data-g="mode"][data-v="team"]');
for(const [g,v] of [['t0','us'],['t1','ir'],['t2','ru'],['t3','cn']])await p.click(`[data-g="${g}"][data-v="${v}"]`);await p.click('[data-lvl="1"]');await p.click('#begin');await sleep(1500);
s=await S();ok(s.mode==='team'&&s.turn4===0,'2v2 started, my turn, engine4='+s.engine4);await shot('06-team-board');
const waitRound=n=>p.waitForFunction(n=>{const s=__dbg.state();return s.moves4.length>=n&&s.turn4===0&&!s.busy||s.over;},n,{timeout:180000,polling:250});
const mv=[[21,49],[20,34],[4,33],[23,51]];let t0;
for(let k=0;k<mv.length;k++){let [f,t]=mv[k];const lg=await p.evaluate(()=>__dbg.lg());if(!lg.includes(f*256+t)){f=lg[0]>>8;t=lg[0]&255;console.log('scripted move illegal (in check?), using',f,t);}await click(f);await click(t);t0=Date.now();await waitRound(4*(k+1));s=await S();console.log('round',k+1,s.moves4.slice(-4).join('  '),Date.now()-t0,'ms');if(s.over)break;}
s=await S();ok((s.moves4.length>=12||s.over&&s.moves4.length>=6)&&[1,2,3].every(x=>s.moves4.some(m=>m.startsWith(x+':'))),`${s.moves4.length} plies, all three AIs replied`);
await sleep(600);await shot('07-team-after-moves');await p.evaluate(()=>__dbg.top());await sleep(600);await shot('08-team-top');
await p.click('#bcine');await click(5);await sleep(100);
{const tg=await p.evaluate(()=>{const F=__dbg.F4;return null;});}
await p.click('#bcine');
// ---- check + mate detection on the cross board ----
const chk=await p.evaluate(()=>{const F=__dbg.F4,b=new Int8Array(196);b[7]=6;b[188]=18;b[111]=24;b[84]=12;b[141]=4;b[56]=4;const r={blueInCheck:F.inCheck(b,1),blueLegal:F.legal(b,1).length,redInCheck:F.inCheck(b,0)};
 const c=new Int8Array(196);c[7]=6;c[188]=18;c[111]=24;c[84]=12;c[59]=4;c[86]=16;/*yellow rook (2,6) ally-blocked? */r.allyNoCapture=F.legal(c,0).every(m=>c[m&255]===0||F.TEAM[((c[m&255]-1)/6|0)]!==0);
 const d=new Int8Array(196);d[7]=6;d[188]=18;d[111]=24;d[84]=12;d[49]=10;/*blue bishop? no: seat1 type2=6*1+2+1=9*/d[49]=0;d[35]=9;/* blue bishop (7,2) checks red king (7,0)? no */r.pinTest=F.legal(d,0).length;return r;});
ok(chk.blueInCheck&&chk.blueLegal===0&&!chk.redInCheck,'rules: rook ladder = check + 0 legal moves for WEST '+JSON.stringify(chk));
await p.evaluate(()=>__dbg.newTeam(['us','ir','ru','cn'],[[7,6],[188,18],[111,24],[84,12],[141,4],[59,4]],0,0));await sleep(800);
s=await S();ok(s.checks.length===0,'mate position loaded, nobody in check');
await click(59);await shot('09-mate-select');await click(56);await sleep(900);s=await S();ok(s.checks.includes(1)&&s.moves4[0].endsWith('#'),'WEST in check, move marked mate: '+s.moves4[0]);
await sleep(1500);await shot('10-mate-strike');
await p.waitForFunction(()=>__dbg.state().end==='1',null,{timeout:120000,polling:500});s=await S();ok(s.endres==='TEAM VICTORY','end card: '+s.endres+' / '+s.endsub);await shot('11-team-victory');
// AI mates too: enemy WEST to move can mate? -> resign path
await p.click('#endnew');await p.click('#begin');await sleep(1200);await p.click('#bresign');await p.waitForFunction(()=>__dbg.state().end==='1',null,{timeout:120000,polling:500});s=await S();ok(s.endres==='TEAM DEFEAT','resign -> '+s.endres+' / '+s.endsub);await shot('12-team-defeat');
// AI-side mate: ally NORTH delivers mate (it is NORTH's turn, mate in 1 available)
await p.evaluate(()=>__dbg.newTeam(['cn','ru','us','ir'],[[7,6],[188,18],[111,24],[84,12],[141,16],[59,16]],2,2));
await p.waitForFunction(()=>{const s=__dbg.state();return s.turn4===0&&!s.busy&&s.moves4.length>=2;},null,{timeout:150000,polling:300});s=await S();console.log('AI ally + east:',s.moves4.join(' '),'checks',s.checks);
await click(7);await click(8);
await p.waitForFunction(()=>__dbg.state().end==='1',null,{timeout:150000,polling:300});s=await S();ok(s.endres==='TEAM VICTORY'&&s.moves4.some(m=>m.startsWith('2:R')),'AI ally mate confirmed on WEST turn: '+s.moves4.join(' ')+' -> '+s.endres+' / '+s.endsub);await shot('13-ally-mate');
ok(errs.length===0,'console errors: '+JSON.stringify(errs));
await b.close();
