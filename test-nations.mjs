// 7.1/7.2 · Nations' Stories: every book validates, flags branch, and at least 2 (here 3) endings are reachable.
import {BOOKS,ORDER} from './src/nations.mjs';import * as E from './src/nstory.mjs';import DE from './src/i18n-de.mjs';import fs from 'fs';const V=JSON.parse(fs.readFileSync('src/nstory-voice.js','utf8').split('export default ')[1].trim().replace(/;$/,''));
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const want=process.argv[2]?process.argv[2].split(','):ORDER;
for(const id of want){const B=BOOKS[id];ok(!!B,id+' book exists');if(!B)continue;
 ok(E.validate(B).length===0,id+' graph valid '+JSON.stringify(E.validate(B)));
 const e=E.ends(B);ok(e.length>=2,id+' has '+e.length+' endings');
 const g=E.play(B,[0,0],['win','win','win']),s=E.play(B,[1,1],['loss','win','win']),l=E.play(B,[0,1],['win','loss','loss']);
 ok(g.at==='eG'&&g.flags[B.flag]===1&&g.flags.mercy===1&&g.flags.won===1,id+' choice A + final win → gold ending, flags '+JSON.stringify(g.flags));
 ok(s.at==='eS'&&s.flags[B.flagB]===1&&!s.flags[B.flag]&&s.flags.press===1,id+' choice B → silver ending');
 ok(l.at==='eL'&&!l.flags.won,id+' final loss → bronze ending');
 ok(g.path.includes('c2a')&&s.path.includes('c2b')&&g.path.includes('c3m')&&s.path.includes('c3p'),id+' branch flags route to different chapters');
 ok(new Set([g.at,s.at,l.at]).size===3,id+' three distinct endings reached');
 const lines=E.allLines(B);ok(lines.every(l=>V[id+'|'+l.w+'|'+l.t]),id+' every line voiced ('+lines.length+')');
 const strs=[B.title,B.blurb,...B.CHAPTERS.map(c=>c.title),...lines.map(l=>l.t)];for(const n of Object.values(B.NODES)){if(n.prompt)strs.push(n.prompt,...n.opts.map(o=>o.t));if(n.op)strs.push(n.op.title);if(n.t==='end')strs.push(n.title,n.text);}
 const miss=strs.filter(t=>!DE[t]);ok(miss.length===0,id+' all text has German '+JSON.stringify(miss.slice(0,2)));
 ok(B.NODES.b1.op.me===id&&B.CAST[id],id+' player commands '+B.CAST[id]?.name);}
