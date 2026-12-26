attribute vec4 aMat; varying vec2 vUv; flat varying vec4 vM;
#include <rift_common>
#include <rift_deform>
void main(){ vec3 p=position,n=normal; vUv=uv; vM=aMat;
  #ifdef USE_INSTANCING
    p=(instanceMatrix*vec4(p,1.)).xyz;
  #endif
  #ifdef DEFORM
    deform(p,n);
  #endif
  gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.); }
