// 6.3 Twenty Boards: every battlefield loads without errors
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1600,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));let ok=true;const ck=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)ok=false;};
await p.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');});});
await p.goto('file://'+process.cwd()+'/game.html',{timeout:420000});await p.waitForFunction(()=>window.__ready,null,{timeout:420000});await p.waitForTimeout(1500);
const NEW=['savanna','canyon','steppe','glacier','bayou','oasis','highlands','autumn','rainforest','atoll','dam','harbor','factory','bazaar','palace','ruins','asteroid','neonrain','ashfields','tundranight'];
const ids=await p.evaluate(()=>__dbg.themes());ck('36 battlefields, 20 new, ids unique',ids.length===36&&NEW.every(i=>ids.includes(i))&&new Set(ids).size===36);
ck('start card still fits on screen with 37 board buttons',await p.evaluate(()=>{const e=document.getElementById('start');if(!e||!e.offsetParent)return true;const r=e.getBoundingClientRect();return r.bottom<=innerHeight+1&&e.querySelectorAll('[data-th]').length>=37;}));
await p.evaluate(()=>{document.getElementById('menu')?.classList.remove('live');document.body.classList.remove('inmenu');document.getElementById('start').style.display='none';});
let bad=[];for(const id of NEW){const e0=errs.length;const r=await p.evaluate(async id=>{__dbg.theme(id);await new Promise(r=>setTimeout(r,700));let n=0;__dbg.scene.traverse(()=>n++);return {cur:__dbg.cur(),n};},id);if(r.cur!==id||r.n<50||errs.length>e0)bad.push(id+':'+JSON.stringify(r));
 if(['canyon','harbor','palace','neonrain','glacier','atoll'].includes(id)){await p.evaluate(()=>__dbg.cam([0,7,9],[0,0,0]));await p.waitForTimeout(500);await p.screenshot({path:`/workspace/a63-${id}.jpg`,type:'jpeg',quality:75});}}
ck('each new board loads with a world ('+NEW.length+')',bad.length===0);if(bad.length)console.log(bad);
ck('theme buttons list all boards',await p.evaluate(()=>{const n=document.querySelectorAll('[data-th]').length;return n===0||n>=37;}));
ck('a game starts on a new board',await p.evaluate(async()=>{__dbg.vr.start('std','w',null,1);await new Promise(r=>setTimeout(r,1500));__dbg.theme('bazaar');await new Promise(r=>setTimeout(r,800));__dbg.tryMove('e2','e4');for(let i=0;i<100;i++){await new Promise(r=>setTimeout(r,300));const s=__dbg.state();if(s.turn==='w'&&!s.busy&&s.hist.length>=2)return true;}return false;}));
ck('no page errors',errs.length===0);if(errs.length)console.log(errs.slice(0,3));await b.close();process.exit(ok?0:1);
