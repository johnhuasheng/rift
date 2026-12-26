#include <rift_common>
#include <rift_light>
varying vec3 vW,vN; varying vec4 vR; uniform sampler2D uRefl; uniform float uReflOn;
vec2 ripple(vec2 p,float k){ vec2 o=vec2(0.); for(int i=0;i<2;i++){ vec2 q=p*(1.+float(i)*.63)+float(i)*7.3; vec2 c=floor(q); vec2 h=h22(c+float(i)*31.);
    float t=fract(uTime*(1.1+h.y*.6)+h.x); vec2 d=fract(q)-.5-(h-.5)*.4; float r=length(d)+1e-4; float w=(r-t*.42)*34.;
    o+=d/r*sin(w)*exp(-w*w*.10)*(1.-t)*k; } return o; }
void main(){
  vec3 V=normalize(cameraPosition-vW),N=normalize(vN); float dist=length(cameraPosition-vW); vec2 w=vW.xz;
  float cz=abs(mod(w.y,70.)-35.); bool side=vN.y>.5&&vW.y>.08; float ax=abs(w.x);
  vec4 a=n3(vec3(w*.021,.13)),b=n3(vec3(w*.13,.4)),c=n3(vec3(w*.9,.7)); float n=a.r*.62+b.a*.38;
  Surf s; s.metal=0.; s.emi=vec3(0.); s.ao=1.; s.spec=1.; s.n=N;
  float pud=smoothstep(.485,.56,n); float hgt=c.r*.05;
  vec3 mark=vec3(0.); float mk=0.;
  if(vN.y<.5){ s.alb=vec3(.10); s.rough=.45; pud=0.; }
  else if(side){ vec2 t=w/vec2(1.2,.8); t.x+=.5*mod(floor(t.y),2.); vec2 f=abs(fract(t)-.5),fw=fwidth(t); float j=max(smoothstep(.485-fw.x,.49,f.x),smoothstep(.48-fw.y,.49,f.y))*(1.-smoothstep(.2,.7,max(fw.x,fw.y)));
    s.alb=vec3(.062,.064,.072)*(.7+.5*h12(floor(t)))*(.6+.7*b.r)*(1.-.6*j); s.rough=mix(.42,.30,b.a); hgt-=j*.03; pud*=.75;
    // tactile strip
    float ts=step(abs(ax-10.1),.32)*step(9.5,cz); s.alb=mix(s.alb,vec3(.22,.14,.02)*(.5+.7*b.r),ts*.7); }
  else {
    s.alb=vec3(.026,.027,.031)*(.55+.9*c.a)*(.7+.6*a.r); s.rough=mix(.50,.33,b.r);
    float wear=smoothstep(.30,.52,c.r*.5+b.g*.5);
    if(ax<9.){ float d=step(abs(ax-.0),.09)+0.; float dash=step(fract(w.y*.125),.5)*(step(abs(ax-4.4),.075)); float dbl=step(abs(ax-.18),.06);
      float zone=smoothstep(13.2,13.6,cz); mk=max(dash,dbl)*zone; float stop=step(abs(cz-14.4),.22)*step(ax,8.4); mk=max(mk,stop);
      float zeb=step(9.2,cz)*step(cz,12.8)*step(fract(w.x*.5+.25),.5)*step(ax,8.6); mk=max(mk,zeb); mk*=wear;
      float led=smoothstep(.07,.0,abs(ax-8.72)-.03)*step(9.5,cz); s.emi+=vec3(.05,.75,1.)*led*(1.3+.9*sin(w.y*.6-uTime*5.)); }
    else { mk=step(abs(cz),.08)*step(fract(w.x*.125),.5)*wear; }
    s.alb=mix(s.alb,vec3(.30,.31,.30),mk*.75);
    // manholes
    vec2 mg=vec2(w.x-2.2*sign(w.x),mod(w.y,23.)-11.5); float mr=length(mg); if(ax<9.&&mr<.48){ s.alb=vec3(.04); s.metal=.6; hgt+=.03*step(.5,fract(mg.x*7.))*step(.5,fract(mg.y*7.)); s.rough=.35; }
  }
  vec2 rp=dist<34.?ripple(w*1.7,1.)*(1.-smoothstep(18.,34.,dist)):vec2(0.);
  float rough=mix(s.rough,.03,pud); 
  vec3 Nb=N; if(vN.y>.5){ if(dist<60.) Nb=bump(vW,N,hgt,(1.-pud)*.9); Nb=normalize(Nb+vec3(rp.x,0.,rp.y)*(.12+.42*pud)); vec2 sw=(n3(vec3(w*.35,uTime*.05)).rg-.5); Nb=normalize(Nb+vec3(sw.x,0.,sw.y)*.05*pud); }
  s.n=Nb; s.rough=mix(rough,.12,pud); s.alb*=mix(1.,.45,pud); s.spec=uReflOn>.5?.25:1.;
  float nv=sat(dot(Nb,V)); vec3 col=shade(s,vW,V,sunShadow(vW,N));
  if(uReflOn>.5&&vN.y>.5){
    vec2 uv=vR.xy/vR.w; float lodb=log2(1.+dist*.02); vec2 off=Nb.xz*vec2(.16,.24)/(1.+dist*.02);
    vec3 r=vec3(0.); float W=0.; float st=mix(.055,.010,pud); float j=ign(gl_FragCoord.xy)-.5; float ld=mix(3.1,.6,pud);
    for(int i=0;i<REFL_TAPS;i++){ float k=(float(i)+.5+j)/float(REFL_TAPS)*2.-1.; float ww=1.-abs(k)*.75; vec2 q=uv+off+vec2(k*st*.18,k*st*(1.+dist*.004)); r+=min(textureLod(uRefl,q,ld).rgb,vec3(7.))*ww; W+=ww; }
    r/=W; float F=mix(.05,.075,pud)+.95*pow(1.-nv,mix(4.6,3.6,pud)); col+=r*F*mix(.80,1.15,pud);
  }
  gl_FragColor=vec4(col,1.);
}
