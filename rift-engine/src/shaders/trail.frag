varying vec3 vC; varying vec2 vUv; varying float vD; void main(){ float a=exp(-pow(vUv.x*2.-1.,2.)*5.)*pow(max(1.-vUv.y,0.),2.2)*exp(-vD*.0055); gl_FragColor=vec4(vC*a,0.); }
