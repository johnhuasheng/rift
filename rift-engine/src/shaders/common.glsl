// ───────── RIFT shared GLSL ─────────
#ifndef PI
#define PI 3.14159265359
#endif
uniform sampler3D uNoise;     // R fbm · G worley · B value · A fbm'
uniform float uTime;          // world time  (freezes)
uniform float uReal;          // real time   (never freezes)
uniform float uFreeze;        // 0 flowing → 1 frozen
uniform float uLift;          // 0 normal gravity → 1 reversed
uniform float uMirror;         // 1 while rendering the planar reflection
float sat(float x){return clamp(x,0.,1.);}
vec3  sat(vec3 x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h13(vec3 q){q=fract(q*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
vec2  h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3  h32(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
vec3  h31(float p){return h32(vec2(p,p*1.37+4.1));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float bayer(vec2 p){p=mod(floor(p),4.);vec2 a=mod(p,2.),b=floor(p*.5);float A=a.x<.5?(a.y<.5?0.:3.):(a.y<.5?2.:1.),B=b.x<.5?(b.y<.5?0.:3.):(b.y<.5?2.:1.);return (A*4.+B+.5)/16.;}
mat2  rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec4  n3(vec3 p){return texture(uNoise,p);}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
mat3 axisRot(vec3 a,float t){float c=cos(t),s=sin(t),k=1.-c;
  return mat3(c+a.x*a.x*k,a.x*a.y*k+a.z*s,a.x*a.z*k-a.y*s,
              a.x*a.y*k-a.z*s,c+a.y*a.y*k,a.y*a.z*k+a.x*s,
              a.x*a.z*k+a.y*s,a.y*a.z*k-a.x*s,c+a.z*a.z*k);}
