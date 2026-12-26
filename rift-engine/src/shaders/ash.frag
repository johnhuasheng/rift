#include <rift_common>
varying vec2 vU; varying vec4 vC; varying float vE;
void main(){ float r=length(vU); float a=mix(smoothstep(.95,.70,r*(1.+.55*(n3(vec3(vU*.33+vC.g*7.,.4)).r-.35))),exp(-r*r*3.2),vE)*vC.a; if(a<.003) discard; gl_FragColor=vec4(vC.rgb*a,a*(1.-vE)); }
