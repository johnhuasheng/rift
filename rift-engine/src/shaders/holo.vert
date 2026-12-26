varying vec3 vW,vN,vL; uniform float uSwim;
#include <rift_common>
void main(){ vec3 p=position; vL=p; float k=smoothstep(6.,-16.,p.z); float a=sin(p.z*.20+uSwim)*k*2.6; p.y+=a; if(abs(p.x)>2.6&&p.z>-9.) p.y+=(abs(p.x)-2.6)*.55*sin(uSwim*.8+.6); vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }
