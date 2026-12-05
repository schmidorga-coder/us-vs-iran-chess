// Story campaign "The Black Square": a fictional war-game tournament. All places, events and plots are invented.
// Node types: scene {bg, lines:[{w,t,m?}], next} · choice {prompt, opts:[{t, set?, next}]} · battle {op, win, lose} · end {title, text, rank}
// next may be a string or a list of {if:'flag'|'!flag', to} rules; the first rule that matches wins (a rule without `if` always matches).
export const CAST={nar:{name:'Narrator'},us:{name:'Col. Hayes'},ir:{name:'Gen. Farahani'},ru:{name:'Gen. Volkov'},cn:{name:'Gen. Zhao'},aide:{name:'Lt. Reyes'}};
export const CHAPTERS=[{n:1,title:'The Invitation',at:'c1'},{n:2,title:'Old Rivals',at:'c2'},{n:3,title:'The Black Square',at:'c3'},{n:4,title:'Endgame',at:'c4'}];
export const NODES={
 c1:{t:'scene',ch:1,bg:'dusk',lines:[
  {w:'nar',t:'Every ten years, four powers send their best commanders to a neutral desert academy for the Mirage Cup.'},
  {w:'nar',t:'Here, disputes are not settled with armies. They are settled at the board.'},
  {w:'aide',t:'Colonel, the shuttle lands in ten. The other delegations are already inside.'},
  {w:'us',t:'Good. Let them get comfortable. I prefer my opponents relaxed.',m:'smug'}],next:'c1b'},
 c1b:{t:'scene',ch:1,bg:'hall',lines:[
  {w:'ir',t:'Colonel Hayes. They tell me you have been practising.',m:'calm'},
  {w:'us',t:'Every night, General. Mostly against my toaster. It wins.'},
  {w:'ir',t:'Then you will feel at home. The opening match is ours. Shall we?',m:'calm'}],next:'b1'},
 b1:{t:'battle',ch:1,op:{title:'Opening Match',foe:'ir',side:'w',lvl:1},win:'c1w',lose:'c1l'},
 c1w:{t:'scene',ch:1,bg:'hall',lines:[{w:'ir',t:'Well played. You did not learn that from a toaster.',m:'sad'},{w:'aide',t:'Sir, something is off. The scoreboard logged a different result for the second table.'}],next:'c1c',set:{won1:1}},
 c1l:{t:'scene',ch:1,bg:'hall',lines:[{w:'ir',t:'Patience pays, Colonel. Perhaps next time.',m:'smug'},{w:'aide',t:'Sir, something is off. The scoreboard logged a different result for the second table.'}],next:'c1c'},
 c1c:{t:'choice',ch:1,prompt:'Someone is tampering with the tournament scoreboard. Who do you ask for help?',opts:[
  {t:'Farahani. He is proud, but he values a fair game.',set:{allyIR:1},next:'c2'},
  {t:'Volkov. Loud, but he hates cheats more than he hates losing.',set:{allyRU:1},next:'c2'}]},
 c2:{t:'scene',ch:2,bg:'tent',lines:[
  {w:'nar',t:'Night falls over the academy. In the officers\' tent, an old rivalry is waiting.'},
  {w:'ru',t:'Hayes! You come to my tent at midnight. Either you want tea, or you want trouble.',m:'smug'},
  {w:'us',t:'Both, General. Someone is rewriting the results.'}],next:[{if:'allyRU',to:'c2ru'},{to:'c2ir'}]},
 c2ru:{t:'scene',ch:2,bg:'tent',lines:[{w:'ru',t:'A cheat? In my tournament? Then we find him. But first, you prove you are worth trusting. One game. Blitz.',m:'angry'}],next:'b2'},
 c2ir:{t:'scene',ch:2,bg:'tent',lines:[{w:'ir',t:'I will help you, Colonel. But Volkov thinks you are the cheat. He wants a game to settle it.',m:'calm'},{w:'ru',t:'Sit. Play. If you are honest, your chess will say so.',m:'angry'}],next:'b2'},
 b2:{t:'battle',ch:2,op:{title:'Midnight Blitz',foe:'ru',side:'b',lvl:2},win:'c2w',lose:'c2l'},
 c2w:{t:'scene',ch:2,bg:'tent',set:{won2:1},lines:[{w:'ru',t:'Bah! Fine. Nobody who plays like that needs to cheat.',m:'sad'},{w:'ru',t:'I saw a man in the server room. Glasses. Very tidy.'}],next:'c3'},
 c2l:{t:'scene',ch:2,bg:'tent',lines:[{w:'ru',t:'Hah! You lose like an honest man. Very well, I will tell you.',m:'smug'},{w:'ru',t:'I saw a man in the server room. Glasses. Very tidy.'}],next:'c3'},
 c3:{t:'scene',ch:3,bg:'server',lines:[
  {w:'nar',t:'Beneath the academy, the tournament computer hums. On its screen, a single black square blinks.'},
  {w:'cn',t:'Colonel. I wondered who would come first.',m:'calm'},
  {w:'us',t:'Zhao. Were you the one changing the results?'},
  {w:'cn',t:'No. I was the one trying to stop it. Someone planted a program here. It calls itself the Black Square.',m:'calm'}],next:'c3c'},
 c3c:{t:'choice',ch:3,prompt:'Zhao says he is hunting the program too. Do you believe him?',opts:[
  {t:'Trust Zhao. Work together to shut the program down.',set:{trustCN:1},next:'c3t'},
  {t:'Accuse Zhao. Make him prove it at the board.',set:{accuseCN:1},next:'c3a'}]},
 c3t:{t:'scene',ch:3,bg:'server',lines:[{w:'cn',t:'A wise choice. The program only listens to chess. We must beat it at its own game.',m:'smug'},{w:'aide',t:'It\'s opening a board on the main screen. It has drones, sir.'}],next:'b3'},
 c3a:{t:'scene',ch:3,bg:'server',lines:[{w:'cn',t:'Suspicion is efficient. Very well. Beat me, and I will show you the code.',m:'angry'}],next:'b3a'},
 b3:{t:'battle',ch:3,op:{title:'The Black Square',foe:'cn',side:'w',lvl:2,specials:{b1:{k:'drone'},g8:{k:'sniper',n:2}}},win:'c3w',lose:'c3l'},
 b3a:{t:'battle',ch:3,op:{title:'Trial by Board',foe:'cn',side:'w',lvl:3},win:'c3w',lose:'c3l'},
 c3w:{t:'scene',ch:3,bg:'server',set:{won3:1},lines:[{w:'cn',t:'The square is fading. But it copied itself to the final table. The championship match.',m:'calm'}],next:'c4'},
 c3l:{t:'scene',ch:3,bg:'server',lines:[{w:'cn',t:'It escaped. It copied itself to the final table. The championship match.',m:'sad'}],next:'c4'},
 c4:{t:'scene',ch:4,bg:'arena',lines:[
  {w:'nar',t:'The final of the Mirage Cup. The whole academy is watching.'},
  {w:'aide',t:'Colonel, the board is live. Whatever happens here, the program wins or loses with it.'},
  {w:'us',t:'Then let\'s give it a game it won\'t forget.',m:'smug'}],next:[{if:'allyIR',to:'c4ir'},{to:'c4ru'}]},
 c4ir:{t:'scene',ch:4,bg:'arena',lines:[{w:'ir',t:'I will stand at your side, Colonel. Every move is a story. Make this one end well.',m:'calm'}],next:'b4'},
 c4ru:{t:'scene',ch:4,bg:'arena',lines:[{w:'ru',t:'Hayes! I am in your corner. If you lose, I never speak to you again. Go!',m:'smug'}],next:'b4'},
 b4:{t:'battle',ch:4,op:{title:'The Final',foe:'ir',side:'w',lvl:3,fen:'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4'},win:'e',lose:'eL'},
 e:{t:'scene',ch:4,bg:'arena',lines:[{w:'nar',t:'The black square flickers once, and goes dark.'}],next:[{if:'trustCN',to:'eT'},{to:'eA'}]},
 eT:{t:'end',ch:4,title:'Four Commanders',rank:'gold',text:'You trusted the right people. The four delegations shut down the Black Square together, and the Mirage Cup ends with a handshake at every table.'},
 eA:{t:'end',ch:4,title:'The Lone Champion',rank:'silver',text:'You won the final and the program fell silent. Zhao never quite forgave the accusation, but the trophy is yours.'},
 eL:{t:'end',ch:4,title:'An Honest Defeat',rank:'bronze',text:'You lost the final, but the match was clean. The Black Square found nothing to rewrite, and faded with the morning sun.'}};
export function rule(next,flags){if(typeof next==='string')return next;for(const r of next){if(!r.if)return r.to;const neg=r.if[0]==='!',f=neg?r.if.slice(1):r.if;if(!!flags[f]!==neg)return r.to;}return null;}
export function newStory(){return {at:'c1',flags:{},path:['c1'],v:1};}
export function node(s){return NODES[s.at];}
function go(s,id){const n=NODES[id];if(!n)throw new Error('missing node '+id);if(n.set)Object.assign(s.flags,n.set);s.at=id;s.path.push(id);return s;}
// advance past a scene, choose option i, or report a battle result ('win'|'loss'|'draw' — a draw counts as a loss)
export function advance(s,arg){const n=node(s);
 if(n.t==='scene')return go(s,rule(n.next,s.flags));
 if(n.t==='choice'){const o=n.opts[arg];if(!o)throw new Error('bad option');Object.assign(s.flags,o.set||{});return go(s,o.next);}
 if(n.t==='battle')return go(s,arg==='win'?n.win:n.lose);
 return s;}
export function chapterOf(s){return node(s).ch;}
// every line a voice needs, for the generator
export function allLines(){const o=[];for(const n of Object.values(NODES))for(const l of n.lines||[])o.push(l);return o;}
export function validate(){const err=[];for(const [id,n] of Object.entries(NODES)){const tg=[];if(n.t==='scene')tg.push(...(typeof n.next==='string'?[n.next]:n.next.map(r=>r.to)));if(n.t==='choice')tg.push(...n.opts.map(o=>o.next));if(n.t==='battle')tg.push(n.win,n.lose);for(const t of tg)if(!NODES[t])err.push(id+'->'+t);for(const l of n.lines||[])if(!CAST[l.w])err.push(id+' cast '+l.w);}return err;}
