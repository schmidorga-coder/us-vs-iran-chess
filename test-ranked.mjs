// 7.3 unit test: Elo maths, seasons, clans and bracket advance
import * as R from './src/ranked.mjs';
let f=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)f++;};
ok(Math.abs(R.expected(1200,1200)-.5)<1e-9,'equal ratings expect 0.5');
ok(Math.abs(R.expected(1600,1200)-0.909)<.001,'400 points ahead expects 0.909');
const s=R.fresh(0),a=R.addPlayer(s,'Anna'),b=R.addPlayer(s,'Ben'),c=R.addPlayer(s,'Cem'),d=R.addPlayer(s,'Dana'),e=R.addPlayer(s,'Eli');
let m=R.record(s,a,b,'w',1);ok(m.da===20&&m.db===-20&&s.players[a].elo===1220&&s.players[b].elo===1180,'new players: win at equal rating is +20/-20 (K=40)');
m=R.record(s,b,a,'d',2);ok(m.da===2&&m.db===-2,'draw against higher rated gains 2 points: '+m.db);
ok(R.kOf({games:30,peak:1500})===20&&R.kOf({games:5,peak:2450})===10,'K drops to 20 after 30 games and 10 after 2400');
let tot=0;for(const p of Object.values(s.players))tot+=p.elo;ok(tot===5*1200,'rating points are conserved between equal-K players');
try{R.addPlayer(s,'anna');ok(false,'duplicate name rejected');}catch(x){ok(true,'duplicate name rejected');}
const k1=R.addClan(s,'Desert Foxes','DFX'),k2=R.addClan(s,'Iron Rooks','IR');R.join(s,a,k1);R.join(s,b,k1);R.join(s,c,k2);
R.record(s,a,c,'w',3);ok(s.clans[k1].pts===3&&s.clans[k2].pts===0,'clan gets 3 points for a member win');
ok(R.clanRating(s,k1)===Math.round((s.players[a].elo+s.players[b].elo)/2),'clan rating is the mean of the best members');
ok(R.clanTable(s)[0].id===k1,'clan table sorted by points');
ok(JSON.stringify(R.seedOrder(8))==='[1,8,4,5,2,7,3,6]','seed order 1-8-4-5-2-7-3-6');
const t=R.bracket(s,'Cup',[a,b,c,d,e],10),T=s.tours[t];ok(T.rounds.length===3,'5 players make an 8-slot bracket with 3 rounds');
ok(T.rounds[0].filter(x=>x.w&&!(x.a&&x.b)).length===3,'three byes advance automatically');
const top=R.ladder(s)[0].id;ok(T.rounds[1].some(x=>x.a===top||x.b===top),'top seed gets a bye into round 2');
let p=R.pending(T);ok(p.length===2&&p.filter(g=>g.r===0).length===1,'one first-round game and the 2v3 second-round game open: '+p.length);p=p.filter(g=>g.r===0);
let r=R.report(s,t,p[0].r,p[0].i,'d',11);ok(r.replay&&R.pending(T).length===2,'bracket draw must be replayed');
r=R.report(s,t,p[0].r,p[0].i,'b',12);ok(R.pending(T).length===2,'winner advances, both semi-finals open');
for(const g of R.pending(T))R.report(s,t,g.r,g.i,'w',13);p=R.pending(T);ok(p.length===1&&R.roundName(T,p[0].r)==='Final','final is set');
r=R.report(s,t,p[0].r,p[0].i,'w',14);ok(r.champ===p[0].a&&T.champ===p[0].a,'champion crowned');
try{R.report(s,t,p[0].r,p[0].i,'w');ok(false,'closed game rejected');}catch(x){ok(true,'closed game rejected');}
const hiE=s.players[top].elo,arch=R.rollover(s,100);ok(s.season.n===2&&arch.top[0].id===top,'season archived with standings');
ok(s.players[top].elo===Math.round(1200+(hiE-1200)/2)&&s.clans[k1].pts===0,'ratings soften halfway to 1200, clan points reset');
const s2=R.fresh(0);ok(R.tick(s2,R.SEASON_DAYS*864e5*2+5)===2&&s2.season.n===3,'expired seasons roll over by date');
const mem={},ls={getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=v},H=new R.LocalHost(ls);const x=H.call('addPlayer','Xu'),y=H.call('addPlayer','Yara');H.call('record',x,y,'b');
ok(new R.LocalHost(ls).call('ladder')[0].name==='Yara','local host saves and reloads through storage');
try{new R.RemoteHost('x').call('ladder');ok(false,'remote host disabled');}catch(e){ok(/not enabled/.test(e.message),'remote host is disabled (local only)');}
console.log(f?`${f} FAIL`:'ALL PASS');process.exit(f?1:0);
