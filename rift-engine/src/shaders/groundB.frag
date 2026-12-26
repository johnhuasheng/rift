#include <rift_common>
#include <rift_light>
varying vec3 vW,vN; varying vec4 vR;
void main(){
  vec3 V=normalize(cameraPosition-vW),N=normalize(vN); float dist=length(cameraPosition-vW); vec2 w=vW.xz; float ax=abs(w.x);
  vec4 a=n3(vec3(w*.017,.13)),b=n3(vec3(w*.11,vW.y*.1)),c=n3(vec3(w*.7,vW.y*.3)),d=n3(vec3(w*2.6,.2));
  float road=smoothstep(10.,8.4,ax)*smoothstep(.55,.35,vW.y);
  float dust=smoothstep(.38,.62,a.r*.55+b.a*.45+(1.-road)*.18);
  vec3 asph=vec3(.050,.043,.042)*(.6+.9*d.r); vec3 du=mix(vec3(.23,.145,.10),vec3(.33,.225,.16),c.r);
  // cracks: ridges of two noise fields
  vec2 wq=w+(n3(vec3(w*.17,.62)).rg-.5)*2.6+(n3(vec3(w*.8,.31)).rg-.5)*.7; float s0=n3(vec3(wq*.036,.55)).r-.5,sx=n3(vec3((wq+vec2(.3,0.))*.036,.55)).r-.5,sy=n3(vec3((wq+vec2(0.,.3))*.036,.55)).r-.5; float r1=abs(s0); float cd=r1/max(length(vec2(sx-s0,sy-s0))/.3,.012),r2=abs(n3(vec3(w*.10,.85)).a-.5); float cw=.010+.004*dist*.02;
  float ck=max(smoothstep(cw*1.5,0.,r1),smoothstep(cw,0.,r2)*.7)*road; float hot=smoothstep(.075,.01,cd)*smoothstep(.50,.66,n3(vec3(w*.012,.3)).a)*smoothstep(.30,.62,n3(vec3(w*.21,.9)).a)*road;
  float cz=abs(mod(w.y,70.)-35.); float mk=max(step(fract(w.y*.125),.5)*step(abs(ax-4.4),.075),step(abs(ax-.18),.06))*step(13.4,cz);
  mk=max(mk,step(9.2,cz)*step(cz,12.8)*step(fract(w.x*.5+.25),.5)*step(ax,8.6)); mk*=smoothstep(.44,.6,c.r*.5+b.r*.5)*road;
  asph=mix(asph,vec3(.25,.23,.2),mk*.6);
  Surf s; s.alb=mix(asph,du,dust*.85); float peb=smoothstep(.62,.75,d.g)*(1.-road*.4); s.alb=mix(s.alb,vec3(.17,.13,.11)*(.5+c.a),peb*.6);
  s.alb*=1.-.8*ck; s.rough=mix(.62,.95,dust); s.metal=0.; s.ao=1.-.6*ck; s.spec=.7;
  s.emi=vec3(1.,.20,.03)*hot*(4.+5.*n3(vec3(w*.3,uTime*.05)).r);
  s.n=dist<90.?bump(vW,N,b.r*.35+c.r*.16+d.r*.035-ck*.14,1.):N;
  gl_FragColor=vec4(shade(s,vW,V,sunShadow(vW,N)),1.);
}
