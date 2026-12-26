// KIND 1 riftling (orbiting shards, sucked into tears) · 2 chrono-anchor · 3 singularity
attribute vec3 aCol; attribute vec4 aMat; varying vec3 vW,vN,vC,vQ; varying vec2 vUv; flat varying vec4 vM;
uniform float uSpin,uDie,uCharge; uniform vec3 uPull;
#include <rift_common>
void main(){
  vec3 p=position,n=normal; vC=aCol; vM=aMat; vUv=uv; vQ=p; float s=aMat.y;
  #if KIND==1||KIND==4
    if(s>.5){ float h=h11(s),a=uSpin*(.7+h)*(h>.5?1.:-1.); mat2 r=rot(a); p.xz=r*p.xz; n.xz=r*n.xz; p*=1.+uCharge*.45*(.5+h); p.y+=sin(uSpin*.8+h*20.)*.12; }
  #elif KIND==2
    if(s>.5){ vec3 ax=normalize(vec3(h11(s)-.5,h11(s+3.)*.6+.1,h11(s+7.)-.5)); mat3 m=axisRot(ax,uSpin*(.8+s*.35)); p=m*p; n=m*n; } else { mat2 r=rot(uSpin*.6); p.xz=r*p.xz; n.xz=r*n.xz; }
  #elif KIND==5
    if(s>.5){ mat3 m=axisRot(normalize(vec3(.3,1.,.2)),uSpin*4.); p=m*p; n=m*n; }
  #else
    if(s>.5){ mat2 r=rot(uSpin*(s>1.5?-.35:.5)); p.xz=r*p.xz; }
  #endif
  vec4 w=modelMatrix*vec4(p,1.); float d=uDie*uDie; float k=sat(d*1.6-h11(s+dot(position,vec3(3.1,1.7,2.3))*.05)*.6); w.xyz=mix(w.xyz,uPull,k); 
  vW=w.xyz; vN=normalize(mat3(modelMatrix)*n+1e-5); gl_Position=projectionMatrix*viewMatrix*w; }
