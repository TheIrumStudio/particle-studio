out vec3 local;
void main(){
 float i=a.z,k=hash(i),j=hash(i+51.),l=hash(i+16.);
 float age=sat((time-.85-1.43*k)/2.46);
 float r=.21+(.3+4.82*age)*(.48+l*.75);
 float ang=i*2.4+time*.66+2.36*age+sin(3.12*age+i)*.44;
 vec3 p=radial(ang)*r;
 p.y=.24+(2.+4.39*j)*age-4.6*age*age+.35*sin(age*5.+i);
 float w=(.042+.12*l)*sin(PI*age)*ramp(4.82,3.7,time);
 float v=a.y;
 vec3 leaf=vec3(a.x*pow(max(.0001,sin(3.14159*v)),.71)*.68,(v-.5)*2.,.4*sq(a.x)+.26*sq(v))*w;
 leaf.xy=rot(ang+time*j*2.)*leaf.xy;leaf.yz=rot(i+time*3.)*leaf.yz;
 local=vec3(a.x,v,p.y);
 gl_Position=project(p+leaf);
}
