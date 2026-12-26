attribute vec4 iP,iS,iT,iK; attribute vec3 iC3; varying vec2 vUv,vPx; varying vec3 vW,vN,vC; flat varying vec4 vT,vK; 
void main(){ float a=iS.x; vec3 r=vec3(cos(a),0.,-sin(a)),f=vec3(sin(a),0.,cos(a)); vec3 p=iP.xyz+r*position.x*iS.y+vec3(0.,position.y*iS.z,0.)+f*.03; vUv=uv; vPx=uv*iS.yz; vW=p; vN=f; vT=iT; vK=iK; vC=iC3; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }
