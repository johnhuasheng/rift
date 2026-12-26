// PASS 0 stencil mask · 1 portal surface · 2 shattered-space refraction · 3 volumetric plasma · 4 depth patch
#include <rift_common>
#include <rift_sdf>
varying vec3 vW; uniform mat4 uInv,uFwd; uniform vec2 uRes; uniform sampler2D tPortal,tScene,tPDepth; uniform mat4 uPInvProj,uVP; uniform float uDilate,uLive;
#if PASS==4
uniform mat4 projectionMatrix;
#endif
float fdepth(vec3 w){vec4 c=uVP*vec4(w,1.);return clamp(c.z/c.w*.5+.5,0.,1.);}
vec3 voro(vec2 x){vec2 n=floor(x),f=fract(x),mg=vec2(0.),mr=vec2(0.);float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+h22(n+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),r=g+h22(n+g)-f;if(dot(mr-r,mr-r)>1e-5)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}return vec3(md,n+mg);}
void main(){
  vec3 ro=(uInv*vec4(cameraPosition,1.)).xyz,rd=normalize((uInv*vec4(vW-cameraPosition,0.)).xyz); vec2 uv=gl_FragCoord.xy/uRes;
#if PASS!=3
  float t=-ro.z/(abs(rd.z)<1e-5?1e-5:rd.z); if(t<0.) discard; vec2 p=ro.xy+rd.xy*t;
  #if PASS==2
    if(riftFar(p,0.)>1.34*(uSize.x*1.5+uSize.y*.22)) discard;
  #endif
  float d=riftD(p); vec3 w=(uFwd*vec4(p,0.,1.)).xyz;
  #if PASS==4
    float zd=textureLod(tPDepth,uv,0.).r; vec4 q=uPInvProj*vec4(vec3(uv,zd)*2.-1.,1.); float z=-q.z/q.w; if(!(z>0.)||zd>=.99999) z=6000.; z=clamp(z,.02,6000.); vec4 c=projectionMatrix*vec4(0.,0.,-z,1.); gl_FragDepth=clamp(c.z/c.w*.5+.5,0.,1.); gl_FragColor=vec4(0.); return;
  #endif
  gl_FragDepth=fdepth(w);
#endif
#if PASS==0
  if(d>uDilate) discard; gl_FragColor=vec4(1.);
#elif PASS==1
  if(uLive<.5&&d>0.) discard; d=min(d,.02);
  vec2 g=riftG(p); vec2 sg=(viewMatrix*uFwd*vec4(g,0.,0.)).xy; float asp=uRes.x/uRes.y; float nk=smoothstep(.02,1.3,abs(ro.z)); float per=nk/max(t,.6);
  float n=n3(vec3(p*.32,uT*.10)).r-.5,m=n3(vec3(p*.9,uT*.22+.3)).a-.5; float e1=exp(d*3.2/max(uSize.x,.6)),e2=exp(d*13.);
  vec2 of=(-sg*(e1*.085+e2*.20)*(1.+n*1.6)+vec2(n,m)*.10*e1)*per*1.6; of.x/=asp;
  vec3 c; c.r=textureLod(tPortal,uv+of*1.12,0.).r; c.g=textureLod(tPortal,uv+of,0.).g; c.b=textureLod(tPortal,uv+of*.86,0.).b;
  c=mix(vec3(.02)+uFar*.25*n3(vec3(p*.5,uT*.2)).r,c,uLive);
  c*=1.-.55*nk*smoothstep(-.42*uSize.x-.05,-.02,d)*(1.-e2*.5);
  float fl=n3(vec3(p*vec2(1.3,.55)+g.yx*uT*.35,uT*.35)).r; float rim=exp(d*34./(.6+uSize.y*.1))*6.+exp(d*7./(.6+uSize.y*.1))*1.6*smoothstep(.35,.75,fl); rim*=mix(.4,1.,uLive)*mix(.15,1.,nk); c+=mix(uEdge,uCore,sat(exp(d*22.)))*rim;
  gl_FragColor=vec4(c,1.);
#elif PASS==2
  float R=uSize.x*1.5+uSize.y*.22; float I=exp(-max(d,0.)/(R*.30))*sat(uOpen.y*1.4)*smoothstep(R*1.6,R*.7,d); if(I<.012) discard;
  vec2 g=riftG(p); vec2 sg=(viewMatrix*uFwd*vec4(g,0.,0.)).xy; float sc=2.3/(.45+uSize.y*.16); vec2 wp=p*sc+vec2(uSeed); vec3 v=voro(wp); vec3 h=h32(v.yz+uSeed*7.); vec3 v2=vec3(1.,0.,0.),h2=vec3(.5); if(h.x>.5){ v2=voro(wp*2.7+3.1); h2=h32(v2.yz+3.); } // only those shards show the finer cracks
  float act=sat(I*1.7-h.x*.55); float per=min(uSize.y/max(t,.8),1.6); float asp=uRes.x/uRes.y;
  vec2 of=((h.yz-.5)*.12+(h2.xy-.5)*.05*step(.5,h.x))*act*per-sg*I*I*.10*per*(1.+.3*sin(uT*3.-d*9.)); of.x/=asp;
  vec3 c; c.r=textureLod(tScene,uv+of*1.18,0.).r; c.g=textureLod(tScene,uv+of,0.).g; c.b=textureLod(tScene,uv+of*.82,0.).b;
  float fwv=fwidth(v.x)+1e-4; float ed=smoothstep(.016+fwv,.0,v.x)*act; float ed2=smoothstep(.02+fwv*2.7,.0,v2.x)*act*step(.62,h.x)*.35;
  c*=1.+(h.x-.45)*.9*act; float pul=.35+.65*pow(.5+.5*sin(uT*2.6-d*5.+h.y*4.),3.); c+=(uEdge*1.3+uCore*.35)*(ed+ed2)*pul*1.15*I; c+=uFar*act*.05*(h.z);
  gl_FragColor=vec4(c,1.);
#elif PASS==3
  float th=.16+uSize.y*.085; vec3 E=vec3(0.); float j=.5+(ign(gl_FragCoord.xy)-.5)*.6; float tz=-ro.z/(abs(rd.z)<1e-3?1e-3*(rd.z<0.?-1.:1.):rd.z);
  float zmax=length(ro)+uSize.y*2.; float limit=1e5; { float zs=textureLod(tScene,uv,0.).a; vec3 vd=(viewMatrix*vec4(normalize(vW-cameraPosition),0.)).xyz; limit=zs/max(-vd.z,.05); }
  float sp0=min(th*2.6/max(abs(rd.z),.16),uSize.y*1.4),span=min(th*1.8/max(abs(rd.z),.16),sp0); float t0=max(tz-span,.02),t1=min(tz+span,limit+.4); if(t1<=t0) discard;
  float dn=uSize.x*.35+.12,cut=dn*3.2; if(riftFar(ro.xy+rd.xy*(t0+t1)*.5,(t1-t0)*.5*length(rd.xy))>cut) discard; // glow below 1/500 past here
  int n=int(ceil(float(PLASMA_STEPS)*(t1-t0)/(2.*sp0)*(uMirror>.5?.5:1.)))+1; float ds=(t1-t0)/float(n);
  for(int i=0;i<n;i++){ float tt=t0+(float(i)+j)*ds; vec3 q=ro+rd*tt; float az=abs(q.z)/th; if(az>1.8) continue; float d=riftD(q.xy); if(abs(d)>cut) continue;
    float fl=n3(vec3(q.xy*.55/(.5+uSize.y*.18)+vec2(0.,-uT*.16),q.z*.5+uT*.13)).r; float w2=n3(vec3(q.xy*1.7/(.5+uSize.y*.18)+vec2(uT*.1,uT*.22),q.z+uT*.3)).a;
    float dd=abs(d)/dn; float fil=exp(-abs(fl-.5)*15.)*.55+.8*pow(sat(w2*1.5-.35),4.); float a=exp(-az*az*1.6);
    E+=(mix(uFar,uEdge,exp(-dd*2.2))*(.05+1.9*fil)*exp(-dd*2.0)+uCore*exp(-dd*11.)*1.5)*a*ds/th; }
  E*=smoothstep(.02,1.3,abs(ro.z))*sat(uOpen.y*2.)*.30*mix(1.,.35,uMirror); gl_FragColor=vec4(min(E,vec3(14.)),0.);
#endif
}
