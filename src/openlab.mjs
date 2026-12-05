// 2.2 Opening Lab: learn and drill twelve main-line openings move by move. Pure data + progress logic (no DOM).
// Each line: moves in SAN from the start position; notes[i] explains move i (shown for the player's own moves).
export const LINES=[
 {id:'italian',side:'w',name:'Italian Game',sub:'Giuoco Pianissimo',diff:1,
  brief:'The oldest open game still played at the top level. White develops quickly, aims the bishop at f7 and builds a slow, solid centre with c3 and d3 before castling.',
  moves:'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1',
  notes:['Take the centre and open lines for the queen and the light-squared bishop.','','Develop with tempo: the knight attacks the e5 pawn.','','The bishop lands on the a2-g8 diagonal, eyeing the weak f7 square.','','Prepare d4 one day and give the bishop a retreat square on c2.','','A quiet, solid centre: no weaknesses and the e4 pawn is defended.','','King to safety. The rook joins the game on f1.','','The rook backs up e4 and prepares Nbd2-f1-g3, the classical regrouping.']},
 {id:'ruy',side:'w',name:'Ruy Lopez',sub:'Closed Main Line',diff:3,
  brief:'The Spanish Game. White puts lasting pressure on the e5 pawn by attacking its defender, the knight on c6. A rich, strategic opening played by every world champion.',
  moves:'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3',
  notes:['Claim the centre.','','Hit the e5 pawn at once.','','Pin down the defender of e5. The threat is not immediate, the pressure is long-term.','','Keep the bishop: it will be strong on the a2-g8 diagonal later.','','Castle first. Taking on e5 is not yet a threat because Black would win the pawn back.','','Defend e4 so that the threat Bxc6 and Nxe5 becomes real.','','Step back to the best diagonal, out of reach of the queenside pawns.','','Make room for the bishop and prepare d4 with a full centre.','','Stop Bg4 pinning the knight. Now d4 comes next with ideal development.']},
 {id:'qgd',side:'w',name:"Queen's Gambit Declined",sub:'Orthodox Defence',diff:2,
  brief:'White offers the c-pawn to pull Black away from the centre. Black declines with e6 and holds d5. White develops with the pin Bg5 and keeps steady pressure.',
  moves:'d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4',
  notes:['Take the centre with the queen\u2019s pawn.','','The gambit: pressure on d5. It is not a real sacrifice, the pawn can always be won back.','','Add a second attacker on d5.','','Pin the knight that defends d5.','','Open the way for the light-squared bishop and protect c4 and d4.','','Natural development. Short castling follows.','','Keep the pin. Giving up the bishop for the knight would ease Black\u2019s game.']},
 {id:'london',side:'w',name:'London System',sub:'Solid Set-up',diff:1,
  brief:'A system rather than a sharp line: the same pieces go to the same squares against almost anything. Bishop to f4 before e3, a pawn triangle on c3, d4 and e3, then calm development.',
  moves:'d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3 O-O Bd3',
  notes:['Queen\u2019s pawn first.','','Bring the dark-squared bishop out before e3 locks it in.','','Now e3 is safe: the bishop is already outside the pawn chain.','','Meet the c5 break by supporting d4. The pawn triangle is rock solid.','','The queen\u2019s knight goes to d2 so it does not block the c-pawn.','','The other knight comes to f3 and guards d4 and e5.','','Keep the bishop. Bxd6 would help Black develop the queen.','','Aim at h7. Castling and a kingside attack with Ne5 follow.']},
 {id:'scotch',side:'w',name:'Scotch Game',sub:'Classical Variation',diff:2,
  brief:'White strikes at the centre straight away with d4 and opens the position. Clear plans and active pieces for both sides, a favourite of Kasparov.',
  moves:'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4',
  notes:['Take the centre.','','Attack e5.','','Break in the centre at once instead of preparing it.','','Recapture. The knight on d4 is centralised and strong.','','Defend the knight with the bishop, offering a trade that would help White.','','The knight on d4 is attacked twice. c3 gives it solid support.','','Develop the last minor piece with tempo on f7. Castling comes next.']},
 {id:'english',side:'w',name:'English Opening',sub:'Reversed Sicilian',diff:2,
  brief:'White plays the Sicilian Defence with an extra move. The bishop on g2 rakes the long diagonal and White fights for the light squares in the centre.',
  moves:'c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6 Nf3 Nc6 O-O',
  notes:['Control d5 from the side instead of occupying the centre.','','Hold the d5 square firmly.','','Prepare the fianchetto: the bishop will live on g2.','','Swap the wing pawn for Black\u2019s centre pawn.','','The bishop hits d5 and b7 down the long diagonal.','','Develop and attack e5.','','King to safety. Plans with a3, b4 and Rb1 against the queenside follow.']},
 {id:'najdorf',side:'b',name:'Sicilian Najdorf',sub:'English Attack set-up',diff:4,
  brief:'Black\u2019s sharpest and most ambitious answer to 1.e4. The famous a6 keeps the white pieces off b5 and prepares e5 or b5. Fischer and Kasparov played it for their whole careers.',
  moves:'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6',
  notes:['','Fight for d4 from the side and create an imbalance.','','Prepare Nf6 without allowing e5.','','Take: Black trades a wing pawn for a centre pawn.','','Develop with tempo on the e4 pawn.','','The Najdorf move. Control b5, keep options of e5 and b5.','','Kick the knight and grab space. d5 becomes a key square.','','Fight for d5 at once with the bishop.']},
 {id:'french',side:'b',name:'French Defence',sub:'Advance Variation',diff:2,
  brief:'Black builds a solid pawn chain and then attacks it at the base. In the Advance line Black piles up on d4 with c5, Nc6 and Qb6.',
  moves:'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4',
  notes:['','Prepare d5 with the support of a pawn.','','Challenge e4 straight away.','','Attack the head of White\u2019s chain at d4.','','Second attacker on d4.','','Third attacker: the queen hits d4 and b2.','','Lock the queenside. White can no longer play b4 cleanly and b3 is a hole.']},
 {id:'caro',side:'b',name:'Caro-Kann Defence',sub:'Classical Variation',diff:2,
  brief:'A rock-solid reply to 1.e4. Black supports d5 with the c-pawn so the light-squared bishop can come out to f5 before e6 is played.',
  moves:'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7',
  notes:['','Prepare d5 while keeping the bishop free.','','Strike the centre.','','Take and give the bishop a free path.','','Develop the problem piece of the French with tempo on the knight.','','Stay on the diagonal. The bishop is safe on g6.','','Make a retreat square for the bishop on h7.','','Develop and control e5 and f6.','','Retreat. The bishop stays on its strong diagonal pointing at White\u2019s queenside.']},
 {id:'kid',side:'b',name:"King's Indian Defence",sub:'Classical Variation',diff:4,
  brief:'Black lets White build a big centre, then hits back with e5. A fighting opening where the two sides often attack on opposite wings.',
  moves:'d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7',
  notes:['','Control e4 and keep options open.','','Prepare the fianchetto.','','The bishop aims down the long diagonal at the centre.','','Hold e5 and keep a flexible pawn structure.','','King to safety before the fight.','','The key break: challenge White\u2019s centre.','','Put more pressure on d4.','','The knight goes to e7 and later f5 or g6 to support the f5 attack.']},
 {id:'slav',side:'b',name:'Slav Defence',sub:'Main Line',diff:3,
  brief:'Black defends d5 with the c-pawn and keeps the light-squared bishop free. In the main line Black takes on c4 and develops the bishop to f5 before e6.',
  moves:'d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4',
  notes:['','Claim the centre.','','Defend d5 without blocking the bishop.','','Natural development.','','Take the pawn now that White cannot easily win it back with e4.','','Out comes the bishop before e6 shuts it in.','','Open the second bishop and support the centre.','','Pin the knight and control e4.']},
 {id:'scandi',side:'b',name:'Scandinavian Defence',sub:'Main Line',diff:1,
  brief:'Black hits e4 on move one and recaptures with the queen. Simple, direct and easy to learn: the queen settles on a5 and the bishop comes to f5.',
  moves:'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bf5 Bc4 e6',
  notes:['','Challenge e4 immediately.','','Win the pawn back at once.','','The queen steps to a5, out of danger and pinning the c3 knight.','','Develop and defend the kingside.','','The bishop gets out before e6.','','A solid wall of pawns. Black is ready to castle.']}
];
LINES.forEach(l=>{l.moves=l.moves.split(' ');});
export const KEY='usir.openlab';
export const clean=s=>String(s).replace(/[+#!?]/g,'');
export const myMoves=l=>l.moves.filter((m,i)=>(i%2===0)===(l.side==='w')).length;
// move-number text: "1.e4 e5 2.Nf3 Nc6"
export function lineText(l,upto){const ms=l.moves.slice(0,upto??l.moves.length);let s='';ms.forEach((m,i)=>{if(i%2===0)s+=(i?' ':'')+(i/2+1)+'.'+m;else s+=' '+m;});return s;}
export const starsFor=mis=>mis===0?3:mis<=2?2:1;
export function load(ls){try{const d=JSON.parse(ls.getItem(KEY)||'{}');return {res:d.res||{},studied:d.studied||{},att:d.att||{}};}catch(e){return {res:{},studied:{},att:{}};}}
export function save(ls,d){try{ls.setItem(KEY,JSON.stringify(d));}catch(e){}}
// record a finished line. mode 'study' marks it studied; 'drill' awards stars (best kept).
export function record(ls,id,mode,mis){const d=load(ls);d.att[id]=(d.att[id]||0)+1;let stars=0,better=false,fresh=false;
 if(mode==='study'){fresh=!d.studied[id];d.studied[id]=true;}
 else{stars=starsFor(mis);const r=d.res[id];fresh=!r;better=!r||stars>r.stars||stars===r.stars&&mis<r.mis;if(better)d.res[id]={stars,mis};}
 save(ls,d);return {stars,better,fresh,total:totalStars(d)};}
export const totalStars=d=>Object.values(d.res).reduce((a,r)=>a+(r.stars||0),0);
export const MAXSTARS=LINES.length*3;
export const nextLine=id=>{const i=LINES.findIndex(l=>l.id===id);return LINES[i+1]||null;};
