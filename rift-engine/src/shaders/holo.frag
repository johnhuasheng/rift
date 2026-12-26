#include <rift_common>
varying vec3 vW,vN,vL;
void main(){ vec3 V=normalize(cameraPosition-vW); float f=pow(1.-abs(dot(normalize(vN),V)),2.2); float fw=fwidth(vW.y*5.); float sc=mix(.55+.45*sin(vW.y*31.4-uTime*4.),.55,smoothstep(.2,.6,fw));
  vec2 g=vec2(vL.z*2.2,atan(vL.y,vL.x)*7.); vec2 q=abs(fract(g)-.5); float ln=smoothstep(.44,.49,max(q.x,q.y))*(1.-smoothstep(.15,.5,fwidth(g.x))); float pulse=exp(-sq(fract(vL.z*.03-uTime*.22)-.5)*90.);
  vec3 c=mix(vec3(.05,.55,1.),vec3(1.,.16,.75),sat(.5+vL.z*.035+.3*sin(uTime*.5))); float gl=.75+.25*step(.12,n3(vec3(uTime*.9,floor(vW.y*1.5)*.13,.2)).b);
  float a=(f*1.25+ln*.5+.045+pulse*.35)*sc*gl; float d=length(cameraPosition-vW); gl_FragColor=vec4(c*a*1.55*exp(-d*.0035),0.); }
