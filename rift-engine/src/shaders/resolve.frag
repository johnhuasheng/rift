// scene · AO · fog → linear HDR, alpha = linear view depth
varying vec2 vUv; uniform sampler2D tColor,tDepth,tFog,tAO; uniform mat4 uInvProj; uniform vec2 uFogTexel; uniform float uAO;
float vz(vec2 u){float d=textureLod(tDepth,u,0.).r; vec4 q=uInvProj*vec4(vec3(u,d)*2.-1.,1.); float z=-q.z/q.w; return z>0.&&z<4000.?z:4000.;}
void main(){ vec4 c=textureLod(tColor,vUv,0.); float z=min(vz(vUv),4000.); vec4 f=vec4(0.); float ao=0.,W=0.,Wa=0.;
  for(int x=-1;x<=2;x++)for(int y=-1;y<=2;y++){ vec2 u=(floor(vUv/uFogTexel-.5)+vec2(x,y)+.5)*uFogTexel; float zz=min(vz(u),4000.); float wz=exp(-abs(zz-z)/(z*.05+.2+z*z*.0006))+1e-5; ao+=textureLod(tAO,u,0.).r*wz; Wa+=wz; float w=wz*exp(-dot(vUv/uFogTexel-u/uFogTexel,vUv/uFogTexel-u/uFogTexel)*.7)+1e-5; f+=textureLod(tFog,u,0.)*w; W+=w; }
  f/=W; ao=mix(1.,ao/Wa,uAO); vec3 o=min(c.rgb,vec3(400.))*ao*f.a+f.rgb; if(!(o.r<1e5)) o=vec3(0.); gl_FragColor=vec4(o,z); }
