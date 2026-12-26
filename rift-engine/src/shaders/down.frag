varying vec2 vUv; uniform sampler2D tColor; uniform vec2 uTx; uniform float uFirst;
vec3 S(vec2 o){vec3 c=min(textureLod(tColor,vUv+o*uTx,0.).rgb,vec3(uFirst>.5?48.:1e4)); return c;}
float w(vec3 c){return uFirst>.5?1./(1.+max(c.r,max(c.g,c.b))*.25):1.;}
void main(){ vec3 a=S(vec2(-1,-1)),b=S(vec2(1,-1)),c=S(vec2(-1,1)),d=S(vec2(1,1)),e=S(vec2(0)),f=S(vec2(-2,0)),g=S(vec2(2,0)),h=S(vec2(0,-2)),i=S(vec2(0,2)),k=S(vec2(-2,-2)),l=S(vec2(2,-2)),m=S(vec2(-2,2)),n=S(vec2(2,2));
  vec3 g0=(a+b+c+d)*.25,g1=(k+f+h+e)*.25,g2=(l+g+h+e)*.25,g3=(m+f+i+e)*.25,g4=(n+g+i+e)*.25; float w0=.5*w(g0),w1=.125*w(g1),w2=.125*w(g2),w3=.125*w(g3),w4=.125*w(g4); vec3 o=(g0*w0+g1*w1+g2*w2+g3*w3+g4*w4)/(w0+w1+w2+w3+w4);
  if(uFirst>.5){ float l=max(o.r,max(o.g,o.b)); o*=smoothstep(.15,1.6,l); } gl_FragColor=vec4(o,1.); }
