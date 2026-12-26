from sub import sub
sub('shaders/rift.frag',[("  vec2 g=riftG(p); vec2 sg=(viewMatrix*uFwd*vec4(g,0.,0.)).xy; float asp=uRes.x/uRes.y; float per=1./max(t,.6);\n","  vec2 g=riftG(p); vec2 sg=(viewMatrix*uFwd*vec4(g,0.,0.)).xy; float asp=uRes.x/uRes.y; float nk=smoothstep(.02,1.3,abs(ro.z)); float per=nk/max(t,.6);\n"),
 ("c*=1.-.55*smoothstep","c*=1.-.55*nk*smoothstep"),("rim*=mix(.4,1.,uLive);","rim*=mix(.4,1.,uLive)*mix(.15,1.,nk);"),
 ("E*=sat(uOpen.y*2.)*.30","E*=smoothstep(.02,1.3,abs(ro.z))*sat(uOpen.y*2.)*.30")])
sub('shaders/spark.vert',[("smoothstep(.2,.8,d)","smoothstep(.8,3.,d)")])
sub('shaders/final.frag',[("float bar=(1.-asp/2.39>.0?0.:.5*(1.-asp/2.39))*uBars; ",""),("max(.5*(1.-asp/2.39),.045)","clamp(.5*(1.-asp/2.39),.045,.135)")])
sub('core/Engine.js',[("((film ? 1 : 0) - this.bars)","((film && !this.noBars ? 1 : 0) - this.bars)")])
sub('main.js',[("menu = v; document.body.classList.toggle('menu', v);","menu = v; E.noBars = v; document.body.classList.toggle('menu', v);"),("menu = false; document.body.classList.remove('menu'); input.enabled = true;","menu = E.noBars = false; document.body.classList.remove('menu'); input.enabled = true;"),("audio.start(); menu = false;","audio.start(); menu = E.noBars = false;")])
sub('style.css',[("background:linear-gradient(75deg,rgba(4,5,8,.80),rgba(4,5,8,.18) 52%,transparent)","background:linear-gradient(75deg,rgba(4,5,8,.80),rgba(4,5,8,.15) 50%,transparent 62%),linear-gradient(285deg,rgba(4,5,8,.82),transparent 34%)"),("gap:7px 16px;font-size:13px;color:var(--dim)}","gap:7px 16px;align-items:baseline;font-size:13px;color:rgba(233,238,242,.86)}")])
