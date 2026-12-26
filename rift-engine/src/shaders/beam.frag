#include <rift_common>
varying vec2 vUv; varying float vD; uniform vec3 uCol; uniform float uA;
void main(){ float x=abs(vUv.x*2.-1.); float a=(exp(-x*x*90.)*1.5+exp(-x*x*7.)*.20)*(1.-vUv.y)*(.75+.25*sin(vUv.y*60.-uReal*5.))*smoothstep(3.,14.,vD)*uA; gl_FragColor=vec4(uCol*a,0.); }
