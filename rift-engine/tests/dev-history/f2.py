from sub import sub
sub('shaders/resolve.frag',[("vec2 u=vUv+vec2(x,y)*uFogTexel;","vec2 u=(floor(vUv/uFogTexel-.5)+vec2(x,y)+1.)*uFogTexel;"),
 ("exp(-abs(zz-z)/(z*.05+.25)*2.)+1e-4","exp(-abs(zz-z)/(z*.05+.2+z*z*.0006))*exp(-dot(vUv/uFogTexel-u/uFogTexel,vUv/uFogTexel-u/uFogTexel)*.7)+1e-5")])
sub('shaders/fogblur.frag',[("(z*.12+.6)","(z*.12+.6+z*z*.0006)")])
sub('shaders/fog.frag',[("*sh*.40+mix(vec3(.27,.082,.032),vec3(.070,.021,.024),sat(p.y*.008))*.60","*sh*.135+mix(vec3(.21,.075,.040),vec3(.055,.022,.028),sat(p.y*.010))*.55")])
sub('shaders/lighting.glsl',[("mix(vec3(.62,.185,.050),vec3(.085,.022,.030)","mix(vec3(.50,.155,.048),vec3(.060,.019,.030)")])
sub('shaders/deform.glsl',[("  p=iA.xyz+f*(s+p.z)","  vec3 o=iA.xyz+f*s; vec3 cv=o-cameraPosition; o+=normalize(vec3(cv.x*r.x,cv.y*.5,cv.x*r.z)+vec3(.01,.02,.0))*smoothstep(19.,6.,length(cv))*10.*step(.1,iC.z); // traffic yields to the camera\n  p=o+f*p.z")])
sub('geometry/props.js',[("m.set(NE, [1, .95, .85], .9); m.box(0, .50","m.set(NE, [1, .86, .66], .34); m.box(0, .50"),("m.set(NE, [1, .95, .85], .9); m.box(-.7, .72","m.set(NE, [1, .86, .66], .34); m.box(-.7, .72"),("m.set(NE, [1, .04, .03], .75)","m.set(NE, [1, .04, .03], .45)")])
sub('shaders/groundA.frag',[("vec3(18.))*ww","vec3(7.))*ww")])
sub('shaders/rift.frag',[("vec3 voro(vec2 x){vec2 n=floor(x),f=fract(x);float a=8.,b=8.;vec2 id=vec2(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j);vec2 o=h22(n+g);float d=length(g+o-f);if(d<a){b=a;a=d;id=n+g;}else if(d<b)b=d;}return vec3(b-a,id);}",
"vec3 voro(vec2 x){vec2 n=floor(x),f=fract(x),mg=vec2(0.),mr=vec2(0.);float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+h22(n+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),r=g+h22(n+g)-f;if(dot(mr-r,mr-r)>1e-5)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}return vec3(md,n+mg);}"),
 ("(n3(vec3(p*.12,uSeed)).rg-.5)*2.4","vec2(uSeed)"),("smoothstep(.035+fwv,.0,v.x)","smoothstep(.016+fwv,.0,v.x)"),("smoothstep(.05+fwv*2.7,.0,v2.x)*act*step(.5,h.x)*.5","smoothstep(.02+fwv*2.7,.0,v2.x)*act*step(.62,h.x)*.35")])
sub('shaders/rain.vert',[(".0125*(.6+.8*aR.w)",".017*(.55+.8*aR.w)")])
sub('shaders/rain.frag',[("float a=mix(s,bead,uFreeze)*vA;","float a=mix(s*(1.-.55*uNear),bead,uFreeze)*vA;"),("varying float vA;","varying float vA; uniform float uNear;")])
sub('worlds/CityWorld.js',[("this.particles(2600, near, 9)","this.particles(6000, near, 9)")])
sub('cinema/Director.js',[("aperture: 1.5, focus: 7","aperture: .55, focus: 5")])
