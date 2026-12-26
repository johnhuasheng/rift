varying vec2 vUv; uniform sampler2D tColor; uniform vec2 uTx; uniform float uMaxR;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){ vec4 c=textureLod(tColor,vUv,0.); float a0=ign(gl_FragCoord.xy)*6.283; vec3 s=c.rgb; float W=1.; float near=0.;
  for(int i=0;i<DOF_TAPS;i++){ float r=sqrt((float(i)+.7)/float(DOF_TAPS)); float a=a0+float(i)*2.39996; vec2 o=vec2(cos(a),sin(a))*r; vec4 t=textureLod(tColor,vUv+o*uMaxR*uTx,0.); float q=abs(t.a); if(t.a>0.) q=min(q,max(c.a,0.)+.02+step(c.a,-.02)*q); float w=smoothstep(r-.12,r+.04,q); w*=1.+min(dot(t.rgb,vec3(.33)),6.)*.35; s+=t.rgb*w; W+=w; near+=smoothstep(r-.12,r+.04,max(-t.a,0.)); }
  gl_FragColor=vec4(s/W,max(smoothstep(.02,.16,abs(c.a)),min(1.,near/float(DOF_TAPS)*3.))); }
