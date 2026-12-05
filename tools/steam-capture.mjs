// M27: capture 1920x1080 raw frames for the Steam store kit (screenshots + capsule backgrounds). Local file:// only.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await (await b.newContext({viewport:{width:1920,height:1080}})).newPage();
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=120000)=>p.waitForFunction(f,a,{timeout:t});
const shot=n=>p.screenshot({path:`steam/raw/${n}.png`,timeout:180000}).then(()=>console.log('shot',n));
const only=process.argv[2];const want=n=>!only||only.split(',').includes(n);
await p.goto('file://'+process.cwd()+'/game.html#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);
await E(()=>{localStorage.setItem('usir.prog',JSON.stringify({xp:99999,games:50,wins:40}));__dbg.setOpt('gfx','high');__dbg.setOpt('cuts',false);__dbg.setOpt('battle',false);__dbg.setOpt('grain',false);});
const MID='r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P4/2PBPN2/PP1N1PPP/R1BQ1RK1 w - - 0 8';
await p.addStyleTag({content:'body.shotclean #hud,body.shotclean #ui,body.shotclean .hint,body.shotclean #achto,body.shotclean #chapter{opacity:0!important}'});
if(want('menu')){await sleep(4000);await shot('menu');}
const scene=async(n,th,fen,cam,o={})=>{if(!want(n))return;await E(([th,fen,o])=>{__dbg.theme(th);__dbg.menuHide();__dbg.newGame(o.side||'w',fen,1,o.y||'us',o.e||'ir');},[th,fen,o]);await wf(()=>!__dbg.state().busy);await sleep(2500);
 if(o.moves)for(const [a,c] of o.moves){await E(([a,c])=>__dbg.tryMove(a,c),[a,c]);await sleep(o.mwait||400);}
 if(cam)await E(c=>__dbg.cam(...c),cam);await sleep(o.wait||2500);
 if(o.hideHud)await E(()=>{document.body.classList.add('shotclean');for(const id of ['chapter','ui','stxt']){const c=document.getElementById(id);if(c){c.dataset.vh=c.style.visibility;c.style.setProperty('visibility','hidden','important');}}for(const e of document.body.querySelectorAll('body > *:not(canvas)'))if(!e.querySelector('canvas')){e.dataset.vh=e.style.visibility;e.style.visibility='hidden';}});await shot(n);await E(()=>{document.body.classList.remove('shotclean');for(const e of document.querySelectorAll('[data-vh]')){e.style.visibility=e.dataset.vh;delete e.dataset.vh;}});};
console.log('cam',JSON.stringify(await E(()=>__dbg.camera?__dbg.camera.position.toArray():null)));
await scene('desert-mid','desert',MID,null,{});
await scene('desert-clean','desert',MID,null,{hideHud:true});
await scene('desert-low','desert',MID,[7,4.2,9,0,0,0],{hideHud:true});
await scene('nightops','nightops',MID,[-8,6,8,0,0,0],{hideHud:true});
await scene('volcano','volcano','r3k2r/ppp2ppp/2nqbn2/3pp3/3PP3/2NQBN2/PPP2PPP/R3K2R w KQkq - 0 9',[0,9,10,0,0,0],{hideHud:true});
await scene('arctic','arctic',MID,[9,7,-6,0,0,0],{hideHud:true});
await scene('cyber','cyber',MID,[-6,5,-9,0,0,0],{hideHud:true});
await scene('capture','urban','rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',null,{moves:[['e4','d5']],wait:350});
await b.close();
