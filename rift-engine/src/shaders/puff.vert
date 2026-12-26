attribute vec4 iA,iB,iC; varying vec2 vU; varying vec4 vC; varying float vS,vZ; varying vec4 vP;
#include <rift_common>
uniform sampler3D uVol; uniform vec3 uVolMin,uVolInv,uSunCol,uSunDir;
void main(){ float t=fract(uTime*iC.y+iC.x); vec3 p=iA.xyz; p.y+=t*iC.z*mix(1.,-.25,uLift); p.xz+=vec2(sin(t*4.+iC.x*20.),cos(t*3.+iC.x*11.))*t*iA.w*.25+vec2(1.,.6)*t*iC.w; float s=iA.w*mix(.35,1.,t); vec3 to=normalize(cameraPosition-p); vec3 r=normalize(cross(vec3(0,1,0),to)),u=cross(to,r); vec2 e=rot(iC.x*6.+t*.6)*position.xy*2.*s; vec3 w=p+r*e.x+u*e.y;
  vU=position.xy*2.; vS=iC.x; vec3 vl=textureLod(uVol,(w-uVolMin)*uVolInv,0.).rgb; float ph=pow(sat(dot(-to,uSunDir)),4.); vC=vec4(iB.rgb+vl*.35*step(iB.a,.6)+uSunCol*iB.rgb*ph*.6,iB.a*smoothstep(0.,.15,t)*(1.-t)); vec4 v=viewMatrix*vec4(w,1.); vZ=-v.z; gl_Position=projectionMatrix*v; vP=gl_Position; }
