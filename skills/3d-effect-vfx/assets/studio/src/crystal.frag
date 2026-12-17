in vec2 q;
float beam(float d,float w){return bell(d/max(w,.6*fwidth(d)));}
void main(){
 float power=env(.06,.72,3.26,3.59,time);
 vec2 v=q/(.54+.46*power);
 float d=length(v),a=atan(v.y,v.x);
 float g=abs(v.x)*2.54+abs(v.y);
 float iceCore=beam(g-.57,.018)+ramp(.51,.0,g);
 float z=mod(a+.523598-time*.4,1.047196)-.523598;
 vec2 p=d*vec2(cos(z),sin(z));
 float rune=beam(p.y,.014)*ramp(.93,.57,d)+beam(abs(p.y)-abs(p.x-.46)*.58,.011)*ramp(.176,.08,abs(p.x-.46));
 float ring=beam(d-.84,.011)*ramp(-.18,.2,cos(12.*a+1.3*time))+beam(d-.72,.006);
 float glow=.67*bell(2.34*d)+.44*bell(d)+1.38*bell(d*10.);
 float flash=beam(v.y,.012)*.69*bell(v.x*.65)+beam(v.x,.013)*.71*bell(v.y*.8);
 vec3 light=ice()*glow+vec3(.75,.96,1.)*(iceCore+rune*.68+ring*.69+flash);
 color=vec4(light*power,1.);
}
