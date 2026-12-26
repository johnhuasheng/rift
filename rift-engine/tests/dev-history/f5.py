from sub import sub
sub('shaders/fog.frag',[("*sh*.135+","*sh*.105+")])
sub('shaders/archB.frag',[("float crack=smoothstep(.055,.0,abs(b.r-.5))","float crack=(id>11.5?0.:1.)*smoothstep(.055,.0,abs(b.r-.5))")])
sub('core/Engine.js',[("this.cam.applyMatrix4?.call; ","")])
