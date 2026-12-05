// 1.3 Co-op Ops: two players share one side (hot-seat, alternating moves) against the AI. Fictional operations only.
// Boss ops put an ARMORED piece on the board (WarChess 'boss' tag, hp): every hit strips one plate and the attacker
// stays put; only the last hit captures it.
export const COOP_OPS=[
 {id:'dawn',name:'Operation Dawn Tide',brief:'Clear the beach battery. Player 1 has the drone, Player 2 the sniper.',fen:'r1bqk2r/pppp1ppp/2n2n2/4p3/1b2P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 0 1',sp:{c3:{k:'drone'},f1:{k:'sniper',n:2}},lvl:1},
 {id:'reef',name:'Operation Glass Reef',brief:'Their carrier blockades the a-file. Strike it from the air.',fen:'r3k2r/ppp1qppp/2n1bn2/3pp3/3PP3/2NQBN2/PPP2PPP/R3K2R w KQkq - 0 1',sp:{d3:{k:'fighter',n:1},a8:{k:'carrier'}},lvl:2},
 {id:'ember',name:'Operation Ember Wall',brief:'Hold the centre with fortress pawns while the wing works.',fen:'rnbqkbnr/pp3ppp/4p3/2pp4/3P4/4PN2/PPP2PPP/RNBQKB1R w KQkq - 0 1',sp:{d4:{k:'fort',ttl:4},e3:{k:'fort',ttl:4},a1:{k:'carrier'}},lvl:2},
 {id:'ironjaw',name:'BOSS: The Iron Jaw',brief:'An armored queen (3 plates). Hit it three times to bring it down.',fen:'rnb1kbnr/pppp1ppp/8/4p3/4P1q1/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 1',sp:{g4:{k:'boss',hp:3},d1:{k:'fighter',n:2},f1:{k:'sniper',n:2}},lvl:2,boss:true},
 {id:'storm',name:'Operation Long Storm',brief:'Two carriers, one strait. Break through on the kingside.',fen:'r4rk1/ppp2ppp/2n1bn2/3qp3/3P4/2N1BN2/PPPQ1PPP/R4RK1 w - - 0 1',sp:{a1:{k:'carrier'},a8:{k:'carrier'},d2:{k:'fighter',n:1},c3:{k:'drone'}},lvl:3},
 {id:'leviathan',name:'BOSS: Leviathan',brief:'An armored flagship rook (4 plates) with escort. Final op.',fen:'3rk2r/ppp2ppp/2n5/3qp3/8/2N2N2/PPPQ1PPP/R3K2R w KQk - 0 1',sp:{d8:{k:'boss',hp:4},h8:{k:'carrier'},d2:{k:'fighter',n:2},c3:{k:'drone'},f3:{k:'drone'}},lvl:3,boss:true}];
export const seatFor=ply=>Math.floor(ply/2)%2; // white moves alternate P1, P2, P1 ...
export const progress=st=>{try{return JSON.parse(st.getItem('vcs.coop')||'[]');}catch(e){return [];}};
export const record=(st,id)=>{const p=progress(st);if(!p.includes(id)){p.push(id);st.setItem('vcs.coop',JSON.stringify(p));}return p;};
