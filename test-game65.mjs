// 2.6 Deutsch: full German localization (dictionary, patterns, segments, reverse fallback, CSS labels, start-card fit)
import {chromium} from 'playwright';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);const wf=(f,a,t=30000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await wf(()=>window.__ready,null,180000);await p.mouse.click(5,5);await s(1500);
await E(()=>{__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);});
// pure translation checks
const T=await E(()=>{const t=__dbg.tr;return {
 a:t('United States'),b:t('250 XP to level 2 · 0 matches · 0% won'),c:t('BUILD 2.6.0'),d:t('3 of 12 operations complete'),
 e:t('30 OCT 2026'),f:t('DRILL 4'),g:t('RUSSIA'),h:t('Col. Hayes'),i:t('ACADEMY'),j:t('PUZZLE RUSH'),k:t('Opening Lab')};});
ok(T.a==='Vereinigte Staaten','dictionary: United States → '+T.a);
ok(/XP bis Stufe 2/.test(T.b)&&/Partien/.test(T.b)&&/gewonnen/.test(T.b),'patterns + segments translate composite stat line → '+T.b);
ok(T.c==='VERSION 2.6.0','BUILD pattern → '+T.c);ok(/von 12/.test(T.d),'operations pattern → '+T.d);
ok(T.e==='30. OKT 2026','German date format → '+T.e);ok(T.f==='ÜBUNG 4','drill numbering → '+T.f);ok(T.g==='RUSSLAND','nation names → '+T.g);
ok(T.h==='Col. Hayes','commander names stay untouched');ok(T.i&&T.i!=='ACADEMY','ACADEMY translated → '+T.i);
ok(T.j&&T.j!=='PUZZLE RUSH','PUZZLE RUSH translated → '+T.j);ok(T.k==='Eröffnungslabor','Opening Lab → '+T.k);
// live screens
await E(()=>__dbg.setOpt('lang','de'));await s(800);
ok(await E(()=>document.documentElement.lang==='de'),'html lang attribute is de');
const menuTxt=await E(()=>document.body.innerText);ok(/NEUES SPIEL|Neues Spiel/.test(menuTxt)&&!/\bSETTINGS\b/.test(menuTxt),'main menu shows German labels');
const ovf=async()=>E(()=>[...document.querySelectorAll('.b,button')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!=='visible').map(e=>e.textContent.trim().slice(0,30)));
for(const id of ['#mbacad','#mbprog','#mbdaily','#mcamp','#mmp']){await E(()=>__dbg.menu());await s(400);await E(i=>window.__m4r&&__m4r(i),id.slice(1));await s(300);const el=await p.$(id);if(!el){ok(false,'menu button '+id);continue;}await el.click();await s(1000);
 const o=await ovf();ok(o.length===0,'no clipped buttons on '+id+' in German '+JSON.stringify(o));}
await E(()=>__dbg.menu());await s(400);await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mplay'),p).click('#mplay');await s(1200);
const st=await E(()=>{const r=[...document.querySelectorAll('#start .srow')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect().bottom);return {max:Math.max(...r),h:innerHeight,txt:document.getElementById('start').innerText,
 ps:getComputedStyle(document.querySelector('#start #tsub'),'::before').content};});
ok(st.max<=st.h*0.93,'start card fits above the bottom letterbox ('+Math.round(st.max)+'/'+st.h+')');
ok(/RUSSLAND/.test(st.txt)&&/Vorgabe|VORGABE/i.test(st.txt),'start card rows are German');ok(/NEUES SPIEL/.test(st.ps),'CSS pseudo-label is German → '+st.ps);
// back to English: nothing German left behind
await E(()=>__dbg.setOpt('lang','en'));await s(800);await E(()=>__dbg.menu());await s(600);
const en=await E(()=>document.body.innerText);ok(!/Neues Spiel|NEUES SPIEL|Einstellungen|EINSTELLUNGEN/.test(en),'switching back to English leaves no German text');
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mplay'),p).click('#mplay');await s(1000);ok(/RUSSIA/.test(await E(()=>document.getElementById('start').innerText)),'start card back in English');
ok(errs.length===0,'no page errors '+errs.join(' | '));
console.log(`P=${P} F=${F}`);await b.close();process.exit(F?1:0);
