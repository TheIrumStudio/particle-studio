out vec3 wp;
out vec3 st;
void main(){
 st=a.xyz;
 wp=sea(a.x,a.y,a.z,time);
 gl_Position=project(wp);
}
