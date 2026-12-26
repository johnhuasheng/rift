#include <rift_common>
#include <rift_light>
varying vec3 vW,vN,vC,vQ; varying vec2 vUv; flat varying vec4 vM;
vec3 roomCol(float h){ return h<.46?vec3(1.,.56,.24):h<.72?vec3(.58,.82,1.):h<.80?vec3(1.,.22,.55):h<.89?vec3(.18,.95,.85):vec3(1.,.80,.50); }
void facade(inout Surf s,vec3 V,vec3 N,float seed,float st){
  vec2 cell,m;
  if(st<.5){cell=vec2(1.95,3.3);m=vec2(.17,.21);} else if(st<1.5){cell=vec2(1.5,3.6);m=vec2(.05,.09);}
  else if(st<2.5){cell=vec2(3.4,3.3);m=vec2(.035,.30);} else {cell=vec2(1.7,3.9);m=vec2(.24,.13);}
  vec2 g=vUv/cell,id=floor(g),f=fract(g),fw=fwidth(g)+1e-4;
  float L=smoothstep(.22,.85,max(fw.x,fw.y));
  vec2 a=smoothstep(m-fw,m+fw,f)*smoothstep(m-fw,m+fw,1.-f);
  float win=mix(a.x*a.y,(1.-2.*m.x)*(1.-2.*m.y),L);
  float sd=seed*.173+3.;
  float zone=n3(vec3(id*.043,sd*.31)).b; float fam=h11(seed*.71+2.); float flr=h12(vec2(id.y,sd*3.)); float thr=mix(.88,.30,smoothstep(.34,.70,zone*.75+flr*.25));
  float h=h12(id+sd*17.); vec3 h3=h32(id*1.7+sd*5.3);
  float on=step(thr,h); vec3 rc=roomCol(h3.x<.72?fam:h3.z)*mix(.22,1.5,h3.y*h3.y*h3.y);
  vec3 T=normalize(cross(vec3(0,1,0),N)); vec3 D=-V;
  vec3 r=vec3(dot(D,T),D.y,max(dot(D,-N),.02)); vec3 q=vec3((f-.5)*cell,0.);
  float dep=3.+4.*h3.z; vec3 hf=vec3(cell*.5,dep);
  float tx=(sign(r.x)*hf.x-q.x)/(abs(r.x)<1e-4?1e-4:r.x),ty=(sign(r.y)*hf.y-q.y)/(abs(r.y)<1e-4?1e-4:r.y),tz=dep/r.z;
  float t=min(tx,min(ty,tz)); vec3 hp=q+r*t;
  float l=.30+.95*exp(-length(hp-vec3(0.,hf.y,dep*.5))*.42);
  if(t==ty&&r.y>0.) l+=2.2*step(abs(hp.x),.22)*step(fract(hp.z*.33),.72);
  float col=floor(hp.x*1.15+7.); float fr=h12(vec2(col,h*91.));
  if(t==tz) l*=mix(1.,.22,step(hp.y+hf.y,fr*fr*2.4)); else if(t==tx) l*=.72;
  float bl=h3.z>.62?fract(h3.z*17.):0.; float cur=step(1.-bl*.8,f.y); l=mix(l,.30+.06*sin(f.x*cell.x*40.),cur*.9);
  l*=mix(.45,1.35,f.y); float man=step(.80,h12(id*3.1+sd))*step(length((vec2(hp.x+(h3.x-.5)*.8,hp.y+hf.y-1.05))*vec2(1.,.42)),.24); if(t==tz) l*=1.-.85*man;
  float pic=step(max(abs(hp.x-(h3.z-.5)*.9)*1.2,abs(hp.y-.25)),.32); if(t==tz) l*=mix(1.,.35+1.6*h3.x,pic*step(.4,h3.x));
  vec2 mb=abs(f-vec2(.5,.64)); float mul=max(smoothstep(.022+fw.x,.022,mb.x),smoothstep(.016+fw.y,.016,mb.y))*(1.-L); l*=1.-.9*mul;
  vec3 em=rc*l*on; em=mix(em,mix(vec3(1.,.66,.42),roomCol(fam),.6)*(1.-thr)*.30*(.4+1.2*h12(floor(id*.5)+sd)),L);
  vec2 rip=(n3(vec3(vUv*.9,uTime*.08)).rg-.5)*.10;
  vec3 Ng=normalize(N+T*rip.x+vec3(0,1,0)*rip.y);
  vec3 R=reflect(-V,Ng); float fre=.05+.95*pow(1.-sat(dot(N,V)),5.);
  vec3 gl=envSpec(R,.1)+volLight(vW+R*9.)*.8;
  s.emi=win*(em*1.55*(1.-fre)+gl*fre*1.2);
  // spandrel / mullion
  float n=n3(vW*.07).r; s.alb*=.6+.7*n; s.alb=mix(s.alb,vec3(.012,.015,.02),win); s.rough=mix(s.rough,.12,win); s.spec=1.-win;
  float ed=(1.-L)*(smoothstep(0.,.05,abs(f.y-.5)-.44)); s.ao*=1.-.35*ed;
}
void shop(inout Surf s,vec3 V,vec3 N,float seed){
  vec2 cell=vec2(5.2,5.); vec2 g=vUv/cell,id=floor(g),f=fract(g); vec3 h3=h32(id+seed*3.7);
  vec3 T=normalize(cross(vec3(0,1,0),N)); vec3 r=vec3(dot(-V,T),-V.y,max(dot(V,N),.03)); vec3 q=vec3((f-.5)*cell,0.);
  vec3 hf=vec3(cell*.5,5.); float tx=(sign(r.x)*hf.x-q.x)/(abs(r.x)<1e-4?1e-4:r.x),ty=(sign(r.y)*hf.y-q.y)/(abs(r.y)<1e-4?1e-4:r.y),tz=hf.z/r.z;
  float t=min(tx,min(ty,tz)); vec3 hp=q+r*t;
  vec3 rc=h3.x<.46?vec3(1.,.60,.30):h3.x<.70?vec3(.55,.86,1.):h3.x<.82?vec3(1.,.34,.52):vec3(1.,.86,.66); rc*=mix(.35,1.,h3.y);
  float l=.55; vec3 item=vec3(1.);
  if(h3.y>.42&&(t==tz||t==tx)){ vec2 k=t==tz?hp.xy:hp.zy; float g2=smoothstep(-hf.y,hf.y,k.y); float px=floor(k.x*1.3+9.); float hh=h12(vec2(px,seed+id.x)); float sil=step(k.y+hf.y,.75+1.15*hh*step(.35,hh)); item=mix(vec3(.9),vec3(.10,.09,.10),sil); l=.30+.95*g2; float pn=smoothstep(.13,.09,length(vec2(fract(k.x*.55)-.5,(k.y-1.05-.5*h12(vec2(floor(k.x*.55),seed)))*.55))); l+=pn*4.; item=mix(item,vec3(1.),pn); }
  else if(t==tz||t==tx){ vec2 k=(t==tz?hp.xy:hp.zy)*vec2(2.6,1.55); vec2 c=floor(k),e=fract(k); vec3 hc=h32(c+seed);
    float pk=step(.12,e.x)*step(e.x,.88)*step(e.y,.35+.55*hc.y); item=mix(vec3(.55),mix(vec3(.08),hc.xxy*mix(vec3(1.),rc,.6)*1.1,.8),pk); l=.42+.9*step(.94,e.y); }
  else if(r.y>0.) l=.5+3.2*step(fract(hp.x*.5+.25),.12); else l=.32;
  float o=step(h3.z,.68); vec2 fw=fwidth(g); vec2 a=smoothstep(vec2(.03)-fw,vec2(.03)+fw,f)*smoothstep(vec2(.03)-fw,vec2(.03)+fw,1.-f);
  float w=a.x*a.y*step(f.y,.80); float band=step(.83,f.y)*step(f.y,.97)*a.x;
  float shut=(1.-o)*w; vec3 R=reflect(-V,N); float fre=.05+.95*pow(1.-sat(dot(N,V)),5.);
  s.emi=o*w*rc*item*l*1.45*(1.-fre)+w*o*fre*(volLight(vW+R*6.)+envSpec(R,.1));
  float tx2=step(.42,n3(vec3(vUv*vec2(.9,1.4),seed*.1)).b*step(.15,fract(vUv.x*1.4)));
  s.emi+=band*rc*(.10+.55*tx2*step(.35,h3.z));
  s.alb=mix(s.alb,vec3(.05,.052,.06)*(.7+.5*step(.5,fract(vUv.y*5.))),shut); s.alb=mix(s.alb,vec3(.01),o*w); s.spec=1.-o*w; s.rough=mix(.4,.15,o*w);
}
void main(){
  vec3 N=normalize(vN); vec3 V=normalize(cameraPosition-vW); if(!gl_FrontFacing) N=-N;
  float id=abs(vN.y)>.6&&(abs(vM.x-1.)<.1||abs(vM.x-4.)<.1)?0.:vM.x; float seed=vM.y,pr=vM.z/255.,st=vM.w;
  Surf s; s.alb=vC; s.n=N; s.rough=.5; s.metal=0.; s.emi=vec3(0.); s.ao=1.; s.spec=1.;
  float dist=length(cameraPosition-vW);
  if(id<.5||(id>.5&&id<2.5)){
    vec4 a=n3(vQ*vec3(.11,.045,.11)),b=n3(vQ*.53);
    float grime=smoothstep(.30,.75,a.r*.75+b.a*.3);
    if(id<.5){ // panelled concrete, streaked & wet
      vec2 pg=vUv/vec2(2.6,1.8); vec2 pf=abs(fract(pg)-.5); vec2 fw=fwidth(pg)+1e-4;
      float seam=max(smoothstep(.5-.018-fw.x,.5-.006,pf.x),smoothstep(.5-.022-fw.y,.5-.008,pf.y))*(1.-smoothstep(.15,.6,max(fw.x,fw.y)));
      float tone=.75+.45*h12(floor(pg)+seed); float streak=n3(vec3(vUv.x*.55,vUv.y*.02,seed*.1)).b;
      s.alb*=tone*(.45+.75*grime)*(.65+.5*streak); s.alb*=1.-.75*seam; s.rough=mix(.26,.62,sat(grime*.8+streak*.4-.2));
      if(dist<70.) s.n=bump(vW,N,b.r*.09-seam*.05+a.a*.05,1.);
      s.ao*=.65+.35*sat(vW.y*.35+.25);
    } else if(id<1.5) facade(s,V,N,seed,st);
    else { s.metal=.75; s.alb*=.6+.8*grime; s.rough=mix(.22,.6,b.a); if(dist<40.) s.n=bump(vW,N,b.r*.04,1.); }
  } else if(id<3.5){
    float fl=1.; if(fract(seed*.37)>.86) fl=.25+.75*step(.28,n3(vec3(uTime*1.7,seed*.21,.5)).b*step(.06,fract(uTime*7.3+seed*.1)));
    float fc=.55+.45*sat(dot(N,V)); s.emi=vC*(1.+pr*12.)*fl*fc; s.alb=vec3(.02); s.spec=.3;
  } else if(id<4.5) shop(s,V,N,seed);
  else if(id<5.5){ float b=pow(.5+.5*sin(uTime*2.6+seed),10.); s.emi=vC*(.15+22.*b); }
  else { s.rough=.08; s.metal=.2; s.alb*=.4; vec3 R=reflect(-V,N); s.emi=envSpec(R,.1)*.25; }
  vec3 col=shade(s,vW,V,uMirror>.5?1.:sunShadow(vW,N)); col=mix(col,vec3(.045,.028,.060),uMirror*(1.-exp(-dist*.0065)));
  gl_FragColor=vec4(col,1.);
}
