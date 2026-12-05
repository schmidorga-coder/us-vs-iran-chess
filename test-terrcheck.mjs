// 6.2: check and checkmate follow terrain rules (node unit test)
import {WarChess} from './src/warchess.mjs';
let ok=true;const ck=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)ok=false;};
const T=x=>({'@t':{k:'terrain',forest:[],river:[],hills:[],mud:[],...x}});
let g=new WarChess('4k3/8/8/8/8/8/8/4R1K1 b - - 0 1',T({}));ck('plain rook gives check',g.inCheck()&&g.isCheck());
g=new WarChess('4k3/8/8/8/4p3/8/8/4R1K1 b - - 0 1',T({}));ck('blocked rook no check',!g.inCheck());
g=new WarChess('4k3/8/8/8/8/8/8/4R1K1 b - - 0 1',T({forest:['e4']}));ck('forest blocks rook check',!g.inCheck()&&!g.isCheck());
g=new WarChess('4k3/8/8/8/8/8/8/4R1K1 b - - 0 1',T({river:['e5']}));ck('river blocks rook check',!g.inCheck());
g=new WarChess('8/8/8/4k3/3P4/8/8/6K1 b - - 0 1',T({}));ck('pawn checks king',g.inCheck());
g=new WarChess('8/8/8/4k3/3P4/8/8/6K1 b - - 0 1',T({hills:['e5']}));ck('pawn cannot check king on hill',!g.inCheck());
// back-rank mate vs forest-shielded
const M='6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1';
g=new WarChess(M,T({}));let m=g.moves({verbose:true}).find(x=>x.from==='a1'&&x.to==='a8');ck('Ra8 is mate on plain ground',m&&m.san.endsWith('#'));g.move(m);ck('isCheckmate after Ra8',g.isCheckmate());
g=new WarChess(M,T({forest:['d8']}));m=g.moves({verbose:true}).find(x=>x.from==='a1'&&x.to==='a8');ck('Ra8 with forest on d8 is not check',m&&!/[+#]/.test(m.san));if(m)g.move(m);ck('no checkmate through forest',!g.isCheckmate()&&!g.inCheck());
g=new WarChess('4k3/8/8/8/8/8/8/4R1K1 b - - 0 1',T({forest:['e4']}));ck('king may stay on the file behind forest',g.moves({verbose:true}).some(x=>x.to==='e7'));
process.exit(ok?0:1);
