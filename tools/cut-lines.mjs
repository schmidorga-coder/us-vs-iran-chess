// M35a · dumps every cutscene voice line (speaker|text) for tools/gen-cut-voice.py
import {build} from 'esbuild';import fs from 'fs';
await build({stdin:{contents:"import {OPS} from './src/campaign.js';import {allLines} from './src/cutscenes.js';console.log(JSON.stringify(allLines(OPS)));",resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',outfile:'/tmp/cutl.mjs',logLevel:'error'});
await import('/tmp/cutl.mjs');
