import {best} from './four2.js';
onmessage=e=>{const {id,b,s,lvl,avoid,hint,style}=e.data;postMessage({id,hint,m:best(b,s,lvl,{avoid:avoid||[],style:style||null})});};
