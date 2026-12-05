// Black Square German coverage: every spoken line, choice, chapter, battle and ending has a German string.
import * as BS from './src/story.mjs';import DE from './src/i18n-de.mjs';
let f=0,n=0;const chk=(s,w)=>{n++;if(!DE[s]){f++;console.log('FAIL missing German ('+w+'):',s);}};
for(const [id,x] of Object.entries(BS.NODES)){(x.lines||[]).forEach(l=>chk(l.t,id));if(x.prompt){chk(x.prompt,id);x.opts.forEach(o=>chk(o.t,id));}if(x.op&&x.op.title)chk(x.op.title,id);if(x.t==='end'){chk(x.title,id);chk(x.text,id);}}
BS.CHAPTERS.forEach(c=>chk(c.title,'chapter'));
console.log(f?'FAIL':'PASS',`Black Square German: ${n-f}/${n} strings translated`);process.exit(f?1:0);
