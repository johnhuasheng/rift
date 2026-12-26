varying vec2 vU; varying float vI; uniform vec3 uCore,uEdge; void main(){ float x=abs(vU.y); vec3 c=uCore*exp(-x*x*50.)*7.+uEdge*exp(-x*x*7.)*1.4; gl_FragColor=vec4(c*vI*(1.-vU.x*.6),0.); }
