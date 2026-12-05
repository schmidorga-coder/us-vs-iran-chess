// 3.x release UI: shared modal panel used by onboarding, profile, gallery, credits, legal and crash-log screens.
let st=false;
function css(){if(st)return;st=true;const s=document.createElement('style');s.textContent=`
#r3o{position:fixed;inset:0;z-index:90;display:none;align-items:center;justify-content:center;background:radial-gradient(ellipse at center,rgba(10,12,16,.82),rgba(0,0,0,.94));font-family:'Barlow Condensed',sans-serif;color:#e9e4d6;opacity:0;transition:opacity .25s}
#r3o.on{display:flex}#r3o.vis{opacity:1}
#r3o .r3p{width:min(1000px,86vw);max-height:84vh;display:flex;flex-direction:column;background:linear-gradient(180deg,rgba(24,26,30,.97),rgba(14,15,18,.97));border:1px solid rgba(232,198,106,.35);box-shadow:0 30px 80px rgba(0,0,0,.6);padding:28px 34px;transform:translateY(10px);transition:transform .25s}
#r3o.vis .r3p{transform:none}
#r3o .r3c{font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:#a99c7a}
#r3o h2{font-family:Oswald,sans-serif;font-weight:600;font-size:40px;letter-spacing:.06em;text-transform:uppercase;margin:4px 0 14px;color:#f3ecd8}
#r3o .r3b{overflow:auto;flex:1;font-size:17px;line-height:1.45;padding-right:8px}
#r3o .r3b h3{font-family:Oswald;font-weight:400;letter-spacing:.18em;text-transform:uppercase;font-size:14px;color:#e8c66a;margin:18px 0 6px;border-bottom:1px solid rgba(232,198,106,.25);padding-bottom:4px}
#r3o .r3f{display:flex;gap:10px;justify-content:flex-end;margin-top:16px}
#r3o button{font-family:Oswald;letter-spacing:.16em;text-transform:uppercase;font-size:14px;background:transparent;color:#f3ecd8;border:1px solid rgba(232,198,106,.55);padding:9px 20px;cursor:pointer}
#r3o button:hover,#r3o button:focus{background:#e8c66a;color:#14140f;outline:none}#r3o button.pri{background:#e8c66a;color:#14140f}
#r3o .r3grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
#r3o .r3card{border:1px solid rgba(255,255,255,.12);padding:12px;background:rgba(255,255,255,.03)}#r3o .r3card.lock{opacity:.38;filter:grayscale(1)}
#r3o .r3card b{display:block;font-family:Oswald;font-weight:400;letter-spacing:.08em;color:#f3ecd8}#r3o .r3card small{color:#a99c7a}
#r3o .stat{display:flex;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.07);padding:5px 0}#r3o .stat i{font-style:normal;color:#e8c66a;font-family:Oswald}
#r3o pre{white-space:pre-wrap;font-size:13px;background:#000;padding:12px;border:1px solid #333;max-height:46vh;overflow:auto}
#r3o .kb{display:inline-block;min-width:34px;text-align:center;border:1px solid #e8c66a;padding:3px 8px;font-family:Oswald}`;document.head.appendChild(s);}
let onClose=null;
export function open({crumb,title,html,buttons=[],onOpen,close}){css();let o=document.getElementById('r3o');if(!o){o=document.createElement('div');o.id='r3o';document.body.appendChild(o);
 o.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();hide();}});o.addEventListener('click',e=>e.stopPropagation());}
 o.className=o.classList.contains('on')?'on vis':'';o.innerHTML=`<div class="r3p" role="dialog" aria-label="${title}"><div class="r3c">${crumb||'Main menu'}</div><h2>${title}</h2><div class="r3b">${html}</div><div class="r3f"></div></div>`;
 const f=o.querySelector('.r3f');for(const b of [...buttons,{t:'Back',k:'back'}]){if(b===null)continue;const e=document.createElement('button');e.textContent=b.t;if(b.pri)e.className='pri';e.dataset.k=b.k||b.t;e.onclick=()=>{if(b.k==='back'||!b.f)hide();else b.f(o);};f.appendChild(e);}
 onClose=close||null;o.classList.add('on');requestAnimationFrame(()=>o.classList.add('vis'));setTimeout(()=>{(f.querySelector('.pri')||f.lastChild).focus();},30);onOpen&&onOpen(o);return o;}
export function hide(){const o=document.getElementById('r3o');if(!o||!o.classList.contains('on'))return;o.classList.remove('vis');o.classList.remove('on');const c=onClose;onClose=null;c&&c();}
export const isOpen=()=>!!document.querySelector('#r3o.on');
export function download(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}
addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen()&&!e.__r3keep){e.preventDefault();e.stopImmediatePropagation();hide();}},true);
