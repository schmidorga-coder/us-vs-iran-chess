// Chess clocks: pure state, no DOM. tc like '5+3' (minutes + increment seconds) or 'off'.
export const TCS=[['off','Off'],['3+2','3 + 2'],['5+0','5 min'],['10+5','10 + 5'],['15+10','15 + 10']];
export function parse(tc){const m=/^(\d+)\+(\d+)$/.exec(tc||'');return m?{base:+m[1]*60000,inc:+m[2]*1000}:null;}
export function make(tc,turn='w',n=0){const p=parse(tc);if(!p)return null;return{tc,w:p.base,b:p.base,inc:p.inc,turn,n,n0:n,flag:null};}
// call when the position changed: turn = side now to move, n = number of half-moves played
export function sync(c,turn,n){if(!c||c.flag)return;if(n>c.n&&turn!==c.turn){const mover=c.turn;if(c.n>c.n0||mover==='b')c[mover]+=c.inc;}c.turn=turn;c.n=n;}
// the clock runs only once the first move is made; returns the flagged side or null
export function tick(c,ms){if(!c||c.flag||c.n<=c.n0||!(ms>0))return c&&c.flag;c[c.turn]=Math.max(0,c[c.turn]-ms);if(c[c.turn]<=0)c.flag=c.turn;return c.flag;}
export function fmt(ms){ms=Math.max(0,ms);if(ms<10000)return (Math.floor(ms/100)/10).toFixed(1);const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
