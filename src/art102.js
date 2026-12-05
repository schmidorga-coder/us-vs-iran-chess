// 10.2 "Studio Pass": procedural illustrated art for the 5.x–10.x screens. Everything is painted at runtime on a canvas
// (no downloaded assets, license-safe), cached as data URLs and reused.
const C={};const rnd=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d',{willReadFrequently:true})];}
function grain(g,w,h,a,R){const d=g.getImageData(0,0,w,h),p=d.data;for(let i=0;i<p.length;i+=4){const n=(R()-.5)*a;p[i]+=n;p[i+1]+=n;p[i+2]+=n;}g.putImageData(d,0,0);}
function vign(g,w,h,a=.75){const v=g.createRadialGradient(w/2,h*.55,h*.25,w/2,h*.55,w*.7);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(0,0,0,${a})`);g.fillStyle=v;g.fillRect(0,0,w,h);}
function sky(g,w,h,stops){const s=g.createLinearGradient(0,0,0,h);stops.forEach((c,i)=>s.addColorStop(i/(stops.length-1),c));g.fillStyle=s;g.fillRect(0,0,w,h);}
function sun(g,x,y,r,c){const s=g.createRadialGradient(x,y,0,x,y,r);s.addColorStop(0,c);s.addColorStop(.18,c);s.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='lighter';g.fillStyle=s;g.fillRect(x-r,y-r,r*2,r*2);g.globalCompositeOperation='source-over';}
function skyline(g,w,base,R,col,min,max,ruin){g.fillStyle=col;let x=-10;while(x<w){const bw=20+R()*60,bh=min+R()*(max-min);g.beginPath();g.moveTo(x,base);
  if(ruin&&R()<.6){g.lineTo(x,base-bh);for(let k=1;k<=4;k++)g.lineTo(x+bw*k/4,base-bh+R()*bh*.5);}else{g.lineTo(x,base-bh);if(R()<.25){g.lineTo(x+bw/2-2,base-bh);g.lineTo(x+bw/2,base-bh-30-R()*40);g.lineTo(x+bw/2+2,base-bh);}g.lineTo(x+bw,base-bh);}
  g.lineTo(x+bw,base);g.closePath();g.fill();x+=bw+R()*6;}}
function windows(g,w,base,R,col,n){g.fillStyle=col;for(let i=0;i<n;i++){g.globalAlpha=.3+R()*.7;g.fillRect(R()*w,base-R()*150,2,3);}g.globalAlpha=1;}
function hills(g,w,base,R,col,amp){g.fillStyle=col;g.beginPath();g.moveTo(0,base);for(let x=0;x<=w;x+=8)g.lineTo(x,base-amp*(.5+.5*Math.sin(x*.006+R()*.2)+.3*Math.sin(x*.021)));g.lineTo(w,base+400);g.lineTo(0,base+400);g.fill();}
function plane(g,x,y,s,col){g.fillStyle=col;g.save();g.translate(x,y);g.scale(s,s);g.beginPath();g.moveTo(-30,0);g.lineTo(30,-2);g.lineTo(34,0);g.lineTo(30,2);g.closePath();g.fill();g.fillRect(-4,-22,10,44);g.fillRect(-28,-8,5,16);g.restore();}
function missile(g,x,y,h,col){g.fillStyle=col;g.fillRect(x-5,y-h,10,h);g.beginPath();g.moveTo(x-5,y-h);g.lineTo(x,y-h-22);g.lineTo(x+5,y-h);g.fill();g.fillRect(x-12,y-14,24,14);}
function stars(g,w,h,R,n){for(let i=0;i<n;i++){g.fillStyle=`rgba(255,255,255,${R()*.8})`;const s=R()<.05?2:1;g.fillRect(R()*w,R()*h,s,s);}}

// 10.3: painterly pass. Re-paints a canvas as layered oriented brush strokes (large wash, then medium, then fine detail),
// following the local image gradient so strokes flow along edges, then adds a canvas-weave texture.
function paintify(c,R,o={}){const w=c.width,h=c.height,g=c.getContext('2d'),src=g.getImageData(0,0,w,h).data;
 const px=(x,y)=>{x=Math.max(0,Math.min(w-1,x|0));y=Math.max(0,Math.min(h-1,y|0));const i=(y*w+x)*4;return [src[i],src[i+1],src[i+2]];};
 const lum=(x,y)=>{const p=px(x,y);return p[0]*.3+p[1]*.59+p[2]*.11;};
 for(const [sz,n,al] of o.passes||[[22,w*h/260,.55],[10,w*h/90,.6],[4,w*h/40,.75]]){for(let k=0;k<n;k++){const x=R()*w,y=R()*h,col=px(x,y),gx=lum(x+2,y)-lum(x-2,y),gy=lum(x,y+2)-lum(x,y-2),a=Math.atan2(gy,gx)+Math.PI/2+(R()-.5)*.5;
  const j=(R()-.5)*16;g.strokeStyle=`rgba(${col[0]+j|0},${col[1]+j|0},${col[2]+j*1.2|0},${al})`;g.lineWidth=sz*(.5+R()*.6);g.lineCap='round';const L=sz*(1.2+R()*1.6);
  g.beginPath();g.moveTo(x-Math.cos(a)*L/2,y-Math.sin(a)*L/2);g.quadraticCurveTo(x+(R()-.5)*sz*.6,y+(R()-.5)*sz*.6,x+Math.cos(a)*L/2,y+Math.sin(a)*L/2);g.stroke();}}
 // canvas weave
 g.globalCompositeOperation='overlay';g.globalAlpha=.10;for(let y=0;y<h;y+=3){g.fillStyle=y%6?'#fff':'#000';g.fillRect(0,y,w,1);}for(let x=0;x<w;x+=3){g.fillStyle=x%6?'#000':'#fff';g.fillRect(x,0,1,h);}g.globalAlpha=1;g.globalCompositeOperation='source-over';}
function smoke(g,x,y,r,col,R,n=14){for(let i=0;i<n;i++){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();x+=(R()-.3)*r*.8;y-=r*.35;r*=1.08;}}
function poly(g,pts,col){g.fillStyle=col;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
// one illustrated backdrop per story kind
function storyScene(kind,g,w,h,R){
 const S={
 quake:()=>{sky(g,w,h,['#2a2420','#6a4a30','#c08050']);skyline(g,w,h*.8,R,'#2a1e18',60,200,true);g.strokeStyle='#120a06';g.lineWidth=6;g.beginPath();let x=w*.2,y=h*.8;g.moveTo(x,y);for(let i=0;i<9;i++){x+=w*.07;y+=(R()-.3)*30;g.lineTo(x,y);}g.stroke();g.fillStyle='#3a2a20';g.fillRect(0,h*.8,w,h);smoke(g,w*.4,h*.75,40,'rgba(150,120,90,.35)',R);smoke(g,w*.7,h*.78,50,'rgba(150,120,90,.3)',R);},
 pandemic:()=>{sky(g,w,h,['#06140e','#0e3a2a','#1a6a4a']);for(let i=0;i<9;i++){const x=R()*w,y=R()*h*.8,r=20+R()*50;g.fillStyle=`rgba(120,255,170,${.15+R()*.25})`;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='rgba(160,255,200,.5)';g.lineWidth=3;for(let k=0;k<12;k++){const a=k/12*6.28;g.beginPath();g.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.lineTo(x+Math.cos(a)*r*1.3,y+Math.sin(a)*r*1.3);g.stroke();}}skyline(g,w,h*.95,R,'#03100a',40,140,false);},
 solar:()=>{sky(g,w,h,['#100400','#401000','#a03000']);sun(g,w*.6,h*.5,h*.9,'#ffb040');g.strokeStyle='rgba(255,220,120,.6)';g.lineWidth=8;for(let k=0;k<5;k++){g.beginPath();g.arc(w*.6,h*.5,h*.35+k*12,-1.2-k*.3,-.2-k*.2);g.stroke();}stars(g,w,h,R,120);},
 election:()=>{sky(g,w,h,['#0a1430','#1a3070','#3a5ab0']);for(let k=0;k<14;k++){g.fillStyle=k%2?'#b02a2a':'#e8e8f0';g.fillRect(k*w/14,h*.15,w/14,20);}poly(g,[[w*.38,h*.9],[w*.62,h*.9],[w*.6,h*.5],[w*.4,h*.5]],'#e0e4ec');g.fillStyle='#1a2a50';g.fillRect(w*.45,h*.52,w*.1,8);poly(g,[[w*.47,h*.5],[w*.53,h*.5],[w*.52,h*.3],[w*.48,h*.32]],'#f4f0e0');for(let i=0;i<40;i++){g.fillStyle=`rgba(255,240,200,${R()*.5})`;g.fillRect(R()*w,h*.25+R()*h*.4,3,3);}},
 capital:()=>{sky(g,w,h,['#1a1a2a','#4a4a6a','#c0a080']);g.fillStyle='#2a2630';g.beginPath();g.arc(w*.5,h*.55,h*.25,Math.PI,0);g.fill();g.fillRect(w*.3,h*.55,w*.4,h*.4);for(let k=0;k<9;k++){g.fillStyle='#d8d0c0';g.fillRect(w*.32+k*w*.045,h*.6,10,h*.3);}g.fillRect(w*.495,h*.22,6,h*.1);g.fillStyle='#b02a2a';g.fillRect(w*.5,h*.22,30,16);},
 fallen:()=>{sky(g,w,h,['#050508','#14141c','#2a2a34']);for(let i=0;i<60;i++){const x=R()*w,y=h*.6+R()*h*.35;g.fillStyle='#e8e0d0';g.fillRect(x,y,6,14);sun(g,x+3,y-4,16,'rgba(255,190,90,.6)');}g.fillStyle='#1a1a20';g.fillRect(w*.47,h*.15,w*.06,h*.5);},
 un:()=>{sky(g,w,h,['#0a2a50','#1a5a9a','#4a90d0']);g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=4;g.beginPath();g.arc(w*.5,h*.45,h*.25,0,7);g.stroke();for(let k=1;k<4;k++){g.beginPath();g.arc(w*.5,h*.45,h*.25*k/4,0,7);g.stroke();}g.beginPath();g.moveTo(w*.5,h*.2);g.lineTo(w*.5,h*.7);g.stroke();for(const sx of [-1,1])for(let k=0;k<9;k++){g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.ellipse(w*.5+sx*(h*.32)*Math.cos(k*.3-1.2),h*.45-h*.32*Math.sin(k*.3-1.2),10,5,sx*k*.3,0,7);g.fill();}},
 oil:()=>{sky(g,w,h,['#1a0a04','#6a2a0a','#e08030']);sun(g,w*.25,h*.7,200,'#ffb060');hills(g,w,h*.85,R,'#2a1408',20);for(let k=0;k<4;k++){const x=w*.4+k*w*.14,y=h*.85;g.strokeStyle='#100804';g.lineWidth=4;g.beginPath();g.moveTo(x-30,y);g.lineTo(x,y-130);g.lineTo(x+30,y);g.moveTo(x-20,y-40);g.lineTo(x+20,y-40);g.moveTo(x-12,y-80);g.lineTo(x+12,y-80);g.stroke();}smoke(g,w*.8,h*.6,30,'rgba(20,10,5,.5)',R);},
 harvest:()=>{sky(g,w,h,['#2a5a8a','#8ab0d0','#f0d090']);sun(g,w*.7,h*.45,160,'#fff0b0');g.fillStyle='#c89a30';g.fillRect(0,h*.65,w,h);for(let i=0;i<900;i++){const x=R()*w,y=h*.65+R()*h*.35;g.strokeStyle=`rgba(${200+R()*55|0},${150+R()*60|0},40,.8)`;g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*6,y-10-R()*14);g.stroke();}},
 summit:()=>{sky(g,w,h,['#0a0c14','#1a2030','#3a4050']);for(let k=0;k<7;k++){const x=w*.15+k*w*.12;g.fillStyle='#c0c0c8';g.fillRect(x,h*.2,3,h*.5);g.fillStyle=['#b02a2a','#2a5ab0','#e0c040','#2a8a4a','#e8e8f0','#8a2ab0','#e06a2a'][k];g.fillRect(x+3,h*.2,40,26);}poly(g,[[w*.2,h*.85],[w*.8,h*.85],[w*.75,h*.72],[w*.25,h*.72]],'#3a2a20');sun(g,w*.5,h*.1,200,'rgba(255,240,200,.35)');},
 hack:()=>{sky(g,w,h,['#000400','#001a08','#003010']);g.font='14px monospace';for(let x=0;x<w;x+=14)for(let y=0;y<h;y+=16)if(R()<.5){g.fillStyle=`rgba(80,255,120,${R()*.7})`;g.fillText(R()<.5?'0':'1',x,y);}g.strokeStyle='rgba(255,60,60,.8)';g.lineWidth=5;g.beginPath();g.arc(w*.5,h*.45,60,0,7);g.stroke();g.fillStyle='rgba(255,60,60,.8)';g.fillRect(w*.5-20,h*.45-10,12,12);g.fillRect(w*.5+8,h*.45-10,12,12);},
 volunteers:()=>{sky(g,w,h,['#4a6a8a','#a0b8c8','#e0d0b0']);hills(g,w,h*.8,R,'#5a6a4a',30);for(let k=0;k<6;k++){const x=w*.1+k*w*.15;poly(g,[[x,h*.85],[x+60,h*.85],[x+30,h*.68]],'#e8e0d0');g.fillStyle='#c02a2a';g.fillRect(x+26,h*.74,8,3);g.fillRect(x+28.5,h*.715,3,8);}},
 front:()=>{sky(g,w,h,['#1a1210','#4a2a18','#a05a2a']);hills(g,w,h*.82,R,'#2a1a10',40);smoke(g,w*.3,h*.7,40,'rgba(30,20,15,.55)',R);smoke(g,w*.75,h*.72,30,'rgba(30,20,15,.5)',R);sun(g,w*.55,h*.78,90,'rgba(255,140,50,.8)');for(let k=0;k<3;k++){const x=w*.2+k*w*.25,y=h*.86;g.fillStyle='#0e0a08';g.fillRect(x,y-20,90,20);g.fillRect(x+25,y-36,40,18);g.fillRect(x+60,y-30,60,5);}},
 big:()=>{sky(g,w,h,['#04060c','#0a1830','#123060']);const pg=g.createRadialGradient(w*.5,h*.6,10,w*.5,h*.6,h*.4);pg.addColorStop(0,'#3a8ad0');pg.addColorStop(.9,'#0a2a50');pg.addColorStop(1,'rgba(120,200,255,.0)');g.fillStyle=pg;g.beginPath();g.arc(w*.5,h*.6,h*.4,0,7);g.fill();stars(g,w,h*.5,R,140);}};
 (S[kind]||S.big)();}
// 10.3 ability icons: one emblem per Commander Paths ability (SVG, currentColor)
const AIC={insight:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
 overwatch:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M7 21h2M11 21h2M15 21h2"/>',
 retreat:'<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 016 6"/>',
 iron:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M11 9l-3 3 3 3M16 9l-3 3 3 3"/>',
 flare:'<path d="M12 22V12"/><circle cx="12" cy="8" r="3"/><path d="M12 1v2M5 4l1.5 1.5M19 4l-1.5 1.5M3 9h2M19 9h2"/>',
 satellite:'<rect x="9" y="9" width="6" height="6" transform="rotate(45 12 12)"/><path d="M4 4l4 4M16 16l4 4M2 9l5-5M17 22l5-5"/><path d="M15 3a6 6 0 016 6"/>',
 strike:'<path d="M14 3l7 0 0 7-10 10-3-3 2-2-4-4 2-2z"/><path d="M3 21l4-4"/>',shield:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',recon:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
 perk:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>'};
export function icon(id){return `<svg class="aic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${AIC[id]||AIC.perk}</svg>`;}
// six era key-art plates: 1945 ruins at dawn, 1962 missile silos under a red dusk, 1991 neon city, 2011 data city, 2035 orbital, 2050 golden dawn
export function eraArt(i){if(C['era'+i])return C['era'+i];const w=960,h=420,[c,g]=cv(w,h),R=rnd(97+i*31);
 if(i===0){sky(g,w,h,['#2a2a33','#6b5a4a','#d89a5a','#f3c27a']);sun(g,w*.7,h*.78,260,'#ffd9a0');for(let k=0;k<14;k++){g.fillStyle=`rgba(40,36,36,${.12+R()*.2})`;g.beginPath();g.ellipse(R()*w,h*.45+R()*120,120+R()*200,18+R()*20,0,0,7);g.fill();}
  skyline(g,w,h*.86,R,'#3a2e2a',40,120,true);skyline(g,w,h*.95,R,'#1a1513',60,160,true);for(let k=0;k<3;k++)plane(g,160+k*90,90+k*24,.9-k*.15,'rgba(20,18,18,.75)');}
 else if(i===1){sky(g,w,h,['#120a12','#3a1018','#9a2a22','#e0602a']);sun(g,w*.3,h*.84,300,'#ff7a3a');hills(g,w,h*.86,R,'#24100e',50);
  for(let k=0;k<5;k++)missile(g,520+k*70,h*.88,90+k%2*40,'#0e0606');hills(g,w,h*.98,R,'#070303',30);g.strokeStyle='rgba(255,200,160,.25)';g.lineWidth=2;g.beginPath();g.moveTo(80,h);g.quadraticCurveTo(300,-60,600,140);g.stroke();}
 else if(i===2){sky(g,w,h,['#06061a','#1d1450','#5a1a6a','#d0407a']);stars(g,w,h*.5,R,160);sun(g,w*.5,h*.9,240,'#ff70b0');skyline(g,w,h*.9,R,'#140c2a',70,220,false);windows(g,w,h*.9,R,'#ffd27a',700);
  g.fillStyle='rgba(255,90,170,.6)';for(let y=h*.9;y<h;y+=7)g.fillRect(0,y,w,1);}
 else if(i===3){sky(g,w,h,['#020a12','#06233a','#0e4a66','#1aa0b8']);skyline(g,w,h*.92,R,'#03121c',90,260,false);windows(g,w,h*.92,R,'#5ff0ff',1400);
  g.strokeStyle='rgba(90,240,255,.35)';g.lineWidth=1;for(let k=0;k<26;k++){g.beginPath();const x=R()*w,y=R()*h*.6;g.moveTo(x,y);g.bezierCurveTo(x+80,y-60,x+200,y+40,R()*w,R()*h*.6);g.stroke();}}
 else if(i===4){sky(g,w,h,['#000004','#050a1c','#0c1430']);stars(g,w,h,R,600);const pg=g.createRadialGradient(w*.5,h*1.9,h*.9,w*.5,h*1.9,h*1.6);pg.addColorStop(0,'#2a6ab0');pg.addColorStop(.6,'#0c2a50');pg.addColorStop(.62,'rgba(120,200,255,.8)');pg.addColorStop(.66,'rgba(0,0,0,0)');g.fillStyle=pg;g.fillRect(0,0,w,h);
  g.fillStyle='#c8d0dc';g.fillRect(w*.62,h*.28,90,8);g.fillRect(w*.62+40,h*.18,10,60);g.fillStyle='#3a6ad0';g.fillRect(w*.62-60,h*.27,56,14);g.fillRect(w*.62+94,h*.27,56,14);sun(g,w*.15,h*.2,180,'#fff3d0');}
 else{sky(g,w,h,['#1a1430','#6a3a4a','#e8a050','#ffe0a0']);sun(g,w*.5,h*.8,380,'#fff0c0');g.strokeStyle='rgba(255,240,200,.18)';g.lineWidth=3;for(let k=0;k<18;k++){g.beginPath();g.moveTo(w*.5,h*.8);g.lineTo(w*.5+Math.cos(Math.PI+k*Math.PI/17)*w,h*.8+Math.sin(Math.PI+k*Math.PI/17)*w);g.stroke();}
  skyline(g,w,h*.95,R,'#2a1a20',60,200,false);windows(g,w,h*.95,R,'#ffe0a0',500);}
 paintify(c,R);vign(g,w,h);grain(g,w,h,10,R);return C['era'+i]=c.toDataURL('image/jpeg',.86);}
// GNN studio: desk, wall of screens, an illustrated anchor with suit, tie and lighting rim
// 10.4 GNN studio: the story scene fills a large bevelled video wall on the right; a fully shaded illustrated anchor sits
// at the desk on the left, key-lit from the wall with a cool rim light.
function anchor(g,ax,ay,s,R){g.save();g.translate(ax,ay);g.scale(s,s);
 const L=(x0,y0,x1,y1,st)=>{const q=g.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,c])=>q.addColorStop(o,c));return q;};
 // shoulders + jacket
 g.fillStyle=L(-150,0,150,0,[[0,'#0c1220'],[.35,'#23314c'],[.6,'#1a2640'],[1,'#080c16']]);g.beginPath();g.moveTo(-170,140);g.bezierCurveTo(-165,30,-120,-10,-40,-22);g.lineTo(40,-22);g.bezierCurveTo(120,-10,165,30,170,140);g.closePath();g.fill();
 // shirt V + collar
 g.fillStyle=L(0,-30,0,90,[[0,'#f4f1ea'],[1,'#b8b4ac']]);g.beginPath();g.moveTo(-38,-22);g.lineTo(0,70);g.lineTo(38,-22);g.closePath();g.fill();
 g.fillStyle='#fff';g.beginPath();g.moveTo(-36,-24);g.lineTo(-6,8);g.lineTo(-22,20);g.lineTo(-44,-12);g.fill();g.beginPath();g.moveTo(36,-24);g.lineTo(6,8);g.lineTo(22,20);g.lineTo(44,-12);g.fill();
 // tie with knot, stripes, shading
 g.fillStyle=L(-10,0,10,0,[[0,'#7a0e14'],[.5,'#c8202a'],[1,'#6a0a10']]);g.beginPath();g.moveTo(-9,2);g.lineTo(9,2);g.lineTo(6,14);g.lineTo(13,80);g.lineTo(0,96);g.lineTo(-13,80);g.lineTo(-6,14);g.closePath();g.fill();
 g.strokeStyle='rgba(255,210,120,.35)';g.lineWidth=2;for(let y=24;y<86;y+=12){g.beginPath();g.moveTo(-10,y);g.lineTo(10,y-6);g.stroke();}
 // lapels
 g.fillStyle=L(0,-20,0,120,[[0,'#2c3c5c'],[1,'#111a2c']]);for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*40,-22);g.lineTo(sx*6,70);g.lineTo(sx*20,110);g.lineTo(sx*70,10);g.lineTo(sx*56,-2);g.closePath();g.fill();}
 g.strokeStyle='rgba(140,190,255,.35)';g.lineWidth=2;g.beginPath();g.moveTo(-40,-22);g.lineTo(-6,70);g.stroke();
 // lapel pin + mic
 g.fillStyle='#d8b050';g.beginPath();g.arc(-48,22,4,0,7);g.fill();g.fillStyle='#111';g.fillRect(34,30,6,10);
 // neck
 g.fillStyle=L(0,-60,0,-20,[[0,'#b07858'],[1,'#7a4a34']]);g.beginPath();g.moveTo(-24,-70);g.lineTo(24,-70);g.lineTo(30,-18);g.lineTo(-30,-18);g.fill();
 // ears
 g.fillStyle='#c48a66';for(const sx of[-1,1]){g.beginPath();g.ellipse(sx*46,-118,9,16,0,0,7);g.fill();}
 // head
 const hg=g.createRadialGradient(-14,-136,8,0,-118,62);hg.addColorStop(0,'#f2cfac');hg.addColorStop(.55,'#d8a27c');hg.addColorStop(1,'#8a5838');g.fillStyle=hg;
 g.beginPath();g.moveTo(-44,-140);g.bezierCurveTo(-46,-96,-30,-66,0,-60);g.bezierCurveTo(30,-66,46,-96,44,-140);g.bezierCurveTo(42,-190,-42,-190,-44,-140);g.fill();
 // cheek blush, jaw shadow
 g.fillStyle='rgba(200,90,80,.15)';for(const sx of[-1,1]){g.beginPath();g.ellipse(sx*24,-104,10,7,0,0,7);g.fill();}
 g.fillStyle='rgba(60,30,20,.18)';g.beginPath();g.ellipse(0,-66,26,8,0,0,7);g.fill();
 // eyes
 for(const sx of[-1,1]){const ex=sx*18,ey=-124;g.fillStyle='#f6f2ec';g.beginPath();g.ellipse(ex,ey,9,5,0,0,7);g.fill();g.fillStyle='#4a3020';g.beginPath();g.arc(ex+1,ey,4,0,7);g.fill();g.fillStyle='#000';g.beginPath();g.arc(ex+1,ey,1.8,0,7);g.fill();g.fillStyle='#fff';g.fillRect(ex+2,ey-2.5,1.6,1.6);
  g.strokeStyle='#3a2216';g.lineWidth=1.6;g.beginPath();g.ellipse(ex,ey,9.5,5.5,0,Math.PI,0);g.stroke();
  g.fillStyle='#3a2418';g.beginPath();g.moveTo(ex-11,ey-13);g.quadraticCurveTo(ex,ey-19,ex+11,ey-12);g.lineTo(ex+11,ey-9);g.quadraticCurveTo(ex,ey-15,ex-11,ey-10);g.fill();}
 // nose
 g.strokeStyle='rgba(110,60,40,.55)';g.lineWidth=2;g.beginPath();g.moveTo(-2,-118);g.quadraticCurveTo(-6,-100,-8,-96);g.quadraticCurveTo(0,-92,8,-96);g.stroke();
 g.fillStyle='rgba(255,230,200,.35)';g.beginPath();g.ellipse(1,-108,2.5,8,0,0,7);g.fill();
 // mouth
 g.fillStyle='#9a4a40';g.beginPath();g.moveTo(-12,-82);g.quadraticCurveTo(0,-86,12,-82);g.quadraticCurveTo(0,-76,-12,-82);g.fill();
 // hair: base mass + strands + highlight
 g.fillStyle=L(0,-200,0,-120,[[0,'#3a281c'],[1,'#1a110c']]);g.beginPath();g.moveTo(-48,-128);g.bezierCurveTo(-56,-170,-30,-200,6,-196);g.bezierCurveTo(44,-194,58,-166,48,-126);g.bezierCurveTo(44,-150,30,-162,10,-164);g.bezierCurveTo(-10,-150,-30,-156,-48,-128);g.fill();
 g.strokeStyle='rgba(160,110,70,.4)';g.lineWidth=1.4;for(let i=0;i<16;i++){const x=-38+i*5;g.beginPath();g.moveTo(x,-186+Math.abs(i-8)*1.2);g.quadraticCurveTo(x+8,-176,x+12,-160);g.stroke();}
 // cool rim light on the far side, warm key from the wall
 g.globalCompositeOperation='lighter';g.strokeStyle='rgba(110,170,255,.55)';g.lineWidth=3;g.beginPath();g.moveTo(-44,-150);g.bezierCurveTo(-46,-96,-30,-66,0,-60);g.stroke();g.beginPath();g.moveTo(-160,120);g.bezierCurveTo(-158,30,-120,-8,-40,-20);g.stroke();
 g.strokeStyle='rgba(255,190,120,.35)';g.beginPath();g.moveTo(44,-150);g.bezierCurveTo(46,-96,30,-66,0,-60);g.stroke();g.globalCompositeOperation='source-over';
 g.restore();}
export function newsStudio(kind){const k='news4'+(kind||'');if(C[k])return C[k];const w=1280,h=460,[c,g]=cv(w,h),R=rnd(7+(kind||'').length*17);
 // studio set: dark blue-black room, floor reflection, light rig
 sky(g,w,h,['#04060c','#0a1222','#060a12']);for(let i=0;i<14;i++){g.fillStyle=`rgba(80,140,255,${.05+R()*.06})`;g.fillRect(i*w/14,0,2,h*.8);}
 for(let i=0;i<10;i++){sun(g,60+i*130,18,40,'rgba(255,240,220,.5)');}
 // video wall with the story scene
 const vx=430,vy=34,vw=820,vh=330;{const [sc2,sg]=cv(vw,vh);storyScene(kind||'big',sg,vw,vh,R);paintify(sc2,R,{passes:[[9,vw*vh/400,.35],[3,vw*vh/90,.45]]});
  g.fillStyle='#020306';g.fillRect(vx-12,vy-12,vw+24,vh+24);g.fillStyle=L2(g,vx-12,vy-12,vx+vw,vy+vh);g.fillRect(vx-8,vy-8,vw+16,vh+16);g.drawImage(sc2,vx,vy);
  g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=2;for(let x=vx+vw/4;x<vx+vw-1;x+=vw/4){g.beginPath();g.moveTo(x,vy);g.lineTo(x,vy+vh);g.stroke();}g.beginPath();g.moveTo(vx,vy+vh/2);g.lineTo(vx+vw,vy+vh/2);g.stroke();
  const gl=g.createLinearGradient(vx,vy,vx+vw*.6,vy+vh);gl.addColorStop(0,'rgba(255,255,255,.10)');gl.addColorStop(.4,'rgba(255,255,255,0)');g.fillStyle=gl;g.fillRect(vx,vy,vw,vh);
  // wall spill on the floor
  g.globalAlpha=.25;g.save();g.translate(0,(vy+vh)*2+30);g.scale(1,-1);g.drawImage(sc2,vx,vy+vh-80,vw,80);g.restore();g.globalAlpha=1;}
 // anchor desk
 anchor(g,230,300,1.0,R);
 const dg=g.createLinearGradient(0,372,0,h);dg.addColorStop(0,'#3a4458');dg.addColorStop(.06,'#d0362e');dg.addColorStop(.1,'#1a2232');dg.addColorStop(1,'#04060a');g.fillStyle=dg;g.beginPath();g.moveTo(0,h);g.lineTo(30,372);g.lineTo(460,372);g.lineTo(500,h);g.fill();
 g.fillStyle='rgba(255,255,255,.12)';g.fillRect(30,372,430,2);g.fillStyle='rgba(255,255,255,.9)';g.font='700 40px Oswald, sans-serif';g.textAlign='center';g.fillText('GNN',245,420);
 g.font='600 14px "Barlow Condensed", sans-serif';g.fillStyle='rgba(255,255,255,.55)';g.fillText('GLOBAL  NEWS  NETWORK',245,442);
 vign(g,w,h,.45);grain(g,w,h,8,R);return C[k]=c.toDataURL('image/jpeg',.9);}
function L2(g,x0,y0,x1,y1){const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,'#3a3f4a');q.addColorStop(.5,'#12151c');q.addColorStop(1,'#2a2e38');return q;}
// HQ textures: concrete floor with plank inlay, riveted wall panels, a war-room world map, a label plate
export function tex(kind){if(C['t'+kind])return C['t'+kind];const R=rnd(kind.length*13);let c,g;
 if(kind==='floor'){[c,g]=cv(256,256);g.fillStyle='#8a8478';g.fillRect(0,0,256,256);for(let i=0;i<2500;i++){g.fillStyle=`rgba(${R()<.5?0:255},${R()<.5?0:255},${R()<.5?0:255},${R()*.06})`;g.fillRect(R()*256,R()*256,1+R()*3,1+R()*3);}
  g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.strokeRect(1,1,254,254);g.strokeStyle='rgba(255,255,255,.08)';g.strokeRect(4,4,248,248);for(let k=0;k<6;k++){g.strokeStyle=`rgba(30,26,20,${.1+R()*.15})`;g.beginPath();const x=R()*256,y=R()*256;g.moveTo(x,y);g.lineTo(x+R()*60-30,y+R()*60-30);g.stroke();}}
 else if(kind==='wall'){[c,g]=cv(256,256);const s=g.createLinearGradient(0,0,0,256);s.addColorStop(0,'#5a5e58');s.addColorStop(1,'#3a3d38');g.fillStyle=s;g.fillRect(0,0,256,256);
  g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,126,256,4);g.fillRect(126,0,4,256);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(0,130,256,1);g.fillRect(130,0,1,256);
  g.fillStyle='rgba(20,20,18,.7)';for(const y of [10,118,138,246])for(let x=10;x<256;x+=28){g.beginPath();g.arc(x,y,2.2,0,7);g.fill();}
  for(let i=0;i<1500;i++){g.fillStyle=`rgba(0,0,0,${R()*.08})`;g.fillRect(R()*256,R()*256,2,2);}g.fillStyle='rgba(120,30,20,.15)';for(let i=0;i<12;i++)g.fillRect(R()*256,R()*256,2,20+R()*40);}
 else if(kind==='map'){[c,g]=cv(1024,512);g.fillStyle='#04121a';g.fillRect(0,0,1024,512);g.strokeStyle='rgba(80,220,255,.12)';for(let x=0;x<1024;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,512);g.stroke();}for(let y=0;y<512;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(1024,y);g.stroke();}
  g.fillStyle='rgba(60,200,240,.35)';for(let k=0;k<7;k++){const x=80+R()*860,y=80+R()*330;g.beginPath();for(let a=0;a<7;a+=.4){const r=40+R()*70;g.lineTo(x+Math.cos(a)*r*1.4,y+Math.sin(a)*r);}g.fill();}
  g.strokeStyle='rgba(255,90,60,.8)';g.lineWidth=3;for(let k=0;k<5;k++){g.beginPath();g.moveTo(R()*1024,R()*512);g.quadraticCurveTo(R()*1024,R()*200,R()*1024,R()*512);g.stroke();}
  for(let k=0;k<14;k++){g.fillStyle=R()<.5?'#ffcf5a':'#ff5a3c';g.beginPath();g.arc(R()*1024,R()*512,5,0,7);g.fill();}g.fillStyle='rgba(120,240,255,.8)';g.font='600 22px Oswald,sans-serif';g.fillText('STRATEGIC OVERVIEW · LIVE',24,36);}
 else if(kind==='crate'){[c,g]=cv(128,128);g.fillStyle='#5a4a2a';g.fillRect(0,0,128,128);for(let y=0;y<128;y+=16){g.fillStyle=`rgba(0,0,0,${.1+R()*.15})`;g.fillRect(0,y,128,2);}g.strokeStyle='#2a2010';g.lineWidth=8;g.strokeRect(4,4,120,120);g.beginPath();g.moveTo(8,8);g.lineTo(120,120);g.stroke();g.fillStyle='rgba(230,220,180,.5)';g.font='700 18px Oswald,sans-serif';g.fillText('AMMO',40,70);}
 return C['t'+kind]=c;}
export function plate(text,accent='#e8c060'){const [c,g]=cv(512,96);const s=g.createLinearGradient(0,0,0,96);s.addColorStop(0,'rgba(24,26,30,.95)');s.addColorStop(1,'rgba(8,9,11,.95)');g.fillStyle=s;g.fillRect(0,0,512,96);
 g.strokeStyle=accent;g.lineWidth=3;g.strokeRect(6,6,500,84);g.fillStyle=accent;g.fillRect(6,6,500,5);g.fillRect(20,40,10,16);g.fillRect(482,40,10,16);
 g.fillStyle='#f3e6c4';g.font='600 40px Oswald, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,52);return c;}
