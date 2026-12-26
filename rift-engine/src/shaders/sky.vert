varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*viewMatrix*vec4(cameraPosition+position*50.,1.); p.z=p.w*.9999999; gl_Position=p; }
