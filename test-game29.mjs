// M22 Map editor + mods: build a position, validation, save, export/import maps and mod packs, play a custom map.
import {chromium} from 'playwright';import fs from 'node:fs';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:720},acceptDownloads:true})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
const shot=n=>p.screenshot({path:`/workspace/m22-${n}.jpg`,type:'jpeg',quality:85,timeout:120000});
const sq=s=>'abcdefgh'.indexOf(s[0])+(8-+s[1])*8;const put=async(brush,s)=>{await p.click(`#edpal [data-p="${brush}"]`);await p.click(`#edgrid i[data-i="${sq(s)}"]`);};
try{
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);await sleep(1200);
// validator unit checks
const v=await E(()=>[__dbg.mapCheck('8/8/8/8/8/8/8/K7 w - - 0 1'),__dbg.mapCheck('k7/8/8/8/8/8/8/K6P w - - 0 1'),__dbg.mapCheck('k7/1Q6/8/8/8/8/8/K7 w - - 0 1'),__dbg.mapCheck('k7/8/8/8/8/8/8/KQ6 w - - 0 1'),__dbg.mapCheck('k7/1Q6/1K6/8/8/8/8/8 b - - 0 1'),__dbg.mapCheck('k7/8/8/8/8/8/8/K7 w - - 0 1')]);
ok(/king/.test(v[0])&&/first or last/.test(v[1])&&/not to move is in check/.test(v[2])&&v[3]===''&&/checkmate/.test(v[4])&&/material/.test(v[5]),'validator: kings, pawn ranks, check, mate, material');
ok(await E(()=>__dbg.allMaps().filter(m=>m.src==='built-in').length===4),'four built-in maps are legal');
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbext'),p).click('#mbext');await sleep(400);await p.click('#xgrid [data-x=medit]');await sleep(500);
await p.click('#edclr');ok(/exactly one king/.test(await p.textContent('#edst')),'empty board flagged');
await put('K','g1');await put('k','g8');await put('Q','d1');await put('R','a1');for(const s of ['f2','g2','h2'])await put('P',s);await put('r','a8');await put('n','f6');for(const s of ['f7','g7','h7'])await put('p',s);
await put('K','e1');let ed=await E(()=>__dbg.ed());ok(ed.board[sq('g1')]===null&&ed.board[sq('e1')]==='K','placing a second king moves it');
ok(ed.err===''&&ed.fen.startsWith('r5k1/5ppp/5n2/8/8/8/5PPP/R2QK3 w Q'),'legal position with auto castling rights: '+ed.fen);
await p.fill('#edname','Harbour Breakout');await p.fill('#edauth','Shucki');await p.fill('#eddesc','Break the pawn wall before their knight digs in.');
await p.selectOption('#edth','carrier');await p.selectOption('#ednw','uk');await sleep(200);await p.selectOption('#ednb','cn');await sleep(200);
ok(await E(()=>__dbg.ed().theme==='carrier'&&__dbg.ed().nat.w==='uk'&&__dbg.ed().nat.b==='cn'&&__dbg.ed().name==='Harbour Breakout'),'battlefield, nations and name kept across redraws');
await shot('editor');
await p.click('#edsave');ok(/Saved/.test(await p.textContent('#meditn')),'saved to library');
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#edexp')]);const fp='/tmp/m22-export.json';await dl.saveAs(fp);const ex=JSON.parse(fs.readFileSync(fp,'utf8'));
ok(dl.suggestedFilename()==='harbour-breakout.usirmap.json'&&ex.format==='usir-map'&&ex.map.theme==='carrier'&&ex.map.fen===ed.fen,'exported .usirmap.json round-trips');
// mods
await p.click('#medit .mback2');await sleep(400);await p.click('#xgrid [data-x=mmods]');await sleep(500);
ok(await E(()=>document.querySelectorAll('#mdb .mcard').length===5),'library shows 4 built-in + 1 saved map');
fs.writeFileSync('/tmp/m22-mod.json',JSON.stringify({format:'usir-mod',id:'frontier',name:'Frontier Pack',author:'Modder',version:'1.2',desc:'Three border skirmishes.',maps:[
 {name:'Ridge',fen:'4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1',theme:'jungle',nat:{w:'ru',b:'il'}},{name:'Pass <script>',fen:'r3k3/8/8/8/8/8/8/R3K3 w Qq - 0 1',theme:'nope'},{name:'Broken',fen:'zzz'}]}));
await p.setInputFiles('#mdfile','/tmp/m22-mod.json');await sleep(500);let t=await p.textContent('#mdmsg');ok(/Frontier Pack.*2 maps.*1 invalid/.test(t),'mod pack installs, bad map skipped: '+t);
ok(await E(()=>{const m=__dbg.allMaps().find(x=>x.name.startsWith('Pass'));return m&&!/</.test(m.name)&&m.theme==='desert';}),'imported strings sanitised, unknown theme falls back');
await p.setInputFiles('#mdfile','/tmp/m22-export.json');await sleep(400);ok(/Imported map/.test(await p.textContent('#mdmsg')),'single map import');
fs.writeFileSync('/tmp/m22-bad.json','{"hello":1}');await p.setInputFiles('#mdfile','/tmp/m22-bad.json');await sleep(400);ok(/Unknown file/.test(await p.textContent('#mdmsg')),'unknown file rejected');
ok(await E(()=>document.querySelectorAll('#mdb .mcard').length===8),'library now has 8 maps');
await shot('mods-library');
await p.click('#mdb [data-a=tog]');await sleep(300);ok(await E(()=>document.querySelectorAll('#mdb .mcard').length===6),'disabling a mod hides its maps');
await p.click('#mdb [data-a=tog]');await sleep(300);
// export pack
const [d2]=await Promise.all([p.waitForEvent('download'),p.click('#mdpack')]);await d2.saveAs('/tmp/m22-pack.json');const pk=JSON.parse(fs.readFileSync('/tmp/m22-pack.json','utf8'));ok(pk.format==='usir-mod'&&pk.maps.length===2,'my maps export as a mod pack');
// play the saved map
const id=await E(()=>__dbg.allMaps().find(m=>m.name==='Harbour Breakout'&&m.src==='mine').id);await p.click(`#mdb [data-a=play][data-id="${id}"]`);
await wf(()=>!document.getElementById('menu').classList.contains('live')&&__dbg.state().fen.startsWith('r5k1/5ppp'),null,60000);await wf(()=>!__dbg.state().busy);await sleep(2500);
const st=await E(()=>__dbg.state());ok(st.you==='w'&&st.fac.w==='uk'&&st.fac.b==='cn','custom map plays with its nations');
await E(()=>__dbg.tryMove('d1','d7'));await wf(()=>__dbg.state().turn==='w'||__dbg.state().over,null,60000);await sleep(1500);ok((await E(()=>__dbg.state().hist.length))>=1,'moves work on a custom map');
await shot('custom-map-ingame');
}catch(e){ok(false,e.message);}
ok(!errs.length,'no page errors '+errs.join('|'));await b.close();
