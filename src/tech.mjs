// 1.4 Arsenal: tech tree. Tech points (TP) come from wins (co-op op +2, boss +3, any other win +1).
// Unlocked tech upgrades the special units placed in Co-op Ops and adds new ones (artillery, special forces, drone swarm).
export const TECH=[
 {id:'optics',name:'Long Optics',cost:2,req:[],desc:'Snipers carry one extra shot.'},
 {id:'afterburn',name:'Afterburners',cost:3,req:[],desc:'Fighter wings carry one extra strike.'},
 {id:'concrete',name:'Reinforced Concrete',cost:2,req:[],desc:'Fortress pawns hold two moves longer.'},
 {id:'artillery',name:'Field Artillery',cost:3,req:['concrete'],desc:'Your king-side rook gets an artillery salvo in Co-op Ops.'},
 {id:'sf',name:'Special Forces',cost:3,req:['optics'],desc:'Your e- and d-pawns become special forces that can sidestep.'},
 {id:'swarm',name:'Drone Swarm',cost:4,req:['afterburn'],desc:'Your other knight also becomes a drone.'},
 {id:'logistics',name:'Logistics',cost:4,req:['artillery','sf'],desc:'Artillery gets a second salvo and you start each op with a fourth tactics card.'}];
const K='vcs.tech';
export const load=st=>{try{return {tp:0,own:[],...JSON.parse(st.getItem(K)||'{}')};}catch(e){return {tp:0,own:[]};}};
export const save=(st,s)=>st.setItem(K,JSON.stringify(s));
export const can=(s,id)=>{const t=TECH.find(x=>x.id===id);return !!t&&!s.own.includes(id)&&s.tp>=t.cost&&t.req.every(r=>s.own.includes(r));};
export function unlock(st,id){const s=load(st);if(!can(s,id))return false;s.tp-=TECH.find(x=>x.id===id).cost;s.own.push(id);save(st,s);return s;}
export function earn(st,n){const s=load(st);s.tp+=n;save(st,s);return s;}
// apply owned tech to a co-op op's specials for White (side 'w'); fen decides which squares hold pieces
export function apply(sp,own,get){const o=JSON.parse(JSON.stringify(sp)),has=id=>own.includes(id);
 for(const s in o){const t=o[s],p=get(s);if(!p||p.color!=='w')continue;if(t.k==='sniper'&&has('optics'))t.n=(t.n??2)+1;if(t.k==='fighter'&&has('afterburn'))t.n=(t.n??1)+1;if(t.k==='fort'&&has('concrete'))t.ttl=(t.ttl??3)+2;}
 const free=s=>!o[s]&&get(s)?.color==='w';
 if(has('artillery'))for(const s of ['h1','f1','a1','d1','e1'])if(free(s)&&get(s).type==='r'){o[s]={k:'artillery',n:has('logistics')?2:1};break;}
 if(has('sf'))for(const s of ['e2','d2','e3','d3','e4','d4'])if(free(s)&&get(s).type==='p'){o[s]={k:'sf'};}
 if(has('swarm'))for(const s of ['g1','f3','b1','c3','e2','d2','h3'])if(free(s)&&get(s).type==='n'){o[s]={k:'drone'};break;}
 return o;}
