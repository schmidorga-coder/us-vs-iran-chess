// M27 node test: Steamworks abstraction (stub backend + steam adapter shape)
const store={};globalThis.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v)};
const P=await import('./src/platform.mjs'),A=await import('./src/achievements.mjs');let f=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)f=1;};
let p=P.init(true);ok(p.kind==='stub'&&!p.user().online,'offline stub when no Steam client');
ok(P.syncAchievements(['first','w1'])===2&&p.achievement.isActivated('ACH_FIRST'),'achievements sync to ACH_* api names');ok(P.syncAchievements(['first'])===0,'sync is idempotent');
ok(new Set(A.ACH.map(a=>P.achApi(a.id))).size===A.ACH.length,'api names unique for all '+A.ACH.length);
ok(P.pushStats({c:{games:3,wins:2}})&&p.stats.getInt('STAT_WINS')===2,'stats set and stored');
p.cloud.write('save.json','{"a":1}');p=P.init(true);ok(p.cloud.read('save.json')==='{"a":1}','cloud stub persists across init');
ok(p.presence.set('steam_display','#Menu')&&p.presence.get().steam_display==='#Menu','rich presence');ok(p.board.upload('wins',5).rank===1,'leaderboard stub');
const calls=[];globalThis.__steamworks={achievement:{activate:n=>calls.push(n)||true,isActivated:()=>false,clear:()=>true},localplayer:{getName:()=>'Tester',getSteamId:()=>({steamId64:76561198000000000n}),setRichPresence:()=>{}},stats:{getInt:()=>0,setInt:()=>true,store:()=>true},cloud:{isEnabledForApp:()=>true},overlay:{activateDialog:()=>{}}};
p=P.init(true);ok(p.kind==='steam'&&p.user().name==='Tester'&&p.user().id==='76561198000000000','steam adapter picks up a steamworks.js client');P.syncAchievements(['g10']);ok(calls[0]==='ACH_G10','steam adapter forwards unlocks');
globalThis.__steamworks.achievement.activate=()=>{throw new Error('x')};ok(p.achievement.activate('ACH_X')===false,'steam errors are contained');
process.exit(f);
