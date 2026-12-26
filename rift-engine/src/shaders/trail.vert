attribute vec3 aCol; varying vec3 vC; varying vec2 vUv; varying float vD;
#include <rift_common>
#include <rift_deform>
void main(){ vec3 p=position,n=normal; vC=aCol; vUv=uv;
  #ifdef DEFORM
    deform(p,n);
  #endif
  vec4 v=viewMatrix*vec4(p,1.); vD=-v.z; gl_Position=projectionMatrix*v; }
