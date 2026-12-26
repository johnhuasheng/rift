varying vec2 vUv; uniform sampler2D tColor; void main(){ gl_FragColor=vec4(textureLod(tColor,vUv,0.).rgb,1.); }
