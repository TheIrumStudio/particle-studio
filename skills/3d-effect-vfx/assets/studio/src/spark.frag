in vec4 light;
in vec2 uv;
in vec3 attr;
void main(){
 float d=length(uv);
 if(d>1.)discard;
 float gain=bell(d*2.01);
 if(attr.x>.5&&attr.x<1.5){
    gain=.52*bell(d*2.91)+1.45*bell(d*8.)+(.8*bell(uv.x*27.)+.56*bell(uv.y*27.))*bell(d*2.7);
 }
 if(attr.x>=1.5){
    vec2 q=uv*1.6+attr.y+attr.z*.57;
    float cloud=.62*fb(q)+.38*rough(q*3.17);
    gain=ramp(1.,.05,d)*ramp(.236,.84,cloud)*1.6;
 }
 color=vec4(light.rgb*light.a*gain,1.);
}
