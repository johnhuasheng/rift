// shared tear profile — mirrored 1:1 on the CPU (src/rift/Rift.js) for exact crossing tests
uniform vec2 uSize; uniform vec2 uOpen; uniform float uSeed; uniform float uT; uniform vec3 uCore,uEdge,uFar;
// the jagged noise only depends on height, so Rift.open() bakes it: r axis, g right lip, b left lip
uniform highp sampler2D tZig;
vec3 zigs(float y){float x=clamp(y*.5+.5,0.,1.)*1023.;float i=min(floor(x),1022.);return mix(texelFetch(tZig,ivec2(int(i),0),0).rgb,texelFetch(tZig,ivec2(int(i)+1,0),0).rgb,x-i);}
float axisC(float y){return zigs(y).r*uSize.x*.62*max(1.-y*y,0.);}
float lipW(float y,float k,float z){return uSize.x*uOpen.x*pow(k,1.15)*(1.+.42*z+.035*sin(uT*1.7+y*6.));}
float halfW(float y,float s){vec3 z=zigs(y);return lipW(y,max(1.-y*y,0.),s>.5?z.g:z.b);}
float riftD(vec2 p){float H=uSize.y*max(uOpen.y,.001); float y=p.y/H; float k=max(1.-y*y,0.); float x=p.x,w=0.; if(k>0.){vec3 z=zigs(y); x-=z.r*uSize.x*.62*k; w=lipW(y,k,x>0.?z.g:z.b);} float d=abs(x)-w; float o=max(abs(y)-1.,0.)*H; return o>0.?length(vec2(max(d,0.),o)):d*.86;}
/** never more than riftD anywhere within r of p: lets whole pixels bail out early */
float riftFar(vec2 p,float r){return .86*(length(max(abs(p)-vec2(uSize.x*(.84+1.6*max(uOpen.x,0.)),uSize.y*uOpen.y),0.))-r);}
vec2 riftG(vec2 p){float e=.03;return normalize(vec2(riftD(p+vec2(e,0.))-riftD(p-vec2(e,0.)),riftD(p+vec2(0.,e))-riftD(p-vec2(0.,e)))+1e-5);}
