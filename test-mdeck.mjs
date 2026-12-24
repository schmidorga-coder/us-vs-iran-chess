// 12.0 Mistake Deck: spaced repetition logic (node)
import {Chess} from 'chess.js';import * as M from './src/mdeck.mjs';
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++;};
const m={};const ls={getItem:k=>m[k]??null,setItem:(k,v)=>m[k]=v};const d=M.load(ls);ok(d.cards.length===0,'empty deck');
const g=new Chess();const moves=[];for(const s of ['e4','e5','Qh5','Nc6','Bc4','Nf6','Qxf7#']){const b=g.fen();const mv=g.move(s);moves.push({...mv,before:b});}
const R={key:[{ply:5,color:'b',san:'Nf6',kind:'blunder',loss:9000,best:'d8e7',bestSan:'Qe7',missedMate:false},{ply:2,color:'w',san:'Qh5',kind:'inaccuracy',loss:80,best:'g1f3'},{ply:3,color:'b',san:'Nc6',kind:'mistake',loss:150,best:'g7g6',bestSan:'g6'}]};
const now=Date.UTC(2026,11,10,12);const cards=M.fromReview(R,moves,'b',{vs:'US'},now);
ok(cards.length===2&&cards.every(c=>c.fen&&c.best&&c.box===0&&c.due===now),'two of your mistakes become cards (inaccuracies and the other side skipped)');
ok(M.add(d,cards)===2&&M.add(d,M.fromReview(R,moves,'b',{},now))===0,'duplicates are not added twice');
ok(M.due(d,now).length===2&&M.due(d,now)[0].best==='d8e7','both due now, the bigger blunder first');
const c=d.cards.find(x=>x.best==='d8e7');const G=new Chess(c.fen);ok(M.check(G,c,'d8e7')&&!M.check(G,c,'g8f6'),'best move accepted, played mistake rejected');
M.grade(d,c,true,now);ok(c.box===1&&c.due===now+M.DAY,'correct: box 1, due in 1 day');
M.grade(d,c,true,now);ok(c.box===2&&c.due===now+3*M.DAY,'box 2, due in 3 days');
M.grade(d,c,false,now);ok(c.box===0&&c.due===now+M.DAY&&c.miss===1,'wrong: back to box 0, due tomorrow');
for(let i=0;i<5;i++)M.grade(d,c,true,now);ok(c.box===M.MASTER&&!M.isDue(c,now+1e12),'five right answers in a row master the card');
const s=M.stats(d,now);ok(s.total===2&&s.mastered===1&&s.due===1&&s.done===8&&s.ok===7,'stats '+JSON.stringify(s));
M.save(ls,d);ok(M.load(ls).cards.length===2&&M.load(ls).cards.find(x=>x.box===M.MASTER),'saved and loaded (mastered survives JSON)');
{const mate=new Chess('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1');ok(M.check(mate,{best:'a1a8'},'a1a8'),'mate accepted');}
{const big={cards:[],done:0,ok:0};const many=[];for(let i=0;i<250;i++)many.push({id:'x'+i,box:0,due:now,loss:1});M.add(big,many);ok(big.cards.length===M.MAX,'deck capped at '+M.MAX);}
console.log(fail?`FAILED ${fail}`:'ALL PASS');process.exit(fail?1:0);
