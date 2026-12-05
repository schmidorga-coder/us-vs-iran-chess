// 7.1 · Generic branching-story engine (same node format as story.mjs) shared by the Nations' Stories.
import {rule} from './story.mjs';
export {rule};
export function newStory(B){return {at:B.start||'c1',flags:{},path:[B.start||'c1'],v:1,book:B.id};}
export function node(B,s){return B.NODES[s.at];}
function go(B,s,id){const n=B.NODES[id];if(!n)throw new Error('missing node '+id);if(n.set)Object.assign(s.flags,n.set);s.at=id;s.path.push(id);return s;}
export function advance(B,s,arg){const n=node(B,s);
 if(n.t==='scene')return go(B,s,rule(n.next,s.flags));
 if(n.t==='choice'){const o=n.opts[arg];if(!o)throw new Error('bad option');Object.assign(s.flags,o.set||{});return go(B,s,o.next);}
 if(n.t==='battle')return go(B,s,arg==='win'?n.win:n.lose);
 return s;}
export function targets(n){const t=[];if(n.t==='scene')t.push(...(typeof n.next==='string'?[n.next]:n.next.map(r=>r.to)));if(n.t==='choice')t.push(...n.opts.map(o=>o.next));if(n.t==='battle')t.push(n.win,n.lose);return t;}
export function validate(B){const err=[];for(const [id,n] of Object.entries(B.NODES)){for(const t of targets(n))if(!B.NODES[t])err.push(B.id+':'+id+'->'+t);for(const l of n.lines||[])if(!B.CAST[l.w])err.push(B.id+':'+id+' cast '+l.w);if(n.ch&&!B.CHAPTERS[n.ch-1])err.push(B.id+':'+id+' chapter');}return err;}
export function ends(B){return Object.keys(B.NODES).filter(k=>B.NODES[k].t==='end');}
export function allLines(B){const o=[];for(const n of Object.values(B.NODES))for(const l of n.lines||[])o.push(l);return o;}
// auto-play: choice indices in order + battle results; returns final state
export function play(B,choices=[],results=[]){const s=newStory(B);let c=0,r=0,g=0;while(node(B,s).t!=='end'&&g++<500){const n=node(B,s);advance(B,s,n.t==='choice'?(choices[c++]||0):n.t==='battle'?(results[r++]||'win'):null);}return s;}
