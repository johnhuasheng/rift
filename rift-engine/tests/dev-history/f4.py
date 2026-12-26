from sub import sub
sub('shaders/fogblur.frag',[("return min(-q.z/q.w,900.);","float z=-q.z/q.w; return z>0.&&z<900.?z:900.;")])
sub('shaders/resolve.frag',[("return -q.z/q.w;","float z=-q.z/q.w; return z>0.&&z<4000.?z:4000.;")])
sub('shaders/fog.frag',[("q/=q.w; vec3 P=(uCamW*q).xyz;","q/=q.w; bool fl=q.z>0.; if(fl) q.xyz=-q.xyz*50.; vec3 P=(uCamW*vec4(q.xyz,1.)).xyz;"),("bool sk=d>=.999999;","bool sk=fl||d>=.999999;"),
 ("vec3(.055,.022,.028),sat(p.y*.010))*.55","vec3(.050,.021,.028),sat(p.y*.014))*.42")])
sub('shaders/ao.frag',[("return q.xyz/q.w;}","vec3 r=q.xyz/q.w; return r.z<0.?r:vec3(0.,0.,-4000.);}")])
sub('shaders/rift.frag',[("float z=clamp(-q.z/q.w,.02,6000.); if(zd>=.99999) z=6000.;","float z=-q.z/q.w; if(!(z>0.)||zd>=.99999) z=6000.; z=clamp(z,.02,6000.);")])
sub('core/noise.js',[("const d = new Uint8Array(N * N * N * 4);","const d = new Uint16Array(N * N * N * 4), hf = THREE.DataUtils.toHalfFloat;"),
 ("d[p * 4 + 1] = 255 * Math.max(0, 1 - Math.sqrt(md)); d[p * 4 + 2] = 255 * vnoise(X * 8, Y * 8, Z * 8, 8, 77);","d[p * 4 + 1] = hf(Math.max(0, 1 - Math.sqrt(md))); d[p * 4 + 2] = hf(vnoise(X * 8, Y * 8, Z * 8, 8, 77));"),
 ("const n = (v) => 255 * Math.min","const n = (v) => hf(Math.min"),("(mxR - mnR) * 1.12));\n","(mxR - mnR) * 1.12)));\n"),("t.format = THREE.RGBAFormat;","t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType;")])
sub('shaders/groundB.frag',[("float r1=abs(n3(vec3(w*.036,.55)).r-.5)","vec2 wq=w+(n3(vec3(w*.17,.62)).rg-.5)*2.6+(n3(vec3(w*.8,.31)).rg-.5)*.7; float r1=abs(n3(vec3(wq*.036,.55)).r-.5)"),
 ("float hot=smoothstep(.016,.0,r1)*smoothstep(.52,.66,n3(vec3(w*.012,.3)).a)*road;","float hot=smoothstep(.0065,.0,r1)*smoothstep(.50,.66,n3(vec3(w*.012,.3)).a)*smoothstep(.30,.62,n3(vec3(w*.21,.9)).a)*road;")])
sub('worlds/RuinWorld.js',[("setRGB(.20, .082, .066)","setRGB(.30, .130, .110)"),("setRGB(.050, .030, .034)","setRGB(.085, .050, .056)")])
sub('worlds/ruins.js',[("isLean ? -.27 : .19","isLean ? -.17 : .15")])
sub('rift/Rift.js',[("Float32Array(2200 * 4)","Float32Array(1300 * 4)"),("s.instanceCount = 2200","s.instanceCount = 1300")])
sub('shaders/spark.vert',[("ww*(1.+6.*(1.-t))","ww*(1.+3.4*(1.-t))")])
sub('shaders/archA.frag',[("  if(t==tz||t==tx){","  if(h3.y>.42&&(t==tz||t==tx)){ vec2 k=t==tz?hp.xy:hp.zy; float g2=smoothstep(-hf.y,hf.y,k.y); float px=floor(k.x*1.3+9.); float hh=h12(vec2(px,seed+id.x)); float sil=step(k.y+hf.y,.75+1.15*hh*step(.35,hh)); item=mix(vec3(.9),vec3(.10,.09,.10),sil); l=.30+.95*g2; float pn=smoothstep(.30,.22,length(vec2(fract(k.x*.62)-.5,(k.y-1.25)*.62))); l+=pn*3.2; item=mix(item,vec3(1.),pn); }\n  else if(t==tz||t==tx){"),
 ("s.emi=o*w*rc*item*l*1.05","s.emi=o*w*rc*item*l*1.45")])
