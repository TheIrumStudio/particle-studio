out vec3 data;
void main(){
 vec3 base=beacon(a.z);
 float power=env(.64+.078*a.z,1.94+.036*a.z,3.28+.05*a.z,4.46,time);
 vec3 pos=base+vec3(a.x*.64,(3.42+.42*sin(3.*a.z+time))*a.y*power,.0);
 pos.x+=.052*sin(a.y*10.+a.z+3.*time);
 data=vec3(a.xy,power);
 gl_Position=project(pos);
}
