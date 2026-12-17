uniform float time, lift, resolution;
uniform int kind;
attribute vec3 seed;
varying vec3 energy;
varying float halo;
const float TAU=6.28318530718;
mat2 rot(float x){float s=sin(x),c=cos(x);return mat2(c,s,-s,c);}
float sq(float x){return x*x;}
void main(){
 float u=position.x,v=position.y,t=time;
 float a=u*TAU,b=v*2.-1.;
 bool dust=position.z>1.5;
 halo=position.z==1.?1.:0.;
 float pulse=.54+.27*sin(t*3.5)+.19*sin(t*5.7+.5)+lift*.45;
 float crest,head,edge=1.;
 vec3 p,cold,hot;
 if(kind==0){
  // Latitude waves on a breathing sphere. A pulse runs from pole to pole.
  float lat=b*1.51;
  float wave=sin(4.*a+5.*lat-2.65*t)*.58+sin(3.*a-7.*lat+1.78*t)*.42;
  float band=sin(10.*lat-3.7*t+wave*1.65);
  float r=.568+cos(lat)*(.066*wave+.038*band+(.035+.05*pulse)*sin(3.*a+3.2*lat+t*1.5));
  float az=a+.36*t;
  lat+=.085*wave*cos(lat);
  p=r*vec3(cos(lat)*cos(az),sin(lat),cos(lat)*sin(az));
  p.yz=rot(.25+.30*sin(.67*t))*p.yz;
  p.xy=rot(.44+.22*sin(t*.61))*p.xy;
  crest=pow(.5+.5*band,5.);
  head=pow(.5+.5*cos(az*2.-lat*3.-t*3.),14.);
  edge=.45+.55*cos(lat);
  cold=vec3(.095,.31,.87);hot=vec3(.59,.91,1.);
 }else if(kind==1){
  // A radial wave train displaces a floating, tilted grid in world Y.
  vec2 plane=vec2(u-.5,v-.5)*1.30;
  vec2 origin=vec2(.17*sin(.96*t),.12*cos(1.18*t));
  float radius=length(plane-origin);
  float ripple=cos(radius*13.5-4.7*t+1.);
  float swell=sin(plane.x*6.-2.6*t+plane.y*2.3);
  float height=(.15+.083*pulse)*ripple*exp(-1.75*radius)+.086*swell;
  p=vec3(plane.x,height,plane.y);
  p.xz=rot(.57+.20*sin(.72*t))*p.xz;
  p.yz=rot(.62+.08*cos(.83*t))*p.yz;
  crest=pow(.5+.5*ripple,4.);
  head=pow(.5+.5*cos(plane.x*9.+plane.y*3.-t*4.6),7.);
  edge=.6+.4*sin(u*3.14159);
  cold=vec3(.04,.46,.52);hot=vec3(.43,1.,.82);
 }else{
  // A moving acoustic envelope twists a sheaf of filaments around X.
  float x=u*2.-1.;
  float phase=x*5.65-2.54*t;
  float amp=.34+.66*sq(cos(x*2.6+.8*sin(t*1.53)));
  float env=sin(3.14159*u);
  float theta=phase+.58*sin(3.2*x+1.76*t)+b*1.4;
  float r=(.27+.17*pulse)*(.53+.47*amp)*(.48+.52*env);
  float y=r*sin(theta)+.092*env*sin(x*8.-3.2*t)+.062*cos(x*4.+t);
  p=vec3(.94*x,y,r*cos(theta)+.16*b);
  p.yz=rot(.35*sin(t*.87))*p.yz;
  p.xy=rot(.12+.11*sin(t*.73))*p.xy;
  crest=pow(.5+.5*cos(2.*theta-1.2*t),5.);
  head=pow(.5+.5*cos(x*6.-4.2*t+b*1.3),9.);
  edge=smoothstep(0.,.22,1.-abs(x));
  cold=vec3(.88,.20,.073);hot=vec3(1.,.81,.46);
 }
 float highlight=.20+.50*crest+.30*head;
 float depth=smoothstep(-.56,.43,p.z);
 vec3 tint=mix(cold,hot,.19+.60*highlight+.2*depth);
 float power=(.26+.56*crest+.44*head)*(.33+.92*depth);
 float width=2.1;
 float ratio=resolution/360.;
 if(dust){
  // Seeded particles breathe away from the surface and fade near the boundary.
  float age=fract(seed.y+t*(.22+.21*seed.z));
  float twinkle=sq(sin(3.14159*age));
  p+=vec3(cos(seed.x*TAU),sin(seed.x*TAU),seed.z-.5)*(.012+.28*age*age);
  width=1.65+3.8*pow(seed.z,6.);
  power=twinkle*(.38+1.32*seed.z)*(.46+.66*depth);
  tint=mix(tint,hot,.68);
 }else if(halo>.5){
  width=32.+15.*crest;
  power*=.27;
 }else{
  // Alternate fine continuous threads with tiny luminous beads.
  float line=mod(floor(v*44.+.5),4.);
  float bead=mod(floor(u*560.+.5),6.);
  if(line<1.){power*=1.30;width=2.55;}
  else if(line<3.){power*=bead<1.?1.63:.16;width=bead<1.?3.15:1.94;}
  else power*=.65;
 }
 float perspective=4.8/(4.8-p.z);
 vec2 projected=p.xy*perspective*vec2(1.,1.25);
 gl_Position=vec4(projected,-p.z*.5,1.);
 gl_PointSize=max(1.5,width*ratio*perspective);
 float fade=1.-smoothstep(.86,.995,max(abs(projected.x),abs(projected.y)));
 energy=tint*power*edge*fade*(.88+.38*lift);
}
