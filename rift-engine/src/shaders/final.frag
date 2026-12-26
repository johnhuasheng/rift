#include <rift_common>
varying vec2 vUv; uniform sampler2D tColor,tBloom,tStreak,tShaft; uniform vec2 uRes; uniform float uExposure,uCA,uBars,uFade,uFreezeFx,uGrain,uFlashW; uniform vec4 uWave[4]; uniform vec3 uTint;
vec3 aces(vec3 v){ v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v; vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081; v=a/b; return mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v; }
void main(){ vec2 u=vUv; float asp=uRes.x/uRes.y; vec2 c=u-.5;
  for(int i=0;i<4;i++){ if(uWave[i].w<=0.) continue; vec2 d=(u-uWave[i].xy)*vec2(asp,1.); float r=length(d); float k=(r-uWave[i].z)/(.035+uWave[i].z*.16); float w=exp(-k*k*2.)*k; u+=normalize(d+1e-5)/vec2(asp,1.)*w*uWave[i].w*.085; }
  float r2=dot(c*vec2(asp*.62,1.),c*vec2(asp*.62,1.)); vec2 ca=c*r2*uCA; vec3 o; o.r=textureLod(tColor,u-ca,0.).r; o.g=textureLod(tColor,u,0.).g; o.b=textureLod(tColor,u+ca,0.).b;
  vec3 bl=textureLod(tBloom,u,0.).rgb; o=mix(o,bl,.060)+bl*.055; o+=textureLod(tStreak,u,0.).rgb*vec3(.35,.55,1.)*.16; o+=textureLod(tShaft,u,0.).rgb*.85;
  o*=uExposure; o*=1.-.62*smoothstep(.10,.80,r2*1.6); o+=uFlashW*vec3(.75,.88,1.);
  // time-freeze: cold desaturated highlights
  float l=lum(o); o=mix(o,mix(vec3(l),o,.62)*vec3(.86,1.0,1.16),uFreezeFx);
  o*=uTint; vec3 a=aces(o*1.05); vec3 h=o/(1.+max(o.r,max(o.g,o.b))*.72); o=mix(a,h*1.06,.30); o=sat(o);
  o=pow(o,vec3(1./2.2)); float y=lum(o); o=mix(vec3(y),o,1.10); o+=vec3(-.004,.002,.010)*(1.-y); o=mix(o,o*o*(3.-2.*o),.26);
  float bh=uBars*clamp(.5*(1.-asp/2.39),.045,.135); if(vUv.y<bh||vUv.y>1.-bh) o=vec3(0.);
  float g=h12(gl_FragCoord.xy+fract(uReal*7.)*vec2(113.,57.))-.5; o+=g*uGrain*(1.-.6*y); o*=uFade; gl_FragColor=vec4(sat(o),y); }
