// window apertures and blast holes eaten out of ruin wall sheets
bool ruinCut(vec2 u,float seed){
  vec2 cell=vec2(3.2,3.6); vec2 g=u/cell,id=floor(g),f=fract(g);
  float e=n3(vec3(u*.42,seed*.07)).r-.5; float e2=n3(vec3(u*.10,seed*.13)).a;
  vec2 m=vec2(.17,.22); vec2 q=min(f,1.-f)-m+e*.10;
  if(min(q.x,q.y)>0.) return true;
  return e2+e*.35>.585;
}
