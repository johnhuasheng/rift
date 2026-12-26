varying vec2 vU; varying vec3 vC; varying float vT;
void main(){ float y=vU.y*.5+.5; float x=vU.x; float w=.35+.65*y; float crown=exp(-pow((abs(x)-w*.8)*7.,2.))*(1.-y)+exp(-pow(length(vec2(fract(x*3.)-.5,y-vT*.9))*5.,2.))*.8; float a=crown*(1.-vT)*.5; gl_FragColor=vec4(vC*a,0.); }
