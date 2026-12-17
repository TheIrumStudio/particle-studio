precision highp sampler3D;
uniform sampler3D cloud;
uniform sampler2D depthMap;
uniform mat4 invView;
uniform vec3 eye,tint;
uniform float t,intro,flash,power,burst;
varying vec2 st;

float gauss(float a){return exp(-a*a);}
float mist(vec3 p){return texture(cloud,p/64.).r;}
void main(){
 float z=texture2D(depthMap,st).x;
 vec4 hit=invView*vec4(2.*st-1.,2.*z-1.,1.);
 vec3 path=hit.xyz/hit.w-eye;
 float farD=min(length(path),22.);
 vec3 ray=normalize(path);
 // Integrate only up to the first opaque surface. Jitter remains stable when paused.
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float stepLen=farD/22.;
 vec3 p=eye+ray*(jitter*stepLen);
 vec3 scatter=vec3(0.);
 float tr=1.;
 for(int i=0;i<22;i++){
   float n=mist(p*.86+vec3(-.12*t,.068*t,.03*t));
   float n2=mist(p*2.32+vec3(-.16*t,-.13*t,n));
   float f=clamp(.57*n+.43*n2,0.,1.);
   // Cold skylight enters through the canopy high on the left.
   vec2 roof=p.xz+vec2(-.58,-.18)*(8.-p.y);
   float slot=gauss((roof.x+5.86)*.57)*gauss((roof.y+3.4)*.31);
   float occlusion=smoothstep(.25,.81,mist(vec3(roof*1.78,.055*t))+.25*(mist(vec3(roof*6.5,.084*t))-.5));
   float shaft=slot*(.06+.94*occlusion)*(.48+.65*gauss((roof.x+6.0)*3.)+.45*gauss((roof.x+5.3)*5.))*smoothstep(-.3,5.4,p.y);
   vec3 source=vec3(.27,.38,.57)*shaft*(.099+.26*f);
   source+=vec3(.05,.072,.13)*.014*f;
   float d=length(p.xz);
   float vapor=mist(p*4.3+vec3(-t*.52,-t*.51,1.16*n));
   float pool=gauss(d*.69)*gauss((p.y-.18-.71*n)*2.49);
   float fog=pool*smoothstep(.27,.82,.41*vapor+.59*f)*(.86+burst*2.4);
   fog+=.095*gauss(p.y*1.6)*smoothstep(.36,.81,n)*smoothstep(2.,6.,d);
   vec3 drift=p-vec3(.08*sin(t),2.72,0.);
   float halo=exp(-.39*dot(drift,drift));
   source+=tint*(power*.04*halo*f+fog*(.17+power*.12));
   // The flash is a moving source, brightest where the front strikes the floor.
   float fall=5.32-5.11*smoothstep(2.93,3.17,t);
   float lit=gauss((p.y-fall)*.91)*gauss(d*.55);
   source+=vec3(.57,.74,1.)*flash*(.14*gauss((d-1.24)*2.6)+lit)*(.21+.55*f);
   source+=flash*smoothstep(3.055,3.17,t)*vec3(.38,.57,1.)*pool*(.35+.44*vapor);
   scatter+=tr*stepLen*source;
   tr*=exp(-stepLen*(.009*f+.015*shaft+.23*fog));
   p+=ray*stepLen;
 }
 gl_FragColor=vec4(scatter*intro,1.-tr);
}
