from sub import sub
sub('shaders/trail.frag',[("pow(1.-vUv.y,2.2)","pow(max(1.-vUv.y,0.),2.2)")])
sub('shaders/rift.frag',[("#elif PASS==1\n","#elif PASS==1\n  if(uLive<.5&&d>0.) discard; d=min(d,.02);\n"),
 ("float fil=exp(-abs(fl-.5)*34.)+.5*exp(-abs(w2-.5)*30.);","float fil=exp(-abs(fl-.5)*15.)*.55+.8*pow(sat(w2*1.5-.35),4.);"),
 ("gl_FragColor=vec4(E,0.);","gl_FragColor=vec4(min(E,vec3(14.)),0.);")])
sub('shaders/shaft.frag',[("uniform float uOn;","uniform float uOn,uSunR,uAsp;"),("gl_FragColor=vec4(c/22.*uOn,1.);","float r=length(d*vec2(uAsp,1.))/uSunR; gl_FragColor=vec4(c/22.*uOn*mix(.10,1.,smoothstep(.75,1.7,r))*exp(-r*.10),1.);")])
sub('core/Pipeline.js',[("uSun: v2(), uOn: V(0)","uSun: v2(), uOn: V(0), uSunR: V(.2), uAsp: V(1.7)"),("x.uOn.value = o.sunOn;","x.uOn.value = o.sunOn; x.uSunR.value = .172 / (cam.fov * Math.PI / 180); x.uAsp.value = cam.aspect;")])
sub('shaders/fog.frag',[("float back=.10;","float back=.10; hg*=mix(.22,1.,smoothstep(.985,.93,ph));")])
sub('shaders/lighting.glsl',[("vec3(1.5,.45,.11)*exp(-o*.85)*(.10+1.35*ray)","vec3(1.5,.42,.10)*exp(-o*1.05)*(.05+1.0*ray)"),
 ("vec3(1.2,.36,.08)*exp(-a*3.4)*.62","vec3(1.2,.34,.08)*exp(-a*3.8)*.45")])
sub('worlds/ruins.js',[("const a = isLean ? -.44 : .30;","const a = isLean ? -.27 : .19;"),("172 + 58 * Math.sin(a + .6)","112 + 34 * Math.sin(a + .6)"),("ngon(4, cz, 11, 9), 0, 138)","ngon(4, cz, 11, 9), 0, 96)"),("i < 15; i++) { const rr","i < 10; i++) { const rr"),("if (i > 9)","if (i > 6)"),("makeTranslation(26, 78, cz + 26)","makeTranslation(34, 58, cz + 26)")])
sub('shaders/display.frag',[("(uq.y-.5)*max(1./asp,1.)*2.2+.5","(uq.y-.5)*4./asp+.5"),("vec2((uq.x-.5)*1.+.5,(uq.y-.13)*5.*max(1./asp,.6)+.0)","vec2(uq.x,(uq.y-.06)*4./asp)"),("fract(uq.y*1.+t*.06+sd)","fract(uq.y*4./asp+t*.06+sd)"),("vec2(uq.x,(uq.y-.68)*3.6)","vec2(uq.x,(uq.y-.97)*4./asp+1.)")])
sub('worlds/CityWorld.js',[("setRGB(.17, .27, .42)","setRGB(.34, .52, .78)"),("setRGB(.060, .050, .092)","setRGB(.105, .088, .165)"),("setRGB(.020, .030, .042)","setRGB(.050, .058, .080)"),("this.particles(5200, near, 9)","this.particles(2600, near, 9)")])
sub('worlds/city.js',[("m.set(3, [1, .46, .12], .42);","m.set(3, [1, .42, .10], .17);")])
sub('shaders/archA.frag',[("mix(.93,.40,smoothstep","mix(.88,.30,smoothstep"),("mix(vec3(.10),hc*hc*1.25,.75)","mix(vec3(.08),hc.xxy*mix(vec3(1.),rc,.6)*1.1,.8)")])
