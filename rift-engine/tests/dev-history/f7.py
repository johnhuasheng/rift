from sub import sub
sub('shaders/archA.frag',[("  vec3 em=rc*l*on;","  l*=mix(.45,1.35,f.y); float man=step(.80,h12(id*3.1+sd))*step(length((vec2(hp.x+(h3.x-.5)*.8,hp.y+hf.y-1.05))*vec2(1.,.42)),.24); if(t==tz) l*=1.-.85*man;\n  float pic=step(max(abs(hp.x-(h3.z-.5)*.9)*1.2,abs(hp.y-.25)),.32); if(t==tz) l*=mix(1.,.35+1.6*h3.x,pic*step(.4,h3.x));\n  vec2 mb=abs(f-vec2(.5,.64)); float mul=max(smoothstep(.022+fw.x,.022,mb.x),smoothstep(.016+fw.y,.016,mb.y))*(1.-L); l*=1.-.9*mul;\n  vec3 em=rc*l*on;"),
 ("smoothstep(.30,.22,length(vec2(fract(k.x*.62)-.5,(k.y-1.25)*.62)))","smoothstep(.13,.09,length(vec2(fract(k.x*.55)-.5,(k.y-1.05-.5*h12(vec2(floor(k.x*.55),seed)))*.55)))"),("l+=pn*3.2;","l+=pn*4.;")])
sub('shaders/fog.frag',[("  gl_FragColor=vec4(S,T);","  #ifdef WORLD_B\n    if(sk) S*=mix(.34,1.,smoothstep(.9843,.9860,ph)); // keep the occulted disc truly dark\n  #endif\n  gl_FragColor=vec4(S,T);")])
sub('shaders/ao.frag',[("float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}","float ign(vec2 p){p=mod(floor(p),4.);vec2 a=mod(p,2.),b=floor(p*.5);float A=a.x<.5?(a.y<.5?0.:3.):(a.y<.5?2.:1.),B=b.x<.5?(b.y<.5?0.:3.):(b.y<.5?2.:1.);return (A*4.+B+.5)/16.;}")])
sub('shaders/resolve.frag',[("vec4 f=vec4(0.); float ao=0.,W=0.;\n  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){ vec2 u=(floor(vUv/uFogTexel-.5)+vec2(x,y)+1.)*uFogTexel;","vec4 f=vec4(0.); float ao=0.,W=0.,Wa=0.;\n  for(int x=-1;x<=2;x++)for(int y=-1;y<=2;y++){ vec2 u=(floor(vUv/uFogTexel-.5)+vec2(x,y)+.5)*uFogTexel;"),
 ("float w=exp(-abs(zz-z)/(z*.05+.2+z*z*.0006))*exp(","float wz=exp(-abs(zz-z)/(z*.05+.2+z*z*.0006))+1e-5; ao+=textureLod(tAO,u,0.).r*wz; Wa+=wz; float w=wz*exp("),("ao+=textureLod(tAO,u,0.).r*w; W+=w;","W+=w;"),("ao/W","ao/Wa")])
sub('shaders/groundB.frag',[("float r1=abs(n3(vec3(wq*.036,.55)).r-.5)","float s0=n3(vec3(wq*.036,.55)).r-.5,sx=n3(vec3((wq+vec2(.3,0.))*.036,.55)).r-.5,sy=n3(vec3((wq+vec2(0.,.3))*.036,.55)).r-.5; float r1=abs(s0); float cd=r1/max(length(vec2(sx-s0,sy-s0))/.3,.012)"),
 ("float hot=smoothstep(.0065,.0,r1)","float hot=smoothstep(.075,.01,cd)")])
sub('shaders/rain.frag',[("(1.-.55*uNear)","(1.-.72*uNear)")])
s=open('/home/claude/rift-engine/src/geometry/props.js').read()
a=s.index('export function makePerson'); b=s.index('/** faceted boulder')
s=s[:a]+'''export function makePerson(v) {
  const m = new MeshBuilder(1024), coat = [[.030, .032, .042], [.11, .018, .026], [.13, .12, .105], [.035, .05, .055], [.16, .10, .03]][v % 5], N = 16; m.sd = v * 13; const R = (y, r, sz = .62, dz = 0) => ngon(0, 0, r, N, 0, 1, sz).map((p) => [p[0], y, p[1] + dz]).reverse();
  m.set(2, [.02, .02, .025]); for (const x of [-.11, .11]) { m.beam([x, .1, 0], [x, .86, 0], .072, 8, .10); m.box(x, 0, .04, .12, .10, .29); }
  m.set(0, coat); m.loft([R(.40, .30, .80), R(.62, .27, .76), R(.98, .205, .70), R(1.20, .215, .66), R(1.36, .245, .56), R(1.46, .215, .56), R(1.53, .10, .85)]); m.set(2, [.05, .05, .055]); m.loft([R(.99, .212, .71), R(1.045, .212, .71)], false);
  m.set(0, coat); m.path([[.235, 1.41, 0], [.285, 1.16, .05], [.17, 1.24, .27]], .056, 8); m.path([[-.235, 1.41, 0], [-.285, 1.13, -.02], [-.27, .90, .06]], .056, 8); m.set(0, [.17, .105, .08]); m.beam([.17, 1.24, .27], [.13, 1.27, .32], .036, 8); m.beam([-.27, .90, .06], [-.265, .82, .08], .036, 8);
  m.set(0, [.16, .10, .078]); m.loft([R(1.50, .052, 1), R(1.57, .078, 1.12, .015), R(1.65, .088, 1.15, .015), R(1.74, .06, 1.1, 0)]);
  m.set(0, v & 1 ? coat : [.018, .015, .016]); if (v & 1) m.loft([R(1.42, .19, .72, -.02), R(1.52, .150, .95, -.025), R(1.64, .132, 1.12, -.032), R(1.75, .105, 1.15, -.035), R(1.815, .03, 1.1, -.04)]); else m.loft([R(1.60, .094, 1.12, -.022), R(1.68, .106, 1.16, -.014), R(1.76, .092, 1.14, -.008), R(1.805, .03, 1.1, -.005)]);
  if (v < 4) { const u = [[.55, .85, 1], [1, .3, .55], [.9, .85, .8], [.2, .9, .8]][v], n = 12, ring = (r, y) => ngon(.06, .12, r, n).map((p) => [p[0], y, p[1]]).reverse(); m.set(2, [.3, .3, .3]); m.beam([.13, 1.2, .31], [.06, 2.14, .12], .010, 5); m.set(6, u.map((c) => c * .35)); m.loft([ring(.64, 1.885), ring(.60, 1.93), ring(.47, 2.02), ring(.27, 2.09), ring(.03, 2.13)], false); m.set(3, u, .06); const e = ring(.645, 1.882); for (let i = 0; i < n; i++) m.beam(e[i], e[(i + 1) % n], .006, 4); m.set(2, [.05, .05, .055]); const top = [.06, 2.128, .12]; for (let i = 0; i < n; i++) { const p = ring(.47, 2.026)[i]; m.beam(e[i], p, .004, 3); m.beam(p, top, .004, 3); } } return m;
}
'''+s[b:]
open('/home/claude/rift-engine/src/geometry/props.js','w').write(s)
