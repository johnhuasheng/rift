// the gravity equilibrium sheet you stand on when the sky is down
#include <rift_common>
varying vec3 vW; uniform vec3 uFeet; uniform float uA;
float hex(vec2 p){ p=abs(p); return max(dot(p,vec2(.5,.8660254)),p.x); }
void main(){ vec2 p=vW.xz*.55; const vec2 s=vec2(1.,1.7320508); vec4 c=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5; vec4 h=vec4(p-c.xy*s,p-(c.zw+.5)*s); vec2 q=dot(h.xy,h.xy)<dot(h.zw,h.zw)?h.xy:h.zw; float d=.5-hex(q); float fw=fwidth(d)+1e-4; float r=length(vW.xz-uFeet.xz);
  float a=(1.-smoothstep(.012,.012+fw*1.5,d))*.55+.05; a*=exp(-r*.16)+.7*exp(-abs(r-mod(uReal*9.,34.))*.9)*exp(-r*.07); gl_FragColor=vec4(vec3(.35,.75,1.)*a*uA*1.6,0.); }
