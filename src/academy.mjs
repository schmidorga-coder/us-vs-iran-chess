// 2.0 Academy: endgame drills against the engine. Pure data + progress logic (no DOM) so it can be tested in node.
export const CATS=[['mates','Basic Mates','Finish a lone king. The engine runs as far as it can.'],['pawns','Pawn Endings','Push a pawn home or stop one. Every tempo counts.'],['rooks','Rook Endings','The two positions every player must know.'],['defence','Defence','Hold the draw against a full-strength attacker.']];
// goal: mate = checkmate the enemy king; promote = make a queen; hold = do not lose for `hold` of your moves (or reach a draw)
export const DRILLS=[
 {id:'q-mate',cat:'mates',name:'Queen Takedown',code:'DRILL 01',fen:'8/8/8/4k3/8/8/8/4K2Q w - - 0 1',side:'w',goal:'mate',par:10,lvl:3,diff:1,
  brief:'A queen and king against a bare king. Box the king in with your queen a knight\u2019s move away, walk your own king up, then deliver mate on the edge.',tip:'Never leave the king only one square to move to while it is not in check: that is stalemate.'},
 {id:'rr-mate',cat:'mates',name:'Rook Ladder',code:'DRILL 02',fen:'8/8/3k4/8/8/8/8/R3K2R w - - 0 1',side:'w',goal:'mate',par:7,lvl:3,diff:1,
  brief:'Two rooks climb the board like a ladder: one rook checks, the other cuts off the next rank. Your king is not needed.',tip:'If the king attacks a rook, swing it to the far side of the board and keep climbing.'},
 {id:'r-mate',cat:'mates',name:'Lone Rook',code:'DRILL 03',fen:'8/8/8/3k4/8/8/8/R3K3 w - - 0 1',side:'w',goal:'mate',par:16,lvl:3,diff:2,
  brief:'One rook and the king. Use the rook to shrink the box around the enemy king and bring your king up to take the opposition.',tip:'Check only when the kings stand face to face; otherwise make a waiting move with the rook.'},
 {id:'bb-mate',cat:'mates',name:'Twin Bishops',code:'DRILL 04',fen:'8/8/8/3k4/8/8/8/2B1KB2 w - - 0 1',side:'w',goal:'mate',par:19,lvl:3,diff:3,
  brief:'Two bishops side by side form a wall the king cannot cross. Drive it into a corner, then mate with the bishops while your king guards.',tip:'Keep the bishops next to each other and your king close behind them.'},
 {id:'bn-mate',cat:'mates',name:'Knight & Bishop',code:'DRILL 05',fen:'8/8/8/3k4/8/8/8/1N2KB2 w - - 0 1',side:'w',goal:'mate',par:33,lvl:3,diff:5,
  brief:'The hardest basic mate. Only a corner of your bishop\u2019s colour works. Push the king to the edge, then march it along the W manoeuvre with the knight.',tip:'Your light-squared bishop needs the a8 or h1 corner.'},
 {id:'kp-win',cat:'pawns',name:'Escort Duty',code:'DRILL 06',fen:'8/8/4k3/8/4K3/8/4P3/8 w - - 0 1',side:'w',goal:'promote',par:12,lvl:4,diff:2,
  brief:'Your king stands two squares in front of its pawn, so the pawn wins whoever has the opposition. Lead with the king and let the pawn follow.',tip:'Keep your king ahead of the pawn. Push the pawn only to win back the opposition.'},
 {id:'breakthrough',cat:'pawns',name:'Breakthrough',code:'DRILL 07',fen:'7k/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1',side:'w',goal:'promote',par:5,lvl:4,diff:3,
  brief:'Three pawns face three pawns and both kings are far away. A pawn sacrifice in the middle tears a hole that one of your pawns runs through.',tip:'Start with the middle pawn: b6!'},
 {id:'lucena',cat:'rooks',name:'Lucena: Build the Bridge',code:'DRILL 08',fen:'1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1',side:'w',goal:'promote',par:12,lvl:4,diff:4,
  brief:'Your pawn is one step from queening but your king is stuck in front of it. Cut the enemy king off further, step out, then build a bridge with your rook on the fourth rank to block the checks.',tip:'Rd1+ first, then Rd4 and walk the king out towards the rook.'},
 {id:'philidor',cat:'defence',name:'Philidor Defence',code:'DRILL 09',fen:'4k3/8/r7/4PK2/8/8/8/6R1 b - - 0 1',side:'b',goal:'hold',hold:25,par:25,lvl:4,diff:4,
  brief:'You defend a rook endgame a pawn down. Keep your rook on the sixth rank so the white king cannot come forward. When the pawn steps to the sixth, drop the rook back and check from behind.',tip:'Stay on the sixth rank until the pawn advances, then give checks from the first rank.'},
 {id:'opp-hold',cat:'defence',name:'Take the Opposition',code:'DRILL 10',fen:'8/4k3/8/8/4K3/4P3/8/8 b - - 0 1',side:'b',goal:'hold',hold:25,par:25,lvl:4,diff:2,
  brief:'King and pawn against your lone king. One accurate king move holds the draw, one careless move loses it. Face the enemy king and keep facing it.',tip:'Ke6! takes the opposition. When the pawn reaches the 7th with check, step into the corner square in front of it.'},
 {id:'q-runner',cat:'defence',name:'Stop the Runner',code:'DRILL 11',fen:'8/8/8/8/8/8/3pk3/K6Q w - - 0 1',side:'w',goal:'mate',par:30,lvl:4,diff:5,
  brief:'An enemy pawn is one step from queening with its king beside it. Check from a distance until the king blocks its own pawn, bring your king one step closer each time, then win the pawn and mate.',tip:'Every time the enemy king stands in front of the pawn you get a free king move.'},
 {id:'rk-cut',cat:'rooks',name:'Cut Off the King',code:'DRILL 12',fen:'8/8/8/8/1k6/7R/4P3/4K3 w - - 0 1',side:'w',goal:'promote',par:10,lvl:4,diff:2,
  brief:'Rook and pawn against a lone king. Use the rook to cut the king off from the pawn along a file, then push the pawn with your king in front.',tip:'Rd3 first: the enemy king can never cross the d-file.'}
];
export const K='usir.academy';
export function load(ls){try{const d=JSON.parse(ls.getItem(K)||'{}');return {res:d.res||{},att:d.att||{},last:d.last||null};}catch(e){return {res:{},att:{},last:null};}}
export function save(ls,d){ls.setItem(K,JSON.stringify(d));}
export function starsFor(dr,moves){if(dr.goal==='hold')return 3;if(moves<=dr.par)return 3;if(moves<=Math.ceil(dr.par*1.5))return 2;return 1;}
export const limitOf=dr=>dr.goal==='hold'?Infinity:dr.par*2+12;
export function record(ls,id,ok,moves){const d=load(ls),dr=DRILLS.find(x=>x.id===id);d.att[id]=(d.att[id]||0)+1;d.last=id;let st=0,fresh=false,better=false;
 if(ok&&dr){st=starsFor(dr,moves);const o=d.res[id];fresh=!o;better=!o||st>o.stars||(st===o.stars&&moves<o.best);d.res[id]={stars:Math.max(st,o?o.stars:0),best:o?Math.min(o.best,moves):moves};}
 save(ls,d);return {stars:st,fresh,better,total:totalStars(d)};}
export const totalStars=d=>Object.values(d.res).reduce((n,r)=>n+(r.stars||0),0);
export const MAXSTARS=DRILLS.length*3;
export const RANKS=[[0,'Cadet'],[6,'Lieutenant'],[12,'Captain'],[20,'Major'],[28,'Colonel'],[MAXSTARS,'Grandmaster General']];
export function rankOf(n){let r=RANKS[0],nx=null;for(let i=0;i<RANKS.length;i++)if(n>=RANKS[i][0]){r=RANKS[i];nx=RANKS[i+1]||null;}return {name:r[1],at:r[0],next:nx&&{name:nx[1],at:nx[0]}};}
export function nextDrill(id){const i=DRILLS.findIndex(x=>x.id===id);return DRILLS[i+1]||null;}
