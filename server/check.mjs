// Post-deploy smoke check: node check.mjs [http://127.0.0.1:8787]  -> exits 0 when /health and a WebSocket hello both work.
const base=process.argv[2]||'http://127.0.0.1:8787';
const h=await fetch(base+'/health').then(r=>r.json());console.log('health',JSON.stringify(h));
const ws=new WebSocket(base.replace(/^http/,'ws')+'/ws');
const ok=await new Promise(r=>{const t=setTimeout(()=>r(false),5000);ws.onopen=()=>ws.send(JSON.stringify({t:'hello',name:'check'}));ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.t==='welcome'||m.t==='hi'||m.id||m.token){clearTimeout(t);r(true);}};ws.onerror=()=>r(false);});
console.log('websocket',ok?'ok':'FAILED');ws.close();process.exit(h&&ok?0:1);
