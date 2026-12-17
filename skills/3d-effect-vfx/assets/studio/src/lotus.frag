in vec3 st;
in vec3 wp;
in float life;
void main(){
 if(life<.015)discard;
 float x=st.x,v=st.y,h=st.z;
 vec3 normal=normalize(cross(dFdx(wp),dFdy(wp)));
 float rim=pow(1.-sat(abs(dot(normal,normalize(eyePos()-wp)))),2.1);
 vec2 q=vec2(x*(.66+.4*v),v);
 float grain=fb(q*vec2(27.,2.74));
 float strand=rough(q*vec2(74.,4.9));
 float vein=wisps(q*vec2(6.1,1.8)+.081*strand);
 float fine=.44*grain+.35*strand+.21*vein;
 float mid=sat(.17+.43*v+.34*sq(x)+.44*(fine-.5)+.13*h);
 float edge=bell((1.-abs(x))*26.)+ramp(.94,.999,v);
 float tip=ramp(.66,1.,v+.16*(grain-.5));
 float side=abs(dot(normal,normalize(vec3(.352,.66,-.56))));
 vec3 base=mix(vec3(.052,.005,.176),vec3(.924,.06,.317),mid);
 base=mix(base,vec3(1.,.66,.548),sat(.06+.71*tip+.22*rim+.14*grain+.08*h));
 base*=.47+.35*v+.251*side+.18*grain;
 base+=vec3(1.,.354,.12)*.51*bell(length(wp.xz)*1.3)*v;
 base+=vec3(1.,.684,.436)*(.51*edge+.12*rim+.074*bell(x*45.)+.083*vein*grain);
 base+=vec3(.47,.069,.141)*sq(v)*grain*.45;
 color=vec4(base,1.);
}
