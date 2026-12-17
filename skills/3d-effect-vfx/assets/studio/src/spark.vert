out vec2 uv;
out vec4 light;
out vec3 attr;
void main(){
 float id=a.z,k=a.w,t=time;
 vec3 p=vec3(0.),vel=vec3(.0,1.,0.);
 float size=.012,elong=1.,E=powerAt(t),type=0.;
 vec3 tint=mix(hue(),vec3(1.),.53);
 float s=0.,phase=0.;
 if(id<.087){
    // A sparse, slow layer establishes scale even before the cast.
    p=vec3(20.*(k-.5),.11+5.2*b.y,12.*b.w-7.);
    p.y+=.29*sin(b.x*17.+t);
    p.x+=.31*cos(t*.8+c0.x*33.);
    E=(.52+.48*sin(t*(.48+b.y)+b.z*72.))*(.18+.46*c0.y);
    size=.009+sq(b.x)*.043;
    tint=mix(vec3(.45,.71,1.),vec3(1.,.84,.35),b.y);
    type=b.z>.9?1.:0.;
 }else if(id<.26){
    // Impact and falling debris are detached in world space.
    s=max(.0,t-pulseAt()+.086-.33*b.x);
    phase=s/(.65+1.39*c0.y);
    vec3 v=radial(TAU*k)*(1.7+4.9*b.y);
    v.y=1.2+6.34*c0.z;
    if(scene==3)v*=.69;
    p=v*s+vec3(0.,.11-4.9*s*s,0.);
    vel=v-vec3(0.,9.8*s,0.);
    E=env(.0,.039,.46,1.,phase)*ramp(-.04,.06,p.y);
    size=.009+.026*sq(c0.x);
    elong=1.+length(vel)*.35;
    if(scene!=1)tint=mix(gold(),vec3(1.,.97,.74),k);
    if(c0.w>.91){size=.14+.43*b.z;type=2.;elong=1.21;E*=.15;}
 }else if(scene==1){
    float life=.37+.71*b.y;
    phase=fract(time/life+c0.x);
    s=phase*life;float born=t-s,side=k<.5?-1.:1.;
    float u=.04+.926*b.x;
    bool root=id>.83;
    float v=root?.077:.773+.226*c0.y;
    p=sea(u,v,side,born);
    vec3 dir=vec3(-side*(.44+2.14*b.w),(.62+2.12*c0.z),2.1*(b.z-.41));
    if(root)dir.x*=2.31;
    p+=s*dir-vec3(0.,5.5*s*s,0.);
    vel=dir-vec3(0.,11.*s,0.);
    E=env(.76,1.8,3.39,3.72,born)*env(0.,.052,.56,1.,phase)*ramp(.0,.097,p.y);
    size=.007+.026*sq(b.z);
    elong=1.+length(vel)*.48;
    tint=vec3(.75,.928,1.);
    if(c0.w>.63){
       type=2.;size=.075+.29*c0.z+s*.18;elong=1.37;E*=.24;
       if(root){size*=1.52;E*=.74;}
    }
 }else if(id<.65){
    float life=1.1+2.*c0.x;
    phase=fract(t/life+b.z);
    float angle=TAU*k+phase*(scene==2?.31:1.8);
    float r=.23+4.26*sq(b.x);
    p=radial(angle)*r;
    if(scene==2&&id>.52)p=beacon(floor(k*8.))+p*.105;
    p.y=.02+phase*(.3+4.8*c0.y);
    size=.009+.026*sq(b.w);
    E*=env(.0,.07,.39,1.,phase)*(.55+.43*cos(7.*time+23.*k));
    tint=mix(gold(),vec3(1.,.96,.69),c0.z);
    if(scene==3&&b.x>.68)tint=jade();
    if(b.w>.94){type=1.;size*=3.21;}
    if(scene==2&&id>.52)elong=1.+6.1*c0.w;
 }else{
    float rate=.24+.22*c0.z;
    phase=fract(t*rate+k);
    p=path(phase,floor(b.y*18.),t);
    p+=(c0.xyz-.5)*(.137+.68*sq(b.w));
    E*=sin(PI*phase)*(.24+.55*c0.w);
    size=.008+.023*sq(b.z);
    tint=mix(gold(),vec3(1.,.91,.69),k);
    if(scene==3&&b.y>.5)tint=mix(pink(),vec3(1.,.6,.68),b.x);
    if(b.w>.96){type=1.;size*=2.52;}
 }
 if(E<.002||p.y<.0){
    gl_Position=vec4(-2.,-2.,0.,1.);uv=vec2(0.);light=vec4(0.);attr=vec3(0.);return;
 }
 vec4 clip=project(p),tail=project(p+vel*.01);
 vec2 dir=normalize((tail.xy/tail.w-clip.xy/clip.w)*sizePx+vec2(1e-7));
 vec2 screen=mat2(vec2(dir.y,-dir.x),dir)*vec2(a.x,a.y*elong)*size;
 clip.xy+=2.28*screen*vec2(sizePx.y/sizePx.x,1.);
 gl_Position=clip;
 uv=a.xy;light=vec4(tint,E);attr=vec3(type,c0.x*25.,phase);
}
