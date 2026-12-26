from sub import sub
sub('shaders/archA.frag',[("float id=vM.x,seed","float id=abs(vN.y)>.6&&(abs(vM.x-1.)<.1||abs(vM.x-4.)<.1)?0.:vM.x; float seed")])
sub('shaders/common.glsl',[("mat2  rot(float a)","float bayer(vec2 p){p=mod(floor(p),4.);vec2 a=mod(p,2.),b=floor(p*.5);float A=a.x<.5?(a.y<.5?0.:3.):(a.y<.5?2.:1.),B=b.x<.5?(b.y<.5?0.:3.):(b.y<.5?2.:1.);return (A*4.+B+.5)/16.;}\nmat2  rot(float a)")])
sub('shaders/fog.frag',[("float j=ign(gl_FragCoord.xy);","float j=bayer(gl_FragCoord.xy);"),("hi=exp(-max(p.y,0.)*.028);","hi=exp(-max(p.y,0.)*.046);"),("float back=.10;","float back=.05;")])
sub('shaders/fogblur.frag',[("exp(-float(i*i)*.16)","exp(-float(i*i)*.13)")])
