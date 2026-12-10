import {build} from 'esbuild';import fs from 'fs';
const w=await build({entryPoints:['src/fourworker.js'],bundle:true,minify:true,format:'iife',write:false,legalComments:'none'});fs.writeFileSync('src/fourworker.gen.txt',w.outputFiles[0].text);
const gw=await build({entryPoints:['src/globeworker.js'],bundle:true,minify:true,format:'iife',write:false,legalComments:'none'});fs.writeFileSync('src/globeworker.gen.txt',gw.outputFiles[0].text);
const r=await build({entryPoints:[process.env.ENTRY||'src/game.js'],bundle:true,minify:true,format:'iife',write:false,legalComments:'none',loader:{'.txt':'text'}});
const js=r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const font=(f,w,file)=>`@font-face{font-family:'${f}';font-weight:${w};font-style:normal;font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync('assets/fonts/'+file).toString('base64')}) format('woff2')}`;
const fonts=[font('Oswald',400,'oswald-400.woff2'),font('Oswald',600,'oswald-600.woff2'),font('Barlow Condensed',400,'barlow-condensed-400.woff2'),font('Barlow Condensed',600,'barlow-condensed-600.woff2')].join('\n');
const shell=fs.readFileSync('shell-game.html','utf8').replace('__MENUCSS__',()=>fonts+'\n'+fs.readFileSync('ui/menu.css','utf8')+'\n'+fs.readFileSync('ui/hud-icons.css','utf8')+'\n'+fs.readFileSync('ui/war.css','utf8')+'\n'+fs.readFileSync('ui/world.css','utf8')+'\n'+fs.readFileSync('ui/story.css','utf8')+'\n'+fs.readFileSync('ui/replay.css','utf8')+'\n'+fs.readFileSync('ui/m4.css','utf8')+'\n'+fs.readFileSync('ui/league.css','utf8')+'\n'+fs.readFileSync('ui/aaa102.css','utf8')+'\n'+fs.readFileSync('ui/ui2.css','utf8')).replace('__MENUHTML__',()=>fs.readFileSync('ui/menu.html','utf8'));
const OUT=process.env.OUT||'game.html';fs.writeFileSync(OUT,shell.split('__JS__').join(js));console.log('built',OUT,(fs.statSync(OUT).size/1024|0)+'KB');

// M37 updater feed: a local latest.json next to game.html
if(!process.env.OUT){const cl=fs.readFileSync('src/changelog.js','utf8');const m=cl.match(/v:'([^']+)',date:'([^']+)',title:["']([^"']+)["']/);if(m)fs.writeFileSync('latest.json',JSON.stringify({v:m[1],date:m[2],title:m[3],url:'dist/'},null,1));}
