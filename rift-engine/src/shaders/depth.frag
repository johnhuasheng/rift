#include <rift_common>
varying vec2 vUv; flat varying vec4 vM;
#include <rift_cut>
void main(){
  #ifdef CUT
    if(vM.x>13.5&&vM.x<14.5&&ruinCut(vUv,vM.y)) discard;
  #endif
  gl_FragColor=vec4(1.); }
