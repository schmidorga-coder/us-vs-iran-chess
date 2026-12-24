// Achievements & career stats. Pure logic + localStorage persistence; game.js feeds events.
export const KEY='usir.ach';
const LS=()=>{try{return globalThis.localStorage||null;}catch(e){return null;}};
const SETS=['themes','facs','modes','a11y','diffWins','pows','styles','tacth'];
export function blank(){return {c:{},best:{fast:0,long:0},sets:Object.fromEntries(SETS.map(k=>[k,[]])),u:{},hist:[],since:Date.now()};}
export function load(){const s=LS();let o=null;try{o=JSON.parse(s&&s.getItem(KEY)||'null');}catch(e){}const b=blank();if(!o||typeof o!=='object')return b;
 return {c:{...(o.c||{})},best:{...b.best,...(o.best||{})},sets:Object.fromEntries(SETS.map(k=>[k,Array.isArray(o.sets&&o.sets[k])?o.sets[k]:[]])),u:{...(o.u||{})},hist:Array.isArray(o.hist)?o.hist.slice(-60):[],since:+o.since||b.since};}
export function save(S){const s=LS();try{s&&s.setItem(KEY,JSON.stringify(S));}catch(e){}}
export const n=(S,k)=>+S.c[k]||0;
export const has=(S,set,v)=>S.sets[set].includes(v);
export function add(S,k,v=1){S.c[k]=n(S,k)+v;return S.c[k];}
export function put(S,set,v){if(v!=null&&!S.sets[set].includes(v))S.sets[set].push(v);}
export const CATS=[['career','Career'],['combat','Combat'],['mastery','Mastery'],['modes','Game modes'],['battle','Battles & powers'],['explore','Explorer'],['create','Creator'],['secret','Secret']];
// goal: number; val(S) → current progress. hidden: name/desc masked until unlocked.
const C=(k)=>S=>n(S,k), L=(set)=>S=>S.sets[set].length;
export const ACH=[
 // career
 {id:'first',cat:'career',name:'Boots on the Ground',desc:'Finish your first match.',goal:1,val:C('games'),pts:5},
 {id:'g10',cat:'career',name:'Regular',desc:'Finish 10 matches.',goal:10,val:C('games'),pts:10},
 {id:'g50',cat:'career',name:'Veteran',desc:'Finish 50 matches.',goal:50,val:C('games'),pts:25},
 {id:'g200',cat:'career',name:'Lifer',desc:'Finish 200 matches.',goal:200,val:C('games'),pts:50},
 {id:'w1',cat:'career',name:'First Blood',desc:'Win a match.',goal:1,val:C('wins'),pts:5},
 {id:'w25',cat:'career',name:'Decorated',desc:'Win 25 matches.',goal:25,val:C('wins'),pts:25},
 {id:'w100',cat:'career',name:'Field Marshal',desc:'Win 100 matches.',goal:100,val:C('wins'),pts:50},
 {id:'draw',cat:'career',name:'Ceasefire',desc:'Draw a match.',goal:1,val:C('draws'),pts:5},
 {id:'str3',cat:'career',name:'Momentum',desc:'Win 3 matches in a row.',goal:3,val:S=>n(S,'bestStreak'),pts:10},
 {id:'str10',cat:'career',name:'Unstoppable',desc:'Win 10 matches in a row.',goal:10,val:S=>n(S,'bestStreak'),pts:40},
 {id:'hour',cat:'career',name:'Clocked In',desc:'Play for one hour in total.',goal:60,val:S=>Math.floor(n(S,'playMs')/60000),pts:10},
 {id:'lv10',cat:'career',name:'Commander Level 10',desc:'Reach commander level 10.',goal:10,val:C('level'),pts:25},
 // combat
 {id:'cap100',cat:'combat',name:'Attrition',desc:'Capture 100 pieces.',goal:100,val:C('caps'),pts:10},
 {id:'cap1000',cat:'combat',name:'War of Attrition',desc:'Capture 1,000 pieces.',goal:1000,val:C('caps'),pts:40},
 {id:'chk50',cat:'combat',name:'Pressure',desc:'Give check 50 times.',goal:50,val:C('checks'),pts:10},
 {id:'mate1',cat:'combat',name:'Checkmate',desc:'Win by checkmate.',goal:1,val:C('mates'),pts:5},
 {id:'mate25',cat:'combat',name:'Executioner',desc:'Win 25 matches by checkmate.',goal:25,val:C('mates'),pts:25},
 {id:'promo',cat:'combat',name:'Field Promotion',desc:'Promote a pawn.',goal:1,val:C('promos'),pts:5},
 {id:'under',cat:'combat',name:'Modest Ambitions',desc:'Promote a pawn to something other than a queen.',goal:1,val:C('under'),pts:10},
 {id:'castle',cat:'combat',name:'Fortify',desc:'Castle 10 times.',goal:10,val:C('castles'),pts:5},
 {id:'ep',cat:'combat',name:'In Passing',desc:'Capture en passant.',goal:1,val:C('ep'),pts:10},
 {id:'mult4',cat:'combat',name:'Two Queens',desc:'Have two queens on the board at once.',goal:1,val:C('twoQ'),pts:15},
 // mastery
 {id:'fast',cat:'mastery',name:'Blitzkrieg',desc:'Win in 20 moves or fewer.',goal:1,val:C('fastWins'),pts:15},
 {id:'fast12',cat:'mastery',name:'Lightning Strike',desc:'Win in 12 moves or fewer.',goal:1,val:C('fast12'),pts:25},
 {id:'long',cat:'mastery',name:'Marathon',desc:'Finish a match of 80 moves or more.',goal:1,val:C('longGames'),pts:10},
 {id:'flaw',cat:'mastery',name:'Flawless',desc:'Win without losing a single piece.',goal:1,val:C('flawless'),pts:30},
 {id:'noq',cat:'mastery',name:'Queenless',desc:'Win after losing your queen.',goal:1,val:C('noQWins'),pts:15},
 {id:'d3',cat:'mastery',name:'Captain',desc:'Beat the AI on difficulty 3 or higher.',goal:1,val:S=>S.sets.diffWins.filter(d=>d>=3).length?1:0,pts:10},
 {id:'d5',cat:'mastery',name:'General Staff',desc:'Beat the AI on the hardest difficulty.',goal:1,val:S=>has(S,'diffWins',5)?1:0,pts:40},
 {id:'dall',cat:'mastery',name:'Full Ladder',desc:'Beat the AI on every difficulty.',goal:5,val:L('diffWins'),pts:30},
 {id:'pz5',cat:'mastery',name:'Tactician',desc:'Solve 5 daily puzzles.',goal:5,val:C('puzzles'),pts:15},
 // modes
 {id:'camp1',cat:'modes',name:'Operation Complete',desc:'Complete a campaign operation.',goal:1,val:C('ops'),pts:10},
 {id:'camp6',cat:'modes',name:'Campaign Hero',desc:'Complete 6 campaign operations.',goal:6,val:C('ops'),pts:30},
 {id:'team',cat:'modes',name:'Coalition',desc:'Win a 2v2 team match.',goal:1,val:C('teamWins'),pts:15},
 {id:'hot',cat:'modes',name:'Same Couch',desc:'Finish a hot-seat match.',goal:1,val:C('hot'),pts:5},
 {id:'net',cat:'modes',name:'Long Distance',desc:'Finish a network match.',goal:1,val:C('net'),pts:10},
 {id:'modes',cat:'modes',name:'All Rounder',desc:'Finish matches in 4 different modes.',goal:4,val:L('modes'),pts:20},
 {id:'map',cat:'modes',name:'Custom Front',desc:'Play a custom map or scenario.',goal:1,val:C('maps'),pts:5},
 {id:'rp',cat:'modes',name:'After-Action Review',desc:'Watch a replay.',goal:1,val:C('replays'),pts:5},
 // battle & powers
 {id:'bat1',cat:'battle',name:'Duel',desc:'Fight a capture battle.',goal:1,val:C('battles'),pts:5},
 {id:'bat25',cat:'battle',name:'Gladiator',desc:'Win 25 capture battles.',goal:25,val:C('batWins'),pts:25},
 {id:'upset',cat:'battle',name:'David and Goliath',desc:'Win a battle with the weaker piece.',goal:1,val:C('upsets'),pts:15},
 {id:'pow1',cat:'battle',name:'Special Forces',desc:'Use a special ability.',goal:1,val:C('powers'),pts:5},
 {id:'powall',cat:'battle',name:'Full Arsenal',desc:'Use 4 different special abilities.',goal:4,val:L('pows'),pts:20},
 // explorer
 {id:'th5',cat:'explore',name:'Tourist',desc:'Finish matches on 5 different battlefields.',goal:5,val:L('themes'),pts:10},
 {id:'th12',cat:'explore',name:'World Tour',desc:'Finish matches on 12 different battlefields.',goal:12,val:L('themes'),pts:30},
 {id:'fac4',cat:'explore',name:'Every Flag',desc:'Play as all four nations.',goal:4,val:L('facs'),pts:15},
 {id:'cut',cat:'explore',name:'Director\'s Cut',desc:'Watch 10 cutscenes.',goal:10,val:C('cuts'),pts:10},
 {id:'snd',cat:'explore',name:'Sound Check',desc:'Audition the adaptive soundtrack.',goal:1,val:C('audition'),pts:5},
 {id:'a11y',cat:'explore',name:'Made for Everyone',desc:'Try 3 accessibility options.',goal:3,val:L('a11y'),pts:5},
 // creator
 {id:'ph1',cat:'create',name:'Shutterbug',desc:'Export a photo from photo mode.',goal:1,val:C('photos'),pts:5},
 {id:'ph25',cat:'create',name:'War Photographer',desc:'Export 25 photos.',goal:25,val:C('photos'),pts:20},
 {id:'ed',cat:'create',name:'Architect',desc:'Save a map in the editor.',goal:1,val:C('mapsSaved'),pts:10},
 {id:'mod',cat:'create',name:'Modder',desc:'Import a map or mod pack.',goal:1,val:C('imports'),pts:10},
 {id:'clan',cat:'create',name:'Band of Brothers',desc:'Found or join a clan.',goal:1,val:C('clan'),pts:10},
 // 12.0 Battle Plans
 {id:'sty5',cat:'mastery',name:'Know Your Enemy',desc:'Beat every AI personality: Aggressive, Fortress, Positional, Gambler and Trickster.',goal:5,val:L('styles'),pts:30},
 {id:'tac25',cat:'mastery',name:'Puzzle Cadet',desc:'Solve 25 Tactics Pack puzzles without a hint.',goal:25,val:C('tacOk'),pts:10},
 {id:'tac100',cat:'mastery',name:'Puzzle Marshal',desc:'Solve 100 Tactics Pack puzzles without a hint.',goal:100,val:C('tacOk'),pts:30},
 {id:'tac1500',cat:'mastery',name:'Tactician',desc:'Reach a puzzle rating of 1500.',goal:1500,val:C('tacPeak'),pts:30},
 {id:'tacstr',cat:'mastery',name:'Hot Hand',desc:'Solve 10 puzzles in a row without a hint or a miss.',goal:10,val:C('tacBest'),pts:20},
 {id:'tacth6',cat:'mastery',name:'Well Rounded',desc:'Solve puzzles in 6 different themes.',goal:6,val:L('tacth'),pts:15},
 {id:'md25',cat:'mastery',name:'Learning Curve',desc:'Get 25 Mistake Deck answers right.',goal:25,val:C('mdOk'),pts:20},
 {id:'mdmast',cat:'mastery',name:'Burned Into Memory',desc:'Master a Mistake Deck card by getting it right five times in a row.',goal:1,val:C('mdMast'),pts:20},
 {id:'adapt1500',cat:'mastery',name:'Evenly Matched',desc:'Reach a Match my level rating of 1500.',goal:1500,val:C('adPeak'),pts:30},
 {id:'tkwin',cat:'modes',name:'Second Chance',desc:'Win a game you started with Take Command.',goal:1,val:C('tkWins'),pts:15},
 {id:'blast1',cat:'modes',name:'Collateral Damage',desc:'Win a Blast Radius game.',goal:1,val:C('blastWins'),pts:15},
 {id:'race1',cat:'modes',name:'Border Crossing',desc:'Win a Race to the Border game.',goal:1,val:C('raceWins'),pts:15},
 // secret
 {id:'owl',cat:'secret',hidden:true,name:'Night Shift',desc:'Finish a match between midnight and 5 am.',goal:1,val:C('night'),pts:10},
 {id:'pacifist',cat:'secret',hidden:true,name:'Pacifist',desc:'Win while capturing 3 pieces or fewer.',goal:1,val:C('pacifist'),pts:25},
 {id:'resign',cat:'secret',hidden:true,name:'Live to Fight Another Day',desc:'Lose 10 matches. Every general does.',goal:10,val:C('losses'),pts:5},
 {id:'comp',cat:'secret',hidden:true,name:'Completionist',desc:'Unlock 40 other achievements.',goal:40,val:S=>Object.keys(S.u).filter(k=>k!=='comp').length,pts:50},
];
export const TOTAL_PTS=ACH.reduce((a,x)=>a+x.pts,0);
export function prog(S,a){const v=Math.min(a.goal,a.val(S)||0);return {v,goal:a.goal,pct:Math.round(v/a.goal*100),done:!!S.u[a.id]};}
// unlock everything that is now met; returns fresh achievements (comp checked last)
export function check(S,now=Date.now()){const fresh=[];for(let pass=0;pass<2;pass++)for(const a of ACH){if(S.u[a.id])continue;if((a.val(S)||0)>=a.goal){S.u[a.id]=now;fresh.push(a);}}return fresh;}
// record a finished match. g={result:'win'|'loss'|'draw',mode,diff,moves,caps,lost,lostQ,mate,theme,fac,team,hour,ms}
export function game(S,g){add(S,'games');const r=g.result;add(S,r==='win'?'wins':r==='loss'?'losses':'draws');
 if(r==='win'){add(S,'streak');S.c.bestStreak=Math.max(n(S,'bestStreak'),n(S,'streak'));}else S.c.streak=0;
 add(S,'gm_'+g.mode);if(r==='win')add(S,'gw_'+g.mode);put(S,'modes',g.team?'team':g.mode);put(S,'themes',g.theme);put(S,'facs',g.fac);
 if(g.mode==='hot')add(S,'hot');if(g.mode==='net')add(S,'net');if(g.team&&r==='win')add(S,'teamWins');
 if(g.moves>=80)add(S,'longGames');S.best.long=Math.max(S.best.long,g.moves|0);
 if(r==='win'){if(g.mate)add(S,'mates');if(g.moves<=20)add(S,'fastWins');if(g.moves<=12)add(S,'fast12');if(!S.best.fast||g.moves<S.best.fast)S.best.fast=g.moves|0;
  if(!g.team&&g.lost===0)add(S,'flawless');if(g.lostQ)add(S,'noQWins');if(g.caps<=3)add(S,'pacifist');if(g.mode==='ai'||g.mode==='campaign'){put(S,'diffWins',g.diff);add(S,'dw_'+g.diff);}}
 if(g.mode==='ai'||g.mode==='campaign')add(S,(r==='win'?'dw_':r==='loss'?'dl_':'dd_')+g.diff,r==='win'?0:1);
 if(g.hour!=null&&g.hour<5)add(S,'night');if(g.ms)add(S,'playMs',Math.min(g.ms,4*3600e3));
 S.hist.push({r:r[0],m:g.mode,d:g.diff,mv:g.moves|0,t:g.theme,ts:g.ts||Date.now()});if(S.hist.length>60)S.hist=S.hist.slice(-60);return check(S);}
export function summary(S){const g=n(S,'games'),w=n(S,'wins'),un=Object.keys(S.u).length;
 return {games:g,wins:w,losses:n(S,'losses'),draws:n(S,'draws'),rate:g?Math.round(w/g*100):0,unlocked:un,total:ACH.length,pts:ACH.filter(a=>S.u[a.id]).reduce((a,x)=>a+x.pts,0),totalPts:TOTAL_PTS};}
