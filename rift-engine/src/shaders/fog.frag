// half-res volumetric ray march: noise density, neon volume in-scatter (A) / shadowed eclipse shafts (B)
#include <rift_common>
#include <rift_light>
varying vec2 vUv; uniform sampler2D tDepth; uniform mat4 uInvProj,uCamW; uniform vec3 uCam;
float dens(vec3 p){
  #ifdef WORLD_A
    float n=n3(p*vec3(.012,.018,.012)+vec3(uTime*.006,-uTime*.003,uTime*.004)).r; float hi=exp(-max(p.y,0.)*.030);
    return (.0030+.0150*hi)*smoothstep(.22,.80,n)*1.55+.0012;
  #else
    vec4 n=n3(p*vec3(.0085,.013,.0085)+vec3(uTime*.004,uTime*.001,uTime*.007)); float hi=exp(-max(p.y,0.)*.046);
    return (.0008+.0066*hi)*(.12+1.9*smoothstep(.36,.76,n.r))+.0003;
  #endif
}
void main(){
  float d=textureLod(tDepth,vUv,0.).r; vec4 q=uInvProj*vec4(vec3(vUv,d)*2.-1.,1.); q/=q.w; bool fl=q.z>0.; if(fl) q.xyz=-q.xyz*50.; vec3 P=(uCamW*vec4(q.xyz,1.)).xyz; vec3 D=P-uCam; float L=length(D); D/=L; bool sk=fl||d>=.999999; if(sk) L=900.;
  float mx=min(L,MARCH_DIST); float j=bayer(gl_FragCoord.xy); vec3 S=vec3(0.); float T=1.; float pv=0.;
  float ph=dot(D,uSunDir); float hg=(1.-.55)/pow(1.55-1.48*ph,1.5)*.55; float back=.05; hg*=mix(.22,1.,smoothstep(.985,.93,ph));
  for(int i=0;i<FOG_STEPS;i++){ float x=(float(i)+j)/float(FOG_STEPS); float t=mx*x*x*.86+mx*x*.14; float x2=(float(i)+1.)/float(FOG_STEPS); float e=mx*x2*x2*.86+mx*x2*.14; float dt=e-pv; pv=e;
    vec3 p=uCam+D*t; float de=dens(p);
    #ifdef WORLD_A
      vec3 li=volLight(p)*.80+mix(vec3(.040,.026,.055),vec3(.010,.020,.034),sat(p.y*.012))*.95+vec3(.5,.6,1.)*uFlash*.10+uSunCol*.030;
    #else
      vec4 h=uShadowMat*vec4(p,1.); float sh=1.; if(all(greaterThan(h.xy,vec2(.0)))&&all(lessThan(h.xy,vec2(1.)))&&h.z<1.) sh=textureLod(uShadow,vec3(h.xy,h.z-.0006),0.);
      vec3 li=uSunCol*(hg+back)*sh*.105+mix(vec3(.21,.075,.040),vec3(.050,.021,.028),sat(p.y*.014))*.42+volLight(p)*.8;
    #endif
    for(int k=0;k<4;k++){ if(uDynPos[k].w<=0.) continue; vec3 l=uDynPos[k].xyz-p; float d2=dot(l,l),r=uDynPos[k].w; if(d2<r*r) li+=uDynCol[k].rgb*sq(1.-d2/(r*r))/(d2*.6+3.)*.40; }
    float a=exp(-de*dt); S+=T*li*(1.-a); T*=a; }
  if(!sk&&L>mx){ float k=1.-exp(-(L-mx)*FAR_K); vec3 hz=sky(normalize(vec3(D.x,max(D.y,.015),D.z)),0.); S+=T*hz*k; T*=1.-k; }
  #ifdef WORLD_B
    if(sk) S*=mix(.34,1.,smoothstep(.9843,.9860,ph)); // keep the occulted disc truly dark
  #endif
  gl_FragColor=vec4(S,T);
}
