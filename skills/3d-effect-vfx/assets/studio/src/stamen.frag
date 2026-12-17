in vec3 local;
void main(){
 float tip=ramp(.93,.961,local.y);
 if(local.y>.94 && length(vec2(local.x,(local.y-.971)*34.))>1.)discard;
 color=vec4(mix(gold(),vec3(1.,1.,.81),tip)*local.z*(.53+tip*.44)*ramp(1.,.45,abs(local.x)),1.);
}
