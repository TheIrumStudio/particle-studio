uniform vec2 sizePx;
uniform float time;
uniform int camera;
uniform int scene,mirror;
uniform sampler2D frameTex;
uniform sampler2D tex;
const float PI=3.14159265;
const float TAU=6.2831853;
float sat(float v){return clamp(v,0.,1.);}
float sq(float v){return v*v;}
float ramp(float a,float b,float t){float x=sat((t-a)/(b-a));return x*x*(3.-2.*x);}
float bell(float x){return exp(-x*x);}
mat2 rot(float t){return mat2(cos(t),sin(t),-sin(t),cos(t));}
float n(vec2 p){return textureLod(tex,p*(1./512.),0.).r;}
vec3 turbulent(vec2 p){return textureLod(tex,p*(1./32.),0.).gba;}
float fb(vec2 p){return turbulent(p).x;}
float rough(vec2 p){return turbulent(p).y;}
float wisps(vec2 p){return turbulent(p).z;}
float centered(vec2 p){return fb(p)-.5;}
float dither(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))))-.5;}
float hash(float x){return fract(sin(x*17.195+12.5)*3861.314);}
float env(float a,float b,float c,float d,float t){return ramp(a,b,t)*ramp(d,c,t);}
float powerAt(float t){return env(.08,1.55,3.32,4.87,t);}
float pulseAt(){return scene==1?3.42:(scene==2?2.71:2.09);}
float pulse(){return bell((time-pulseAt())/.11);}
vec3 gold(){return vec3(1.,.63,.23);}
vec3 ice(){return vec3(.09,.69,1.);}
vec3 jade(){return vec3(.07,1.,.81);}
vec3 pink(){return vec3(1.,.22,.48);}
vec3 hue(){return scene==1?ice():(scene==2?gold():pink());}
vec3 radial(float a){return vec3(cos(a),0.,sin(a));}
void viewFrame(out vec3 origin,out mat3 basis,out float focal){
    float p=env(.05,2.8,3.65,5.,time),w=sin(time*TAU*.2);
    float yaw=.22*w;
    float pitch=.25,dist=13.;
    float y=1.75;
    if(scene==1){
      pitch=.42-.376*ramp(.38,1.87,time)*ramp(5.,3.58,time);
      dist=16.7-1.9*p;y=1.56+.31*p;yaw=.074*w;
    }else if(scene==2){
      pitch=.405-.18*p;dist=15.-1.2*p;y=2.08;yaw=.17*w;
    }else{
      pitch=.596-.29*p;dist=12.8-2.32*p;y=.8+.14*p;yaw=.40*w-.12;
    }
    if(camera==1){yaw=.94;pitch=.40;dist=scene==3?13.:16.;}
    if(camera==2){yaw=-.24;pitch=.94;dist=scene==3?13.5:17.5;}
    float kick=pulse()*.038;
    vec3 target=vec3(kick*sin(93.*time),y+kick*cos(68.*time),0.);
    vec3 right=vec3(cos(yaw),0.,sin(yaw));
    vec3 back=vec3(-sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
    basis=mat3(right,cross(back,right),back);
    origin=target+dist*back;
    focal=1.15-.023*pulse();
}
vec4 project(vec3 p){
    vec3 eye;mat3 axes;float lens;
    viewFrame(eye,axes,lens);
    if(mirror==1)p.y=-p.y;
    vec3 q=(p-eye)*axes;
    return vec4(q.xy*(2.*lens)*vec2(sizePx.y/sizePx.x,1.),-1.006*q.z-.42,-q.z);
}
vec3 eyePos(){vec3 e;mat3 m;float f;viewFrame(e,m,f);if(mirror==1)e.y=-e.y;return e;}
float tideRise(float t){return ramp(.61,2.12,t)*ramp(3.76,3.17,t);}
float crash(float t){return ramp(3.02,3.63,t);}
vec3 sea(float u,float v,float side,float t){
  // The surface climbs from a shallow apron to a vertical face and rolls inward over it.
  float z=mix(-8.5,5.35,u);
  float m=tideRise(t+.042*side+.011*z);
  float a=PI*(v-.45)*1.32;
  float w=sin(PI*v*.77);
  float q=z+side*2.83;
  vec3 f=turbulent(vec2(q*.51+.34*sin(v*4.),v*3.1-t*1.4));
  float noise=.66*(f.x-.5)+.27*(f.y-.5)+.13*(f.z-.5);
  float crown=ramp(.5,.94,v);
  float edge=ramp(5.12,1.92,z+noise*1.05)*ramp(-8.5,-3.15,z);
  float ht=(4.72+.54*sin(z*.86+side+.4*t)+.31*sin(q*1.61+t)+noise*.88+(.24+.45*crown)*centered(vec2(q*3.,v*6.-t*4.)))*edge;
  float h=.5+.5*sin(a)-.132*ramp(.88,1.,v)+.088*noise;
  float x=.55+4.75*sin(PI*pow(v,.865)*1.082)+.25*v;
  x+=2.08*ramp(.881,1.05,v)+noise*w*.78;
  x+=crown*(.22*sin(4.1*z+time)+.11*sin(8.3*z-time*4.));
  x+=.22*sin(q*1.83+v*3.+t*1.3)+.34*sin(q*.68-t*.5);
  x+=1.09*(1.-m)-crash(t)*(5.1+1.56*crown);
  x+=4.06*ramp(.56,5.12,z)+.73*crown;
  float y=max(0.,h*m*ht*ramp(0.,.13,v)*ramp(.0,.33,m));
  return vec3(x*side,y-.014,z+.81*noise*w+.35*sin(q*1.25+t)*crown+crash(t)*1.74);
}
vec3 beacon(float i){
  float angle=i*TAU/8.+.392699;
  return radial(angle)*4.27;
}
vec3 path(float u,float id,float t){
  float k=mod(id,3.),l=floor(id/3.),j=k-1.;
  if(scene==1){
    float side=mod(l,2.)*2.-1.;
    float rad=1.2+2.45*u+.23*j;
    vec3 p=radial(t*4.+u*5.+l*PI*.67)*rad;
    p.y=.12+sin(u*PI)*(.6+1.35*tideRise(t))+.12*j;
    float g=ramp(1.1,1.83,t);
    vec3 crest=sea(.16+.64*u,.79+.014*j,side,t);
    crest.y+=.2+.43*sin(u*PI)+.14*j;
    crest.x+=side*(l*.11+.14*sin(u*9.+l));
    return mix(p,crest,g);
  }
  if(scene==2){
    float az=l*TAU/6.+t*.77+u*3.28;
    vec3 p=radial(az)*(4.2*(1.-u)+.41+j*.062);
    p.y=.09+2.52*pow(u,1.8)+.09*j+.18*sin(5.*u+t+l);
    return p;
  }
  float a=l*PI*.66667+1.83*t+3.55*u, h=powerAt(t);
  vec3 p=radial(a)*(.43+(1.2+2.32*h)*u+.075*j);
  p.y=.06+(.14+.72*mod(l,2.))*u*u+.06*j+.19*sin(PI*u)+1.63*sq(u)*ramp(1.4,2.9,t);
  return p;
}
