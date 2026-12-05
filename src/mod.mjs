// 8.0 Editor Suite: the .usirmod file format (JSON), validation, export/import round-trip and a localStorage mod loader.
// {format:'usirmod',version:1,id,name,author,desc,
//  maps:[{id,name,fen,terrain:{forest:[],river:[],hills:[],mud:[],wx:''},specials:{e2:{k:'fort'},...}}],
//  rules:{lvl:0-4,yf,ef,wx},campaign:{title,missions:[{id,map,title,brief,win,lose}]}}
// Pure: no DOM, no network. Older 'usir-mod' map packs from the map editor are converted on import.
import {Chess} from 'chess.js';
import {SPECIALS} from './warchess.mjs';
export const FORMAT='usirmod',VERSION=1,KEY='usir.mods2',TERR=['forest','river','hills','mud'],WX=['','clear','rain','snow','sand'],
 FACTIONS=['us','ir','ru','cn','il','uk','kp','fr','tr','in','sa','br'],LIMITS={maps:40,missions:40,text:600,name:40};
const SQ=/^[a-h][1-8]$/,ID=/^[a-z0-9][a-z0-9-]{1,39}$/;
export const slug=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40)||'mod';
export const blankMap=(id='map-1',name='New map')=>({id,name,fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',terrain:{forest:[],river:[],hills:[],mud:[],wx:''},specials:{}});
export function blankMod(name='My mod',author='Commander'){return {format:FORMAT,version:VERSION,id:slug(name),name,author,desc:'',maps:[blankMap()],rules:{lvl:1,yf:'us',ef:'ir',wx:''},campaign:{title:name,missions:[]}};}
function fenErr(fen){if(typeof fen!=='string')return 'missing FEN';let c;try{c=new Chess(fen);}catch(e){return 'invalid FEN ('+String(e.message||e).slice(0,60)+')';}
 const b=c.board().flat().filter(Boolean),k=x=>b.filter(p=>p.type==='k'&&p.color===x).length;if(k('w')!==1||k('b')!==1)return 'each side needs exactly one king';
 if(c.isGameOver())return 'position is already over';return null;}
const str=(v,max)=>typeof v==='string'&&v.length<=max;
// returns a list of human-readable errors; empty list = valid
export function validate(m){const E=[],e=s=>E.push(s);
 if(!m||typeof m!=='object'||Array.isArray(m))return ['not a JSON object'];
 if(m.format!==FORMAT)e('format must be "usirmod"');if(m.version!==VERSION)e('unsupported version '+m.version);
 if(!ID.test(m.id||''))e('id must be 2-40 lowercase letters, digits or dashes');
 if(!str(m.name,LIMITS.name)||!m.name.trim())e('name required (max 40)');if(m.author!=null&&!str(m.author,LIMITS.name))e('author too long');if(m.desc!=null&&!str(m.desc,LIMITS.text))e('description too long');
 if(!Array.isArray(m.maps)||!m.maps.length)e('at least one map required');else{if(m.maps.length>LIMITS.maps)e('too many maps');const ids=new Set();
  m.maps.forEach((p,i)=>{const w='map '+(i+1)+(p&&p.name?' "'+p.name+'"':'')+': ';if(!p||typeof p!=='object'){e(w+'not an object');return;}
   if(!ID.test(p.id||''))e(w+'bad id');else if(ids.has(p.id))e(w+'duplicate id '+p.id);else ids.add(p.id);
   if(!str(p.name,LIMITS.name)||!p.name.trim())e(w+'name required');const fe=fenErr(p.fen);if(fe)e(w+fe);
   const T=p.terrain||{},seen=new Map();for(const k of Object.keys(T))if(!TERR.includes(k)&&k!=='wx')e(w+'unknown terrain '+k);
   for(const k of TERR){const L=T[k]||[];if(!Array.isArray(L)){e(w+k+' must be a list');continue;}for(const s of L){if(!SQ.test(s))e(w+'bad square '+s+' in '+k);else if(seen.has(s))e(w+s+' is both '+seen.get(s)+' and '+k);else seen.set(s,k);}}
   if(T.wx!=null&&!WX.includes(T.wx))e(w+'unknown weather '+T.wx);
   if(!fe){const c=new Chess(p.fen);for(const [s,t] of seen)if(t==='river'){const q=c.get(s);if(q&&q.type==='k')e(w+'a king cannot start on a river ('+s+')');}
    for(const [s,o] of Object.entries(p.specials||{})){if(!SQ.test(s)){e(w+'bad special square '+s);continue;}const d=o&&SPECIALS[o.k];if(!d){e(w+'unknown special '+(o&&o.k));continue;}const q=c.get(s);
     if(!q)e(w+'special '+o.k+' on empty square '+s);else if(d.on!=='*'&&q.type!==d.on)e(w+d.name+' must sit on a '+({p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen'})[d.on]+' ('+s+')');}}});}
 const R=m.rules||{};if(R.lvl!=null&&!(Number.isInteger(R.lvl)&&R.lvl>=0&&R.lvl<=4))e('rules: AI level must be 0-4');
 for(const k of ['yf','ef'])if(R[k]!=null&&!FACTIONS.includes(R[k]))e('rules: unknown nation '+R[k]);if(R.wx!=null&&!WX.includes(R.wx))e('rules: unknown weather '+R.wx);
 const C=m.campaign;if(C!=null){if(typeof C!=='object'||!Array.isArray(C.missions))e('campaign.missions must be a list');else{if(C.missions.length>LIMITS.missions)e('too many missions');const mids=new Set(),maps=new Set((m.maps||[]).map(p=>p&&p.id));
  C.missions.forEach((x,i)=>{const w='mission '+(i+1)+': ';if(!x||!ID.test(x.id||''))e(w+'bad id');else if(mids.has(x.id))e(w+'duplicate id');else mids.add(x.id);
   if(!maps.has(x&&x.map))e(w+'unknown map '+(x&&x.map));if(!str(x&&x.title,LIMITS.name)||!x.title.trim())e(w+'title required');for(const k of ['brief','win','lose'])if(x&&x[k]!=null&&!str(x[k],LIMITS.text))e(w+k+' too long');});}}
 return E;}
// canonical form: only known keys, defaults filled, stable order (so export -> import -> export is byte-identical)
export function normalize(m){const R=m.rules||{},C=m.campaign||{};
 return {format:FORMAT,version:VERSION,id:m.id,name:m.name,author:m.author||'',desc:m.desc||'',
  maps:m.maps.map(p=>({id:p.id,name:p.name,fen:p.fen,terrain:{...Object.fromEntries(TERR.map(k=>[k,[...((p.terrain||{})[k]||[])].sort()])),wx:(p.terrain||{}).wx||''},
   specials:Object.fromEntries(Object.entries(p.specials||{}).sort(([a],[b])=>a<b?-1:1).map(([s,o])=>[s,{...o}]))})),
  rules:{lvl:R.lvl??1,yf:R.yf||'us',ef:R.ef||'ir',wx:R.wx||''},
  campaign:{title:C.title||m.name,missions:(C.missions||[]).map(x=>({id:x.id,map:x.map,title:x.title,brief:x.brief||'',win:x.win||'',lose:x.lose||''}))}};}
export function exportMod(m){const E=validate(m);if(E.length)throw new ModError(E);return JSON.stringify(normalize(m),null,1);}
export class ModError extends Error{constructor(list){super(list.slice(0,4).join('; ')+(list.length>4?` (+${list.length-4} more)`:''));this.list=list;}}
export function convertLegacy(o){// 4.x map editor pack {format:'usir-mod',maps:[{id,name,fen}]}
 const maps=(o.maps||[]).map((p,i)=>({id:slug(p.id||p.name||'map-'+(i+1)),name:String(p.name||'Map '+(i+1)).slice(0,40),fen:p.fen,terrain:{forest:[],river:[],hills:[],mud:[],wx:''},specials:{}}));
 return {format:FORMAT,version:VERSION,id:slug(o.id||o.name),name:String(o.name||'Imported pack').slice(0,40),author:String(o.author||'').slice(0,40),desc:String(o.desc||'').slice(0,600),maps,rules:{lvl:1,yf:'us',ef:'ir',wx:''},campaign:{title:o.name||'Imported pack',missions:[]}};}
export function importMod(text){let o;try{o=typeof text==='string'?JSON.parse(text):text;}catch(e){throw new ModError(['not valid JSON']);}
 if(o&&o.format==='usir-mod')o=convertLegacy(o);const E=validate(o);if(E.length)throw new ModError(E);return normalize(o);}
// game-ready specials for WarChess: tags plus the '@t' terrain entry
export function specialsOf(p,rules={}){const sp={};for(const [s,o] of Object.entries(p.specials||{}))sp[s]={...o};const T=p.terrain||{},wx=T.wx||rules.wx||'';
 if(TERR.some(k=>(T[k]||[]).length)||wx)sp['@t']={k:'terrain',forest:[...(T.forest||[])],river:[...(T.river||[])],hills:[...(T.hills||[])],mud:[...(T.mud||[])],wx};return sp;}
// ---- loader ----
export function loadMods(ls){try{const l=JSON.parse(ls.getItem(KEY)||'[]');return Array.isArray(l)?l.filter(x=>!validate(x.mod).length):[];}catch{return [];}}
const saveMods=(ls,l)=>ls.setItem(KEY,JSON.stringify(l));
export function install(ls,mod){const m=importMod(mod);const l=loadMods(ls).filter(x=>x.mod.id!==m.id);l.unshift({mod:m,on:true,at:Date.now()});saveMods(ls,l);return m;}
export function uninstall(ls,id){saveMods(ls,loadMods(ls).filter(x=>x.mod.id!==id));ls.removeItem(KEY+'.p.'+id);}
export function setOn(ls,id,on){const l=loadMods(ls);const x=l.find(x=>x.mod.id===id);if(x){x.on=!!on;saveMods(ls,l);}}
export const enabled=ls=>loadMods(ls).filter(x=>x.on).map(x=>x.mod);
// campaign progress: missions are played in order; winning unlocks the next
export function progress(ls,id){try{return JSON.parse(ls.getItem(KEY+'.p.'+id))||{done:[]};}catch{return {done:[]};}}
export function nextMission(m,P){return m.campaign.missions.find(x=>!P.done.includes(x.id))||null;}
export function markWin(ls,m,mid){const P=progress(ls,m.id);if(!P.done.includes(mid))P.done.push(mid);ls.setItem(KEY+'.p.'+m.id,JSON.stringify(P));return {P,next:nextMission(m,P),finished:!nextMission(m,P)};}
