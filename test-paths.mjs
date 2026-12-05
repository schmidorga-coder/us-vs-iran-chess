// 6.4 Commander Paths unit test: XP spend, prerequisites, bonuses, ability once per game
import * as CP from './src/paths.mjs';
let ok=true;const ck=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)ok=false;};
const mem=()=>{const m={};return {getItem:k=>m[k]??null,setItem:(k,v)=>m[k]=String(v),removeItem:k=>delete m[k]};};
const st=mem();
ck('3 paths x 8 nodes',CP.PATHS.length===3&&CP.PATHS.every(p=>p.nodes.length===8)&&new Set(CP.NODES.map(n=>n.id)).size===24);
ck('each path has 2 abilities (node 1 and 8)',CP.PATHS.every(p=>p.nodes.filter(n=>n.abil).map(n=>n.n).join()==='1,8'));
ck('cannot skip a node',CP.buy(9999,'strike2',st)===false);
ck('cannot buy without XP',CP.buy(50,'strike1',st)===false);
let s=CP.buy(300,'strike1',st);ck('buy node 1 spends 80 XP and equips its ability',s&&s.spent===80&&s.eq==='insight'&&CP.bank(300,s)===220);
ck('cannot buy twice',CP.buy(9999,'strike1',st)===false);
s=CP.buy(300,'strike2',st);ck('node 2 spends 160 XP',s&&s.spent===240);ck('bank too low for node 3',CP.buy(300,'strike3',st)===false);
ck('win bonus +4%, no loss bonus',CP.bonus('win',CP.load(st))===.04&&CP.bonus('loss',CP.load(st))===0);
for(const id of ['shield1','recon1'])CP.buy(5000,id,st);ck('equip owned ability only',CP.equip('retreat',st)&&CP.load(st).eq==='retreat'&&CP.equip('iron',st)===false);
const m=CP.match('flare');ck('ability usable once per match',CP.use(m)===true&&CP.use(m)===false&&m.used);
ck('new match allows it again',CP.use(CP.match('flare'))===true);
ck('satellite lasts 3 turns',(()=>{const q=CP.match('satellite');CP.use(q);return q.left===3;})());
ck('respec refunds',CP.respec(st).spent===0&&CP.load(st).own.length===0);
process.exit(ok?0:1);
