// depth-aware separable blur that dissolves the march dither
varying vec2 vUv; uniform sampler2D tColor,tDepth; uniform vec2 uDir; uniform mat4 uInvProj;
float vz(vec2 u){float d=textureLod(tDepth,u,0.).r; vec4 q=uInvProj*vec4(vec3(u,d)*2.-1.,1.); float z=-q.z/q.w; return z>0.&&z<900.?z:900.;}
void main(){ float z=vz(vUv),W=0.; vec4 c=vec4(0.); for(int i=-3;i<=3;i++){ vec2 u=vUv+uDir*float(i); float k=exp(-float(i*i)*.13)*exp(-abs(vz(u)-z)/(z*.12+.6+z*z*.0006)); c+=textureLod(tColor,u,0.)*k; W+=k; } gl_FragColor=c/W; }
