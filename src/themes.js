// Battlefield themes: data + procedural voxel world builder (sky, terrain, props, life, specials).
import * as THREE from 'three';
import {Vox} from './models.js';
// 10.37+: Blender world kit hook. kinds lists which prop names use Blender models (null = all available).
export const WORLD_ART={get:null,on:true,kinds:null};
const wArt=(name,seed,col,unit,o)=>(WORLD_ART.on&&WORLD_ART.get&&(!WORLD_ART.kinds||WORLD_ART.kinds.has(name)))?WORLD_ART.get(name,seed,col,unit,o):null;
const C=h=>new THREE.Color(h);
// ---------- theme data ----------
// tiles: L/D = [base, variant] colours, acc = accent kind, glow = emissive accent colour
export const THEMES=[
{id:'desert',name:'Desert Outpost',desc:'Sand, sandbags and a burning sunset',sky:[0x3d6fae,0xe9b77a,0xf4d3a0],sun:[0xffd6a0,2.6,[-6,9,4]],hemi:[0xffe4c4,0x6a4a2c,1.35],fog:[0xe6c08e,44,140],exp:1.0,sat:1.08,sunDisc:0xfff0c8,
 tiles:{L:[0xd8c195,0xcdb586],D:[0x8a6a45,0x7d5f3c],acc:'desert'},frame:[0x5a4128,0x2a1f14],slab:0x4a3826,lab:'#f4e2c0',
 ground:{c:[0xc99b62,0xd8b07a,0xe7c690],amp:2.2,sc:.06,kind:'dunes'},props:[['tent',7],['palm',10],['tower',3],['rock',14],['bunker',4],['camel',0],['ruin',5]],
 part:{c:0xe8cfa2,n:420,s:.09,vy:-.05,vx:1.2,o:.55},life:['clouds','birds','jeep','heat'],fx:{smoke:0xd9b98a,deb:0xc8a46e,sfx:'thud'}},
{id:'arctic',name:'Arctic Tundra',desc:'Ice floes under a dancing aurora',sky:[0x061433,0x1b3d6b,0x6d8fb5],sun:[0xbcd6ff,1.5,[5,8,-6]],hemi:[0xa8c8ff,0x334a66,1.5],fog:[0x4b6e96,28,110],exp:1.1,sat:1.0,stars:1,
 tiles:{L:[0xe6f4ff,0xd6ebfa],D:[0x5e8db5,0x507fa8],acc:'ice'},frame:[0xbfd9ee,0x6c8cab],slab:0x3f5b78,lab:'#123050',
 ground:{c:[0xb8d4ea,0xdcecf8,0xffffff],amp:1.3,sc:.05,kind:'floes'},props:[['pine',16,1],['iceberg',10],['igloo',4],['rock',8,0x8aa0b4],['tower',2]],
 part:{c:0xffffff,n:900,s:.11,vy:-1.1,vx:.4,o:.9},life:['aurora','clouds','birds'],fx:{smoke:0xf2f8ff,deb:0xbfe6ff,sfx:'ice'}},
{id:'jungle',name:'Jungle Ruins',desc:'Mossy temple stones lost in the canopy',sky:[0x4f8fb0,0xa8d0b0,0xd8e8c0],sun:[0xfff1c0,2.2,[4,10,3]],hemi:[0xd8f0c0,0x2e4a1c,1.6],fog:[0x7fa77a,22,85],exp:1.0,sat:1.15,
 tiles:{L:[0xa9a287,0x9c967a],D:[0x55663f,0x4b5c37],acc:'moss'},frame:[0x6e6a58,0x3e4a2a],slab:0x3c3a2c,lab:'#e8f0c8',
 ground:{c:[0x2f5a22,0x3f7a2a,0x5c9a3a],amp:3.5,sc:.07,kind:'hills'},props:[['jtree',26],['pyramid',2],['ruin',8],['column',8],['rock',10,0x6f6e60],['fern',30]],
 part:{c:0xd8ff8a,n:160,s:.07,vy:.15,vx:.3,o:.9,glow:1},life:['birds','clouds'],fx:{smoke:0x8ab070,deb:0x6a8a3a,sfx:'thud'}},
{id:'urban',name:'Urban Warzone',desc:'Shattered blocks, burning cars, ash',sky:[0x3a3a48,0x8a6a5a,0xd8925a],sun:[0xffb878,2.2,[-5,8,-4]],hemi:[0xd8d0cc,0x4a3a2c,1.6],fog:[0x7a6a5e,24,95],exp:1.05,sat:1.0,
 tiles:{L:[0x9c9b96,0x8f8e89],D:[0x3d3d40,0x343437],acc:'urban'},frame:[0x55555a,0xb8a040],slab:0x2a2a2c,lab:'#f0e6c0',
 ground:{c:[0x4a4744,0x5a5652,0x6b6560],amp:.6,sc:.2,kind:'rubble'},props:[['building',16],['car',8],['rubble',22],['barrier',10],['lamp',6],['tank',2]],
 part:{c:0x9a948c,n:500,s:.08,vy:-.25,vx:.6,o:.6},life:['fires','birds','heli'],fx:{smoke:0x55524e,deb:0x7a7672,sfx:'crunch'}},
{id:'carrier',name:'Naval Carrier',desc:'Flight deck on a rolling ocean',sky:[0x2f6fb8,0x8fc0e8,0xcfe6f6],sun:[0xfff6e0,2.4,[6,10,5]],hemi:[0xdceeff,0x2a4a66,1.6],fog:[0x9cc4e2,35,140],exp:1.05,sat:1.05,sunDisc:0xffffff,
 tiles:{L:[0x7a8086,0x737980],D:[0x50555b,0x4a4f55],acc:'deck'},frame:[0x45494e,0xe0c030],slab:0x303438,lab:'#ffffff',
 ground:{kind:'ocean',c:[0x1d5f8f,0x2a7ab0,0x8fd0f0]},props:[],part:{c:0xffffff,n:120,s:.06,vy:0,vx:3,o:.5},life:['carrier','clouds','birds','ships','jets'],fx:{smoke:0xcfd8e0,deb:0x8a9096,sfx:'thud'}},
{id:'moon',name:'Moon Base',desc:'Low gravity, Earthrise over the craters',sky:[0x000000,0x02030a,0x0a0c16],sun:[0xffffff,3,[-7,6,3]],hemi:[0x6a7090,0x101010,.7],fog:[0x05060c,40,160],exp:1.1,sat:.9,stars:2,grav:.17,
 tiles:{L:[0xbcb9b1,0xb0ada5],D:[0x6a6864,0x5f5d5a],acc:'crater'},frame:[0xd8dce4,0x3a8adf],slab:0x2a2b30,lab:'#1a2a44',
 ground:{c:[0x5a5856,0x7a7874,0x9a9792],amp:2.5,sc:.05,kind:'craters'},props:[['dome',4],['antenna',3],['rover',3],['rock',16,0x77746f],['flag',1]],
 part:{c:0xc8c4bc,n:60,s:.05,vy:.03,vx:.05,o:.4},life:['earth','lander'],fx:{smoke:0xb8b4ac,deb:0x9a968e,sfx:'zap'}},
{id:'volcano',name:'Volcanic Forge',desc:'Obsidian over rivers of lava',sky:[0x1a0606,0x7a2008,0xff6a1a],sun:[0xffa060,2.4,[3,8,-6]],hemi:[0xffb08a,0x4a1a0a,1.9],fog:[0x5a1a08,26,110],exp:1.3,sat:1.15,
 tiles:{L:[0x8a7a72,0x7e6e66],D:[0x2e252a,0x1c161a],acc:'lava',glow:0xff5a14},frame:[0x1a1416,0xff4a10],slab:0x120c0c,lab:'#ffb080',
 ground:{c:[0x1c1416,0x2a2024,0x3e3034],amp:3.2,sc:.08,kind:'hills',liquid:[-1.4,0xff4a0a]},props:[['volcano',2],['spike',18,0x2a2024],['crystal',10,0xff6a20],['rock',10,0x2e2428]],
 part:{c:0xff8a2a,n:380,s:.08,vy:1.4,vx:.2,o:1,glow:1},life:['lavaglow','smokeplume'],fx:{smoke:0x3a2a24,deb:0xff6a20,sfx:'hiss'}},
{id:'nightops',name:'Night Ops',desc:'Moonlit base, sweeping searchlights (N = NVG)',sky:[0x02040c,0x0a1428,0x1a2840],sun:[0xa8c0ff,2.0,[6,9,-4]],hemi:[0x7a98d8,0x1a2030,1.7],fog:[0x0c1626,24,85],exp:1.35,sat:.9,stars:1,moon:1,
 tiles:{L:[0x56709a,0x4e6890],D:[0x223250,0x131d30],acc:'grid',glow:0x2ad0ff},frame:[0x1a222e,0x2ad0ff],slab:0x0a0e14,lab:'#9ad8ff',
 ground:{c:[0x141c26,0x1c2632,0x26323e],amp:1,sc:.08,kind:'hills'},props:[['tower',5],['bunker',6],['tent',6],['fence',14],['pine',10,0],['container',8]],
 part:{c:0xaac8ff,n:120,s:.05,vy:.05,vx:.2,o:.5},life:['searchlights','fires'],fx:{smoke:0x2a3440,deb:0x3a4a5e,sfx:'thud'}},
{id:'sakura',name:'Cherry Blossom Fortress',desc:'Pagodas, lanterns and falling petals',sky:[0x7aa8d8,0xf2c4d0,0xfde8e0],sun:[0xffe0d0,2.2,[-5,9,4]],hemi:[0xffe8f0,0x5a3a40,1.6],fog:[0xf0d0d8,28,110],exp:1.05,sat:1.1,sunDisc:0xfff4f0,
 tiles:{L:[0xf2e6dc,0xeadcd0],D:[0x6e4a52,0x63424a],acc:'petal'},frame:[0x8a2a22,0x2a1a1a],slab:0x3a2420,lab:'#fff0e0',
 ground:{c:[0x5f8a3e,0x76a04a,0x9ab862],amp:2.4,sc:.06,kind:'hills'},props:[['sakura',22],['pagoda',3],['lantern',10],['torii',2],['rock',8,0x8a8a80],['mountain',3]],
 part:{c:0xffb0c8,n:520,s:.1,vy:-.6,vx:.7,o:.95},life:['clouds','birds'],fx:{smoke:0xffd0dc,deb:0xff9ab8,sfx:'chime'}},
{id:'mars',name:'Mars Colony',desc:'Red dust, twin moons, glass habitats',sky:[0x3a1a14,0xb0603a,0xd8a070],sun:[0xffe0c0,2.2,[-6,7,-3]],hemi:[0xf0b090,0x4a2014,1.4],fog:[0xb8704a,25,105],exp:1.05,sat:1.05,sunDisc:0xfff0e0,grav:.38,
 tiles:{L:[0xd49464,0xc88a5a],D:[0x8a4628,0x7e3e22],acc:'crater'},frame:[0xdedad4,0xff7a2a],slab:0x3a1a10,lab:'#4a1a08',
 ground:{c:[0x8e4426,0xb05a32,0xcc7a4a],amp:3.5,sc:.05,kind:'mesas'},props:[['dome',5],['rover',3],['antenna',3],['rock',18,0x8a3e22],['mountain',4,0xa04a2a],['solar',8]],
 part:{c:0xd88a5a,n:500,s:.08,vy:-.1,vx:2.2,o:.6},life:['moons','lander'],fx:{smoke:0xc07040,deb:0xa04a2a,sfx:'thud'}},
{id:'cyber',name:'Cyber Grid',desc:'Neon wireframe city on a synthwave horizon',sky:[0x05010f,0x2a0a4a,0xff3a8a],sun:[0xc080ff,1.2,[5,8,5]],hemi:[0x8a6aff,0x10061a,1.0],fog:[0x1a0630,30,120],exp:1.1,sat:1.2,stars:1,
 tiles:{L:[0x1e2850,0x1a2348],D:[0x0a0d1e,0x080a18],acc:'neon',glow:0x20f0ff},frame:[0x0a0a14,0xff2ad0],slab:0x05050a,lab:'#ff7ae8',
 ground:{kind:'grid',c:[0x0a0418,0xff2ad0,0x20f0ff]},props:[['neontower',24],['pyramidneon',3]],
 part:{c:0x60f0ff,n:220,s:.06,vy:.4,vx:0,o:.9,glow:1},life:['synthsun','hovercars'],fx:{smoke:0x8a2aff,deb:0x20f0ff,sfx:'zap'}},
{id:'classic',name:'Classic Hall',desc:'Marble and walnut in a grand library',sky:[0x1a120c,0x3a2618,0x5a3a22],sun:[0xffe0b0,2.0,[-4,10,3]],hemi:[0xffe8cc,0x3a2414,1.3],fog:[0x2a1a10,34,80],exp:1.08,sat:1.02,
 tiles:{L:[0xece6da,0xe2dbcd],D:[0x6a3f22,0x5c361c],acc:'marble'},frame:[0x3a2212,0xc8a040],slab:0x24140a,lab:'#f0d890',
 ground:{kind:'floor',c:[0x4a2e1a,0x5a3820,0x3a2414]},props:[['shelf',14],['column',10,0xd8d0c0],['candle',10],['globe',2],['armchair',3]],
 part:{c:0xffe8b0,n:140,s:.04,vy:.05,vx:.05,o:.6,glow:1},life:['candles','chandelier'],fx:{smoke:0xd8d0c0,deb:0xece6da,sfx:'clack'}},
{id:'snowglobe',name:'Snow Globe',desc:'A tiny winter village inside the glass',sky:[0x2a1a12,0x6a4026,0xc08a50],sun:[0xfff0d8,2.0,[4,10,5]],hemi:[0xfff4e8,0x3a2c2c,1.6],fog:[0xd8c8b8,40,120],exp:1.05,sat:1.05,
 tiles:{L:[0xf6f8fc,0xeef2f8],D:[0x2e5c3a,0x285234],acc:'snow'},frame:[0xb82828,0xf0d060],slab:0x5a1414,lab:'#ffffff',
 ground:{c:[0xe6eef6,0xf2f6fa,0xffffff],amp:1.6,sc:.08,kind:'globe'},props:[['house',10],['pine',18,1],['snowman',5],['lamp',6],['tree',1]],
 part:{c:0xffffff,n:900,s:.1,vy:-.5,vx:.25,o:.95},life:['dome','swirl'],fx:{smoke:0xffffff,deb:0xffffff,sfx:'chime'}},
{id:'strait',name:'Ocean Strait',desc:'A naval board on open water at golden hour',sky:[0x24508a,0xe0a070,0xf6d6a8],sun:[0xffc890,2.3,[-7,6,4]],hemi:[0xffe0c0,0x1a3a5a,1.5],fog:[0xd8a880,34,140],exp:1.05,sat:1.08,sunDisc:0xfff0c8,
 tiles:{L:[0x8aa6b8,0x7f9bad],D:[0x2e5a78,0x285270],acc:'deck'},frame:[0x24323e,0xd8b048],slab:0x1c2a36,lab:'#fff4e0',
 ground:{kind:'ocean',c:[0x184e78,0x2a6c9a,0xf0b880]},props:[],part:{c:0xffffff,n:140,s:.06,vy:0,vx:3.4,o:.45},life:['ships','clouds','birds','jets'],fx:{smoke:0xd8d0c8,deb:0x7f9bad,sfx:'thud'}},
{id:'stratos',name:'Stratosphere',desc:'An air board high above the clouds',sky:[0x0c2a6a,0x4a86d8,0xc8e0ff],sun:[0xffffff,2.7,[4,12,-3]],hemi:[0xe0ecff,0x6a7a90,1.6],fog:[0xc8dcf4,45,160],exp:1.08,sat:1.0,sunDisc:0xffffff,
 tiles:{L:[0xe8eef6,0xdde5f0],D:[0x6a84a8,0x5f799d],acc:'grid'},frame:[0x9aaac0,0x38d6ff],slab:0x50607a,lab:'#0c2040',
 ground:{kind:'none'},props:[],part:{c:0xffffff,n:110,s:.08,vy:0,vx:2.2,o:.55},life:['cloudsea','jets','clouds'],fx:{smoke:0xffffff,deb:0x6a84a8,sfx:'chime'}},
{id:'skyisland',name:'Sky Island',desc:'A floating fortress above a sea of clouds',sky:[0x3a7ad8,0x9ac8f4,0xf0f6ff],sun:[0xfff8e0,2.5,[-5,10,5]],hemi:[0xeaf4ff,0x5a6a4a,1.7],fog:[0xd8eaf8,40,150],exp:1.05,sat:1.1,sunDisc:0xffffff,
 tiles:{L:[0xa8d870,0x9ccc64],D:[0x5c9a3e,0x548f38],acc:'flower'},frame:[0x6a5038,0x8acf50],slab:0x4a3a2a,lab:'#fffef0',
 ground:{kind:'none'},props:[],part:{c:0xffffff,n:90,s:.07,vy:.1,vx:.6,o:.6},life:['island','cloudsea','floaters','birds','waterfall'],fx:{smoke:0xffffff,deb:0x8acf50,sfx:'chime'}},
];
// 6.3 Twenty Boards: twenty more voxel battlefields built from the same world kit.
// row: id, name, desc, sky[3], tiles L/D, acc, ground kind + colours, props, particles, life, sfx, extra
const mk=(id,name,desc,sky,L,D,acc,gk,gc,props,part,life,sfx,x={})=>({id,name,desc,sky,sun:[x.sun||0xfff0d8,x.si||2.3,x.sp||[-5,9,4]],hemi:[x.hs||0xe8ecf4,x.hg||0x4a4030,1.6],fog:[x.fog||sky[1],x.fn||28,x.ff||115],exp:x.exp||1.05,sat:x.sat||1.05,...(x.stars?{stars:1}:{}),...(x.disc?{sunDisc:x.disc}:{}),
 tiles:{L:[L,L-0x0a0a0a],D:[D,D-0x080808],acc},frame:x.frame||[D-0x101010,L],slab:x.slab||D-0x181818,lab:x.lab||'#f4ecd8',
 ground:gk==='none'?{kind:'none'}:gk==='ocean'?{kind:'ocean',c:gc}:{c:gc,amp:x.amp||1.6,sc:x.sc||.06,kind:gk},props,part,life,fx:{smoke:x.smoke||0xd0c8c0,deb:x.deb||D,sfx}});
THEMES.push(
mk('savanna','Savanna Plains','Golden grass, acacias and a red sun',[0x4a7ab0,0xf0a860,0xf8d890],0xd8c070,0x8a7038,'desert','hills',[0xb89a48,0xc8aa58,0xd8bc70],[['tree',14],['rock',10],['tent',3],['camel',4]],{c:0xf0d8a0,n:220,s:.07,vy:-.05,vx:.8,o:.5},['clouds','birds','heat','jeep'],'thud',{sun:0xffc890,si:2.6}),
mk('canyon','Red Canyon','Mesas glowing over a dry riverbed',[0x5a8ac0,0xe89060,0xf4c088],0xd89a68,0x8a4a30,'desert','mesas',[0xb05a38,0xc8704a,0xd88a5a],[['rock',18,0xa0583a],['ruin',4],['bunker',3],['tower',2]],{c:0xe8b088,n:300,s:.08,vy:-.05,vx:1,o:.5},['clouds','birds','heat'],'thud',{amp:2.6}),
mk('steppe','Frozen Steppe','Wind-scoured grass under a pale winter sky',[0x6a88a8,0xb8c8d8,0xe0e8f0],0xd8dcd0,0x6a7460,'snow','hills',[0x8a9478,0xa8b098,0xdce4e8],[['pine',8,1],['rock',12,0x8a8e90],['fence',8],['house',3]],{c:0xffffff,n:600,s:.09,vy:-.8,vx:1.4,o:.8},['clouds','birds'],'ice',{sun:0xd8e4ff,si:1.8}),
mk('glacier','Glacier Pass','Blue ice walls in a mountain saddle',[0x0e2a58,0x4a7ab0,0xa8c8e8],0xeef8ff,0x4a7aa8,'ice','floes',[0xa8c8e0,0xd0e4f4,0xffffff],[['iceberg',14],['mountain',6],['rock',8,0x9ab0c4],['tower',1]],{c:0xffffff,n:700,s:.1,vy:-1,vx:.6,o:.85},['aurora','clouds'],'ice',{stars:1,si:1.6}),
mk('bayou','Misty Bayou','Cypress swamp and drifting fireflies',[0x3a5a48,0x7a9a78,0xb8c8a0],0x9a9a70,0x3e4e2e,'moss','ocean',[0x2e4a32,0x3e5e3e,0x8a9a60],[['jtree',18],['fern',24],['house',2],['lantern',6]],{c:0xe8ff8a,n:180,s:.07,vy:.1,vx:.2,o:.9,glow:1},['birds','clouds'],'hiss',{fn:16,ff:70}),
mk('oasis','Desert Oasis','Palms ringing a blue spring',[0x3a78c0,0xe8c088,0xf8e0b0],0xe8d0a0,0x9a7848,'desert','dunes',[0xd0a868,0xe0bc80,0xf0d098],[['palm',18],['tent',6],['camel',5],['ruin',3]],{c:0xf0dcb0,n:260,s:.08,vy:-.05,vx:1,o:.5},['clouds','birds','heat'],'thud',{amp:1.8}),
mk('highlands','Misty Highlands','Heather hills and a stone keep',[0x5a7088,0x9aa8b0,0xd0d8d8],0xa8b090,0x4a5a3e,'moss','hills',[0x5a6a40,0x7a8050,0x8a6a7a],[['ruin',6],['rock',14,0x7a7a74],['fence',10],['tower',2],['pine',8]],{c:0xffffff,n:200,s:.08,vy:-.3,vx:1.6,o:.5},['clouds','birds'],'clack',{fn:18,ff:80,si:1.8}),
mk('autumn','Autumn Forest','Maples dropping orange leaves',[0x5a88b8,0xe0a870,0xf0d0a0],0xd8a868,0x7a4a2a,'petal','hills',[0x8a5a2a,0xb8702a,0xd8902a],[['tree',22],['sakura',6],['house',3],['fence',8]],{c:0xe87a2a,n:300,s:.09,vy:-.4,vx:.6,o:.9},['birds','clouds'],'thud',{sun:0xffc888}),
mk('rainforest','Monsoon Rainforest','Warm rain over a green canopy',[0x3a5a5a,0x6a8a80,0xa0b8a8],0x8a9a78,0x2e4a2a,'moss','hills',[0x2a4a1e,0x3a6a28,0x4a7a32],[['jtree',30],['fern',30],['pyramid',1],['column',6]],{c:0xc8e0ff,n:1000,s:.06,vy:-2.4,vx:.2,o:.6},['clouds','birds'],'hiss',{fn:16,ff:72,si:1.6}),
mk('atoll','Coral Atoll','A sandbar in a turquoise lagoon',[0x2a80d0,0x80c8f0,0xd8f0ff],0xf0e4c0,0x3aa0b0,'deck','ocean',[0x1a8ab0,0x40b8d0,0xf0d8a0],[],{c:0xffffff,n:140,s:.06,vy:0,vx:2.6,o:.45},['ships','clouds','birds','jets'],'thud',{disc:0xffffff}),
mk('dam','Mountain Dam','Concrete crest above a roaring spillway',[0x4a7aa8,0x9ab8d0,0xd8e4ee],0xb8b8b0,0x505860,'urban','floor',[0x6a6e70,0x7a7e80,0x8a8e90],[['mountain',6],['tower',3],['container',4],['lamp',8]],{c:0xffffff,n:240,s:.07,vy:.2,vx:.4,o:.5},['waterfall','clouds','birds'],'clack'),
mk('harbor','Night Harbor','Cranes and containers under sodium lamps',[0x060a1a,0x1a2a48,0x3a4a6a],0x8a8a88,0x2a3038,'urban','ocean',[0x0a1a30,0x16304a,0x8a7a50],[['container',14],['lamp',10],['barrier',6]],{c:0xc8c8d8,n:200,s:.05,vy:-.1,vx:.5,o:.4},['ships','searchlights','clouds'],'clack',{stars:1,sun:0xffb870,si:1.2}),
mk('factory','Steel Works','Smokestacks and molten slag',[0x2a2a30,0x6a4a3a,0xb06a3a],0x8a847c,0x3a302a,'lava','rubble',[0x3a3430,0x4a4440,0x5a524a],[['building',10],['container',8],['tower',4],['rubble',14]],{c:0xff9a4a,n:260,s:.07,vy:.6,vx:.3,o:.8,glow:1},['fires','smokeplume'],'crunch',{sun:0xff9a5a}),
mk('bazaar','Old Bazaar','Lantern-lit stalls in a walled city',[0x2a3a6a,0xc87a5a,0xf0b878],0xe0c898,0x8a5a3a,'marble','floor',[0xa87a50,0xb88a60,0xc89a70],[['house',10],['tent',8],['lantern',12],['column',4]],{c:0xffd890,n:120,s:.06,vy:.3,vx:.2,o:.8,glow:1},['birds','fires'],'clack',{sun:0xffb070}),
mk('palace','Mirror Palace','Marble halls and gilded columns',[0x2a2040,0x6a4a6a,0xc8a0a0],0xf4ece0,0x8a6a4a,'marble','floor',[0xd8ccb8,0xe8dcc8,0xf0e8d8],[['column',14],['candle',10],['armchair',4],['shelf',4]],{c:0xffe8a0,n:90,s:.05,vy:.1,vx:.1,o:.8,glow:1},['chandelier','candles'],'chime',{frame:[0x4a3428,0xe8c060]}),
mk('ruins','Ancient Ruins','Broken colonnades on a sunlit hill',[0x4a88c8,0xd8c8a0,0xf4ecd0],0xe8dcc0,0x9a8a6a,'marble','hills',[0xa8a070,0xb8b080,0xc8c098],[['column',14],['ruin',10],['rock',8,0xc8c0b0],['tree',6]],{c:0xffffff,n:80,s:.06,vy:.05,vx:.4,o:.4},['birds','clouds','heat'],'clack'),
mk('asteroid','Asteroid Mine','Drills on a tumbling rock in deep space',[0x020208,0x0a0a1a,0x1a1a30],0x8a8a8a,0x3a3a40,'crater','craters',[0x4a4a4e,0x5a5a5e,0x6a6a70],[['crystal',10],['solar',4],['rover',2],['antenna',3],['dome',2]],{c:0xffffff,n:60,s:.04,vy:0,vx:.1,o:.6},['moons','lander','rover'],'zap',{stars:1,sun:0xffffff,si:2.8}),
mk('neonrain','Neon Rain','Rain-slick rooftops in a midnight megacity',[0x05030f,0x1a0a3a,0x4a1a6a],0x3a3a50,0x101020,'neon','grid',[0x101028,0x1a1a3a,0x2a2a50],[['neontower',14],['pyramidneon',2],['antenna',6]],{c:0x8ab8ff,n:900,s:.05,vy:-2.6,vx:.3,o:.6},['hovercars','searchlights','synthsun'],'zap',{stars:1,sun:0xc06aff,si:1.4,slab:0x0a0a18,frame:[0x14142a,0xff3ad8]}),
mk('ashfields','Ash Fields','Grey ash drifting from a distant eruption',[0x2a2420,0x6a4a3a,0xa86a4a],0x8a7a70,0x2a2220,'lava','craters',[0x2a2624,0x3a3430,0x4a4440],[['volcano',1],['rock',16,0x3a3634],['spike',8],['rubble',10]],{c:0xb0a8a0,n:700,s:.08,vy:-.4,vx:.8,o:.7},['lavaglow','smokeplume','fires'],'hiss',{sun:0xff8a4a,si:1.8}),
mk('tundranight','Polar Night','Snowfields under a green aurora',[0x020a1a,0x0a2040,0x1a4a5a],0xdce8f4,0x3a5a7a,'snow','floes',[0x9ab4c8,0xc8dcec,0xf0f8ff],[['pine',14,1],['igloo',4],['snowman',2],['iceberg',6]],{c:0xffffff,n:800,s:.1,vy:-.9,vx:.3,o:.9},['aurora','clouds'],'ice',{stars:1,sun:0x9ad8ff,si:1.2})
);
export const themeById=id=>THEMES.find(t=>t.id===id)||THEMES[0];
// ---------- noise ----------
const hsh=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295;};
function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 const a=hsh(xi,yi),b=hsh(xi+1,yi),c=hsh(xi,yi+1),d=hsh(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
const fbm=(x,y)=>vn(x,y)*.6+vn(x*2.1,y*2.1)*.28+vn(x*4.3,y*4.3)*.12;
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967295;};}
// ---------- voxel prop library (unit voxels; y up from 0; centred on x/z) ----------
// each returns optional glow voxels via g (Vox) for emissive bits
function P(name,v,g,r,col){
 const box=(x0,y0,z0,x1,y1,z1,c,t=v)=>t.box(x0,y0,z0,x1,y1,z1,c);
 const leafy=(cx,cy,cz,rad,c1,c2)=>{for(let x=-rad;x<=rad;x++)for(let y=-rad;y<=rad;y++)for(let z=-rad;z<=rad;z++)if(x*x+y*y*1.4+z*z<=rad*rad+.5&&r()>.12)v.set(cx+x,cy+y,cz+z,r()<.5?c1:c2);};
 switch(name){
 case 'tent':{const c=col||[0x7a6a48,0xb8a070,0x4a5a34][r()*3|0];for(let y=0;y<5;y++)box(-5+y,y,-4,5-y,y,4,c);box(-1,0,4,1,2,4,0x2a2218);break;}
 case 'bunker':box(-5,0,-4,5,2,4,0x8a8478);box(-5,3,-4,5,3,4,0xa09888);box(-3,2,4,3,2,4,0x1a1a1a);for(let x=-5;x<=5;x+=2)box(x,4,-4,x+1,4,4,0xb8a478);break;
 case 'tower':{for(const[x,z]of[[-2,-2],[2,-2],[-2,2],[2,2]])box(x,0,z,x,11,z,0x5a4632);box(-3,12,-3,3,12,3,0x6a5038);box(-3,13,-3,3,14,-3,0x6a5038);box(-3,13,3,3,14,3,0x6a5038);
  for(let y=0;y<3;y++)box(-3+y,17+y,-3+y,3-y,17+y,3-y,0x4a3a2a);for(const[x,z]of[[-3,-3],[3,-3],[-3,3],[3,3]])box(x,13,z,x,16,z,0x4a3a2a);g.set(0,15,0,0xffe08a);break;}
 case 'palm':{let x=0,z=0;const h=10+(r()*5|0);for(let y=0;y<h;y++){if(y%4===3)x+=r()<.5?1:0;v.set(x,y,z,y%2?0x8a6a3a:0x7a5a2e);}
  for(let a=0;a<6;a++){const dx=Math.cos(a*1.05),dz=Math.sin(a*1.05);for(let k=1;k<6;k++)v.set(Math.round(x+dx*k),h-Math.floor(k*k/10),Math.round(z+dz*k),k%2?0x3a7a2a:0x4a8a32);}v.set(x,h,z,0x4a8a32);break;}
 case 'pine':{const snow=col===1;const h=12+(r()*6|0);box(0,0,0,0,3,0,0x4a3220);for(let y=3;y<h;y++){const rr=Math.max(0,Math.round((h-y)*.38));for(let x=-rr;x<=rr;x++)for(let z=-rr;z<=rr;z++)if(x*x+z*z<=rr*rr+.3)v.set(x,y,z,snow&&(y%3===0||r()<.25)?0xf4f8ff:(r()<.5?0x1f4a2a:0x285a32));}v.set(0,h,0,snow?0xffffff:0x2a5a32);break;}
 case 'jtree':{const h=12+(r()*8|0);box(0,0,0,1,h,1,0x5a4028);box(-1,0,-1,2,1,2,0x5a4028);leafy(0,h,0,4,0x2a6a22,0x3a8a2a);leafy(3,h-3,2,3,0x2f7a26,0x4a9a32);for(let k=0;k<6;k++){const x=(r()*6|0)-3,z=(r()*6|0)-3;for(let y=h-4;y>h-8;y--)v.set(x,y,z,0x3a7a2a);}break;}
 case 'sakura':{const h=7+(r()*4|0);let x=0;for(let y=0;y<h;y++){v.set(x,y,0,0x4a2a22);if(y===4)x++;}leafy(x,h+1,0,4,0xffb0c8,0xff8aaa);leafy(x-3,h-1,1,3,0xffc8d8,0xffa0bc);leafy(x+2,h,-2,3,0xff9ab8,0xffd0e0);break;}
 case 'tree':{box(0,0,0,0,2,0,0x4a3220);for(let y=2;y<20;y++){const rr=Math.round((20-y)*.4);for(let x=-rr;x<=rr;x++)for(let z=-rr;z<=rr;z++)if(x*x+z*z<=rr*rr+.3){if(x*x+z*z>=(rr-1)*(rr-1)&&r()<.12)g.set(x,y,z,[0xff3030,0xffd040,0x40a0ff][r()*3|0]);else v.set(x,y,z,0x1f5a2a);}}g.set(0,20,0,0xffe060);g.set(0,21,0,0xffe060);break;}
 case 'fern':for(let a=0;a<5;a++){const dx=Math.cos(a*1.26),dz=Math.sin(a*1.26);for(let k=0;k<4;k++)v.set(Math.round(dx*k),k<2?k:2-(k-2),Math.round(dz*k),k%2?0x3a8a2a:0x2a6a1a);}break;
 case 'rock':{const c=col||0x9a8a72,s=2+(r()*3|0);for(let x=-s;x<=s;x++)for(let y=0;y<=s;y++)for(let z=-s;z<=s;z++)if(x*x+(y*1.3)**2+z*z<=s*s+r()*2)v.set(x,y,z,(r()<.3?new THREE.Color(c).multiplyScalar(.85).getHex():c));break;}
 case 'iceberg':{const s=4+(r()*4|0);for(let x=-s;x<=s;x++)for(let z=-s;z<=s;z++){const d=Math.hypot(x,z);if(d>s)continue;const h=Math.round((s-d)*1.4+r()*2);for(let y=0;y<=h;y++)v.set(x,y,z,y>h-1?0xffffff:(r()<.5?0xcfe8f8:0xb8dcf2));}break;}
 case 'igloo':for(let x=-4;x<=4;x++)for(let y=0;y<=4;y++)for(let z=-4;z<=4;z++){const d=x*x+y*y+z*z;if(d<=17&&d>=8)v.set(x,y,z,(x+y+z)%3?0xf2f8ff:0xd8e8f4);}box(-1,0,4,1,2,6,0xe8f2fc);box(0,0,6,0,1,6,0x10202a);break;
 case 'camel':break;
 case 'ruin':{const c=col||0xb8a078;const w=4+(r()*4|0);for(let x=-w;x<=w;x++){const h=Math.round(2+r()*6*(1-Math.abs(x)/w)+2);for(let y=0;y<h;y++)if(!(y>1&&y<4&&Math.abs(x)===1))v.set(x,y,0,r()<.2?0x8a7858:c),v.set(x,y,1,c);}for(let k=0;k<4;k++)v.set((r()*8|0)-4,0,2+(r()*3|0),c);break;}
 case 'pyramid':for(let y=0;y<12;y++)box(-12+y,y,-12+y,12-y,y,12-y,y%2?0x8a8a6a:0x7a7a5a);for(let k=0;k<60;k++){const y=r()*10|0;v.set(-12+y+(r()*(24-2*y)|0),y,12-y,0x3a7a2a);}break;
 case 'column':{const c=col||0xb0aa90;box(-1,0,-1,1,0,1,c);for(let y=1;y<10;y++)if(r()>.04)box(0,y,0,0,y,0,c),v.set(-1,y,0,c),v.set(1,y,0,c),v.set(0,y,-1,c),v.set(0,y,1,c);box(-1,10,-1,1,10,1,c);break;}
 case 'building':{const w=3+(r()*3|0),d=3+(r()*3|0),h=8+(r()*14|0),c=[0x8a8076,0x7a7470,0x9a8a7a,0x6a6460][r()*4|0];
  for(let y=0;y<h;y++)for(let x=-w;x<=w;x++)for(let z=-d;z<=d;z++){if(Math.abs(x)!==w&&Math.abs(z)!==d&&y%4!==0)continue;const top=h-(Math.abs(x+z*2)%5)*1.6*(r()<.9?1:0);if(y>top)continue;
   const win=y%4===2&&(x+z)%2===0&&(Math.abs(x)===w||Math.abs(z)===d);if(win){if(r()<.18)g.set(x,y,z,0xffa040);else v.set(x,y,z,0x1a1a1e);}else v.set(x,y,z,r()<.1?0x4a4440:c);}break;}
 case 'car':{const burnt=r()<.6,c=burnt?0x2a2624:[0x8a2a22,0x2a4a7a,0xb8b0a0][r()*3|0];box(-4,1,-2,4,2,2,c);box(-2,3,-2,2,4,2,c);box(-1,3,-2,1,4,2,0x1a1a1e);for(const[x,z]of[[-3,-2],[3,-2],[-3,2],[3,2]])v.set(x,0,z,0x111111);if(burnt)g.set(0,3,0,0xff6a1a);break;}
 case 'tank':box(-6,1,-3,6,3,3,0x4a4a3a);box(-3,4,-2,3,5,2,0x4a4a3a);box(3,5,0,10,5,0,0x3a3a2c);box(-6,0,-3,6,0,-3,0x222222);box(-6,0,3,6,0,3,0x222222);break;
 case 'rubble':for(let k=0;k<14;k++){const x=(r()*8|0)-4,z=(r()*8|0)-4,y=k<8?0:(r()*2|0);v.set(x,y,z,[0x6a6460,0x8a8076,0x4a4440,0x9a7a5a][r()*4|0]);}break;
 case 'barrier':for(let x=-4;x<=4;x++){box(x,0,0,x,2,0,(x>>1)%2?0xd8d0c0:0xc84028);}break;
 case 'lamp':box(0,0,0,0,12,0,0x2a2a2e);box(0,12,0,2,12,0,0x2a2a2e);g.set(2,11,0,0xffd890);break;
 case 'fence':for(let x=-6;x<=6;x++){if(x%3===0)box(x,0,0,x,4,0,0x5a5a5e);v.set(x,2,0,0x7a7a80);v.set(x,4,0,0x7a7a80);}break;
 case 'container':{const c=[0x8a3a22,0x2a5a7a,0x6a7a3a,0xb88a2a][r()*4|0];box(-6,0,-2,6,4,2,c);for(let x=-6;x<=6;x+=2)box(x,0,-3,x,4,-3,new THREE.Color(c).multiplyScalar(.8).getHex());break;}
 case 'dome':{const s=5+(r()*3|0);for(let x=-s;x<=s;x++)for(let y=0;y<=s;y++)for(let z=-s;z<=s;z++){const d=x*x+y*y+z*z;if(d<=s*s&&d>=(s-1)*(s-1))((y+x)%3===0?g:v).set(x,y,z,(y+x)%3===0?0x9ae0ff:0xd8dce4);}box(-1,0,s,1,2,s+3,0xc8ccd4);break;}
 case 'antenna':box(0,0,0,0,16,0,0xc8ccd4);for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)if(a*a+b*b<=16&&a*a+b*b>=9)v.set(a,14+Math.round((a*a+b*b)/8),b,0xe0e4ec);g.set(0,17,0,0xff3030);break;
 case 'rover':box(-4,2,-3,4,3,3,0xd8d8d0);box(-2,4,-2,1,5,2,0xc0c4cc);box(2,4,0,2,7,0,0x8a8a8a);g.set(2,8,0,0x40ff80);for(const[x,z]of[[-3,-4],[0,-4],[3,-4],[-3,4],[0,4],[3,4]])box(x,0,z,x,1,z,0x333333);break;
 case 'flag':box(0,0,0,0,10,0,0xdddddd);box(1,7,0,6,10,0,0xffffff);box(1,9,0,3,10,0,0x2a3a8a);for(let x=1;x<=6;x++)v.set(x,7+(x%2),0,0xc82a2a);break;
 case 'solar':box(0,0,0,0,2,0,0x8a8a8a);box(-4,3,-2,4,3,2,0x1a2a6a);for(let x=-4;x<=4;x+=2)box(x,3,-2,x,3,2,0x8a9ab8);break;
 case 'mountain':{const c=col||0x6a6a7a,s=18+(r()*10|0);for(let x=-s;x<=s;x+=1)for(let z=-s;z<=s;z+=1){const d=Math.hypot(x,z);if(d>s)continue;const h=Math.round((s-d)*1.3+vn(x*.3,z*.3)*4);const y=h;v.set(x,y,z,h>s*.95?0xffffff:(h>s*.8?0xdde4ec:c));v.set(x,y-1,z,c);if(h>2)v.set(x,y-2,z,c);}break;}
 case 'volcano':{const s=26;for(let x=-s;x<=s;x++)for(let z=-s;z<=s;z++){const d=Math.hypot(x,z);if(d>s||d<4)continue;const h=Math.round((s-d)*1.2+vn(x*.4,z*.4)*3);for(let y=Math.max(0,h-2);y<=h;y++)v.set(x,y,z,(Math.abs(Math.sin(Math.atan2(z,x)*5))<.12&&r()<.9)?0x3a1a10:(r()<.3?0x4a3a3a:0x3a2e30));
   if(Math.abs(Math.sin(Math.atan2(z,x)*5))<.12)g.set(x,h,z,0xff5a10);}for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++)if(x*x+z*z<=16)g.set(x,Math.round((s-4)*1.2)-1,z,0xffa020);break;}
 case 'spike':{const c=col||0x2a2024,h=4+(r()*8|0);for(let y=0;y<h;y++){const rr=Math.round((h-y)/h*2);box(-rr,y,-rr+0,rr,y,rr,c);}break;}
 case 'crystal':{const c=col||0x9a6aff,h=4+(r()*6|0);for(let y=0;y<h;y++){const rr=y<h-2?1:0;g.box(-rr,y,0,rr,y,0,c);g.box(0,y,-rr,0,y,rr,c);}break;}
 case 'pagoda':for(let f=0;f<4;f++){const y0=f*5,w=6-f;box(-w+1,y0,-w+1,w-1,y0+3,w-1,0xe8dcc8);box(-w+2,y0+1,w-1,w-2,y0+2,w-1,0x8a2a22);box(-w-1,y0+4,-w-1,w+1,y0+4,w+1,0x2a1a1a);v.set(-w-1,y0+5,-w-1,0x2a1a1a);v.set(w+1,y0+5,w+1,0x2a1a1a);v.set(-w-1,y0+5,w+1,0x2a1a1a);v.set(w+1,y0+5,-w-1,0x2a1a1a);g.set(0,y0+2,w,0xffc060);}box(0,20,0,0,24,0,0xc8a040);break;
 case 'lantern':box(0,0,0,0,1,0,0x7a7a72);box(-1,2,-1,1,2,1,0x8a8a80);g.box(-1,3,-1,1,4,1,0xffb050);box(-2,5,-2,2,5,2,0x6a6a60);v.set(0,6,0,0x6a6a60);break;
 case 'torii':box(-6,0,0,-6,11,0,0xc82a1a);box(6,0,0,6,11,0,0xc82a1a);box(-8,12,0,8,12,0,0x1a1a1a);box(-7,10,0,7,10,0,0xc82a1a);break;
 case 'neontower':{const w=2+(r()*3|0),h=10+(r()*30|0),c=[0xff2ad0,0x20f0ff,0x9a4aff][r()*3|0];box(-w,0,-w,w,h,w,0x0a0a16);for(let y=0;y<=h;y+=3)for(let x=-w;x<=w;x++){g.set(x,y,-w-1,c);g.set(x,y,w+1,c);g.set(-w-1,y,x,c);g.set(w+1,y,x,c);}for(let y=0;y<=h;y++){g.set(-w-1,y,-w-1,c);g.set(w+1,y,w+1,c);g.set(-w-1,y,w+1,c);g.set(w+1,y,-w-1,c);}break;}
 case 'pyramidneon':for(let y=0;y<14;y++){const w=14-y;for(let x=-w;x<=w;x++){g.set(x,y,-w,0x20f0ff);g.set(x,y,w,0x20f0ff);g.set(-w,y,x,0xff2ad0);g.set(w,y,x,0xff2ad0);}}break;
 case 'shelf':{box(-6,0,0,6,18,1,0x3a2212);for(let y=1;y<18;y+=4)for(let x=-5;x<=5;x++)if(r()<.88){const h=1+(r()*2|0);box(x,y,1,x,y+h,1,[0x8a2a22,0x2a4a7a,0x3a6a3a,0xc8a040,0x5a3a6a][r()*5|0]);}break;}
 case 'candle':box(0,0,0,0,8,0,0xc8a040);box(-2,8,0,2,8,0,0xc8a040);for(const x of[-2,0,2]){v.set(x,9,0,0xf0e8d0);g.set(x,10,0,0xffc060);}break;
 case 'globe':box(0,0,0,0,4,0,0x5a3a1a);for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++)for(let z=-3;z<=3;z++){const d=x*x+y*y+z*z;if(d<=9&&d>=4)v.set(x,y+8,z,vn(x+5,z+y*3)>.5?0x3a8a3a:0x2a5aa8);}break;
 case 'armchair':box(-3,0,-3,3,3,3,0x6a1a1a);box(-3,4,-3,3,8,-2,0x6a1a1a);box(-3,4,-3,-3,5,3,0x5a1414);box(3,4,-3,3,5,3,0x5a1414);break;
 case 'house':{const c=[0xb84a3a,0x6a4a3a,0xe8d8b8,0x3a5a7a][r()*4|0];box(-4,0,-3,4,5,3,c);for(let y=0;y<5;y++)box(-5,6+y,-4+y,5,6+y,4-y,y===4?0xffffff:(y%2?0xf4f8ff:0xe0eaf4));box(2,6,0,2,10,0,0x6a3a2a);g.box(-3,2,4,-2,3,4,0xffc060);g.box(2,2,4,3,3,4,0xffc060);box(-1,0,4,0,3,4,0x4a2a1a);break;}
 case 'snowman':for(const[y,s]of[[2,2],[6,2],[9,1]])for(let x=-s;x<=s;x++)for(let yy=-s;yy<=s;yy++)for(let z=-s;z<=s;z++)if(x*x+yy*yy+z*z<=s*s+.5)v.set(x,y+yy,z,0xffffff);v.set(0,9,2,0xff8a20);v.set(0,11,0,0x1a1a1a);box(-1,10,-1,1,10,1,0x1a1a1a);box(-1,7,-2,1,7,2,0xc82a2a);break;
 }
}
function propGeo(name,seed,col,unit){const bw=wArt(name,seed,col,unit);if(bw)return bw;const v=new Vox(),g=new Vox(),r=rng(seed*977+name.length*31);P(name,v,g,r,col);
 return {v:v.m.size?v.geo(unit,.08,0,r):null,g:g.m.size?g.geo(unit,0,0,r):null};}
// ---------- sky ----------
function skyMesh(T){const g=new THREE.SphereGeometry(190,32,16);const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
 uniforms:{a:{value:C(T.sky[0])},b:{value:C(T.sky[1])},c:{value:C(T.sky[2])},st:{value:T.stars||0},t:{value:0}},
 vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 a,b,c;uniform float st,t;varying vec3 p;float h(vec3 q){return fract(sin(dot(q,vec3(12.9898,78.233,45.164)))*43758.5453);}
 void main(){vec3 d=normalize(p);float y=d.y;vec3 col=y>0.?mix(b,a,pow(clamp(y*1.6,0.,1.),.7)):mix(b,c,clamp(-y*5.,0.,1.));
 col=mix(col,c,smoothstep(.12,0.,abs(y))*.6);
 if(st>0.&&y>0.){vec3 q=floor(d*260.);float s=h(q);if(s>.9965){float tw=.6+.4*sin(t*2.+s*90.);col+=vec3(tw)*(st>1.5?1.2:.8)*smoothstep(0.,.25,y);}}
 gl_FragColor=vec4(col,1.);}`});const s=new THREE.Mesh(g,m);s.renderOrder=-10;s.frustumCulled=false;return s;}
// ---------- builder ----------
export const QUAL={low:{R:34,cell:1.6,prop:.5,part:.4,seg:40},med:{R:52,cell:1.25,prop:1,part:1,seg:70},high:{R:72,cell:1,prop:1.6,part:1.6,seg:110}};
export function buildWorld(T,cross,q='med'){
 const Q=QUAL[q]||QUAL.med,grp=new THREE.Group(),ups=[],own=[];const R0=cross?9.9:6.4;const r=rng(T.id.length*7919+T.name.length);
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.9,metalness:0});const gm=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:true});own.push(mat,gm);
 const add=(o)=>{grp.add(o);return o;};const sky=add(skyMesh(T));own.push(sky.geometry,sky.material);ups.push(t=>sky.material.uniforms.t.value=t);
 const G=T.ground,amp=G.amp||0,sc=G.sc||.06;
 // terrain height
 const edge=(x,z)=>{const d=Math.max(Math.abs(x),Math.abs(z));return THREE.MathUtils.smoothstep(d,R0+.5,R0+12);};
 const H=(x,z)=>{if(G.kind==='none'||G.kind==='ocean'||G.kind==='grid'||G.kind==='floor')return -.75;let n=fbm(x*sc+11,z*sc+7);
  if(G.kind==='dunes')n=Math.abs(Math.sin(x*sc*2.2+fbm(x*.03,z*.03)*5))*.6+n*.5;if(G.kind==='craters'){const c=vn(x*.12,z*.12);n=n*.6+(c>.72?-(c-.72)*3:0)+(c>.6&&c<.72?.4:0);}
  if(G.kind==='mesas')n=n>.55?.9+n*.3:n*.6;if(G.kind==='rubble')n=n*.5+(hsh(x*3|0,z*3|0)>.85?.6:0);if(G.kind==='globe')n=n*.8;if(G.kind==='floes')n=n>.45?.4+n*.2:-.3;
  return -.75+edge(x,z)*amp*n*(1+Math.max(0,Math.hypot(x,z)-R0-14)*.025);};
 // instanced voxel terrain
 if(!['none','ocean','grid','floor'].includes(G.kind)){const cs=Q.cell,N=Math.ceil(Q.R/cs);const tc=wArt('terrain_cell',0,0,1,{shift:0});let geo;if(tc&&tc.v){geo=tc.v;geo.scale(cs,1,cs);}else{geo=new THREE.BoxGeometry(cs,1,cs);geo.translate(0,-.5,0);}own.push(geo);
  const cells=[];for(let i=-N;i<=N;i++)for(let j=-N;j<=N;j++){const x=i*cs,z=j*cs;if(Math.max(Math.abs(x),Math.abs(z))<R0+.2)continue;if(Math.hypot(x,z)>Q.R)continue;cells.push([x,z]);}
  const im=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({flatShading:true,roughness:.95,vertexColors:!!(tc&&tc.v)}),cells.length);own.push(im.material);const m4=new THREE.Matrix4(),c=new THREE.Color(),ca=G.c.map(C);
  cells.forEach(([x,z],k)=>{let h=H(x,z);if(G.liquid&&h<G.liquid[0]+.2)h=Math.min(h,G.liquid[0]-.1);const top=Math.round(h/ .25)*.25;m4.makeScale(1,top+6,1);m4.setPosition(x,top,z);im.setMatrixAt(k,m4);
   const t=THREE.MathUtils.clamp((h+.75)/(amp*.9+.01),0,1)*(ca.length-1),i0=Math.floor(t);c.copy(ca[i0]).lerp(ca[Math.min(ca.length-1,i0+1)],t-i0).multiplyScalar(.88+hsh(x*7|0,z*5|0)*.2);im.setColorAt(k,c);});
  im.receiveShadow=true;add(im);
  const fl=new THREE.Mesh(new THREE.CircleGeometry(200,24).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:ca[0].clone().multiplyScalar(.9),roughness:1}));fl.position.y=-.9+(G.kind==='floes'?-.4:0);add(fl);own.push(fl.geometry,fl.material);
  if(G.kind==='floes'){const w=new THREE.Mesh(new THREE.CircleGeometry(200,24).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x10304e,roughness:.3,metalness:.2}));w.position.y=-1.05;add(w);own.push(w.geometry,w.material);fl.visible=false;}}
 if(G.liquid){const lm=new THREE.MeshBasicMaterial({color:G.liquid[1],toneMapped:false});const lq=new THREE.Mesh(new THREE.CircleGeometry(200,32).rotateX(-Math.PI/2),lm);lq.position.y=G.liquid[0];add(lq);own.push(lm,lq.geometry);
  const base=C(G.liquid[1]);ups.push(t=>lm.color.copy(base).multiplyScalar(.8+.25*Math.sin(t*1.3)));}
 if(G.kind==='floor'){const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');for(let i=0;i<16;i++)for(let j=0;j<4;j++){x.fillStyle=['#4a2e1a','#553521','#3f2716','#5e3b22'][(i*7+j*3)%4];x.fillRect(j*64+(i%2)*32,i*16,64,16);x.strokeStyle='#2a180c';x.strokeRect(j*64+(i%2)*32,i*16,64,16);}
  const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(24,24);tx.colorSpace=THREE.SRGBColorSpace;tx.magFilter=THREE.NearestFilter;const fm=new THREE.MeshStandardMaterial({map:tx,roughness:.6,metalness:.1});
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(120,120).rotateX(-Math.PI/2),fm);fl.position.y=-.76;fl.receiveShadow=true;add(fl);own.push(fm,tx,fl.geometry);
  const rug=new THREE.Mesh(new THREE.BoxGeometry(R0*2+5,.04,R0*2+5),new THREE.MeshStandardMaterial({color:0x3a2a22,roughness:1}));rug.position.y=-.74;rug.receiveShadow=true;add(rug);own.push(rug.geometry,rug.material);
  const rug2=new THREE.Mesh(new THREE.BoxGeometry(R0*2+4,.05,R0*2+4),new THREE.MeshStandardMaterial({color:0x6e3a2c,roughness:.95}));rug2.position.y=-.73;add(rug2);own.push(rug2.geometry,rug2.material);}
 if(G.kind==='grid'){const gh=new THREE.GridHelper(260,130,G.c[1],G.c[1]);gh.position.y=-.76;gh.material.transparent=true;gh.material.opacity=.55;add(gh);own.push(gh.geometry,gh.material);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(400,400).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:G.c[0]}));fl.position.y=-.8;add(fl);own.push(fl.geometry,fl.material);
  ups.push(t=>{gh.position.z=(t*2)%2;});}
 if(G.kind==='ocean'){const geo=new THREE.PlaneGeometry(300,300,Q.seg,Q.seg).rotateX(-Math.PI/2);const om=new THREE.MeshStandardMaterial({color:G.c[1],flatShading:true,roughness:.35,metalness:.15});const oc=new THREE.Mesh(geo,om);oc.position.y=-7;add(oc);own.push(geo,om);
  const pa=geo.attributes.position,base=Float32Array.from(pa.array);ups.push(t=>{for(let i=0;i<pa.count;i++){const x=base[i*3],z=base[i*3+2];pa.array[i*3+1]=Math.sin(x*.15+t*1.1)*.5+Math.sin(z*.21+t*.8)*.4+Math.sin((x+z)*.35+t*1.7)*.15;}pa.needsUpdate=true;geo.computeVertexNormals();});}
 // props (instanced per kind, per variant)
 const placeAt=(name,cnt,col)=>{const big={pyramid:1,mountain:1,volcano:1,pyramidneon:1,building:1,neontower:1}[name];const huge={mountain:1,volcano:1,pyramid:1,pyramidneon:1}[name];
  const unit=huge?.5:(['tree','pagoda','tower','building','neontower','shelf'].includes(name)?.2:.16);let n=Math.round(cnt*(huge?1:Q.prop));if(!n)return;
  const variants=huge?1:3,per=Math.ceil(n/variants);for(let vi=0;vi<variants;vi++){const pg=propGeo(name,vi+1+(col|0)%97,col,unit);const ms=[];
   if(pg.v)ms.push(new THREE.InstancedMesh(pg.v,mat,per));if(pg.g)ms.push(new THREE.InstancedMesh(pg.g,gm,per));ms.forEach(m=>{own.push(m.geometry);add(m);m.castShadow=!huge&&!big&&q!=='low';});
   const m4=new THREE.Matrix4(),qq=new THREE.Quaternion(),e=new THREE.Euler(),s=new THREE.Vector3(),p=new THREE.Vector3();let k=0,tries=0;
   while(k<per&&tries++<400){const a=r()*Math.PI*2;let rmin=R0+2.2+(big?6:0),rmax=huge?Math.min(Q.R+20,95):Math.min(Q.R*.85,40+(big?15:0));if(huge)rmin=45;
    if(['shelf','column','candle','globe','armchair'].includes(name)){rmin=R0+3;rmax=R0+14;}
    const rad=rmin+r()*(rmax-rmin),x=Math.cos(a)*rad,z=Math.sin(a)*rad;
    if(z>0&&Math.abs(x)<R0+7&&rad<R0+16&&!huge)continue;// keep camera side clear
    if(huge&&z>-10)continue;
    const y=H(x,z);if(G.liquid&&y<G.liquid[0]+.05&&!huge)continue;e.set(0,name==='shelf'?Math.atan2(-x,-z):r()*Math.PI*2,0);qq.setFromEuler(e);const sc2=.8+r()*.45;s.set(sc2,sc2,sc2);p.set(x,huge?-1:y-.05,z);m4.compose(p,qq,s);ms.forEach(m=>m.setMatrixAt(k,m4));k++;}
   ms.forEach(m=>{m.count=k;m.instanceMatrix.needsUpdate=true;});}};
 for(const [n,c,col] of T.props)placeAt(n,c,col);
 // particles
 {const P=T.part,n=Math.round(P.n*Q.part),geo=new THREE.BufferGeometry(),pos=new Float32Array(n*3),sp=40,ht=22;for(let i=0;i<n;i++){pos[i*3]=(r()-.5)*sp*2;pos[i*3+1]=r()*ht-1;pos[i*3+2]=(r()-.5)*sp*2;}
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const pm=new THREE.PointsMaterial({color:P.c,size:P.s,transparent:true,opacity:P.o,depthWrite:false,sizeAttenuation:true,toneMapped:!P.glow,blending:P.glow?THREE.AdditiveBlending:THREE.NormalBlending});
  const pts=new THREE.Points(geo,pm);pts.frustumCulled=false;add(pts);own.push(geo,pm);
  ups.push((t,dt)=>{for(let i=0;i<n;i++){let x=pos[i*3]+(P.vx+Math.sin(t*.7+i)*.3)*dt,y=pos[i*3+1]+(P.vy+(T.id==='snowglobe'?Math.sin(t+i*.37)*.6:0))*dt,z=pos[i*3+2]+Math.cos(t*.5+i*1.3)*.25*dt;
   if(y<-1)y+=ht;if(y>ht-1)y-=ht;if(x>sp)x-=sp*2;if(x<-sp)x+=sp*2;pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;}geo.attributes.position.needsUpdate=true;});}
 // life & specials
 const L=new Set(T.life),glowM=c=>{const m=new THREE.MeshBasicMaterial({color:c,toneMapped:false,transparent:true});own.push(m);return m;};
 const box=(w,h,d)=>{const g=new THREE.BoxGeometry(w,h,d);own.push(g);return g;};
 if(T.sunDisc){const s=new THREE.Mesh(new THREE.SphereGeometry(7,16,8),new THREE.MeshBasicMaterial({color:T.sunDisc,fog:false,toneMapped:false}));const d=new THREE.Vector3(...T.sun[2]).normalize();s.position.copy(d.multiplyScalar(170));s.position.y=Math.max(s.position.y*.35,14);add(s);own.push(s.geometry,s.material);}
 if(T.moon){const s=new THREE.Mesh(new THREE.SphereGeometry(6,16,8),new THREE.MeshBasicMaterial({color:0xe8eeff,fog:false}));s.position.set(60,70,-130);add(s);own.push(s.geometry,s.material);}
 if(L.has('clouds')){const cg=[];for(let i=0;i<3;i++){const v=new Vox(),rr=rng(i+5);for(let k=0;k<5;k++){const cx=(rr()*10|0)-5,cz=(rr()*6|0)-3,s=2+(rr()*2|0);for(let x=-s;x<=s;x++)for(let y=0;y<=s;y++)for(let z=-s;z<=s;z++)if(x*x+y*y*2+z*z<=s*s)v.set(cx+x,y,cz+z,y>s/2?0xffffff:0xe8ecf4);}cg.push(v.geo(1.2,.03,0,rr));own.push(cg[i]);}
  const cm=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,transparent:true,opacity:.92,fog:false,emissive:0x8a8a8a,emissiveIntensity:.35});own.push(cm);const cl=[];
  for(let i=0;i<Math.round(10*Q.prop+3);i++){const m=new THREE.Mesh(cg[i%3],cm);m.position.set((r()-.5)*240,32+r()*22,-40-r()*110);m.userData.v=1+r()*2;add(m);cl.push(m);}
  ups.push((t,dt)=>cl.forEach(m=>{m.position.x+=m.userData.v*dt;if(m.position.x>130)m.position.x=-130;}));}
 if(L.has('birds')){const bm=new THREE.MeshStandardMaterial({color:T.id==='arctic'?0xeeeeee:0x222222,flatShading:true});own.push(bm);const bg=box(.25,.12,.5),wg=box(.7,.04,.25);wg.translate(.35,0,0);const birds=[];
  for(let f=0;f<3;f++){const cx=(r()-.5)*40,cz=-20-r()*30,R=8+r()*10,h=10+r()*8,sp=.15+r()*.15;for(let i=0;i<5;i++){const b=new THREE.Group(),w1=new THREE.Mesh(wg,bm),w2=new THREE.Mesh(wg,bm);w2.scale.x=-1;b.add(new THREE.Mesh(bg,bm),w1,w2);add(b);birds.push({b,w1,w2,cx,cz,R:R+i*.8,h:h+(i%2)*.6,sp,ph:i*.12+f*2});}}
  ups.push(t=>birds.forEach(o=>{const a=t*o.sp+o.ph;o.b.position.set(o.cx+Math.cos(a)*o.R,o.h+Math.sin(t+o.ph*5)*.4,o.cz+Math.sin(a)*o.R);o.b.rotation.y=-a;const f=Math.sin(t*9+o.ph*20)*.6;o.w1.rotation.z=f;o.w2.rotation.z=-f;}));}
 const lights=[];const plight=(c,i,d,x,y,z)=>{const l=new THREE.PointLight(c,i,d,1.6);l.position.set(x,y,z);add(l);lights.push(l);return l;};
 if(L.has('jeep')||L.has('rover')){const jv=new Vox();P('car',jv,new Vox(),rng(3),0);}
 if(L.has('jeep')){const v=new Vox(),gg=new Vox();const rr=rng(9);v.box(-4,1,-2,4,2,2,0x6a6a3a);v.box(-1,3,-2,2,4,2,0x5a5a32);v.box(4,1,-1,5,2,1,0x3a3a2a);for(const[x,z]of[[-3,-3],[3,-3],[-3,3],[3,3]])v.set(x,0,z,0x111111);const jb=wArt('jeep',0,0,.18);const geo=jb?.v||v.geo(.18,.05,0,rr);own.push(geo);const j=new THREE.Mesh(geo,mat);add(j);if(jb?.g){own.push(jb.g);j.add(new THREE.Mesh(jb.g,gm));}
  const dust=[];ups.push(t=>{const a=t*.08,R=30;j.position.set(Math.cos(a)*R,H(Math.cos(a)*R,Math.sin(a)*R),Math.sin(a)*R);j.rotation.y=-a-Math.PI/2*0;j.lookAt(Math.cos(a+.05)*R,j.position.y,Math.sin(a+.05)*R);j.rotateY(-Math.PI/2);j.visible=Math.sin(a)<.2;});}
 if(L.has('heat')){}
 if(L.has('fires')){const fm=glowM(0xff7a20);const fg=box(.3,.3,.3);const fl=[];for(let i=0;i<5;i++){const a=r()*Math.PI*2,rad=R0+5+r()*16,x=Math.cos(a)*rad,z=Math.sin(a)*rad;if(z>0&&Math.abs(x)<R0+7){i--;continue;}const y=H(x,z);
   const f=new THREE.Group();for(let k=0;k<6;k++){const m=new THREE.Mesh(fg,fm);m.position.set((r()-.5)*.5,k*.2,(r()-.5)*.5);f.add(m);}f.position.set(x,y,z);add(f);fl.push(f);if(i<2)plight(0xff7a30,4,9,x,y+1,z);}
  ups.push(t=>{fl.forEach((f,i)=>f.children.forEach((m,k)=>{const s=.5+.5*Math.abs(Math.sin(t*7+k*1.7+i));m.scale.setScalar(s*(1-k*.12));m.position.y=k*.22+Math.sin(t*5+k)*.05;}));fm.color.setHSL(.06+.03*Math.sin(t*9),1,.55);lights.forEach((l,i)=>l.intensity=3+Math.sin(t*13+i)*1.2+Math.sin(t*7.3)*.8);});}
 if(L.has('heli')){const hv=new Vox();hv.box(-4,0,-1,3,2,1,0x3a4030);hv.box(4,1,0,10,1,0,0x3a4030);hv.box(10,1,0,10,3,0,0x3a4030);hv.box(-3,3,0,0,3,0,0x222222);const hb=wArt('heli',0,0,.2);const geo=hb?.v||hv.geo(.2,.05,0,rng(4));own.push(geo);const h=new THREE.Mesh(geo,mat);if(hb?.g){own.push(hb.g);h.add(new THREE.Mesh(hb.g,gm));}const rot=new THREE.Mesh(box(5,.05,.25),new THREE.MeshStandardMaterial({color:0x111111}));own.push(rot.material);rot.position.set(-.4,.75,0);h.add(rot);add(h);
  ups.push(t=>{const a=t*.12;h.position.set(Math.cos(a)*34,14+Math.sin(t*.7)*1.2,-18+Math.sin(a)*14);h.rotation.y=-a+Math.PI;rot.rotation.y=t*25;});}
 if(L.has('aurora')){const am=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,uniforms:{t:{value:0}},
   vertexShader:'varying vec2 u;uniform float t;void main(){u=uv;vec3 p=position;p.z+=sin(p.x*.05+t*.4)*12.+sin(p.x*.13+t*.7)*4.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
   fragmentShader:'varying vec2 u;uniform float t;void main(){float b=sin(u.x*40.+t*1.5)*.5+.5;float a=pow(u.y,1.6)*(1.-u.y)*4.*(.55+.45*b);vec3 c=mix(vec3(.1,1.,.5),vec3(.6,.2,1.),u.y);gl_FragColor=vec4(c*a*.8,1.);}'});own.push(am);
  for(let i=0;i<3;i++){const g=new THREE.PlaneGeometry(260,40,80,1);own.push(g);const m=new THREE.Mesh(g,am);m.position.set(i*20-20,52+i*8,-110+i*12);m.rotation.x=.25;add(m);}ups.push(t=>am.uniforms.t.value=t);}
 if(L.has('earth')){const cv=document.createElement('canvas');cv.width=128;cv.height=64;const x=cv.getContext('2d');x.fillStyle='#1d4f9a';x.fillRect(0,0,128,64);const rr=rng(77);
  for(let i=0;i<26;i++){x.fillStyle=rr()<.7?'#3f8a3a':'#b89a5a';x.beginPath();x.ellipse(rr()*128,10+rr()*44,4+rr()*12,3+rr()*7,0,0,7);x.fill();}x.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<30;i++){x.fillRect(rr()*128,rr()*64,6+rr()*14,2);}x.fillRect(0,0,128,5);x.fillRect(0,59,128,5);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const e=new THREE.Mesh(new THREE.SphereGeometry(16,32,16),new THREE.MeshStandardMaterial({map:tx,fog:false,emissive:0x0a1a3a,roughness:.8}));e.position.set(-50,48,-130);add(e);own.push(tx,e.geometry,e.material);
  const at=new THREE.Mesh(new THREE.SphereGeometry(17.2,32,16),new THREE.MeshBasicMaterial({color:0x5aa0ff,transparent:true,opacity:.18,fog:false,blending:THREE.AdditiveBlending,side:THREE.BackSide}));at.position.copy(e.position);add(at);own.push(at.geometry,at.material);ups.push(t=>e.rotation.y=t*.03);}
 if(L.has('moons')){[[40,55,-120,5,0xc8b8a8],[-60,38,-110,3,0x9a8a7a]].forEach(([x,y,z,s,c])=>{const m=new THREE.Mesh(new THREE.SphereGeometry(s,16,8),new THREE.MeshStandardMaterial({color:c,fog:false,emissive:c,emissiveIntensity:.25}));m.position.set(x,y,z);add(m);own.push(m.geometry,m.material);});}
 if(L.has('lander')){const v=new Vox();v.box(-2,2,-2,2,5,2,0xd8d8d0);v.box(-1,6,-1,1,7,1,0xc8a040);for(const[x,z]of[[-3,-3],[3,-3],[-3,3],[3,3]])v.box(x,0,z,x,2,z,0x8a8a8a);const lb=wArt('lander',0,0,.25);const geo=lb?.v||v.geo(.25,.03,0,rng(2));own.push(geo);const m=new THREE.Mesh(geo,mat);add(m);if(lb?.g){own.push(lb.g);m.add(new THREE.Mesh(lb.g,gm));}
  const fl=new THREE.Mesh(box(.4,1.2,.4),glowM(0x8ad0ff));fl.position.y=-.4;m.add(fl);ups.push(t=>{const c=(t*.05)%1;m.position.set(-30+c*60,8+Math.sin(c*Math.PI)*16,-45);fl.scale.y=.6+Math.random()*.6;});}
 if(L.has('lavaglow')){const l=plight(0xff5a10,30,60,0,-0.5,-26);ups.push(t=>l.intensity=26+Math.sin(t*2)*6+Math.sin(t*7.1)*2);}
 if(L.has('smokeplume')){const sm=new THREE.MeshStandardMaterial({color:0x2a2020,transparent:true,opacity:.55,flatShading:true,depthWrite:false});own.push(sm);const sg=box(3,3,3);const pl=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(sg,sm);add(m);pl.push(m);}
  const vx=[...grp.children].length;ups.push(t=>pl.forEach((m,i)=>{const u=((t*.05+i/14)%1);m.position.set(-8+u*20+Math.sin(i)*3,14+u*40,-75+Math.cos(i)*3);m.scale.setScalar(1+u*3);m.rotation.set(i,u*2,i*.5);}));}
 if(L.has('searchlights')){const cm=new THREE.MeshBasicMaterial({color:0xcfe4ff,transparent:true,opacity:.09,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false});own.push(cm);const cg=new THREE.ConeGeometry(4,60,20,1,true);cg.translate(0,-30,0);own.push(cg);
  const sl=[];[[-22,-20],[24,-18],[0,-34]].forEach(([x,z],i)=>{const base=new THREE.Group();base.position.set(x,H(x,z)+4,z);const c=new THREE.Mesh(cg,cm);c.rotation.x=Math.PI;base.add(c);add(base);sl.push(base);});
  const spot=new THREE.SpotLight(0xcfe4ff,60,60,.12,.5,1.2);spot.position.set(-22,6,-20);add(spot);add(spot.target);
  ups.push(t=>{sl.forEach((b,i)=>{b.rotation.z=Math.sin(t*.35+i*2)*.9;b.rotation.x=-.5+Math.sin(t*.27+i)*.35;});const u=t*.35;spot.target.position.set(Math.sin(u)*7,0,Math.cos(u*.7)*5);});}
 if(L.has('carrier')){const dm=new THREE.MeshStandardMaterial({color:0x4a4f55,roughness:.8,flatShading:true});own.push(dm);const deck=new THREE.Mesh(box(R0*2+8,1.2,90),dm);deck.position.set(0,-1.35,-25);deck.receiveShadow=true;add(deck);
  const hull=new THREE.Mesh(box(R0*2+6,6,92),new THREE.MeshStandardMaterial({color:0x3a3f45,flatShading:true}));own.push(hull.material);hull.position.set(0,-5,-25);add(hull);
  const lm=glowM(0xffffff);for(let z=-60;z<15;z+=4){const m=new THREE.Mesh(box(.3,.02,1.6),lm);m.position.set(0,-.74,z);if(Math.abs(z+0)>R0+1)add(m);}
  const ym=glowM(0xe0c030);[-R0-2.5,R0+2.5].forEach(x=>{const m=new THREE.Mesh(box(.15,.02,80),ym);m.position.set(x,-.74,-25);add(m);});
  const isl=new Vox();isl.box(-2,0,-5,2,14,5,0x5a6068);isl.box(-1,15,-2,1,20,2,0x4a5058);isl.box(-3,10,-6,3,11,6,0x6a7078);for(let z=-4;z<=4;z+=2)isl.set(-3,12,z,0x10202a);const ig=isl.geo(.35,.03,0,rng(1));own.push(ig);const im=new THREE.Mesh(ig,mat);im.position.set(R0+2.5,-.75,-16);add(im);
  const jv=new Vox();jv.box(-1,0,-6,1,1,4,0x8a9098);jv.box(-6,0,-1,6,0,2,0x8a9098);jv.box(-3,0,4,3,0,5,0x8a9098);jv.box(0,1,3,0,3,5,0x8a9098);jv.set(0,1,-4,0x2a3a5a);const jg=jv.geo(.22,.02,0,rng(2));own.push(jg);
  [[-4,-22,0],[4,-30,.4],[-3,-40,0]].forEach(([x,z,ry])=>{const j=new THREE.Mesh(jg,mat);j.position.set(x,-.75,z);j.rotation.y=ry+Math.PI;j.castShadow=true;add(j);});}
 if(L.has('ships')){const sv=new Vox();sv.box(-12,0,-2,12,2,2,0x5a6068);sv.box(-4,3,-1,3,6,1,0x6a7078);sv.box(-1,7,0,-1,10,0,0x4a5058);const sg=sv.geo(.4,.03,0,rng(5));own.push(sg);const ships=[];[[-60,-80],[70,-100],[-90,-40]].forEach(([x,z],i)=>{const s=new THREE.Mesh(sg,mat);s.position.set(x,-7,z);add(s);ships.push(s);});
  ups.push((t,dt)=>ships.forEach((s,i)=>{s.position.x+=(i%2?-1:1)*dt*1.5;if(s.position.x>130)s.position.x=-130;if(s.position.x<-130)s.position.x=130;s.position.y=-6.6+Math.sin(t+i)*.3;s.rotation.z=Math.sin(t*.8+i)*.03;}));}
 if(L.has('jets')){const jv=new Vox();jv.box(-1,0,-6,1,1,4,0x8a9098);jv.box(-6,0,-1,6,0,2,0x8a9098);jv.box(0,1,3,0,3,5,0x8a9098);const jg=jv.geo(.25,.02,0,rng(8));own.push(jg);const js=[0,1].map(i=>{const j=new THREE.Mesh(jg,mat);add(j);return j;});
  ups.push(t=>js.forEach((j,i)=>{const u=((t*.06+i*.5)%1);j.position.set(-90+u*180,22+i*3,-60-i*10);j.rotation.set(0,-Math.PI/2,0);}));}
 if(L.has('synthsun')){const sm=new THREE.ShaderMaterial({fog:false,transparent:true,uniforms:{t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 u;uniform float t;void main(){vec2 p=u-.5;if(length(p)>.5)discard;float y=u.y;if(y<.55&&fract(y*14.-t*.3)<(.55-y)*1.4)discard;vec3 c=mix(vec3(1.,.15,.6),vec3(1.,.85,.2),y);gl_FragColor=vec4(c,1.);}'});own.push(sm);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(70,70),sm);s.position.set(0,12,-150);add(s);own.push(s.geometry);ups.push(t=>sm.uniforms.t.value=t);}
 if(L.has('hovercars')){const hm=[glowM(0xff2ad0),glowM(0x20f0ff),glowM(0xffd040)];const hg=box(1,.25,.5);const hc=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(hg,hm[i%3]);add(m);hc.push({m,lane:i%4,o:r(),sp:.03+r()*.04,dir:i%2?1:-1});}
  ups.push(t=>hc.forEach(o=>{const u=((t*o.sp+o.o)%1)*2-1;o.m.position.set(u*70*o.dir,6+o.lane*3,-24-o.lane*10);}));}
 if(L.has('candles')){[[-R0-4,-R0-2],[R0+4,-R0-2]].forEach(([x,z])=>plight(0xffd2a6,6,14,x,2,z));ups.push(t=>lights.forEach((l,i)=>l.intensity=5.5+Math.sin(t*11+i*3)*.6+Math.sin(t*23.3+i)*.3));}
 if(L.has('chandelier')){const cv=new Vox();for(let a=0;a<12;a++){const x=Math.round(Math.cos(a*.52)*6),z=Math.round(Math.sin(a*.52)*6);cv.set(x,0,z,0xc8a040);cv.set(x,1,z,0xf0e8d0);}cv.box(0,0,0,0,30,0,0x3a2a1a);const cg=cv.geo(.25,.02,0,rng(3));own.push(cg);const c=new THREE.Mesh(cg,mat);c.position.set(0,13,-4);add(c);
  const lg=box(.2,.25,.2),lm=glowM(0xffd080);for(let a=0;a<12;a++){const m=new THREE.Mesh(lg,lm);m.position.set(Math.cos(a*.52)*1.5,.6,Math.sin(a*.52)*1.5);c.add(m);}}
 if(L.has('dome')){const dm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,fog:false,uniforms:{},vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
   fragmentShader:'varying vec3 n,v;void main(){float f=pow(1.-abs(dot(n,v)),2.5);gl_FragColor=vec4(vec3(.85,.92,1.)*f+vec3(.03),f*.55+.04);}'});own.push(dm);const d=new THREE.Mesh(new THREE.SphereGeometry(48,48,24,0,Math.PI*2,0,Math.PI*.6),dm);d.position.y=-14;add(d);own.push(d.geometry);
  const bm=new THREE.MeshStandardMaterial({color:0x5a3018,roughness:.5,metalness:.2});own.push(bm);const base=new THREE.Mesh(new THREE.CylinderGeometry(46,50,8,48,1,true),bm);base.position.y=-4.5;add(base);own.push(base.geometry);
  const gold=new THREE.Mesh(new THREE.TorusGeometry(46,.6,6,64).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:0xd8b040,metalness:.8,roughness:.3}));gold.position.y=-.6;add(gold);own.push(gold.geometry,gold.material);}
 if(L.has('island')){const iv=new Vox(),rr=rng(42);const s=Math.ceil(R0/.5)+5;for(let x=-s;x<=s;x++)for(let z=-s;z<=s;z++){const d=Math.max(Math.abs(x),Math.abs(z))*.6+Math.hypot(x,z)*.4;if(d>s)continue;const depth=Math.round((s-d)*1.1+vn(x*.3,z*.3)*6)+2;
   for(let y=0;y<depth;y++)iv.set(x,-y,z,y===0?(rr()<.5?0x6aa83e:0x5c9a36):y<3?0x6a4a2a:(rr()<.5?0x7a7a72:0x6a6a62));}
  const ig=iv.geo(.5,.06,0,rr);own.push(ig);const isl=new THREE.Mesh(ig,mat);isl.position.y=-1.05;isl.receiveShadow=true;add(isl);
  for(const[n,c]of[['jtree',6],['rock',5],['fern',10],['column',3],['ruin',2]]){const pg=propGeo(n,c,0x9a9a8a,.16);for(let i=0;i<c;i++){const a=r()*Math.PI*2,rad=R0+1.6+r()*(s*.5-R0-2.5);const x=Math.cos(a)*rad,z=Math.sin(a)*rad;if(z>0&&Math.abs(x)<R0+4)continue;
   if(pg.v){const m=new THREE.Mesh(pg.v,mat);m.position.set(x,-.6,z);m.rotation.y=r()*6;m.castShadow=true;add(m);}if(pg.g){const m=new THREE.Mesh(pg.g,gm);m.position.set(x,-.6,z);add(m);}}own.push(pg.v,pg.g);}}
 if(L.has('waterfall')){const wm=new THREE.MeshBasicMaterial({color:0xcfefff,transparent:true,opacity:.7,toneMapped:false});own.push(wm);const wg=box(.25,.25,.25);const drops=[];for(let i=0;i<60;i++){const m=new THREE.Mesh(wg,wm);add(m);drops.push({m,o:r(),x:-R0-1.2+(r()-.5)*1.2,z:-R0+2+(r()-.5)*1.5});}
  ups.push(t=>drops.forEach(d=>{const u=(t*.5+d.o)%1;d.m.position.set(d.x-u*1.2,-.8-u*u*22,d.z);d.m.scale.setScalar(1+u*2);}));}
 if(L.has('cloudsea')){const cv=new Vox();for(let x=-6;x<=6;x++)for(let y=0;y<=3;y++)for(let z=-4;z<=4;z++)if(x*x/36+y*y/9+z*z/16<=1)cv.set(x,y,z,y>1?0xffffff:0xe6eef8);const cg=cv.geo(1.4,.03,0,rng(6));own.push(cg);
  const cm=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,emissive:0xc8d8e8,emissiveIntensity:.5,fog:true});own.push(cm);const n=Math.round(60*Q.part);const im=new THREE.InstancedMesh(cg,cm,n);const m4=new THREE.Matrix4(),cl=[];
  for(let i=0;i<n;i++){const a=r()*Math.PI*2,rad=10+r()*90;cl.push([Math.cos(a)*rad,-24-r()*8,Math.sin(a)*rad,.8+r()*1.2]);}add(im);
  ups.push((t,dt)=>{cl.forEach((c,i)=>{c[0]+=dt*.8;if(c[0]>100)c[0]=-100;m4.makeScale(c[3],c[3]*.8,c[3]);m4.setPosition(c[0],c[1],c[2]);im.setMatrixAt(i,m4);});im.instanceMatrix.needsUpdate=true;});}
 if(L.has('floaters')){const fl=[];for(let i=0;i<7;i++){const iv=new Vox(),rr=rng(i+100),s=3+(rr()*4|0);for(let x=-s;x<=s;x++)for(let z=-s;z<=s;z++){const d=Math.hypot(x,z);if(d>s)continue;const dp=Math.round((s-d)*1.6)+1;for(let y=0;y<dp;y++)iv.set(x,-y,z,y===0?0x6aa83e:(y<2?0x6a4a2a:0x7a7a72));}
   P(rr()<.5?'jtree':'pine',iv,new Vox(),rr,0);const g=iv.geo(.45,.05,0,rr);own.push(g);const m=new THREE.Mesh(g,mat);const a=r()*Math.PI*2,rad=24+r()*40;if(Math.sin(a)>.3){i--;continue;}m.position.set(Math.cos(a)*rad,-4+r()*16,Math.sin(a)*rad);add(m);fl.push({m,y:m.position.y,p:r()*6});}
  ups.push(t=>fl.forEach(o=>o.m.position.y=o.y+Math.sin(t*.4+o.p)*.8));}
 return {grp,update(t,dt){for(const u of ups)u(t,dt);},dispose(){grp.removeFromParent();for(const o of own)o&&o.dispose&&o.dispose();grp.traverse(o=>{if(o.isInstancedMesh)o.dispose();});},H};
}
