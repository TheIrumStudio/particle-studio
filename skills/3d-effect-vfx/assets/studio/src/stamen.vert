out vec3 local;
void main(){
 float i=a.z,k=hash(i+2.),h=hash(i+5.),v=a.y;
 float e=env(.8+.64*k,2.1,3.48,4.36,time);
 vec3 p=radial(i*2.4+time*.35)*(.05+v*(.43+.53*h)*v)*e;
 p.y=.1+e*(2.03-.71*h+.35*k)*v;
 p.x+=a.x*(.007+.034*ramp(.87,.96,v));
 local=vec3(a.xy,e);
 gl_Position=project(p);
}
