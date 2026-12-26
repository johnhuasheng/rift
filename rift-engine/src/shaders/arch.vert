attribute vec3 aCol; attribute vec4 aMat;
varying vec3 vW,vN,vC,vQ; varying vec2 vUv; flat varying vec4 vM;
#include <rift_common>
#include <rift_deform>
void main(){
  vec3 p=position,n=normal; vQ=p; vC=aCol; vM=aMat; vUv=uv;
  #ifdef USE_INSTANCING
    p=(instanceMatrix*vec4(p,1.)).xyz; n=mat3(instanceMatrix)*n;
  #endif
  #ifdef DEFORM
    deform(p,n); vQ=position*2.2+iC.x*41.;
  #endif
  vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vN=mat3(modelMatrix)*n; vN=dot(vN,vN)>1e-6?normalize(vN):vec3(0.,1.,0.);
  gl_Position=projectionMatrix*viewMatrix*w;
}
