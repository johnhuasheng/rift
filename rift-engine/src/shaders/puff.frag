#include <rift_common>
varying vec2 vU; varying vec4 vC; varying float vS,vZ; varying vec4 vP; uniform sampler2D uScene;
void main(){ float r=length(vU); if(r>1.) discard; float n=n3(vec3(vU*.35+vS*3.,vS+uTime*.02)).r; float a=smoothstep(1.,.15,r+(.5-n)*1.1)*vC.a; float z=textureLod(uScene,vP.xy/vP.w*.5+.5,0.).a; a*=sat((z-vZ)/2.5)*smoothstep(.6,4.,vZ); if(a<.002) discard; gl_FragColor=vec4(vC.rgb*(.65+.7*n)*a,a); }
