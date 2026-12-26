#include <rift_common>
#include <rift_light>
varying vec3 vW,vN,vC,vQ; varying vec2 vUv; flat varying vec4 vM; uniform float uCharge,uDie,uHot; uniform float uSpin;
void main(){
  vec3 V=normalize(cameraPosition-vW),N=normalize(vN); if(!gl_FrontFacing) N=-N; float f=pow(1.-sat(dot(N,V)),3.); vec3 c;
  #if KIND==5
    c=vM.y>.5?vec3(1.,.42,.06)*7.:mix(vec3(1.,.38,.05)*5.,vec3(1.,.9,.7)*12.,sat(dot(N,V)*1.3-.2));
  #elif KIND==1||KIND==4
    #if KIND==4
      const vec3 HC=vec3(1.,.46,.05);
    #else
      const vec3 HC=vec3(1.,.06,.10);
    #endif
    if(vM.x>2.5){ c=vC*(3.5+uCharge*16.)*(.6+.4*sat(dot(N,V))); }
    else { Surf s; s.alb=vec3(.020,.018,.024); s.n=N; s.rough=.28; s.metal=.4; s.ao=1.; s.spec=1.; float k=n3(vQ*.7+uReal*.05).r; float vein=exp(-abs(k-.5)*70.); s.emi=HC*(vein*(1.6+uCharge*9.)+f*(.8+uCharge*2.)); c=shade(s,vW,V,1.); }
  #elif KIND==2
    if(vM.y>.5) c=vC*(2.2+1.6*sin(uSpin*3.+vM.y*2.)*.5+f*2.); else { float k=n3(vQ*.9+uSpin*.04).a; c=vC*(.55+2.6*f+3.2*pow(k,4.))+vec3(1.)*pow(sat(dot(reflect(-V,N),normalize(vec3(.3,.8,.4)))),24.)*3.; c*=1.+uHot*2.5; }
  #else
    if(vM.y>.5){ float r=length(vQ.xz),a=atan(vQ.z,vQ.x); float t=uSpin; float n=n3(vec3(r*.32-t*.10,cos(a)*.55,sin(a)*.55+t*.02)).r; float b=n3(vec3(r*1.1,cos(a*1.+r*.35)*.9,sin(a*1.+r*.35)*.9)).a; float e=smoothstep(4.2,4.9,r)*smoothstep(10.2,6.,r)*(.15+2.2*pow(n*.6+b*.5,3.)*1.6); if(e<.10) discard; c=mix(vec3(.55,.10,1.),vec3(1.,.75,.95),smoothstep(7.5,4.6,r))*e*(4.5+uHot*14.); }
    else { float rim=pow(1.-sat(dot(N,V)),7.); c=vec3(.75,.35,1.)*rim*(9.+uHot*25.); }
  #endif
  gl_FragColor=vec4(c*(1.+uDie*3.),1.); }
