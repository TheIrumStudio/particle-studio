out vec3 st;
out vec3 wp;
out float life;
void main(){
 float i=a.z,x=a.x,v=a.y;
 float tier=i<14.?0.:i<26.?1.:i<36.?2.:3.;
 float count=14.-2.*tier-(tier==3.?2.:0.);
 float k=hash(i+3.);
 float dt=.133*tier+.14*k;
 float e=env(.30+.42*dt,1.09+dt,3.61-.31*dt,4.83-.13*dt,time);
 float unfold=env(.82+dt,1.96+.38*dt,3.66-.41*dt,4.54-.24*dt,time);
 float ang=TAU*(i+.32*tier)/count+.052*(k-.5)+time*.15-.32*unfold;
 float h=1.28-.342*unfold-.21*unfold*(3.-tier)+.047*sin(i*4.1+2.61*time);
 float len=(3.08-.423*tier)*(.947+.12*k)*e;
 float leaf=pow(max(.00001,sin(PI*pow(v,1.11))),.70);
 float width=leaf*(.735-tier*.077)*x*e;
 float bent=h+.23-.52*v;
 float extent=.137*e+len*v*cos(bent);
 float bowl=sq(x)*leaf*.27*e;
 float y=.078+(tier*.064+len*v*sin(bent)+bowl+.48*pow(v,6.)*e)*e;
 y+=.044*e*leaf*(sin(x*5.+i)+.45*sin(x*13.-i)+.6*sin(v*9.));
 wp=radial(ang)*extent+radial(ang+PI*.5)*width+vec3(0.,y,0.);
 wp.y+=.034*sin(time*3.+i+v*3.)*v;
 st=vec3(x,v,tier);
 life=e;
 gl_Position=project(wp);
}
