// GPU-side instancing motion. Everything is a pure function of world time so freeze / reverse are free.
#ifdef DEFORM
attribute vec4 iA,iB,iC;
float liftEase(float d){float x=sat((uLift*1.45-d*.45));return x*x*(3.-2.*x);}
#if DEFORM==1 || DEFORM==4            // lane traffic (1) / monorail (4)
void deform(inout vec3 p,inout vec3 n){
  float s=mod(iA.w+uTime*iB.z,iB.w)-iB.w*.5; vec3 f=vec3(iB.x,0.,iB.y),r=vec3(iB.y,0.,-iB.x);
  p*=iC.y; float b=sin(uTime*1.3+iC.x*9.)*iC.z; float roll=sin(uTime*.7+iC.x*5.)*iC.z*.10;
  p.xy=rot(roll)*p.xy; n.xy=rot(roll)*n.xy;
  vec3 o=iA.xyz+f*s; vec3 cv=o-cameraPosition; o+=normalize(vec3(cv.x*r.x,cv.y*.5,cv.x*r.z)+vec3(.01,.02,.0))*smoothstep(19.,6.,length(cv))*10.*step(.1,iC.z); // traffic yields to the camera
  p=o+f*p.z+r*(p.x+b*.6)+vec3(0.,p.y+b+uLift*iC.w*(3.+5.*h11(iC.x)),0.);
  n=f*n.z+r*n.x+vec3(0.,n.y,0.); }
#elif DEFORM==2                       // floating / liftable debris
void deform(inout vec3 p,inout vec3 n){
  float e=liftEase(iC.w); float a=iC.x*6.283+uTime*iB.w+e*(2.+3.*h11(iC.x*37.))*sign(iB.w+.001);
  mat3 m=axisRot(normalize(iB.xyz),a); p=m*(p*iA.w); n=m*n;
  p+=iA.xyz+vec3(sin(uTime*.23+iC.x*11.)*.5,sin(uTime*.35+iC.x*23.),cos(uTime*.19+iC.x*7.)*.5)*iC.y;
  p.y+=e*iC.z*(.8+.2*sin(uTime*.6+iC.x*31.)); }
#elif DEFORM==3                       // pedestrians under umbrellas
void deform(inout vec3 p,inout vec3 n){
  float s=mod(iA.w+uTime*iB.z,iB.w)-iB.w*.5; vec3 f=vec3(iB.x,0.,iB.y),r=vec3(iB.y,0.,-iB.x);
  float ph=(uTime*abs(iB.z)*2.05+iC.x*6.28)*1.6; p*=iC.y;
  float leg=sat(1.-p.y/.95)*step(p.y,.95); p.z+=sin(ph+(p.x>0.?0.:PI))*leg*.42*min(abs(iB.z),1.); p.y+=abs(cos(ph))*.03;
  vec3 o=iA.xyz+f*s; vec3 cv=o-cameraPosition; o+=normalize(vec3(cv.x*r.x,cv.y*.5,cv.x*r.z)+vec3(.01,.02,.0))*smoothstep(19.,6.,length(cv))*10.*step(.1,iC.z); // traffic yields to the camera
  p=o+f*p.z+r*p.x+vec3(0.,p.y,0.); p.y+=liftEase(h11(iC.x*7.))*(4.+14.*h11(iC.x*3.));
  n=f*n.z+r*n.x+vec3(0.,n.y,0.); }
#endif
#endif
