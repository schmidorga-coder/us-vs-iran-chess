// 2.9.0 Classic Games: famous master games for study and Guess the Move. Movetext is plain SAN; notes are keyed by
// move number + side ("10w" = White's 10th move) and appear when that move is on the board.
export const GAMES=[
{id:'opera',name:'The Opera Game',w:'Paul Morphy',b:'Duke of Brunswick & Count Isouard',where:'Paris Opera',year:1858,res:'1-0',side:'w',
 story:'Played in a box at the Paris Opera during a performance of The Barber of Seville. Morphy develops with tempo, sacrifices material to open lines and finishes with one of the most famous mates in chess history.',
 pgn:'1.e4 e5 2.Nf3 d6 3.d4 Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 Nf6 7.Qb3 Qe7 8.Nc3 c6 9.Bg5 b5 10.Nxb5 cxb5 11.Bxb5+ Nbd7 12.O-O-O Rd8 13.Rxd7 Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7 16.Qb8+ Nxb8 17.Rd8#',
 notes:{'3b':'Pinning the knight looks active, but giving up the bishop will hand Morphy a lead in development.','7w':'A double attack on f7 and b7: the queen and bishop work together.','10w':'Morphy gives up a knight to rip open the b-file and the a4–e8 diagonal.','12w':'Castling long brings the rook straight to the open d-file.','16w':'The queen sacrifice: the knight must take, and the d8 square opens for the rook.','17w':'Checkmate with the last two pieces — a perfect miniature.'}},
{id:'immortal',name:'The Immortal Game',w:'Adolf Anderssen',b:'Lionel Kieseritzky',where:'London',year:1851,res:'1-0',side:'w',
 story:'A friendly game played during the first international tournament. Anderssen gives away a bishop, both rooks and finally his queen, then mates with his three remaining minor pieces.',
 pgn:'1.e4 e5 2.f4 exf4 3.Bc4 Qh4+ 4.Kf1 b5 5.Bxb5 Nf6 6.Nf3 Qh6 7.d3 Nh5 8.Nh4 Qg5 9.Nf5 c6 10.g4 Nf6 11.Rg1 cxb5 12.h4 Qg6 13.h5 Qg5 14.Qf3 Ng8 15.Bxf4 Qf6 16.Nc3 Bc5 17.Nd5 Qxb2 18.Bd6 Bxg1 19.e5 Qxa1+ 20.Ke2 Na6 21.Nxg7+ Kd8 22.Qf6+ Nxf6 23.Be7#',
 notes:{'2w':'The King\'s Gambit: a pawn is offered for fast development and an open f-file.','11w':'Anderssen leaves the bishop hanging and keeps attacking.','18w':'Both rooks are offered at once — Black takes them, and pays for it.','22w':'The queen sacrifice that forces mate.','23w':'Mate by bishop, with both knights covering every escape square.'}},
{id:'evergreen',name:'The Evergreen Game',w:'Adolf Anderssen',b:'Jean Dufresne',where:'Berlin',year:1852,res:'1-0',side:'w',
 story:'An Evans Gambit full of open lines. Black builds a dangerous attack of his own, but Anderssen strikes first with a rook sacrifice and a forced mate with bishops.',
 pgn:'1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O d3 8.Qb3 Qf6 9.e5 Qg6 10.Re1 Nge7 11.Ba3 b5 12.Qxb5 Rb8 13.Qa4 Bb6 14.Nbd2 Bb7 15.Ne4 Qf5 16.Bxd3 Qh5 17.Nf6+ gxf6 18.exf6 Rg8 19.Rad1 Qxf3 20.Rxe7+ Nxe7 21.Qxd7+ Kxd7 22.Bf5+ Ke8 23.Bd7+ Kf8 24.Bxe7#',
 notes:{'4w':'The Evans Gambit: a pawn for a big centre and quick development.','17w':'A knight sacrifice that opens the g-file and the e-file.','19w':'A quiet move in the middle of the storm — every white piece joins in.','21w':'The queen sacrifice: the king is dragged into a bishop crossfire.','24w':'Double bishop mate. The game has been called "evergreen" ever since.'}},
{id:'century',name:'The Game of the Century',w:'Donald Byrne',b:'Robert James Fischer',where:'New York',year:1956,res:'0-1',side:'b',
 story:'Thirteen-year-old Bobby Fischer gives up his queen for a whirlwind of rook, bishops and knight, then hunts the white king across the board.',
 pgn:'1.Nf3 Nf6 2.c4 g6 3.Nc3 Bg7 4.d4 O-O 5.Bf4 d5 6.Qb3 dxc4 7.Qxc4 c6 8.e4 Nbd7 9.Rd1 Nb6 10.Qc5 Bg4 11.Bg5 Na4 12.Qa3 Nxc3 13.bxc3 Nxe4 14.Bxe7 Qb6 15.Bc4 Nxc3 16.Bc5 Rfe8+ 17.Kf1 Be6 18.Bxb6 Bxc4+ 19.Kg1 Ne2+ 20.Kf1 Nxd4+ 21.Kg1 Ne2+ 22.Kf1 Nc3+ 23.Kg1 axb6 24.Qb4 Ra4 25.Qxb6 Nxd1 26.h3 Rxa2 27.Kh2 Nxf2 28.Re1 Rxe1 29.Qd8+ Bf8 30.Nxe1 Bd5 31.Nf3 Ne4 32.Qb8 b5 33.h4 h5 34.Ne5 Kg7 35.Kg1 Bc5+ 36.Kf1 Ng3+ 37.Ke1 Bb4+ 38.Kd1 Bb3+ 39.Kc1 Ne2+ 40.Kb1 Nc3+ 41.Kc1 Rc2#',
 notes:{'11b':'A stunning knight leap: if the queen takes it, Black grabs the e4 pawn with a crushing attack.','17b':'The famous queen sacrifice — Fischer leaves his queen to be taken.','18b':'A windmill of discovered checks begins.','25b':'Black now has rook, two bishops and knight for the queen.','41b':'The hunt ends with mate on c2.'}},
{id:'kasparov',name:'Kasparov\'s Immortal',w:'Garry Kasparov',b:'Veselin Topalov',where:'Wijk aan Zee',year:1999,res:'1-0',side:'w',
 story:'A modern classic. Kasparov gives up a rook to drag the black king out of its castle, and it is chased all the way to the first rank.',
 pgn:'1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Be3 Bg7 5.Qd2 c6 6.f3 b5 7.Nge2 Nbd7 8.Bh6 Bxh6 9.Qxh6 Bb7 10.a3 e5 11.O-O-O Qe7 12.Kb1 a6 13.Nc1 O-O-O 14.Nb3 exd4 15.Rxd4 c5 16.Rd1 Nb6 17.g3 Kb8 18.Na5 Ba8 19.Bh3 d5 20.Qf4+ Ka7 21.Rhe1 d4 22.Nd5 Nbxd5 23.exd5 Qd6 24.Rxd4 cxd4 25.Re7+ Kb6 26.Qxd4+ Kxa5 27.b4+ Ka4 28.Qc3 Qxd5 29.Ra7 Bb7 30.Rxb7 Qc4 31.Qxf6 Kxa3 32.Qxa6+ Kxb4 33.c3+ Kxc3 34.Qa1+ Kd2 35.Qb2+ Kd1 36.Bf1 Rd2 37.Rd7 Rxd7 38.Bxc4 bxc4 39.Qxh8 Rd3 40.Qa8 c3 41.Qa4+ Ke1 42.f4 f5 43.Kc1 Rd2 44.Qa7',
 notes:{'24w':'The rook sacrifice that starts it all.','27w':'The black king is pulled up the board towards White\'s pieces.','37w':'Another deflection: the rook lures the black rook away.','44w':'With mate threats everywhere, Topalov resigned.'}},
{id:'reti',name:'Réti\'s Miniature',w:'Richard Réti',b:'Savielly Tartakower',where:'Vienna',year:1910,res:'1-0',side:'w',
 story:'Eleven moves long. A queen sacrifice on d8 is followed by a double check and a mate in the middle of the board.',
 pgn:'1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Qd3 e5 6.dxe5 Qa5+ 7.Bd2 Qxe5 8.O-O-O Nxe4 9.Qd8+ Kxd8 10.Bg5+ Kc7 11.Bd8#',
 notes:{'8w':'White castles into the open d-file and offers the knight.','9w':'The queen sacrifice on d8.','10w':'Double check: the king must move.','11w':'Mate with the bishop, the rook covers the file.'}},
{id:'lasker',name:'The King Hunt',w:'Edward Lasker',b:'George Alan Thomas',where:'London',year:1912,res:'1-0',side:'w',
 story:'After a queen sacrifice on h7 the black king is chased from g8 all the way to g1, where it is mated on White\'s own back rank.',
 pgn:'1.d4 e6 2.Nf3 f5 3.Nc3 Nf6 4.Bg5 Be7 5.Bxf6 Bxf6 6.e4 fxe4 7.Nxe4 b6 8.Ne5 O-O 9.Bd3 Bb7 10.Qh5 Qe7 11.Qxh7+ Kxh7 12.Nxf6+ Kh6 13.Neg4+ Kg5 14.h4+ Kf4 15.g3+ Kf3 16.Be2+ Kg2 17.Rh2+ Kg1 18.Kd2#',
 notes:{'11w':'The queen sacrifice: the king has to take.','12w':'Double check — the hunt begins.','15w':'Every check drives the king further up the board.','18w':'A quiet king move delivers mate on g1.'}},
{id:'deepblue',name:'Man versus Machine',w:'Deep Blue',b:'Garry Kasparov',where:'New York',year:1997,res:'1-0',side:'w',
 story:'The deciding sixth game of the rematch. The computer sacrifices a knight on e6 and the world champion resigns after nineteen moves, losing the match to a machine for the first time.',
 pgn:'1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nd7 5.Ng5 Ngf6 6.Bd3 e6 7.N1f3 h6 8.Nxe6 Qe7 9.O-O fxe6 10.Bg6+ Kd8 11.Bf4 b5 12.a4 Bb7 13.Re1 Nd5 14.Bg3 Kc8 15.axb5 cxb5 16.Qd3 Bc6 17.Bf5 exf5 18.Rxe7 Bxe7 19.c4',
 notes:{'8w':'The knight sacrifice on e6 — known theory, and deadly.','10w':'The black king is stuck in the centre.','18w':'The rook takes the queen.','19w':'Kasparov resigned, and lost the match.'}}];
export const KEY='usir.classics';
export function parse(Chess,g){const c=new Chess();const toks=g.pgn.replace(/\d+\.(\.\.)?/g,' ').trim().split(/\s+/);const out=[];
 for(const t of toks){const m=c.move(t);if(!m)throw new Error(g.id+': bad move '+t);out.push({san:m.san,lan:m.lan,col:m.color,no:Math.ceil(out.length/2+.5)});}return out;}
export function noteKey(ply){return Math.floor(ply/2)+1+(ply%2?'b':'w');}
// score for one guess: 3 on the first try, 2 on the second, 1 on the third, 0 if revealed; a hint costs one point
export function points(tries,hint){return Math.max(0,(tries===0?3:tries===1?2:tries===2?1:0)-(hint?1:0));}
export function grade(pct){return pct>=90?'GRANDMASTER':pct>=75?'MASTER':pct>=55?'EXPERT':pct>=35?'CLUB PLAYER':'STUDENT';}
export function load(ls){try{return JSON.parse(ls.getItem(KEY)||'{}')||{};}catch(e){return {};}}
export function record(ls,id,pts,max){const d=load(ls);const p=d[id]||{best:0,max,runs:0};p.runs++;p.max=max;if(pts>p.best)p.best=pts;d[id]=p;try{ls.setItem(KEY,JSON.stringify(d));}catch(e){}return p;}
