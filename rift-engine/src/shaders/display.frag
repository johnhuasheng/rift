#include <rift_common>
varying vec2 vUv,vPx; varying vec3 vW,vN,vC; flat varying vec4 vT,vK; uniform sampler2D uAtlas;
vec2 txt(vec2 u){ if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))) return vec2(0.); return texture2D(uAtlas,vT.xy+u*vT.zw).rg; }
void main(){
  float kind=vK.x,sd=vK.y,asp=vK.z,I=vK.w; vec3 V=normalize(cameraPosition-vW); float t=uTime; vec3 c=vec3(0.); vec2 u=vUv;
  float dist=length(cameraPosition-vW);
  if(kind<.5){ // glass-tube neon sign
    vec2 m=txt((u-.5)*vec2(1.10,1.04)+.5); vec2 e=min(vPx,vec2(vPx.x/max(u.x,1e-3),vPx.y/max(u.y,1e-3))-vPx); float ed=min(e.x,e.y);
    float tube=exp(-sq((ed-.09)*34.)); float fl=1.; if(fract(sd*7.7)>.82) fl=.35+.65*step(.30,n3(vec3(t*2.1,sd,.3)).b);
    vec3 c2=mix(vC.zxy,vC,.35); c=vC*m.g*1.05+mix(vC,vec3(1.),.42)*m.r*3.6+c2*tube*3.0+vC*.030; c*=fl; }
  else {
    float px=mix(9.,14.,fract(sd*3.1)); vec2 g=vPx*px; float fw=max(fwidth(g.x),fwidth(g.y)); float near=1.-smoothstep(.25,.9,fw); vec2 q=(floor(g)+.5)/px; vec2 uq=mix(u,q/(vPx/max(u,vec2(1e-4))),near);
    float gl=step(.93,n3(vec3(t*.7,sd*.3,.1)).b+.35*step(.97,fract(t*.21+sd))); uq.x+=gl*(h12(vec2(floor(uq.y*24.),floor(t*18.)))-.5)*.16;
    vec2 p=(uq-.5)*vec2(asp,1.); vec3 a=vC,b=mix(vC.brg,vec3(.1,.5,1.),.3);
    if(kind<1.5){ float s=t*.10+sd; float w=n3(vec3(p*.22+vec2(0.,s*.25),s*.2)).r; w=n3(vec3(p*.3+w*.9,s*.12+.4)).r; c=mix(b*.10,a*1.3,smoothstep(.36,.66,w)); c=mix(c,vec3(1.,.82,.6)*1.5,smoothstep(.60,.72,w));
      vec2 tp=vec2(uq.x,(uq.y-.5)*4./asp+.5); float m=txt(tp).r; c=mix(c*.75,vec3(2.6),m); }
    else if(kind<2.5){ float r=length(p),an=atan(p.y,p.x); c=b*.06; for(int i=0;i<4;i++){ float fi=float(i); float R=.13+.085*fi; float seg=step(.35,fract(an*.159*(2.+fi)+t*(.10+.05*fi)*(mod(fi,2.)*2.-1.))); c+=mix(a,b,fi/3.)*smoothstep(.016,.006,abs(r-R))*seg*2.4; }
      c+=a*exp(-r*r*70.)*(1.4+sin(t*3.)); float m=txt(vec2(uq.x,(uq.y-.06)*4./asp)).r; c+=vec3(1.7)*m; }
    else if(kind<3.5){ // surveillance iris
      vec2 e=p*1.25; float bk=smoothstep(.0,.08,abs(fract(t*.11+sd)-.5)); float lid=(.36-e.x*e.x*.55)*bk; float in1=smoothstep(.0,.015,lid-abs(e.y)); vec2 ip=e-vec2(sin(t*.5+sd)*.11,cos(t*.37)*.03); float r=length(ip),an=atan(ip.y,ip.x);
      float ir=n3(vec3(cos(an)*.7,sin(an)*.7,r*1.1-t*.03)).r; vec3 iris=mix(a,b,ir)*(.35+2.1*pow(ir,2.))*smoothstep(.245,.225,r)*smoothstep(.085,.105,r); c=b*.05+in1*(vec3(.22,.24,.27)*(1.-smoothstep(.2,.7,abs(e.x)))+iris-vec3(.2)*step(r,.245)); c=max(c,0.); c+=in1*3.*smoothstep(.03,.015,length(ip-vec2(-.06,.07))); c+=a*2.2*smoothstep(.014,.002,abs(lid-abs(e.y)))*step(abs(e.x),.8); }
    else if(kind<4.5){ // scrolling tower text
      vec2 tp=vec2(uq.x,fract(uq.y*4./asp+t*.06+sd)); float m=txt(tp).r; float bar=step(.5,fract(uq.y*18.-t*.6)); c=mix(a*(.35+.35*bar)*(.4+.8*uq.y),vec3(.02),m); float f=step(.5,fract(t*.17+sd)); c=mix(c,vC*.03+m*mix(vC,vec3(1.),.5)*2.2,f); }
    else { // spectrum / data bloom
      float x=floor(uq.x*28.); float h=n3(vec3(x*.11,t*.10,sd*.2)).r; h=smoothstep(.25,.75,h); float v=uq.y; c=mix(b,a,v/h)*step(v*1.15,h)*step(.18,fract(uq.x*28.))*step(.22,fract(uq.y*46.))*1.5; c+=vec3(2.)*txt(vec2(uq.x,(uq.y-.97)*4./asp+1.)).r; c+=a*.04; }
    vec2 f=abs(fract(g)-.5); float dot_=smoothstep(.48,.22,max(f.x,f.y))*1.9; c*=mix(1.,dot_,near); c*=1.-.12*sin(vPx.y*2.-t*9.)*0.; vec2 bz=smoothstep(vec2(0.),vec2(.12),vPx)*smoothstep(vec2(0.),vec2(.12),vPx/max(u,vec2(1e-3))-vPx); c*=bz.x*bz.y;
  }
  c*=I*(.35+.65*sat(dot(vN,V)*2.)); gl_FragColor=vec4((c+vec3(.004,.005,.007))*mix(1.,exp(-dist*.0065),uMirror),1.);
}
