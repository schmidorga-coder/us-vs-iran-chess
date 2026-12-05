// 6.4 Commander Paths: XP spend in the overlay, ability once per game, XP bonus applied
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1600,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));let ok=true;const ck=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)ok=false;};
await p.addInitScript(()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');localStorage.setItem('usir.prog',JSON.stringify({xp:2000,games:5,wins:3}));localStorage.removeItem('usir.paths');});
await p.goto('file://'+process.cwd()+'/game.html',{timeout:420000});await p.waitForFunction(()=>window.__ready,null,{timeout:420000});await p.waitForTimeout(1500);
await p.evaluate(()=>__dbg.paths.open());await p.waitForTimeout(400);
ck('overlay shows 3 paths x 8 nodes',await p.evaluate(()=>document.querySelectorAll('#cpaths .cpcol').length===3&&document.querySelectorAll('#cpaths .cpnode').length===24));
ck('banked XP shown',await p.evaluate(()=>document.getElementById('cpbank').textContent==='2000'));
ck('only node 1 of each path can be bought',await p.evaluate(()=>[...document.querySelectorAll('#cpaths .cpbuy')].filter(b=>!b.disabled).map(b=>b.dataset.n).sort().join()==='recon1,shield1,strike1'));
await p.evaluate(()=>document.querySelector('#cpaths .cpbuy[data-n="recon1"]').click());await p.waitForTimeout(200);
ck('buying spends XP and equips the ability',await p.evaluate(()=>{const s=__dbg.paths.load();return s.spent===80&&s.eq==='flare'&&document.getElementById('cpbank').textContent==='1920';}));
await p.evaluate(()=>{document.querySelector('#cpaths .cpbuy[data-n="recon2"]').click();});await p.waitForTimeout(200);
await p.evaluate(()=>{document.querySelector('#cpaths .cpbuy[data-n="shield1"]').click();});await p.waitForTimeout(200);
ck('commander level unchanged after spending',await p.evaluate(()=>__dbg.pg.load().xp===2000));
await p.screenshot({path:'/workspace/a64-paths.jpg',type:'jpeg',quality:80});
await p.evaluate(()=>document.getElementById('cpclose').click());
// flare match
await p.evaluate(()=>__dbg.vr.start('std','w',null,1));await p.waitForFunction(()=>{const s=__dbg.state();return s.turn==='w'&&!s.busy;},null,{timeout:60000});await p.waitForTimeout(800);
ck('ability button shows the equipped ability',await p.evaluate(()=>{const b=__dbg.paths.btn();return b.show&&/RECON FLARE/.test(b.text)&&!b.dis;}));
await p.evaluate(()=>__dbg.tryMove('e2','e4'));await p.waitForFunction(()=>{const s=__dbg.state();return s.turn==='w'&&!s.busy&&s.hist.length>=2;},null,{timeout:60000});
await p.evaluate(()=>__dbg.tryMove('d1','h5'));await p.waitForFunction(()=>{const s=__dbg.state();return s.turn==='w'&&!s.busy&&s.hist.length>=4;},null,{timeout:60000});await p.waitForTimeout(500);
const used=await p.evaluate(()=>__dbg.paths.use());await p.waitForTimeout(500);
ck('flare used and marks attacked pieces',used===true&&await p.evaluate(()=>{const m=__dbg.paths.marks(),G=__dbg.G();return m.every(q=>G.isAttacked(q,'b'))&&__dbg.paths.match().used;}));
ck('second use in the same match is refused',await p.evaluate(()=>__dbg.paths.use()===false&&__dbg.paths.btn().dis));
// fog reveal
await p.evaluate(()=>__dbg.vr.start('fog','w',null,1));await p.waitForFunction(()=>{const s=__dbg.state();return s.turn==='w'&&!s.busy;},null,{timeout:60000});await p.waitForTimeout(800);
ck('new match restores the ability',await p.evaluate(()=>{const m=__dbg.paths.match();return m&&!m.used;}));
await p.evaluate(()=>__dbg.paths.use());await p.waitForTimeout(500);
ck('flare reveals the fog for one turn',await p.evaluate(()=>__dbg.fog.hidden().length===0&&__dbg.fog.shade()===0));
await p.evaluate(()=>__dbg.tryMove('e2','e4'));await p.waitForFunction(()=>{const s=__dbg.state();return s.turn==='w'&&!s.busy&&s.hist.length>=2;},null,{timeout:60000});await p.waitForFunction(()=>__dbg.fog.shade()>0&&__dbg.fog.hidden().length>0,null,{timeout:20000}).catch(()=>{});
ck('fog returns after the turn',await p.evaluate(()=>__dbg.fog.shade()>0&&__dbg.fog.hidden().length>0));
// retreat
await p.evaluate(()=>__dbg.paths.equip('retreat'));await p.evaluate(()=>__dbg.vr.start('std','w',null,1));await p.waitForFunction(()=>{const s=__dbg.state();return s.turn==='w'&&!s.busy;},null,{timeout:60000});await p.waitForTimeout(600);
await p.evaluate(()=>__dbg.tryMove('g1','f3'));await p.waitForFunction(()=>{const s=__dbg.state();return s.turn==='w'&&!s.busy&&s.hist.length>=2;},null,{timeout:60000});await p.waitForTimeout(400);
await p.evaluate(()=>__dbg.paths.use());await p.waitForTimeout(1500);
ck('tactical retreat takes back the move',await p.evaluate(()=>__dbg.state().hist.length===0&&__dbg.paths.match().used));
ck('XP bonus from passive nodes is applied',await p.evaluate(()=>{const a=__dbg.pg.award({result:'win',caps:0,moves:0,diff:2,mode:'duel',bonus:0}).gain,b0=__dbg.pg.award({result:'win',caps:0,moves:0,diff:2,mode:'duel',bonus:.04}).gain;return b0>a;}));
ck('no page errors',errs.length===0);if(errs.length)console.log(errs.slice(0,3));await b.close();process.exit(ok?0:1);
