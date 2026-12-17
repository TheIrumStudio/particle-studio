out vec2 local;
void main(){
 local=a.xy*4.83;
 vec3 p=vec3(local,0.);
 p.yz=rot(-.16)*p.yz;
 p.y+=2.9+.14*sin(time*1.61);
 gl_Position=project(p);
}
