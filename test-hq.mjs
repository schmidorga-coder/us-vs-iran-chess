import * as H from './src/hq.mjs';
let f=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c){f++;process.exitCode=1;}};
ok(!H.blocked(H.START.x,H.START.z),'start point is free');
let p={...H.START};for(let i=0;i<200;i++)p=H.step(p,0,-.05);ok(p.z>-1.2+1.1,'walking north stops at the war table '+p.z.toFixed(2));
p={x:0,z:4.6};for(let i=0;i<400;i++)p=H.step(p,.05,0);ok(p.x<H.W/2&&p.x>6,'walls stop the avatar '+p.x.toFixed(2));
for(const s of H.STATIONS){const a=H.approach(s);ok(!H.blocked(a.x,a.z)&&H.near(a)?.id===s.id,'approach point reaches '+s.id);}
ok(H.near({x:0,z:3.4})===null,'nothing is in reach at the start');
const ACH=[{id:'a',name:'A',pts:5},{id:'b',name:'B',pts:10},{id:'c',name:'C',pts:30}];
const t=H.trophies({u:{a:1,c:2}},ACH);ok(t.total===2&&t.shown[0].id==='c'&&t.shown[0].tier==='gold'&&t.shown[1].tier==='bronze','trophies list unlocked medals newest first');
const many={u:Object.fromEntries(Array.from({length:30},(_,i)=>['x'+i,i+1]))},MA=Array.from({length:30},(_,i)=>({id:'x'+i,name:'X',pts:5}));
const tm=H.trophies(many,MA);ok(tm.total===30&&tm.shown.length===24&&new Set(tm.shown.map(s=>s.slot.x+','+s.slot.y)).size===24,'24 distinct shelf slots');
const w=H.wardrobe([{kind:'skin',id:'gold',name:'Gold',lvl:3},{kind:'outfit',id:'camo',name:'Camo',lvl:5},{kind:'theme',id:'t',lvl:2}],{skin:'gold',outfit:'field'},u=>u.lvl<=3);
ok(w.length===4&&w.find(x=>x.id==='gold').on&&w.find(x=>x.id==='camo').locked&&w.find(x=>x.id==='field').on,'wardrobe lists skins and outfits with lock and equipped state');
console.log(f?f+' FAIL':'all passed');
