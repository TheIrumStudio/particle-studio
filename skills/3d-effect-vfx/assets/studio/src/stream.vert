out vec3 st;
void main(){
 float u=a.x,id=a.z,s=a.y,j=mod(id,3.);
 float d=time;
 float E=powerAt(time);
 vec3 p=path(u,id,d);
 vec3 dir=normalize(path(u+.001,id,d)-p);
 vec3 axis=normalize(cross(eyePos()-p,dir));
 float width=(j==1.?.049:.012)*(.38+.62*sin(PI*u));
 if(scene==1)width*=1.8;
 p+=axis*width*s;
 st=vec3(u,s,id);
 gl_Position=project(p);
}
