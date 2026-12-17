in vec3 ray;
in vec3 eye;
float hair(float d,float width){
 float aa=max(.001,.74*fwidth(d));
 return (1.-smoothstep(width*.45,width+aa,abs(d)))*min(1.,1.7*width/aa);
}
vec3 horizon(vec3 r){
 float h=r.y;
 vec2 cloudUV=vec2(atan(r.x,-r.z),h);
 vec3 mist=turbulent(cloudUV*vec2(3.,6.)+vec2(.016*time,1.2));
 float haze=bell((h-.045)*7.);
 vec3 sky=scene==1?vec3(.028,.085,.195):scene==2?vec3(.038,.02,.118):vec3(.01,.047,.108);
 vec3 fog=scene==1?vec3(.16,.39,.575):scene==2?vec3(.35,.156,.28):vec3(.12,.37,.4);
 vec3 c=sky*.61+fog*(.19+.74*haze)*(.56+.7*mist.x+.27*mist.z);
 float sf=0.;
 for(int i=0;i<3;i++){
    float s=float(i);
    float x=cloudUV.x*5.+s*4.254;
    float height=(.025+.026*s+.03*cos(3.*x)+.14*fb(vec2(x,6.61+s))+.059*fb(vec2(4.*x,s))+.026*rough(vec2(12.*x,s)))*(.52+.5*abs(sin(4.*cloudUV.x)));
    float ridge=height-.035*s-.057;
    float m=ramp(ridge+.002,ridge-.0005,h);
    vec3 stone=vec3(.02,.044,.1)+fog*(.41-.128*s+.28*bell(30.*h)+.041*mist.y);
    c=mix(c,stone,m);
    sf=max(sf,m);
 }
 vec2 star=cloudUV*vec2(298.,249.);
 vec2 g=floor(star),f=fract(star)-.5;
 c+=vec3(.62,.82,1.)*ramp(.962,1.,n(g+.5))*(1.-sf)*bell(length(f)*6.)*(.61+.39*sin(1.6*time+g.x));
 return mix(fog*.58,c,ramp(.0,.042,h));
}
float script(vec2 p){
 float a=atan(p.y,p.x),r=length(p);
 float t=.133*time;
 float s=sin(6.*(a+t)),l=cos(12.*(a-t));
 float sig=hair(r-4.29,.017)+hair(r-4.48,.008)+hair(r-3.81,.008)+hair(r-3.70,.019);
 sig+=hair(r-4.07,.115)*ramp(.82,.97,cos(96.*a+t*95.))*.7;
 sig+=hair(r-4.23,.027)*ramp(-.15,.04,cos(24.*a-4.*t));
 sig+=hair(r-(2.69+.89*s),.012)+hair(r-(2.69-.89*s),.012);
 sig+=hair(r-1.73,.01)+hair(r-1.38,.027)*ramp(-.85,-.53,l)+hair(r-1.55,.007);
 for(int i=0;i<2;i++){
    float q=mod(a+t*(float(i)*2.-1.)+.5236,PI/3.)-.5236;
    vec2 v=r*vec2(cos(q),sin(q));
    sig+=hair(v.x-2.94,.012)+hair(length(v-vec2(3.3,0.))-.19,.012);
    sig+=hair(abs(v.x-3.21)+abs(v.y*.66)-.25,.015);
 }
 return sig;
}
void main(){
 vec3 r=normalize(ray);
 vec2 uv=gl_FragCoord.xy/sizePx;
 if(mirror==1){color=vec4(horizon(vec3(r.x,-r.y,r.z)),1.);return;}
 if(r.y>=-.0001){color=vec4(horizon(r),1.);return;}
 vec3 W=eye-r*(eye.y/r.y);
 vec2 p=W.xz;float d=length(p), az=atan(p.y,p.x);
 float e=powerAt(time),dt=time-pulseAt();
 vec2 q=p*vec2(.81,1.26);
 vec3 m=turbulent(q*.71-vec2(time*.4,.32*time));
 float drift=d+(.17*m.x+.044*m.y);
 float ring=drift-7.*max(dt,0.)-.45;
 float front=bell(ring*3.15)*ramp(-.08,.15,dt)*ramp(4.91,3.69,time)*.62;
 vec2 rip=turbulent(q*vec2(2.56,5.96)+m.xy*.81-vec2(.1,.54)*time).xy-.5;
 rip+=.64*(m.xy-.5)+.23*(turbulent(q*17.+time*.75).xy-.5);
 rip.y+=.17*sin(18.*d-.0-5.*time+2.*m.y)*e+.34*front;
 vec2 offset=rip*vec2(.032,.099)*(1.+1.31*front)*ramp(.0,.071,-r.y);
 vec3 refl=texture(frameTex,clamp(uv+offset,.001,.999)).rgb;
 vec3 shine=mix(vec3(.03,.076,.13),refl,.24+.57*pow(sat(1.+r.y),2.2));
 vec3 c=shine*vec3(.8,.91,1.)+hue()*.026*e;
 float splash=bell((drift-.36-4.7*time)*4.22)*ramp(2.,.92,time);
 float lens=bell(p.x*1.6/(1.+abs(p.y)*.58))*bell(p.y*.164);
 float glint=sat((rip.y-.16)*3.)*lens;
 c+=mix(hue(),vec3(1.),.27)*e*(.059*lens+.47*glint);
 float s=sin(d*18.-8.*time+2.3*m.x+.75*m.y);
 c+=(.093*e*bell(d*.205)*ramp(.81,1.,s)+splash*.44+front*(.37+.72*m.y))*mix(hue(),vec3(1.),.48);
 if(scene==2){
    float reveal=4.9*ramp(.12,1.4,time)-d;
    float g=script(p+.034*rip)*ramp(-.04,.4,reveal)*ramp(4.69,3.54,time);
    c+=vec3(1.,.649,.246)*g+vec3(1.,.46,.094)*bell((d-4.25)*3.)*e*.22;
    for(int i=0;i<8;i++){
       float l=length(p-beacon(float(i)).xz);
       c+=gold()*(.28*bell(l*3.)+hair(l-.28,.028))*env(1.1,2.1,3.18,4.38,time);
    }
 }else if(scene==1){
    float seaWeight=bell((abs(p.x)-4.1+crash(time)*3.2)*.64)*bell(p.y*.21)*tideRise(time);
    float foam=ramp(.42,.831,m.z*.65+rough(q*4.+m.y-time*.52)*.48);
    c+=vec3(.48,.84,1.)*seaWeight*(.21+.85*foam);
    c+=ice()*e*bell(p.x*.86)*.14;
    float cors=abs(p.x)-.7-.3*sin(4.*p.y-3.*time);
    c+=ice()*e*(.26*bell(1.8*cors)*bell(p.y*.27)+.6*hair(d-1.12,.024)+.29*hair(d-1.37,.009));
    c+=mix(ice(),vec3(1.),.57)*(.32*bell((d-1.14)*7.)+.53*bell((d-.42)*4.))*e*ramp(3.9,3.4,time);
 }else{
   float leaf=2.06+.57*cos(8.*az+time*.44);
   c+=jade()*e*(.23*bell((d-2.49)*1.12)+.40*hair(d-leaf-.032*m.y,.012)+.56*hair(d-3.1-.04*m.y,.012));
 }
 c=mix(c,horizon(vec3(r.x,0.,r.z)),ramp(18.,66.,d));
 color=vec4(c,1.);
}
