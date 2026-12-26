#include <rift_common>
varying vec2 vU; varying vec3 vC; varying float vA; uniform float uNear;
void main(){
  float s=exp(-vU.x*vU.x*3.5)*sat(1.-abs(vU.y))*.55;
  float r=length(vU); float b=smoothstep(1.,.86,r); vec2 hl=vU-vec2(-.35,.42); float bead=b*(.14+1.1*pow(r,5.)+5.*exp(-dot(hl,hl)*26.)+.55*sat(-vU.y)*r);
  float a=mix(s*(1.-.72*uNear),bead,uFreeze)*vA; if(a<.002) discard; gl_FragColor=vec4(vC*a*1.5,a*.35*uFreeze);
}
