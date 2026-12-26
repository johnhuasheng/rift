varying vec2 vUv; uniform sampler2D tDepth; uniform mat4 uInvProj,uProj; uniform vec2 uRes;
float ign(vec2 p){p=mod(floor(p),4.);vec2 a=mod(p,2.),b=floor(p*.5);float A=a.x<.5?(a.y<.5?0.:3.):(a.y<.5?2.:1.),B=b.x<.5?(b.y<.5?0.:3.):(b.y<.5?2.:1.);return (A*4.+B+.5)/16.;}
vec3 vp(vec2 u){float d=textureLod(tDepth,u,0.).r; vec4 q=uInvProj*vec4(vec3(u,d)*2.-1.,1.); vec3 r=q.xyz/q.w; return r.z<0.?r:vec3(0.,0.,-4000.);}
void main(){ vec3 p=vp(vUv); if(p.z<-260.){gl_FragColor=vec4(1.);return;} vec2 e=1./uRes; vec3 r=vp(vUv+vec2(e.x,0.)),l=vp(vUv-vec2(e.x,0.)),t=vp(vUv+vec2(0.,e.y)),b=vp(vUv-vec2(0.,e.y));
  vec3 dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(p.z-b.z)?t-p:p-b; vec3 n=normalize(cross(dx,dy));
  float R=1.6; float sr=min(R*uProj[1][1]*.5/-p.z,.16); float o=0.; float a0=ign(gl_FragCoord.xy)*6.283;
  for(int i=0;i<AO_TAPS;i++){ float k=(float(i)+.6)/float(AO_TAPS); float a=a0+float(i)*2.39996; vec2 u=vUv+vec2(cos(a)*uRes.y/uRes.x,sin(a))*k*sr; vec3 v=vp(u)-p; float d2=dot(v,v); o+=max(dot(v,n)-.04-.0015*-p.z,0.)/(d2+.02)*smoothstep(R*R*2.6,0.,d2); }
  float ao=clamp(1.-o*2.5/float(AO_TAPS),0.,1.); gl_FragColor=vec4(mix(ao*ao,1.,smoothstep(120.,260.,-p.z))); }
