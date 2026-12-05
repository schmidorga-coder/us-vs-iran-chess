// 0.35 hosting package: per-IP cap, Origin allowlist, rate limit, check.mjs smoke, pack tarball contents.
import {spawn,execSync} from 'node:child_process';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const sv=spawn('node',['server/server.mjs','--port','8798','--data','/tmp/usir-t4','--maxip','2','--origins','https://ok.example','--rate','10'],{stdio:'ignore'});await sleep(1200);
const open=(o)=>new Promise(r=>{const w=new WebSocket('ws://127.0.0.1:8798/ws',o?{headers:{origin:o}}:undefined);const t=setTimeout(()=>r([false,w]),3000);w.onopen=()=>{clearTimeout(t);r([true,w]);};w.onerror=()=>{clearTimeout(t);r([false,w]);};});
const [a,wa]=await open(),[b,wb]=await open(),[c]=await open();ok(a&&b&&!c,'third connection from one IP refused (maxip 2)');wa.close();wb.close();await sleep(300);
const [d,wd]=await open('https://evil.example');ok(!d,'disallowed Origin refused');const [e,we]=await open('https://ok.example');ok(e,'allowed Origin accepted');
let closed=false;we.onclose=()=>closed=true;for(let i=0;i<30;i++)we.send(JSON.stringify({t:'ping'}));await sleep(500);ok(closed,'flooding connection dropped (rate 10/s)');
let rc=0;try{execSync('node server/check.mjs http://127.0.0.1:8798',{stdio:'pipe'});}catch(x){rc=x.status;}ok(rc===0,'check.mjs smoke passes');
sv.kill();const out=execSync('python3 tools/pack-server.py').toString().trim().split(' ')[0];const ls=execSync('tar tzf '+out).toString();
ok(['server.mjs','Dockerfile','package.json','check.mjs','deploy/docker-compose.yml','deploy/Caddyfile','deploy/usir.service'].every(f=>ls.includes('usir-server/'+f)),'tarball has server, Dockerfile and deploy files');
