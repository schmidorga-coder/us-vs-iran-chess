#!/usr/bin/env node
// 10.40: world-kit models render with flat shading, so stored normals are dead weight. Strip NORMAL before meshopt.
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
const [,,inp,out]=process.argv;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(inp);
for(const m of doc.getRoot().listMeshes())for(const p of m.listPrimitives()){const n=p.getAttribute('NORMAL');if(n){p.setAttribute('NORMAL',null);if(!n.listParents().some(x=>x.propertyType!=='Root'))n.dispose();}}
await io.write(out,doc);
