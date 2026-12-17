in vec3 data;
void main(){
 float x=data.x,y=data.y;
 float guide=sin(y*8.-3.27*time);
 float swirl=bell((x-.34*guide*(1.-y))*56.)+bell((x+.34*guide*(1.-y))*56.);
 float s=bell(x*3.)*(.22+.39*pulse())+bell(x*39.)*1.36+.67*swirl;
 s+=1.41*bell(3.*x)*bell(12.*y);
 s+=.48*bell(1.7*x)*bell(28.*(y-.035));
 s*=data.z*(.54+.51*bell((time-2.84)*3.))*pow(max(0.,1.-y),.85)*ramp(0.,.062,data.z);
 color=vec4(vec3(1.,.67,.31)*s,1.);
}
