attribute vec3 surface,branch,data;
attribute vec4 cortex;
uniform float t,k,startup,size,angle,from,to,gain,phaseA,phaseB;
uniform vec3 tint;
varying vec3 color,streak;
const float TAU=6.28318530718;
const float PI=3.14159265359;
mat2 turn(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
float bell(float x){return exp(-x*x);}
float sq(float x){return x*x;}
// Each shape selects its own leading edges for the assembly pass.
float edgeBand=0.;
float sat(float x){return clamp(x,0.,1.);}
vec3 eddy(vec3 p,float u){
 vec3 a=sin(p.yzx+vec3(u,-.84*u,.63*u));
 vec3 b=cos(p.zxy+vec3(u*.8,u*.6,-u));
 return a+b+.43*sin(2.31*p.zxy+a+u);
}

// Humpback: a pleated throat, two swept flippers, dorsal fin and a
// notched horizontal fluke. Bend the spine along a travelling wave.
vec4 whale(float age){
 float u=position.x,v=position.y,c=position.z;
 float s=v<.5?-1.:1.,a=TAU*v,beat=1.58*age;
 float lum=0.,trail=0.;
 vec3 p;
 if(c<.64){
  float x=4.24*u-2.58;
  edgeBand=pow(abs(sin(a)),22.);
  float nose=sqrt(max(0.,1.-sq(max(0.,1.-u*3.1))));
  float taper=1.-smoothstep(.27,1.13,u);
  float rad=nose*(.062+.58*taper);
  float lip=.13-.22*sin(u*6.8);
  float jaw=sin(a)-lip;
  float seam=bell(15.*jaw)*(1.-smoothstep(.25,.36,u));
  float pleat=pow(.5+.5*cos(28.*a+.8*sin(u*9.)),6.)*smoothstep(.02,.3,-jaw)*(1.-smoothstep(.32,.60,u));
  float ridge=pow(.5+.5*cos(17.*a),6.)*smoothstep(.22,.51,jaw)*(1.-smoothstep(.23,.40,u));
  rad*=1.+.031*pleat+.042*ridge*pow(.5+.5*cos(x*24.),2.)-.066*seam;
  p=vec3(x,.08*cos(u*5.)+rad*sin(a)*(.98-.53*exp(-u*7.)),.86*rad*cos(a));
  p.y-=.112*bell((u-.23)*6.)*max(0.,-sin(a));
  float eye=length(vec2((u-.282)*5.5,sin(a)+.036));
  float glimmer=bell((sin(a)-.6*sin(4.*u-.72*age))*9.);
  lum=.18+.58*pleat+.10*ridge+.17*glimmer+.08*max(0.,sin(a));
  lum*=.55+.45*smoothstep(-.13,.22,p.z);
  lum*=.26+.74*smoothstep(.05,.112,eye);
  lum+=1.29*seam+4.5*bell(eye*32.)+.54*bell((eye-.091)*80.);
  lum*=1.-.42*smoothstep(.67,.97,u);
 }else if(c<.788){
  float f=u,side=fract(v*2.)*TAU;
  edgeBand=pow(abs(cos(side)),16.);
  float chord=.235*pow(max(.001,1.-f),.43)*(.88+.18*sin(f*PI)+.05*sin(f*38.));
  p=vec3(-1.08+1.18*f+.32*f*f+chord*cos(side),-.24-.73*f-.21*sin(f*PI)+.042*sin(side),s*(.38+1.06*f));
  p.y+=.29*f*sin(beat-.8-.85*f)-.13*s*f;
  lum=(.21+.29*pow(abs(cos(side)),8.)+.14*f)*(.78+.27*s);
 }else if(c<.925){
  float f=u,side=fract(v*2.)*TAU;
  edgeBand=pow(abs(cos(side)),16.);
  float sweep=.62*f*f-.045*f;
  float chord=(.30+.13*sin(PI*f))*pow(1.-f,.56);
  p=vec3(1.875+sweep+chord*cos(side)-.19*bell(f*10.),.07*sin(side)*(1.-f)+.16*f*f,s*f*1.15);
  p.xy=turn(.43*cos(beat-4.62))*(p.xy-vec2(1.6,0.))+vec2(1.6,0.);
  p.yz=turn(1.22+.13*sin(.68*age))*p.yz;
  lum=.23+.48*pow(abs(cos(side)),10.);
  trail=pow(data.y,9.)*fract(age*.43+data.x);
 }else if(c<.945){
  p=vec3(.13+.52*u+.23*cos(a)*(1.-u),.32+u*.30,.06*sin(a)*(1.-u));
  lum=.13;
 }else{
  p=vec3(1.84+.23*u,.28*cos(a),sin(a)*1.02);
  p.yz=turn(1.22+.13*sin(.68*age))*p.yz;
  trail=u;lum=.20;
 }
 float bend=sat((p.x+2.58)/4.28);
 p.y+=.49*bend*bend*sin(beat-4.62*bend)+.085*sin(beat-4.1*bend);
 p.z+=.11*sin(.79*age+3.*bend);
 float scan=bell(4.1*(p.x+3.4-mod(age*1.93,7.2)));
 lum*=.9+.97*scan+.20*sin(9.*p.x-5.*age+3.*p.z);
 p+=.012*eddy(p*5.,age)*data.z;
 p+=trail*(vec3(.84,.32,0.)+.25*eddy(p*3.,age));
 p.yz=turn(-.17+.11*sin(.92*age))*p.yz;
 p.xz=turn(-.16+.20*sin(.50*age))*p.xz;
 p.xy=turn(-.19+.081*sin(.88*age))*p.xy;
 p.y+=.19*sin(age*.93)+.12;
 return vec4(p*.995,lum*1.19*(1.-trail));
}

vec4 dna(float age){
 float u=position.x,v=position.y,w=position.z;
 float y=4.28*(u-.5),r=.72,h=.26;
 float a=y*2.94+.98*age;
 if(w<.58){
  a+=v<.5?0.:PI;
  float f=2.*fract(v*2.)-1.;
  float tube=TAU*data.z+5.*a;
  edgeBand=pow(abs(cos(tube)),8.);
  r+=.092*cos(tube)+.044*f;
  y+=.11*sin(tube)+.042*f;
  h=.27+.16*cos(tube)+.18*pow(.5+.5*sin(26.*u-4.*age),4.);
 }else{
  y=floor(u*26.+.5)*4.28/26.-2.14;
  a=y*2.94+.98*age;
  r*=v*2.-1.;
  float bead=pow(.5+.5*cos(9.*TAU*v),6.);
  y+=(data.z-.5)*(.06+.095*bead);
  h=.11+.19*bead+.37*bell(14.*(v-fract(age*.83+floor(u*26.)*.074)));
 }
 vec3 p=vec3(r*cos(a),y,r*sin(a));
 p+=.008*eddy(p*9.,age)+.14*vec3(sin(y*1.26+age),0.,cos(y*1.26+age));
 float front=bell(3.7*(y+2.8-mod(age*1.72,5.6)));
 p.xy=turn(-.45+.11*sin(.67*age))*p.xy;
 return vec4(p,h*(.75+.56*p.z+front*1.39));
}

vec4 brain(float age){
 vec3 p=cortex.xyz;
 float f=cortex.w;
 edgeBand=f<0.?1.:smoothstep(.42,.57,f);
 float d=length(p-vec3(-.62,.29,.41));
 float spark=bell(10.*(d-mod(age*1.98,3.)));
 float electric=pow(.5+.5*sin(4.*p.y+6.*p.x-4.*age+sin(p.z*7.)),10.);
 float lum=f<0.?(.083+spark*1.45+electric*.31)*(f< -1.5?1.86:1.):f*(.89+.59*electric+spark*1.83);
 p*=1.+.018*sin(3.*age)+.024*spark;
 p+=eddy(p*7.,age)*.006*data.z;
 p.xz=turn(-.83+.58*sin(age*.52))*p.xz;
 p.yz=turn(.57+.12*sin(age*.73))*p.yz;
 p.y+=.12*sin(age*1.13);
 return vec4(p*1.13,lum*(.58+.55*smoothstep(-.3,1.,p.z)));
}

vec4 bloom(float age){
 float u=position.x,v=position.y,w=position.z;
 float cycle=mod(age,11.);
 float open=smoothstep(.15,4.8,cycle)*(1.-smoothstep(8.7,11.,cycle));
 float lum;
 vec3 p;
 if(w<.963){
  float n=floor(w*24.),tier=floor(n/6.)/3.;
  float theta=n*2.39996+age*.21;
  float spread=.18+.48*tier+(.43+tier*.37)*smoothstep(.0,.90,open+.18*tier);
  float f=v*2.-1.;
  if(data.z<.15)f=sign(f)*(.97+.03*abs(f));
  float width=(.32+.45*tier)*pow(max(.0,sin(PI*u)),.83);
  float lengthP=(1.48+.95*tier)*u;
  float curl=.26*sin(PI*u)+f*f*width*.47+.027*sin(15.*u+2.*f+n)*u;
  float r=.085+lengthP*sin(spread)-curl*cos(spread);
  p=vec3(r,lengthP*cos(spread)+curl*sin(spread)-.72+.21*(1.-tier),width*f);
  p.xz=turn(theta+.12*f*u)*p.xz;
  float rim=.51*pow(abs(f),10.)+.35*pow(u,9.);
  edgeBand=smoothstep(.8,.98,abs(f));
  float vein=pow(.5+.5*cos(f*23.+u*1.4),10.);
  lum=(.132+.23*vein+rim)*(.32+u)*(.86+.24*sin(theta+u));
  float shed=smoothstep(.73,1.,u)*pow(data.z,10.)*open;
  p+=shed*(.31*eddy(p,age)+vec3(.28,.54,.13));
 }else{
  float phi=TAU*v;
  p=vec3(.36*u*cos(phi),.32+.24*data.y-.31*u*u,.36*u*sin(phi));
  lum=.34;
 }
 p+=.009*eddy(6.*p,age);
 p.yz=turn(1.11+.23*sin(age*.58))*p.yz;
 p.xy=turn(-.21)*p.xy;
 p.y+=.13*sin(age)+.15;
 return vec4(p,lum*(1.36+.59*smoothstep(0.,1.2,p.z)));
}

vec4 planet(float age){
 float u=position.x,v=position.y,w=position.z;
 float a=u*TAU;
 vec3 p;
 float lum;
 if(w<.49){
  float y=2.*v-1.,r=sqrt(max(0.,1.-y*y));
  a+=age*(.37+.17*y);
  p=vec3(r*cos(a),y,r*sin(a));
  edgeBand=bell(7.*r*sin(a));
  float stripe=sin(37.*y+.58*sin(9.*a+13.*y)+1.6*sin(6.*y+age));
  p*=1.09+.009*stripe;
  lum=(.17+.061*stripe+.043*cos(y*12.+a))*(.62+.72*max(0.,dot(p,vec3(-.7,.52,.35))));
 }else{
  float band=floor(5.*v),z=fract(5.*v);
  edgeBand=pow(abs(z*2.-1.),10.);
  float r=1.37+.245*band+(.19-.025*band)*z;
  a+=age*(2.76/pow(r,1.5));
  p=vec3(r*cos(a),.052*(data.z-.5),r*sin(a));
  p.yz=turn(.07*sin(band*3.+age*.62)+.035*band)*p.yz;
  lum=(.066+.23*pow(.5+.5*cos(12.*z),6.))*(.75+.5*sin(a*3.-age+band));
 }
 p.yz=turn(.38+.135*cos(.52*age))*p.yz;
 p.xy=turn(.38+.13*sin(age*.45))*p.xy;
 if(w>=.49&&p.z<0.)lum*=smoothstep(.94,1.17,length(p.xy));
 return vec4(p,lum*(w<.49?1.16:1.68));
}

vec4 infinity(float age){
 float v=position.y*2.-1.,layer=floor(position.z*6.);
 float a=TAU*position.x+age*(.84+.047*layer);
 edgeBand=pow(abs(v),10.);
 float twist=.5*a+.32*sin(age*.83);
 vec3 center=vec3(1.92*sin(a),.85*sin(2.*a),.71*cos(a));
 vec3 tangent=normalize(vec3(1.92*cos(a),1.70*cos(2.*a),-.71*sin(a)));
 vec3 across=normalize(cross(tangent,vec3(0.,0.,1.)));
 vec3 normal=cross(tangent,across);
 vec3 p=center+.58*v*(across*cos(twist)+normal*sin(twist));
 p+=normal*.044*(layer-2.5)+.014*eddy(p*4.,age);
 p.xy=turn(.26*sin(.57*age))*p.xy;
 p.xz=turn(.24*sin(age*.81))*p.xz;
 float racer=pow(.5+.5*cos(2.*a-4.4*age+v),12.);
 float lum=.063+.20*pow(abs(v),8.)+.17*pow(.5+.5*cos(v*33.),10.)+.34*racer;
 return vec4(p,lum*(1.55+.67*p.z));
}

vec4 singularity(float age){
 float u=position.x,v=position.y,w=position.z;
 edgeBand=bell(8.*v);
 float r=.82+1.88*pow(v,1.19);
 float a=TAU*u+age*3.5/pow(r,1.55);
 float pulse=sin(4.*a+13.*r-2.1*age);
 float lum;
 vec3 p;
 if(w<.64){
  r+=.055*pulse;
  p=vec3(r*cos(a),.084*(data.z-.5)*r,r*sin(a));
  p.yz=turn(.134+.044*sin(age*.44))*p.yz;
  p.y+=.15*p.z;
  lum=(.093+.26*sq(pulse)+.37*bell(6.*(r-1.12)))*(.68+.47*cos(a))*(1.-smoothstep(1.84,2.76,r));
  if(p.z<0.)lum*=smoothstep(.65,.95,length(p.xy));
 }else{
  float phi=u*TAU+age*.63;
  float band=.69+.32*pow(v,3.)+.042*data.z;
  float bend=sin(phi);
  float lensR=band+max(0.,bend)*(.044+.23*pow(v,5.));
  p=vec3(cos(phi)*lensR,bend*lensR,-.04+.19*cos(phi));
  lum=(.12+.15*max(0.,bend)+.067*sin(5.*phi-age*6.))*(.61+.93*pow(v,4.));
 }
 p.xy=turn(.20+.09*sin(age*.55))*p.xy;
 return vec4(p,lum);
}

// A mantle of overlapping primary and secondary flight feathers. The wrist
// follows the root, then the primaries flex. Tail streamers lag behind.
vec4 phoenix(float age){
 float u=position.x,v=position.y,w=position.z;
 float s=v<.5?-1.:1.;
 float beat=age*2.47,flap=sin(beat);
 float lum;
 vec3 p;
 if(w<.61){
  float n=floor(fract(2.*v)*16.);
  float f=n/15.,rib=2.*fract(v*32.)-1.;
  float reach=.47+.53*f;
  float layer=floor(w*4.);
  float lengthF=(.81+.58*f)*(.99-.17*layer);
  float root=.15+1.14*f;
  float theta=-1.39+2.27*f+.18*sin(beat-.8*f);
  float width=.116*pow(max(.0,sin(PI*u)),.82)*rib;
  float x=root+lengthF*u*cos(theta)-width*sin(theta);
  float y=.42+1.18*f-.66*f*f+lengthF*u*sin(theta)+width*cos(theta);
  y+=.40*reach*sin(beat-.96*f-.73*u)-.14*layer+.15*sin(u*PI);
  p=vec3(s*x,y,-.16+f*.50-.54*u+.11*layer+.22*sin(f*PI)+.30*f*cos(beat-u));
  float shaft=bell(rib*8.);
  edgeBand=shaft+pow(abs(rib),16.);
  lum=(.11+.95*shaft+.17*pow(abs(rib),5.)+.083*pow(.5+.5*cos(119.*u+12.*abs(rib)),5.))*(.48+.8*u);
  lum+=.38*bell(9.*(u-fract(.71*age+.23*f)));
 }else if(w<.85){
  float strand=floor(v*11.)-5.;
  float x=strand*.19*pow(u,1.37)+.24*sin(6.7*u-2.8*age+strand*.4)*u;
  float width=.109*sin(u*PI)*sin(w*TAU*62.);
  p=vec3(x+width,.19-2.35*u*(1.-.061*abs(strand)),.12+.37*u*cos(6.*u+strand-.96*age));
  lum=(.23+.85*bell(width*44.))*(1.-.54*u);
 }else if(w<.926){
  float r=.224*pow(max(.0,sin(PI*u)),.56);
  p=vec3(r*cos(TAU*v),-.35+u*1.34,r*1.34*sin(TAU*v)+.23*u);
  lum=.19;
 }else if(w<.96){
  float r=.128-.06*u;
  p=vec3(.14*u-.10*sin(PI*u)+r*cos(v*TAU),.74+.52*u,.22+r*sin(v*TAU)+.15*u);
  lum=.24;
 }else if(w<.983){
  float r=.137*sqrt(max(0.,1.-sq(2.*u-1.)));
  p=vec3(.06+.32*u,r*cos(v*TAU)+1.26,r*sin(v*TAU)+.36);
  if(u>.72){p.x+=.17*(u-.72)*3.5;p.y-=.08*(u-.72)*3.5;}
  lum=.24;
 }else{
  p=vec3(.16-.46*u,1.29+(.42+.32*floor(v*3.)*.5)*u+.055*sin(8.*u+age*4.),.32+.19*(v-.5));
  lum=.56*(1.-u);
 }
 float ash=pow(data.y,8.)*fract(age*.59+data.z);
 p.y+=.19*sin(beat-.49)+.12;
 p+=.018*eddy(p*6.,age*2.)+ash*(.25*eddy(p*3.,age)+vec3(0.,.94,0.));
 p.xz=turn(-.16+.2*sin(.68*age))*p.xz;
 return vec4(p*.95,lum*(1.-ash)*(1.41+.16*flap));
}

vec4 surfaceModel(float age){
 vec3 p=surface;
 edgeBand=smoothstep(.42,.76,p.y)+bell((p.y+.43)*21.);
 float s=bell((p.x-mod(age*1.17,7.6)+3.8)*3.3);
 float level=.29+.16*sin(p.y*12.+age*1.4)+.10*data.x;
 p+=.011*eddy(p*4.,age)*sq(data.z)*(1.+s);
 p.xz=turn(-.49+age*.36)*p.xz;
 p.yz=turn(-.21)*p.yz;
 p.y+=.068*sin(age*1.45);
 float loose=pow(data.z,16.)*sin(age+position.y*TAU);
 p+=loose*vec3(.39,.37*sin(age+position.x*30.),.27);
 return vec4(p,level*(.6+.55*smoothstep(-1.,1.,p.z)+.98*s));
}
vec4 tree(float age){
 vec3 p=branch;
 edgeBand=1.-smoothstep(-1.,.52,p.y);
 float tip=smoothstep(-1.65,1.8,p.y);
 float life=fract(age*.21+data.x);
 float shed=pow(data.z,6.)*tip;
 p.xz=turn(.27*sin(age*.55+1.8*p.y))*p.xz;
 p+=.053*eddy(p*2.,age*.9)*tip;
 p+=shed*life*(vec3(.68,-3.48,0.)+eddy(p*3.4,age)*.48);
 p.xz=turn(.38*sin(age*.31))*p.xz;
 p.x+=.16*sin(p.y*2.65+.54*sin(age*.5));
 p.y-=.23*(1.-tip);
 float pulse=bell((p.y+.13*sin(p.x*5.)-mod(age*1.47,6.)+2.9)*3.);
 return vec4(p,(.179+.22*tip)*(.69+.27*cos(6.*p.y-age*1.8)+.91*pulse)*(1.-shed*life));
}
vec4 shape(float id,float age){
 edgeBand=0.;
 if(id<.5)return whale(age);
 if(id<1.5)return dna(age);
 if(id<2.5)return brain(age);
 if(id<3.5)return bloom(age);
 if(id<4.5)return surfaceModel(age);
 if(id<5.5)return planet(age);
 if(id<6.5)return infinity(age);
 if(id<7.5)return singularity(age);
 if(id<8.5)return phoenix(age);
 return tree(age);
}

void main(){
 vec4 a=shape(from,phaseA),b=a;
 if(from!=to)b=shape(to,phaseB);
 float h=sat(.50+.186*b.y+.051*b.x);
 float front=smoothstep(.24,.91,edgeBand);
 float arrival=.68+.10*data.z+.22*h-.19*front;
 float q=smoothstep(.0,1.,k/arrival);
 float spread=4.*q*(1.-q);
 vec3 p=mix(a.xyz,b.xyz,q);
 if(spread>0.){
   float phi=floor(position.x*7.)*(TAU/7.)+q*5.+p.y*2.8;
   vec3 vortex=vec3(.86*cos(phi),sin(phi*2.+t+position.y)*.48,.86*sin(phi));
   p.xz=turn(spread*(1.8+.5*p.y))*p.xz;
   p=mix(p,p*vec3(.46,1.24,.46),spread)+spread*(vortex+.13*eddy(2.2*p,t));
 }
 p.xz=turn(angle)*p.xz;
 float spawn=.14*data.y+.26*sat(.5-.24*p.y);
 float fall=smoothstep(0.,1.,(startup-spawn)/(.60-.16*front));
 if(fall<1.){
   vec2 rim=vec2(sin(TAU*position.x),cos(TAU*position.x))*(.21+1.1*position.z);
   p.xz=mix(rim,p.xz,fall);p.y=mix(2.46,p.y,fall);
   p.xz=turn((1.-fall)*2.4)*p.xz;
 }
 vec4 view=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*view;
 float hot=pow(data.x,6.);
 float pulse=.74+.26*sin(data.x*123.+t*3.1+p.y*3.);
 float level=mix(a.w,b.w,q)*(.38+hot*1.48)*pulse;
 float flare=smoothstep(.993,1.,data.y);
 level+=flare*.36*pulse;
 float fire=mix(float(from==8.),float(to==8.),q);
 vec3 ink=mix(tint,vec3(1.,.69,.15),fire*hot);
 color=mix(ink,vec3(1.),hot*(.44-.21*fire))*level*gain*(1.-.57*spread)*smoothstep(0.,.32,fall);
 // The leading stream glows briefly, ahead of the denser surface.
 float glow=bell((k-arrival)*15.)*(1.-smoothstep(.92,1.,k));
 glow+=bell((startup-spawn-.44)*16.)*(1.-smoothstep(.92,1.,startup));
 color*=1.+front*2.4*glow;
 vec2 dir=(mat3(modelViewMatrix)*vec3(-p.z,.5,p.x)).xy;
 dir.y=-dir.y;
 float stretch=1.+smoothstep(.57,1.,data.x)*spread*1.65;
 streak=vec3(length(dir)<.001?vec2(1.,0.):normalize(dir),stretch);
 color/=stretch;
 gl_PointSize=clamp(size*(.82+hot*.68+flare*1.43)*9.6*stretch/max(.25,-view.z),1.,14.);
}
