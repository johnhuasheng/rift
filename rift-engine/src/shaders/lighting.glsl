// ───────── world lighting: sun + shadow map + baked neon light volume + dynamic rift lights ─────────
uniform highp sampler2DShadow uShadow;
uniform mat4 uShadowMat; uniform float uShadowTexel;
uniform vec3 uSunDir,uSunCol,uAmbUp,uAmbDn;
uniform sampler3D uVol; uniform vec3 uVolMin,uVolInv;
uniform vec4 uDynPos[4]; uniform vec4 uDynCol[4];   // pos.w = radius
uniform float uFlash;

float shadowTap(vec3 s){return texture(uShadow,s);}
float sunShadow(vec3 P,vec3 N){
  vec4 h=uShadowMat*vec4(P+N*.12,1.); vec3 s=h.xyz;
  if(any(lessThan(s.xy,vec2(.004)))||any(greaterThan(s.xy,vec2(.996)))||s.z>1.) return 1.;
  s.z-=.0006;
  #if SHADOW_TAPS>1
    float a=ign(gl_FragCoord.xy)*6.283; mat2 r=rot(a); float o=0.;
    for(int i=0;i<SHADOW_TAPS;i++){float k=(float(i)+.5)/float(SHADOW_TAPS);float th=float(i)*2.39996;
      o+=shadowTap(vec3(s.xy+r*vec2(cos(th),sin(th))*sqrt(k)*uShadowTexel*2.4,s.z));}
    return o/float(SHADOW_TAPS);
  #else
    return shadowTap(s);
  #endif
}
vec3 volLight(vec3 P){vec3 q=(P-uVolMin)*uVolInv; vec3 e=smoothstep(vec3(0.),vec3(.03),q)*smoothstep(vec3(0.),vec3(.03),1.-q);
  return textureLod(uVol,q,0.).rgb*e.x*e.y*max(e.z,0.);}

#ifdef WORLD_A
vec3 sky(vec3 d,float q){
  float h=max(d.y,0.);
  vec3 c=mix(vec3(.075,.036,.095),vec3(.006,.011,.026),pow(h,.42));
  c=mix(c,vec3(.02,.055,.085),exp(-sq((d.y-.10)*7.))*.55*(.5+.5*d.x));
  if(q>.5){ vec2 p=d.xz/(h+.16);
    float n=n3(vec3(p*.055+uTime*.0016,uTime*.0025)).r; float m=n3(vec3(p*.17-uTime*.0021,.37)).a;
    float k=smoothstep(.36,.78,n*.72+m*.34);
    vec3 glow=mix(vec3(.16,.045,.13),vec3(.03,.10,.15),sat(.5+.6*sin(p.x*.35+1.)));
    c=mix(c,glow*(.25+1.1*k*k),sat(h*4.)*.85*exp(-h*.9));
    float fl=uFlash*smoothstep(.35,.9,n3(vec3(p*.09,.71)).r+.25*k);
    c+=vec3(.55,.62,1.)*fl*1.6*smoothstep(.02,.3,h);
  }
  return c;}
#else
// giant eclipse: disc radius ECL (rad)
#define ECL .172
vec3 sky(vec3 d,float q){
  float h=d.y; float ca=dot(d,uSunDir); float a=acos(clamp(ca,-1.,1.)); float r=a/ECL;
  vec3 c=mix(vec3(.50,.155,.048),vec3(.060,.019,.030),pow(sat(h*1.35+.02),.5));
  c=mix(c,vec3(.050,.014,.022),smoothstep(.35,1.,h));
  c+=vec3(1.2,.34,.08)*exp(-a*3.8)*.45;
  if(q>.5){
    vec3 X=normalize(cross(vec3(0,1,0),uSunDir)),Y=cross(uSunDir,X);
    vec2 s=vec2(dot(d,X),dot(d,Y)); vec2 u=normalize(s+1e-5);
    // cloud strata
    vec2 p=d.xz/(max(h,0.)+.13); float t=uTime*.004;
    float n=n3(vec3(p*vec2(.05,.10)+t,t)).r, m=n3(vec3(p*vec2(.16,.30)-t*1.6,.4)).a, w=n3(vec3(p*vec2(.5,.8)+t*2.,.8)).r;
    float k=smoothstep(.42,.74,n*.62+m*.30+w*.12);
    vec3 edge=mix(vec3(1.7,.52,.12),vec3(.34,.07,.045),sat(a*.95));
    vec3 cl=mix(edge*.62,vec3(.030,.011,.016),smoothstep(.12,.85,k));
    c=mix(c,cl,sat(h*7.)*k*.92*smoothstep(.9,2.6,r)*exp(-max(h,0.)*.3));
    // corona
    float f1=n3(vec3(u*.62,r*.05-uTime*.006)).r,f2=n3(vec3(u*1.9,r*.10-uTime*.012)).a;
    float ray=pow(sat(f1*.9+f2*.45),3.2);
    float o=max(r-1.,0.);
    vec3 cor=vec3(1.9,1.02,.44)*exp(-o*2.3)*(.35+3.4*ray)+vec3(1.5,.42,.10)*exp(-o*1.05)*(.05+1.0*ray);
    cor+=vec3(12.,7.4,3.8)*exp(-o*36.);
    float dm=pow(max(dot(u,normalize(vec2(.62,.78))),0.),260.);
    cor+=vec3(60.,44.,28.)*dm*exp(-abs(r-1.)*11.);
    float disc=smoothstep(1.006,.994,r);
    vec2 g=s/ECL; float cr=n3(vec3(g*.55,.2)).g*.6+n3(vec3(g*1.6,.6)).r*.4;
    vec3 dk=vec3(.012,.0045,.005)*(.4+1.4*cr)+vec3(.20,.045,.012)*pow(r,9.)*.5;
    c=mix(c+cor,dk,disc);
  }
  return c;}
#endif
vec3 envSpec(vec3 R,float rough){ R.y=abs(R.y)+.02; return sky(normalize(R),rough<.35?1.:0.); }

struct Surf{vec3 alb;vec3 n;float rough;float metal;vec3 emi;float ao;float spec;};
float ggx(float nh,float a){float a2=a*a;float d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d+1e-5);}
vec3 brdf(Surf s,vec3 V,vec3 L,vec3 F0){
  vec3 H=normalize(V+L); float nl=sat(dot(s.n,L)),nh=sat(dot(s.n,H)),nv=sat(dot(s.n,V))+1e-3,vh=sat(dot(V,H));
  float a=max(s.rough*s.rough,.012); float k=(s.rough+1.)*(s.rough+1.)*.125;
  float g=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);
  vec3 F=F0+(1.-F0)*pow(1.-vh,5.);
  return (s.alb*(1.-s.metal)/PI*(1.-F)+F*min(ggx(nh,a)*g,12.)*s.spec)*nl; }
vec3 shade(Surf s,vec3 P,vec3 V,float sh){
  vec3 F0=mix(vec3(.04),s.alb,s.metal); vec3 dif=s.alb*(1.-s.metal);
  float nv=sat(dot(s.n,V)); vec3 R=reflect(-V,s.n);
  vec3 F=F0+(max(vec3(1.-s.rough),F0)-F0)*pow(1.-nv,5.);
  vec3 c=dif*mix(uAmbDn,uAmbUp,s.n.y*.5+.5)*s.ao;
  c+=dif*(volLight(P+s.n*2.4)*.75+volLight(P+s.n*.7)*.25)*s.ao;
  c+=F*(volLight(P+R*mix(5.,2.,s.rough))*1.15*(1.-s.rough*.75)+envSpec(R,s.rough)*(1.-s.rough*.6))*s.ao*s.spec;
  c+=brdf(s,V,uSunDir,F0)*uSunCol*sh;
  c+=dif*vec3(.5,.6,1.)*uFlash*.28*(.4+.6*sat(s.n.y));
  for(int i=0;i<4;i++){ if(uDynPos[i].w<=0.) continue; vec3 l=uDynPos[i].xyz-P; float d2=dot(l,l); float r=uDynPos[i].w;
    if(d2<r*r){ float at=sq(sat(1.-sq(d2/(r*r))))/(d2*.35+1.5); c+=brdf(s,V,l/sqrt(d2),F0)*uDynCol[i].rgb*at*PI; } }
  return c+s.emi; }
// height-derivative bump
vec3 bump(vec3 P,vec3 N,float h,float k){
  vec3 dx=dFdx(P),dy=dFdy(P); float hx=dFdx(h)*k,hy=dFdy(h)*k;
  vec3 r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1);
  vec3 g=sign(det)*(hx*r1+hy*r2); return normalize(max(abs(det),1e-9)*N-g); }
