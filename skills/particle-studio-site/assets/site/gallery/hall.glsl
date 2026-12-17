varying vec3 P,N;
varying float built;
uniform float kind,t,intro,seed,power,flash,burst,forest;
uniform vec3 tint;
uniform sampler2D noiseMap,mirror;
uniform vec2 pixels;
float n(vec2 x){return texture2D(noiseMap,x/256.).r;}
float fb(vec2 x){return .49*n(x)+.28*n(x*2.1)+.16*n(x*4.3)+.07*n(x*9.1);}
float line(float x,float w){return 1.-smoothstep(0.,w,abs(x));}
float bell(float x){return exp(-x*x);}
void main(){
 vec3 p=P;float d=distance(p,cameraPosition);
 vec2 st=abs(N.y)>.5?p.xz:vec2(abs(N.x)>.5?p.z:p.x,p.y);
 float r=fb(st*3.+seed),g=n(st*164.),a=fb(st*vec2(24.,1.6));
 vec3 c;
 vec3 moon=vec3(.32,.422,.56);
 vec3 gold=vec3(1.,.816,.593);
 float sky=smoothstep(-.25,6.,p.y)*bell((p.x+4.3+p.y*.21)*.27);
 vec3 bounce=tint*power+flash*vec3(.41,.6,1.);
 float light=max(0.,dot(N,normalize(vec3(-.5,.45,.23))));
 if(kind<.5){
   vec2 f=abs(fract(st*vec2(1.2,.48))-.5);
   float seam=line(f.x,.008)+line(f.y,.005);
   float pits=line(length(f-vec2(.215,.188)),.026);
   float high=bell((p.y-5.4)*1.8)*smoothstep(2.9,5.,p.x);
   float stripe=bell((fract((p.x+2.)*.25)-.5)*5.);
   float up=exp(-max(.0,p.y-.34)*1.48)*(.27+.93*stripe)*smoothstep(2.25,4.,abs(p.x));
   float marble=max(.1,.7*r+.36*a+.28*g-.18*seam-.32*pits);
   c=(vec3(.057,.062,.081)*(.46+light)+moon*sky*(.28+.34*light)+gold*(up*1.19+high*.18*stripe))*marble;
   c+=bounce*.24*max(0.,dot(N,normalize(vec3(0,2.8,0)-p)))*exp(-.29*length(p));
 }else if(kind<1.5){
   float light=smoothstep(-2.,9.,p.y)*(.45+.85*r);
   c=moon*light*(.11+.89*bell(.11*(p.x+9.)));
 }else if(kind<2.5){
   c=vec3(.042,.045,.054)*(.48+r+.22*g);
   if(abs(N.y)>.5){
    float dist=length(p.xz);
    float hole=line(length(fract(st*15.)-.5),.29);
    float hot=bell((dist-1.12)*4.);
    c+=bounce*(.21+.65*hole)*exp(-.86*dist*dist)*(.64+.37*n(st*15.+t*.32));
    c+=tint*hot*(.083+.16*hole)*burst;
    if(p.y<.35)c*=(1.-smoothstep(.48,1.13,abs(p.x)*.56))*.7+.18;
   }else c+=vec3(.051,.056,.064)*line(fract(st.y*22.)-.5,.083)+.065*sky*moon;
 }else if(kind<3.5){
   c=gold*(.61+.31*r);
 }else if(kind<4.5){
   vec2 uv=gl_FragCoord.xy/pixels;
   float wet=smoothstep(.26,.69,fb(st*1.63)+.34*(a-.5));
   float h=(n(st*vec2(7.,57.)+t*.12)-.5)*.022+(g-.5)*.018;
   h+=sin(length(st)*43.-t*13.)*.007*burst;
   vec2 at=vec2(uv.x,1.-uv.y)+vec2(h*.48,h)*(1.36-wet);
   vec3 refl=texture2D(mirror,at).rgb;
   refl=(2.*refl+texture2D(mirror,at+vec2(.001,.006)).rgb+texture2D(mirror,at-vec2(.001,.006)).rgb)*.25;
   vec2 f=abs(fract(st*vec2(.54,.72))-.5);
   float joint=1.-.81*max(line(f.x,.008),line(f.y,.012));
   c=(vec3(.068,.073,.088)*r+refl*(.22+.76*wet))*joint;
   c+=bounce*.19*exp(-.26*dot(st,st))*r;
   c*=smoothstep(1.43,2.45,length(st));
 }else if(kind<5.5){
   c=vec3(.018,.025,.033)*(.65+r)+moon*sky*light*(.08+.33*r);
 }else{
   c=vec3(.063,.088,.046)*(.25+r)*(.23+light);
   float lantern=.22+.78*bell((abs(p.x)-4.55)*2.)*bell((p.z-1.)*.8);
   c+=vec3(.49,.57,.172)*(.35+light)*lantern*(.36+.9*a)*smoothstep(.32,.72,p.y);
 }
 float fog=smoothstep(7.,27.,d);
 c=mix(c,vec3(.075,.09,.142),fog*.5);
 c*=1.-forest*.67;
 if(t<4.7){
   vec3 ice=vec3(.335,.56,1.);
   vec3 milk=vec3(.76,.881,1.);
   if(kind>3.5 && kind<4.5){
     vec2 grid=st*vec2(.54,.72);
     vec2 edge=abs(fract(grid)-.5)/max(fwidth(grid),vec2(.0001));
     float dist=length(st);
     float lead=t-1.47-.092*dist;
     float ink=1.-smoothstep(.04,1.12,min(edge.x,edge.y));
     float domain=1.-smoothstep(5.1,10.,dist);
     float tile=t-3.157-.028*dist+.022*(r-.5);
     // Reflected outlines remain visible on the unlit floor.
     c*=.24+.76*smoothstep(-.018,.073,tile);
     c+=domain*milk*ink*(.069+.26*bell(lead*19.))*smoothstep(-.039,.02,lead)*(1.-smoothstep(.21,.83,lead));
     c+=domain*ice*(.24+.33*r+ink*.83)*bell(tile*32.);
     c+=ice*flash*.24*smoothstep(3.075,3.16,t)*bell((dist-2.)*.62);
   }else if(kind>.5 && kind<1.5){
     c*=smoothstep(.15,2.33,t);
   }else if(kind>2.5 && kind<3.5){
     if(t<built)discard;
     c*=smoothstep(0.,.087,t-built);
   }else{
     // Distance from the moving crest, expressed in seconds. A time-stable
     // distortion keeps fine detail attached to the object across frames.
     float local=t-built;
     if(local<-.078)discard;
     if(local<.33){
       float column=p.x+.731*p.z;
       vec2 flow=vec2(column,p.y);
       float lump=fb(flow*vec2(3.6,2.9)+.24*n(flow*8.));
       float fibre=n(flow*vec2(69.,.82));
       float wisps=n(flow*vec2(19.,1.63));
       float chip=fb(flow*vec2(11.,6.)+lump);
       float wall=step(3.43,built)*step(kind,2.5);
       float plant=step(4.5,kind);
       float jitter=.065*(lump-.5)+.037*(chip-.5)+.019*(wisps-.5);
       float age=local+jitter*(.97+.49*wall);
       float pier=(1.-step(3.42,built))*step(3.6,abs(p.x))*smoothstep(.46,1.6,p.y)*(1.-step(.5,kind));
       age*=1.+pier*.51;
       if(age<-.009)discard;
       float core=bell((age-.007)*81.);
       float crest=bell((age-.012)*38.);
       float plume=exp(-max(age,0.)*mix(28.,18.,wall));
       float strands=pow(fibre,4.)*(.48+wisps*1.72);
       float tuft=smoothstep(.21,.74,chip+.5*(lump-.5));
       float glow=crest*(.15+1.13*tuft)+plume*(.22+1.28*strands);
       float white=core*(.39+tuft*1.2)+bell((age-.018)*39.)*smoothstep(.75,.97,g)*.84;
       float intensity=mix(1.06,.74,wall)*mix(1.,.95,plant);
       intensity*=1.-.36*pier;
       // The rear wall carries the light in horizontal runs with short vertical drips.
       if(wall>.5) {
         float band=bell((age-.025)*53.);
         float drip=pow(n(vec2(column*44.,.35*p.y)),3.);
         glow+=drip*(.54+.57*wisps)*exp(-abs(age-.055)*16.);
         white*=.58+.28*band;
       }
       if(kind>1.5&&kind<2.5&&abs(p.x)<2.5)intensity=1.27;
       vec3 lightFront=(ice*glow+milk*white)*intensity;
       c=c*smoothstep(-.009,.049,age)+lightFront*smoothstep(-.015,.003,age);
     }
   }
 }
 gl_FragColor=vec4(c,1.);
}
