varying vec2 vUv; uniform sampler2D tColor,tDepth,tFocus; uniform mat4 uInvProj; uniform float uAperture;
void main(){ float f=textureLod(tFocus,vec2(.5),0.).r; float d=textureLod(tDepth,vUv,0.).r; vec4 q=uInvProj*vec4(vec3(vUv,d)*2.-1.,1.); float z=clamp(-q.z/q.w,.05,2000.); float c=(z-f)/z/f*uAperture; c=clamp(c,-1.,1.); gl_FragColor=vec4(min(textureLod(tColor,vUv,0.).rgb,vec3(60.)),c); }
