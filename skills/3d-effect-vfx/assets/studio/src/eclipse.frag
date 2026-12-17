in vec2 local;
float line(float d,float w){
 float aa=.62*fwidth(d)+.001;
 return ramp(w+aa,w*.41,abs(d))*min(1.,1.82*w/aa);
}
void main(){
 float t=time,E=env(.12,1.42,3.56,4.6,t);
 if(E<.005)discard;
 vec2 p=local/(.23+.77*E);
 float d=length(p),a=atan(p.y,p.x);
 float radius=.965+.04*sin(4.51*t)+.072*pulse();
 float diff=d-radius;
 vec2 polar=vec2(a*3.,diff*2.-time);
 vec3 f=turbulent(normalize(p)*4.+vec2(t*.43,-.62*t)+diff*2.);
 float r=fb(rot(.31*t)*normalize(p)*20.+vec2(diff*.35,t*.31));
 float arc=rough(p*4.+f.xy*.73+t*.3);
 float driver=f.x*.5+.25*r+.25*arc;
 float sun=(.12+driver)*exp(-max(0.,diff)*(2.38+6.48*(1.-driver)));
 float corona=bell((diff-.038-.124*(driver-.5))/.052);
 float g=0.,charge=env(.48,1.98,3.32,4.22,t);
 vec3 hot=vec3(1.,.51,.105),flare=vec3(1.,.85,.49);
 float j=cos(36.*a+4.*t);
 g+=line(d-1.26,.009)+line(d-1.32,.019)*ramp(-.81,-.68,j);
 g+=line(d-1.49,.11)*ramp(.85,.97,cos(132.*a+t*18.))*.74;
 g+=line(d-1.58,.008)+line(d-2.04,.014)+line(d-2.103,.006);
 g+=line(d-2.201,.058)*ramp(.70,.96,cos(60.*a-9.*t));
 g+=line(d-2.29,.009)*ramp(-.62,-.55,cos(12.*a+3.*t));
 for(int i=0;i<2;i++){
    float w=float(i)*2.-1.;
    float theta=mod(a+.261799+.28*t*w,.5235988)-.261799;
    vec2 q=vec2(cos(theta),sin(theta))*d;
    float jewel=abs(q.x-2.075)+abs(q.y)*1.44;
    g+=line(jewel-.167,.009);
    g+=line(q.x-1.73,.014)*ramp(.42,.0,abs(q.y));
    g+=line(length(q-vec2(1.72,0.))-.08,.016);
    float m=mod(a+w*.128*t+.5236,1.0472)-.5236;
    g+=line(cos(m)*d-1.76,.012);
 }
 float star=mod(a+PI/8.,PI*.25)-PI/8.;
 vec2 arm=d*vec2(cos(star),sin(star));
 float s=arm.x-2.18;
 float armLen=1.08+.25*cos(a*4.);
 float knife=line(abs(arm.y)+abs(s-.21)*.126-.084,.016)*ramp(.13,.06,abs(arm.y));
 g+=ramp(armLen,.0,s)*ramp(-.34,.04,s)*(knife+line(arm.y,.023)+.33*bell(arm.y*16.))*1.4;
 float ray=pow(max(0.,cos(12.*a-.39*t)),12.)*.15+pow(r,3.)*.8;
 vec3 light=(flare*.77+hot*.38)*g*charge;
 light+=hot*sun*(1.41+.7*r)+flare*(1.5*corona+1.6*bell(diff*64.));
 light+=vec3(1.,.31,.061)*(ray+.097)*exp(-max(diff,.0)*.97);
 light+=flare*.54*bell(p.y*54.)*bell(p.x*.37);
 light+=hot*.35*bell(p.y*10.)*bell(p.x*.48);
 float dark=1.-ramp(-.014,.011,diff);
 vec3 orb=vec3(.019,.009,.042)+vec3(.54,.12,.074)*exp(min(diff,0.)*12.)*(.42+f.x*.52);
 orb+=hot*.57*bell((diff+.026)*84.);
 float alpha=max(max(light.r,light.g),light.b);
 alpha=sat(alpha+dark);
 if(alpha*E<.003)discard;
 color=vec4(mix(light,orb,dark)/max(.001,alpha),alpha*E);
}
