in vec3 local;
void main(){
 if(local.z<.04)discard;
 color=vec4(mix(vec3(1.,.14,.39),vec3(1.,.81,.65),.39*sq(local.x)+.64*local.y),.93);
}
