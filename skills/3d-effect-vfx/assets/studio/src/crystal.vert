out vec2 q;
void main(){
 q=a.xy*3.2;
 vec3 p=vec3(q.x,q.y+1.46+.17*sin(2.35*time),0.);
 if(p.y<0.)p.y=.0;
 gl_Position=project(p);
}
