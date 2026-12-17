in vec3 st;
void main(){
 float u=st.x,x=st.y,i=st.z,j=mod(i,3.);
 float E=env(.1+i*.018,1.22,3.29,4.39,time);
 float a=fract(u+.36*floor(i/3.)-time*.32);
 float f=sin(3.14159*u)*(.17+.82*bell((a-.5)*5.));
 vec3 c=mix(hue(),vec3(1.),.31);
 if(scene==1){E*=ramp(3.61,2.91,time);f*=.48+.61*fb(vec2(u*15.,i+.5*time));}
 if(scene==2){E*=.71;}
 if(scene==3){c=j==1.?vec3(1.,.69,.35):vec3(1.,.37,.61);E*=.87;}
 color=vec4(c*(.37*bell(1.41*x)+.81*bell(x*4.))*f*E,1.);
}
