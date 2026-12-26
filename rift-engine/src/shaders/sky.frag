#include <rift_common>
#include <rift_light>
varying vec3 vD; void main(){ gl_FragColor=vec4(sky(normalize(vD),1.),1.); }
