attribute vec4 aR; varying vec2 vU; varying vec4 vC; varying float vE;
#include <rift_common>
uniform float uFall; uniform vec3 uBox,uSunDir; uniform vec2 uRes;
void main(){ vE=step(aR.w,.30); float k=fract(aR.w*17.); vec3 q=aR.xyz*uBox; q.y+=-uFall*mix(.5,1.5,k)*mix(1.,-1.1,vE); q.x+=uTime*mix(.6,1.5,k); q.z+=uTime*.9;
  q+=vec3(sin(uTime*.9+k*40.+q.y*.4),sin(uTime*.5+k*21.)*.5,cos(uTime*.8+k*33.+q.y*.3))*mix(.35,.8,vE);
  vec3 c=cameraPosition; vec3 p=mod(q-c+uBox*.5,uBox)-uBox*.5+c; vec3 to=c-p; float d=length(to); to/=d;
  float px=d*2./uRes.y/projectionMatrix[1][1]; float s=mix(mix(.008,.026,k*k),.010,vE); float w=max(s,px*.75); float al=min(1.,s*s/(w*w)*1.6);
  vec3 sd=normalize(cross(vec3(0,1,0),to)),up=cross(to,sd); float a=uTime*(1.+k*2.)+k*50.; vec2 e=rot(a)*(position.xy*vec2(1.,mix(.35+.65*abs(sin(a*.7)),1.,vE)))*2.*w; p+=sd*e.x+up*e.y; vU=position.xy*2.;
  float fw=pow(sat(dot(-to,uSunDir)),6.); float fl=.55+.45*sin(uTime*7.*(.5+k)+k*90.);
  vC=mix(vec4(mix(vec3(.10,.055,.045),vec3(1.5,.62,.22),fw),.85*al),vec4(vec3(5.,1.35,.22)*fl*(.5+2.*k),al),vE);
  vC.a*=smoothstep(.25,1.2,d)*smoothstep(.5,2.5,d)*(1.-smoothstep(uBox.x*.32,uBox.x*.5,d)); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }
