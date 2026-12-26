varying vec3 vW,vN; varying vec4 vR; uniform mat4 uReflMat;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normal; vR=uReflMat*w; gl_Position=projectionMatrix*viewMatrix*w; }
