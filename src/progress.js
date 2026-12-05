// Commander progression: XP, levels, unlocks (board themes, piece skins, outfits, voice packs). Saved in localStorage.
export const KEY='usir.prog';
const LS=()=>{try{return globalThis.localStorage||null;}catch(e){return null;}};
export const STARTER_THEMES=['desert','classic','urban','arctic','jungle'];
export const UNLOCKS=[
 {lvl:2,kind:'outfit',id:'dress',name:'Dress Whites',desc:'Parade uniform for your commander'},
 {lvl:2,kind:'theme',id:'carrier',name:'Naval: Carrier Deck',desc:'Fight on a flight deck at sea'},
 {lvl:3,kind:'skin',id:'gold',name:'Gold Trim',desc:'Polished gold-tinted pieces'},
 {lvl:3,kind:'voice',id:'vpA',name:'Victory Cries',desc:'New capture and victory lines'},
 {lvl:4,kind:'theme',id:'nightops',name:'Night Ops',desc:'Moonlit base under floodlights'},
 {lvl:5,kind:'outfit',id:'camo',name:'Desert Camo',desc:'Sand-pattern field kit'},
 {lvl:5,kind:'theme',id:'moon',name:'Lunar Base',desc:'Low gravity, high stakes'},
 {lvl:6,kind:'skin',id:'chrome',name:'Chrome',desc:'Mirror-finish pieces'},
 {lvl:6,kind:'voice',id:'vpB',name:'Trash Talk',desc:'New idle taunts'},
 {lvl:7,kind:'theme',id:'volcano',name:'Volcano',desc:'Lava-lit arena'},
 {lvl:7,kind:'theme',id:'mars',name:'Mars',desc:'Red planet outpost'},
 {lvl:8,kind:'outfit',id:'stealth',name:'Night Black',desc:'Black stealth fatigues'},
 {lvl:8,kind:'theme',id:'cyber',name:'Cyber Grid',desc:'Neon simulation board'},
 {lvl:9,kind:'skin',id:'obsidian',name:'Obsidian',desc:'Dark glassy pieces'},
 {lvl:9,kind:'theme',id:'sakura',name:'Sakura',desc:'Cherry-blossom garden'},
 {lvl:10,kind:'theme',id:'snowglobe',name:'Snow Globe',desc:'A tiny winter world'},
 {lvl:10,kind:'theme',id:'skyisland',name:'Sky Island',desc:'Floating fortress'},
 {lvl:10,kind:'skin',id:'neon',name:'Neon',desc:'Glowing pieces'},
];
export const DEFAULTS={skin:'std',outfit:'field',voice:[]};
export const need=l=>150+l*100;           // XP to go from level l to l+1
export const MAXLVL=20;
export function levelOf(xp){let l=1,r=xp;while(l<MAXLVL&&r>=need(l)){r-=need(l);l++;}return {lvl:l,into:r,next:l<MAXLVL?need(l):0};}
export function load(){const s=LS();let o=null;try{o=JSON.parse(s&&s.getItem(KEY)||'null');}catch(e){}o=o&&typeof o==='object'?o:{};
 return {xp:+o.xp||0,games:+o.games||0,wins:+o.wins||0,eq:{...DEFAULTS,...(o.eq||{}),voice:Array.isArray(o.eq&&o.eq.voice)?o.eq.voice:[]}};}
export function save(p){const s=LS();if(s)try{s.setItem(KEY,JSON.stringify(p));}catch(e){}return p;}
export function unlocked(u,p=load()){if(u.kind==='theme'&&STARTER_THEMES.includes(u.id))return true;return levelOf(p.xp).lvl>=u.lvl;}
export function themeLocked(id,p=load()){if(id==='random'||STARTER_THEMES.includes(id))return false;const u=UNLOCKS.find(u=>u.kind==='theme'&&u.id===id);return u?!unlocked(u,p):false;}
export function themeLevel(id){const u=UNLOCKS.find(u=>u.kind==='theme'&&u.id===id);return u?u.lvl:1;}
// res: {result:'win'|'loss'|'draw', caps, moves, diff(1-5), mode:'ai'|'hot'|'team'|'campaign'|'net'}
export function xpFor(res){const base={win:120,draw:60,loss:35}[res.result]||35;const d=Math.max(1,Math.min(5,res.diff||2));
 const m=res.mode==='hot'?.5:res.mode==='campaign'?1.25:res.mode==='net'?1.2:1;
 return Math.round((base*(.7+d*.15)+Math.min(20,res.caps||0)*4+Math.min(60,res.moves||0)*.5)*m*(1+(+res.bonus||0)));}
export function award(res,p=load()){const before=levelOf(p.xp).lvl,gain=xpFor(res);p.xp+=gain;p.games++;if(res.result==='win')p.wins++;
 const after=levelOf(p.xp).lvl;const fresh=UNLOCKS.filter(u=>u.lvl>before&&u.lvl<=after&&!(u.kind==='theme'&&STARTER_THEMES.includes(u.id)));save(p);
 return {gain,before,after,fresh,p,lv:levelOf(p.xp)};}
export function equip(kind,id,p=load()){const u=UNLOCKS.find(u=>u.kind===kind&&u.id===id);const base={skin:'std',outfit:'field'}[kind];
 if(id!==base&&(!u||!unlocked(u,p)))return false;
 if(kind==='voice'){const v=new Set(p.eq.voice);v.has(id)?v.delete(id):v.add(id);p.eq.voice=[...v];}else p.eq[kind]=id;save(p);return true;}
export const OUTFITS={field:null,
 dress:{jk:0xe9e6dc,jk2:0xc9c4b6,tr:0x2a2a30,hatC:0xe9e6dc,band:0x1a1a1a},
 camo:{jk:0xc2a878,jk2:0x9c845a,tr:0xb39a6c,hatC:0xc2a878,band:0x8a7550},
 stealth:{jk:0x2a2d33,jk2:0x17191c,tr:0x1d1f22,hatC:0x2a2d33,band:0x111214}};
export const SKINS={std:null,gold:{color:0xffd27a,metalness:.55,roughness:.35},chrome:{color:0xe4ebf2,metalness:.85,roughness:.18},
 obsidian:{color:0x5a5866,metalness:.35,roughness:.25},neon:{color:0xb8f4ff,emissive:0x1a6a88,roughness:.5}};
// Commander overrides for Commanders' opt.look hook
export function look(F,p=load()){const o={...(OUTFITS[p.eq.outfit]||{})};const L={};
 for(const v of p.eq.voice){if(!F.lines[v])continue;if(v==='vpA'){L.cap=[...F.lines.cap,...F.lines.vpA];L.win=[...F.lines.win,...F.lines.vpA];}if(v==='vpB')L.idle=[...F.lines.idle,...F.lines.vpB];}
 if(Object.keys(L).length)o.lines=L;return Object.keys(o).length?o:null;}
export function reset(){const s=LS();if(s)s.removeItem(KEY);}
