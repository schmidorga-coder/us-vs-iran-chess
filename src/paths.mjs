// 6.4 Commander Paths: three skill trees of eight nodes, bought with banked XP.
// Spending XP never lowers your Commander Level: bank = total XP - XP spent on nodes.
// Node 1 and node 8 of each path unlock an active ability; nodes 2-7 are passive XP perks.
// One ability is equipped at a time and may be used once per match.
export const KEY='usir.paths';
export const ABIL={
 insight:{name:'Battle Insight',desc:'Intel marks the best move for you this turn'},
 overwatch:{name:'Overwatch',desc:'Intel marks the best move on your next three turns',turns:3},
 retreat:{name:'Tactical Retreat',desc:'Take back your last move'},
 iron:{name:'Iron Line',desc:'Take back your last two moves',back:2},
 flare:{name:'Recon Flare',desc:'Light up the board for one turn: reveal hidden squares in Fog of War, mark your pieces under attack everywhere else'},
 satellite:{name:'Satellite Uplink',desc:'Recon Flare that lasts three turns',turns:3},
};
const P=(id,name,desc,kind,a1,a8,perk)=>({id,name,desc,kind,nodes:Array.from({length:8},(_,i)=>i===0?{id:id+1,n:1,cost:80,abil:a1,name:ABIL[a1].name,desc:ABIL[a1].desc}:i===7?{id:id+8,n:8,cost:640,abil:a8,name:ABIL[a8].name,desc:ABIL[a8].desc}:{id:id+(i+1),n:i+1,cost:80*(i+1),perk:.04,name:perk[0]+' '+['I','II','III','IV','V','VI'][i-1],desc:perk[1]})});
export const PATHS=[
 P('strike','Strike','Aggressive doctrine: see the winning blow','win','insight','overwatch',['Spoils of War','+4% XP from wins']),
 P('shield','Shield','Defensive doctrine: survive your mistakes','hold','retreat','iron',['Hard Lessons','+4% XP from draws and losses']),
 P('recon','Recon','Intelligence doctrine: know where the enemy is','all','flare','satellite',['Field Reports','+4% XP from every match']),
];
export const NODES=PATHS.flatMap(p=>p.nodes.map(n=>({...n,path:p.id})));
const LS=()=>{try{return globalThis.localStorage||null;}catch(e){return null;}};
export function load(st=LS()){let o={};try{o=JSON.parse(st&&st.getItem(KEY)||'{}')||{};}catch(e){}return {spent:+o.spent||0,own:Array.isArray(o.own)?o.own.filter(i=>NODES.some(n=>n.id===i)):[],eq:o.eq&&ABIL[o.eq]?o.eq:null};}
export function save(s,st=LS()){if(st)try{st.setItem(KEY,JSON.stringify(s));}catch(e){}return s;}
export const bank=(xp,s)=>Math.max(0,(+xp||0)-s.spent);
export function can(xp,s,id){const n=NODES.find(n=>n.id===id);if(!n||s.own.includes(id))return false;if(n.n>1&&!s.own.includes(n.path+(n.n-1)))return false;return bank(xp,s)>=n.cost;}
export function buy(xp,id,st=LS()){const s=load(st);if(!can(xp,s,id))return false;const n=NODES.find(n=>n.id===id);s.spent+=n.cost;s.own.push(id);if(n.abil&&!s.eq)s.eq=n.abil;return save(s,st);}
export function owned(s){return NODES.filter(n=>n.abil&&s.own.includes(n.id)).map(n=>n.abil);}
export function equip(ab,st=LS()){const s=load(st);if(!owned(s).includes(ab))return false;s.eq=ab;return save(s,st);}
export function respec(st=LS()){const s=load(st);return save({spent:0,own:[],eq:null},st);}
// XP bonus for a finished match, as a fraction (0.12 = +12%)
export function bonus(result,s=load()){let b=0;for(const p of PATHS){const k=p.nodes.filter(n=>n.perk&&s.own.includes(n.id)).length*.04;if(p.kind==='all'||(p.kind==='win'&&result==='win')||(p.kind==='hold'&&result!=='win'))b+=k;}return Math.round(b*100)/100;}
// per-match ability state: one use per match
export function match(ab){return {ab,used:false,left:0};}
export function use(m){if(!m||!m.ab||m.used)return false;m.used=true;m.left=ABIL[m.ab].turns||1;return true;}
