// 11.0 Materials 2.0: one shader patch that gives the chess pieces real finishes without extra draw calls.
// The albedo (vertex colour) decides the finish per fragment:
//  - brass / gold trims (warm, saturated yellow-orange)  -> polished metal, low roughness
//  - nation paint (other saturated colours)              -> glossy enamel
//  - neutral khaki, grey, white, black                   -> satin paint
// and a small world-space noise varies the gloss like handling wear, so flat faces no longer read as plastic.
export const FINISH_KEY='finish2';
export function patchFinish(sh,{rmVarying=false}={}){
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFinW;')
  .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvFinW=(modelMatrix*vec4(transformed,1.)).xyz;');
 const fin=`
 vec3 fa=diffuseColor.rgb;float fmx=max(fa.r,max(fa.g,fa.b)),fmn=min(fa.r,min(fa.g,fa.b)),fsat=fmx>1e-4?(fmx-fmn)/fmx:0.;
 float fhue=0.;if(fmx>fmn){if(fmx==fa.r)fhue=mod((fa.g-fa.b)/(fmx-fmn),6.);else if(fmx==fa.g)fhue=(fa.b-fa.r)/(fmx-fmn)+2.;else fhue=(fa.r-fa.g)/(fmx-fmn)+4.;}fhue/=6.;
 float fbrass=smoothstep(.05,.09,fhue)*(1.-smoothstep(.15,.19,fhue))*smoothstep(.38,.55,fsat)*smoothstep(.12,.3,fmx);
 float fenamel=smoothstep(.3,.6,fsat)*(1.-fbrass);
 vec3 fq=floor(vFinW*24.);float fn=fract(sin(dot(fq,vec3(12.9898,78.233,37.719)))*43758.5453);
 float fwear=(fn-.5)*.16;
 roughnessFactor=clamp(mix(mix(roughnessFactor*.85+.06,.3,fenamel),.26,fbrass)+fwear,.08,1.);
 metalnessFactor=clamp(mix(metalnessFactor,.88,fbrass),0.,1.);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.08,.98,.78)*1.15,fbrass*.6);`;
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vFinW;')
  .replace('#include <normal_fragment_begin>',fin+'\n#include <normal_fragment_begin>');
 return sh;}
