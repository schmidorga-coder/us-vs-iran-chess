// Common chess opening names by move sequence (standard chess nomenclature, written for this game).
const L=`e4|King's Pawn Opening
e4 e5|Open Game
e4 e5 Nf3|King's Knight Opening
e4 e5 Nf3 Nc6|King's Knight Opening
e4 e5 Nf3 Nc6 Bb5|Ruy Lopez
e4 e5 Nf3 Nc6 Bb5 a6|Ruy Lopez: Morphy Defence
e4 e5 Nf3 Nc6 Bb5 Nf6|Ruy Lopez: Berlin Defence
e4 e5 Nf3 Nc6 Bc4|Italian Game
e4 e5 Nf3 Nc6 Bc4 Bc5|Giuoco Piano
e4 e5 Nf3 Nc6 Bc4 Nf6|Two Knights Defence
e4 e5 Nf3 Nc6 Bc4 Bc5 b4|Evans Gambit
e4 e5 Nf3 Nc6 d4|Scotch Game
e4 e5 Nf3 Nc6 Nc3|Three Knights Game
e4 e5 Nf3 Nc6 Nc3 Nf6|Four Knights Game
e4 e5 Nf3 Nf6|Petrov's Defence
e4 e5 Nf3 d6|Philidor Defence
e4 e5 Nf3 f5|Latvian Gambit
e4 e5 f4|King's Gambit
e4 e5 f4 exf4|King's Gambit Accepted
e4 e5 Nc3|Vienna Game
e4 e5 Bc4|Bishop's Opening
e4 e5 d4 exd4|Centre Game
e4 c5|Sicilian Defence
e4 c5 Nf3 d6|Sicilian Defence
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6|Sicilian: Najdorf
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6|Sicilian: Dragon
e4 c5 Nf3 Nc6|Sicilian Defence
e4 c5 Nf3 e6|Sicilian Defence
e4 c5 c3|Sicilian: Alapin
e4 c5 Nc3|Sicilian: Closed
e4 c5 d4 cxd4 c3|Smith-Morra Gambit
e4 e6|French Defence
e4 e6 d4 d5 Nc3|French: Classical lines
e4 e6 d4 d5 e5|French: Advance
e4 e6 d4 d5 exd5|French: Exchange
e4 c6|Caro-Kann Defence
e4 c6 d4 d5 e5|Caro-Kann: Advance
e4 d5|Scandinavian Defence
e4 d6|Pirc Defence
e4 g6|Modern Defence
e4 Nf6|Alekhine's Defence
d4|Queen's Pawn Opening
d4 d5|Closed Game
d4 d5 c4|Queen's Gambit
d4 d5 c4 dxc4|Queen's Gambit Accepted
d4 d5 c4 e6|Queen's Gambit Declined
d4 d5 c4 c6|Slav Defence
d4 d5 c4 e5|Albin Countergambit
d4 d5 Bf4|London System
d4 Nf6 Bf4|London System
d4 d5 Nf3 Nf6 Bf4|London System
d4 Nf6|Indian Defence
d4 Nf6 c4 e6|Indian Defence
d4 Nf6 c4 e6 Nc3 Bb4|Nimzo-Indian Defence
d4 Nf6 c4 e6 Nf3 b6|Queen's Indian Defence
d4 Nf6 c4 g6|Indian Defence
d4 Nf6 c4 g6 Nc3 Bg7|King's Indian Defence
d4 Nf6 c4 g6 Nc3 d5|Grünfeld Defence
d4 Nf6 c4 c5|Benoni Defence
d4 Nf6 c4 c5 d5 b5|Benko Gambit
d4 Nf6 Bg5|Trompowsky Attack
d4 f5|Dutch Defence
d4 e5|Englund Gambit
c4|English Opening
c4 e5|English: Reversed Sicilian
Nf3|Réti Opening
Nf3 d5 c4|Réti Opening
g3|King's Fianchetto Opening
b3|Nimzo-Larsen Attack
f4|Bird's Opening`;
export const BOOK=L.split('\n').map(r=>{const [m,n]=r.split('|');return [m.split(' '),n];});
const clean=s=>String(s).replace(/[+#!?]/g,'');
// longest book line that is a prefix of the moves played
export function name(sans){const h=sans.map(clean);let best=null,bl=0;for(const [m,n] of BOOK){if(m.length<=h.length&&m.length>bl&&m.every((x,i)=>x===h[i])){best=n;bl=m.length;}}return best;}
