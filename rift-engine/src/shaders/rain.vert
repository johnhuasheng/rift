attribute vec4 aR; varying vec2 vU; varying vec3 vC; varying float vA;
uniform float uFall,uRate; uniform vec3 uBox; uniform float uNear;
#include <rift_common>
uniform sampler3D uVol; uniform vec3 uVolMin,uVolInv; uniform float uFlash; uniform vec2 uRes;
void main(){
  float sp=mix(15.,22.,aR.w); vec3 wind=vec3(-2.1,0.,1.1);
  vec3 q=aR.xyz*uBox; q.y-=uFall*sp; q+=wind*uFall; vec3 c=cameraPosition; vec3 p=mod(q-c+uBox*.5,uBox)-uBox*.5+c;
  vec3 v=(vec3(0.,-sp,0.)+wind)*uRate; float vl=length(v); vec3 ax=vl>.05?v/vl:vec3(0.,1.,0.);
  float rad=mix(.0055,.017*(.55+.8*aR.w),uFreeze)*(1.+uNear*.1); float len=max(vl*.021*(.6+.7*aR.w),rad);
  vec3 toC=c-p; float d=length(toC); toC/=d; vec3 sd=normalize(cross(ax,toC)); vec3 up=mix(ax,normalize(cross(toC,sd)),uFreeze);
  float px=d*1.15/uRes.y/projectionMatrix[1][1]*2.; float w=max(rad,px*.55); vA=min(rad/w,1.);
  len=max(len,w);
  p+=sd*position.x*2.*w+up*position.y*2.*len; vU=position.xy*2.;
  vec3 k=(p-uVolMin)*uVolInv; vC=textureLod(uVol,k,0.).rgb*mix(.62,1.15,uFreeze)+vec3(.055,.065,.095)+vec3(.6,.7,1.)*uFlash*.35;
  vA*=smoothstep(.12,.7,d)*(1.-smoothstep(uBox.x*.36,uBox.x*.5,d))*step(.02,p.y);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
