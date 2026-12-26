attribute vec4 aR; varying vec2 vU; varying vec3 vC; varying float vT;
#include <rift_common>
uniform sampler3D uVol; uniform vec3 uVolMin,uVolInv; uniform vec3 uBox;
void main(){ float ph=uTime*(1.5+aR.z)+aR.w*9.; float cy=floor(ph); vT=fract(ph); vec2 h=h22(aR.xy*311.+cy*1.7); vec3 c=cameraPosition; vec2 q=mod(h*uBox.xz-c.xz+uBox.xz*.5,uBox.xz)-uBox.xz*.5+c.xz;
  float gy=abs(q.x)>9.&&abs(mod(q.y,70.)-35.)>8.?.16:.0; vec3 p=vec3(q.x,gy+uLift*.4*vT,q.y); vec3 to=normalize(c-p); vec3 sd=normalize(vec3(to.z,0.,-to.x)); float s=.03+.075*vT;
  p+=sd*position.x*2.*s+vec3(0.,(position.y+.5)*s*1.5,0.); vU=position.xy*2.; vC=textureLod(uVol,(p+vec3(0.,1.,0.)-uVolMin)*uVolInv,0.).rgb*.8+.05; float d=length(c-p); vC*=1.-smoothstep(uBox.x*.3,uBox.x*.5,d); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }
