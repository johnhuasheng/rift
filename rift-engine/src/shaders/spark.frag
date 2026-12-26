varying vec2 vU; varying vec3 vC; void main(){ float a=exp(-dot(vU,vU)*3.); gl_FragColor=vec4(vC*a,0.); }
