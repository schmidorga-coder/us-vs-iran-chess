import {BOOKS} from '../src/nations.mjs';import {allLines} from '../src/nstory.mjs';
const o=[];for(const B of Object.values(BOOKS))for(const l of allLines(B))o.push({b:B.id,w:l.w,t:l.t,av:B.aideVoice});console.log(JSON.stringify(o));
