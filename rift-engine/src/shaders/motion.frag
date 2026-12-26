varying vec2 vUv; uniform sampler2D tColor,tDepth,tDof; uniform mat4 uInvVP,uPrevVP; uniform float uMB,uDof;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 G(vec2 u){ vec3 c=textureLod(tColor,u,0.).rgb; if(uDof>.5){ vec4 d=textureLod(tDof,u,0.); c=mix(c,d.rgb,d.a); } return c; }
void main(){ float d=textureLod(tDepth,vUv,0.).r; vec4 w=uInvVP*vec4(vec3(vUv,d)*2.-1.,1.); w/=w.w; vec4 p=uPrevVP*w; vec2 v=(vUv-(p.xy/p.w*.5+.5))*uMB; float l=length(v); if(p.w<=0.) l=0.; v*=l>.035?.035/l:1.; if(l<.0006){ gl_FragColor=vec4(G(vUv),1.); return; } float j=ign(gl_FragCoord.xy); vec3 c=vec3(0.); for(int i=0;i<8;i++) c+=G(vUv+v*((float(i)+j)/8.-.5)); gl_FragColor=vec4(c/8.,1.); }
