// M18 · Campaign cutscenes: scripted in-engine scenes before and after each operation.
// Pure data + logic (no DOM): build() returns a list of beats {who:'you'|'foe'|'nar', text, react?, shot}.
// Debriefs react to how the operation was played (speed, material, queen, checks, promotion, comeback).
export const VOICE={us:'Col. Hayes',ir:'Gen. Farahani',ru:'Gen. Volkov',cn:'Gen. Zhao',il:'Gen. Adler',uk:'Brig. Ashford',kp:'Gen. Ryang',fr:'Gén. Moreau',tr:'Gen. Aydin',in:'Gen. Rao',sa:'Gen. Al-Rashid',br:'Gen. Cardoso'};
// per-commander personality lines (fictional tournament banter only)
const P={
 us:{hi:['Pull up a chair. Coffee is terrible, the chess is not.','Let\'s keep this friendly. Mostly.'],brag:['Textbook. Somebody frame that.','That is how we do it back at the academy.'],sore:['Alright. You earned that one.','I need a longer coffee break.'],respect:'Good game, partner.'},
 ir:{hi:['Sit. The tea is hot and the board is patient.','I have studied your openings. All of them.'],brag:['As the old masters wrote: patience wins.','The tea is still warm. That was quick.'],sore:['A painful lesson. I will remember it.','Hm. The tea has gone cold.'],respect:'You play with discipline. I respect that.'},
 ru:{hi:['Winter is long. So are my endgames.','Do not expect mercy at this table.'],brag:['Like a tank through snow.','Predictable. Next.'],sore:['Bah. Again, tomorrow.','I underestimated you. Once.'],respect:'Strong game. Very strong.'},
 cn:{hi:['Every move is a stone in a long wall.','I calculated this conversation twelve moves ago.'],brag:['The wall holds.','As calculated.'],sore:['An unexpected line. I will analyse it all night.','The calculation was… incomplete.'],respect:'Precise play. Admirable.'},
 il:{hi:['Fast board, fast hands. Ready?','I improvise. You will hate it.'],brag:['Blink and you miss it.','Improvisation beats preparation.'],sore:['Okay, okay. You were faster.','I rushed it. Classic me.'],respect:'Sharp game. I like sharp.'},
 uk:{hi:['Splendid. A proper match before tea.','Do mind the knights, they bite.'],brag:['Jolly good. Rather routine, though.','Stiff upper lip, old sport.'],sore:['Well. That was not cricket. Brilliant, though.','Bother. Well played.'],respect:'A thoroughly decent game.'},
 kp:{hi:['The parade has been rehearsed. So has this game.','Every medal on this coat was earned at this board.'],brag:['Perfect formation.','Another medal for the collection.'],sore:['The parade is… postponed.','This result will not appear in the bulletin.'],respect:'Disciplined. Almost parade quality.'},
 fr:{hi:['Bonjour. Shall we make this elegant?','I have prepared a little surprise.'],brag:['Magnifique.','Style, my friend. Pure style.'],sore:['Bof. You were better today.','A small tragedy. I will recover.'],respect:'Très bien. A beautiful game.'},
 tr:{hi:['Welcome. The tea is fresh, the board is ready.','Between two worlds, I choose this board.'],brag:['Strong and steady wins.','Pour the tea, it is over.'],sore:['Well played. The tea is on me.','I was too patient. Next time.'],respect:'A strong game, friend.'},
 in:{hi:['Chess began with patient people. Let us be patient.','Namaste. I hope you studied.'],brag:['Chess came home today.','As the old masters taught.'],sore:['A surprising line. I will study it.','Well played. Truly.'],respect:'A beautiful game. Thank you.'},
 sa:{hi:['Welcome, friend. Coffee first, then chess.','The desert teaches patience. Let us see yours.'],brag:['Swift as a falcon.','The sands always shift my way.'],sore:['A worthy win. I salute you.','The wind changed. It happens.'],respect:'A fine game, my friend.'},
 br:{hi:['Olá! Chess on the beach today.','Play with joy, my friend.'],brag:['Golaço!','Too much flair for you.'],sore:['A beautiful win. Parabéns.','Football tomorrow, then.'],respect:'A beautiful game, my friend.'}};
const pick=(a,s)=>a[Math.abs(s|0)%a.length];
// stats: {won,draw,plies,myCap,lostN,lostQ,checks,promo,mate,comeback,fast,fails}
export function analyse(hist,side,won,draw){const me=side,st={won:!!won,draw:!!draw,plies:hist.length,myCap:0,lostN:0,lostQ:false,checks:0,promo:false,mate:false,material:0,low:0};
 const V={p:1,n:3,b:3,r:5,q:9,k:0};let bal=0;
 for(const m of hist){const mine=m.color===me;if(m.captured){if(mine){st.myCap++;bal+=V[m.captured];}else{st.lostN++;bal-=V[m.captured];if(m.captured==='q')st.lostQ=true;}}
  if(mine&&/\+|#/.test(m.san))st.checks++;if(mine&&m.promotion)st.promo=true;if(mine&&/#/.test(m.san))st.mate=true;st.low=Math.min(st.low,bal);}
 st.material=bal;st.comeback=st.won&&st.low<=-3;st.fast=st.won&&st.plies<=50;st.long=st.plies>=100;st.flawless=st.won&&st.lostN<=2;return st;}
// shots: wide · you · foe · board · close (camera rig in game.js knows them)
export function intro(op,{fails=0,prevWon=null,idx=0}={}){const F=P[op.foe],Y=P[op.you],b=[];
 b.push({who:'nar',text:`${op.code} · ${op.brief}`,shot:'wide'});
 b.push({who:'foe',text:pick(F.hi,idx),shot:'foe',react:'cap'});
 if(fails>=2)b.push({who:'foe',text:`Back again? That is attempt number ${fails+1}. I admire stubbornness.`,vo:'Back again? I admire stubbornness.',shot:'foe'});
 else if(fails===1)b.push({who:'foe',text:'You again. I hope you learned something last time.',shot:'foe'});
 if(prevWon&&prevWon.fast)b.push({who:'foe',text:`Word travels fast. ${prevWon.plies>>1} moves last operation? Not today.`,vo:'Word travels fast. That quick, last operation? Not today.',shot:'foe'});
 else if(prevWon&&prevWon.comeback)b.push({who:'foe',text:'I heard you climbed out of a deep hole last time. Do not dig one here.',shot:'foe'});
 else if(prevWon&&prevWon.lostQ)b.push({who:'foe',text:'They say you won without your queen. Try keeping her this time.',shot:'foe'});
 b.push({who:'you',text:op.goal+'. '+pick(['Let\'s get to work.','Board\'s set. Your move, or mine.','Ready when you are.'],idx+fails),shot:'you'});
 b.push({who:'nar',text:'OBJECTIVE · '+op.goal.toUpperCase(),shot:'board'});return b;}
export function debrief(op,st,{next=null,idx=0}={}){const F=P[op.foe],b=[];
 if(st.won){b.push({who:'foe',text:pick(F.sore,idx+st.plies),shot:'foe',react:'wince'});
  if(st.fast)b.push({who:'foe',text:`${(st.plies+1)>>1} move${(st.plies+1)>>1===1?'':'s'}. I barely touched my ${op.foe==='ir'?'tea':'coffee'}.`,vo:`That fast? I barely touched my ${op.foe==='ir'?'tea':'coffee'}.`,shot:'foe',react:'slam'});
  if(st.comeback)b.push({who:'foe',text:'I was winning. I was WINNING. How did you turn that around?',shot:'foe',react:'slam'});
  if(st.lostQ)b.push({who:'you',text:'Lost my queen and still took the field. Not pretty, but it counts.',shot:'you'});
  else if(st.flawless)b.push({who:'foe',text:st.lostN?`You lost only ${st.lostN} piece${st.lostN===1?'':'s'}. Clinical.`:'Not a single piece lost. Clinical.',vo:st.lostN?'You barely lost a piece. Clinical.':'Not a single piece lost. Clinical.',shot:'foe'});
  if(st.promo)b.push({who:'you',text:'That pawn walked all the way. Promotion earned.',shot:'you',react:'win'});
  if(st.long)b.push({who:'foe',text:'A long grind. My back hurts from this chair.',shot:'foe'});
  if(st.checks>=6)b.push({who:'foe',text:`${st.checks} checks. My king needs a holiday.`,vo:'So many checks. My king needs a holiday.',shot:'foe'});
  b.push({who:'foe',text:F.respect,shot:'foe'});
  b.push({who:'you',text:pick(P[op.you].brag,idx),shot:'you',react:'win'});
  b.push({who:'nar',text:next?`OPERATION COMPLETE · ${next.code} UNLOCKED`:'OPERATION COMPLETE · CAMPAIGN CHAPTER CLOSED',shot:'wide'});}
 else if(st.draw){b.push({who:'foe',text:'A draw. Neither of us gets the medal tonight.',shot:'foe'});b.push({who:'you',text:'Next time I break through.',shot:'you'});b.push({who:'nar',text:'OPERATION NOT COMPLETE · A WIN IS REQUIRED',shot:'wide'});}
 else{b.push({who:'foe',text:pick(F.brag,idx+st.plies),shot:'foe',react:'win'});
  if(st.plies<40)b.push({who:'foe',text:'Over before the tea was poured. Practise your openings.',shot:'foe'});
  if(st.lostQ)b.push({who:'foe',text:'Losing the queen early is a habit worth breaking.',shot:'foe'});
  if(st.material>=0)b.push({who:'you',text:'I had the material. I just could not close it.',shot:'you',react:'wince'});
  else b.push({who:'you',text:'Outgunned. I will rethink the plan.',shot:'you',react:'wince'});
  b.push({who:'nar',text:'OPERATION FAILED · RETRY WHEN READY',shot:'wide'});}
 return b;}
export const speaker=(op,who)=>who==='nar'?'':VOICE[who==='you'?op.you:op.foe];

// M35a · voice-over: every beat gets a voice id + spoken text (vo overrides numbered captions; narrator reads plain case)
const nice=t=>t.replace(/\bOP\. /g,'Operation ').replace(/ · /g,'. ').split(/(\s+)/).map(w=>/^[A-Z][A-Z.,'-]+$/.test(w)?w[0]+w.slice(1).toLowerCase():w).join('');
export function voiceKey(op,b){const who=b.who==='nar'?'nar':(b.who==='you'?op.you:op.foe);const t=b.who==='nar'?nice(b.vo||b.text):(b.vo||b.text);return who+'|'+t;}
export function allLines(OPS){const set=new Map();const add=(op,bs)=>bs.forEach(b=>{const k=voiceKey(op,b);if(!set.has(k))set.set(k,{w:k.split('|')[0],t:k.slice(k.indexOf('|')+1)});});
 const base={won:false,draw:false,plies:60,myCap:0,lostN:3,lostQ:false,checks:0,promo:false,mate:false,material:0,low:0,comeback:false,fast:false,long:false,flawless:false};
 const sts=[];for(const won of[true,false])for(const draw of[false,true])for(const fast of[false,true])for(const lostQ of[false,true])for(const fl of[false,true])
  sts.push({...base,won:won&&!draw,draw,fast,lostQ,flawless:fl,lostN:fl?1:3,comeback:fast,promo:fl,long:!fast,checks:fl?7:0,material:lostQ?-2:1,plies:fast?30:110});
 sts.push({...base,flawless:true,won:true,lostN:0});
 for(let i=0;i<OPS.length;i++){const op=OPS[i];for(let idx=0;idx<6;idx++){for(const fails of[0,1,2])for(const pw of[null,{fast:true,plies:40},{comeback:true},{lostQ:true}])add(op,intro(op,{fails,prevWon:pw,idx}));
  for(const st of sts)for(let pl=0;pl<4;pl++)add(op,debrief(op,{...st,plies:st.plies+pl},{next:OPS[i+1]||null,idx}));add(op,debrief(op,sts[0],{next:null,idx}));}}
 return [...set.values()];}
