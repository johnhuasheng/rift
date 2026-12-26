#include <rift_common>
#include <rift_light>
varying vec3 vW,vN,vC,vQ; varying vec2 vUv; flat varying vec4 vM;
#include <rift_cut>
void main(){
  float id=vM.x,seed=vM.y,pr=vM.z/255.;
  #ifdef CUT
    if(id>13.5&&id<14.5&&ruinCut(vUv,seed)) discard;
  #endif
  vec3 N=normalize(vN),V=normalize(cameraPosition-vW); if(!gl_FrontFacing) N=-N;
  float dist=length(cameraPosition-vW);
  vec3 Q=vQ;
  Surf s; s.alb=vC; s.n=N; s.rough=.86; s.metal=0.; s.emi=vec3(0.); s.ao=1.; s.spec=1.;
  vec4 a=n3(Q*.045),b=n3(Q*.21),c=n3(Q*.93);
  float stain=n3(vec3(Q.x*.35,Q.y*.03,Q.z*.35)).r;
  if(id>12.5&&id<13.5){ float g=n3(vec3(Q.xz*.15,uTime*.03)).r; s.emi=vC*(1.+pr*10.)*(.4+1.2*g); }
  else {
    s.alb*=(.45+.85*a.r)*(.70+.6*b.a)*(.8+.4*c.r); s.alb*=mix(1.,.38,smoothstep(.45,.75,stain)*step(abs(N.y),.6));
    float crack=(id>11.5?0.:1.)*smoothstep(.055,.0,abs(b.r-.5))*smoothstep(.35,.6,a.a); s.alb*=1.-.6*crack;
    float dust=smoothstep(.25,.95,N.y+.35*(c.r-.5)); s.alb=mix(s.alb,vec3(.30,.205,.150)*(.6+.6*b.r),dust*.72);
    if(id>11.5&&id<12.5){ s.metal=.55*(1.-dust); s.alb=mix(vec3(.10,.045,.026),vec3(.24,.095,.045),b.r)*(.5+c.a); s.rough=.62; }
    if(dist<120.) s.n=bump(vW,N,b.r*.30+c.r*.10-crack*.12,1.);
    s.ao=mix(.62,1.,sat(b.r*1.6));
    float so=1.-smoothstep(0.,16.,vW.y); s.emi+=vec3(1.,.22,.04)*so*smoothstep(.62,.8,a.a*.6+c.r*.45)*.0;
  }
  vec3 col=shade(s,vW,V,sunShadow(vW,N));
  // thin translucent rim from the eclipse
  col+=vC*uSunCol*.05*pow(sat(dot(-V,uSunDir)),5.)*pow(1.-sat(dot(N,V)),3.);
  gl_FragColor=vec4(col,1.);
}
