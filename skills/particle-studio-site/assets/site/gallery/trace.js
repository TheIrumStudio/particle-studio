import * as T from 'three'

// The drawing and material passes share the same corners. Each has its own clock:
// ink travels along the edges, then a second, much faster front builds the surface.
export function tracing(scene,U){
 const vertices=[],ends=[],times=[],indices=[],coords=[]
 function segment(a,b,ta,tb,level){
   if(ta>tb){[a,b]=[b,a];[ta,tb]=[tb,ta]}
   const base=vertices.length/3
   for(let i=0;i<4;i++){
     vertices.push(...a);ends.push(...b)
     times.push(ta,Math.max(tb,ta+.017),level)
     coords.push(i>>1,(i&1)*2-1)
   }
   indices.push(base,base+1,base+2,base+1,base+3,base+2)
 }
 function stamp(g,arrive){
   const pos=g.getAttribute('position'),values=new Float32Array(pos.count)
   for(let i=0;i<pos.count;i++)values[i]=arrive(pos.getX(i),pos.getY(i),pos.getZ(i))
   g.setAttribute('arrival',new T.BufferAttribute(values,1))
 }
 function block(g,k,x,y,z,w,h,l,rot,center){
   if(k===4||k===1){stamp(g,()=>0);return}
   const side=x>0?.044:0,back=Math.max(0,1-z)
   const c=Math.cos(rot),s=Math.sin(rot)
   const slim=Math.min(w,h,l)<.16
   let start,span,onset,fill,strength=1
   if(center){
     const top=y>1,layer=top?(y-5.35)/.26:(y-.065)/.107
     start=(top?.79:.24)+layer*.105
     span=[.52,.083,.44];strength=.83
     onset=top?2.931-.036*layer:3.164+.012*layer
     fill=[.027,top?-.029:.012,.026]
   }else if(k===3){
     // Practical lights come on after the surface settles.
     stamp(g,()=>y>1?3.87+.006*back:3.47+back*.011+side)
     return
   }else if(l>=12&&y<.5){
     start=1.76+y*.56+side;span=[.096,.017,.37];strength=.94
     onset=3.25+y*.14+side*.44;fill=[.073,.012,.12]
   }else if(h<.5&&y<.5){
     start=1.97+.023*back+side;span=[.09,.025,.13]
     onset=3.337+.012*back+side*.48;fill=[.028,.015,.024]
   }else if(h>9&&w<2){
     start=1.98+.024*back+side+(l<.4?.056:0);span=[.048,.39,.056]
     strength=l<.4?.44:1.08
     // Nearby piers close down onto the stairs. At the far end the wave climbs.
     onset=3.358+back*.017-side*1.32
     fill=[.032,back<6?-.345:.48,.031]
   }else if(slim){
     start=2.28+y*.033+side+(w<.06?.018*x:0)
     span=w<.06?[.01,.24,.017]:[.01,.009,.24];strength=.27
     onset=3.46+y*.045+(w<.06?.013*(8-x):0)
     fill=[.009,h*.046,w<.06?.012:.134]
   }else if(y>4.7&&h<1.){
     start=2.29+.016*back+side;span=[.14,.05,.185];strength=.79
     onset=3.635+.012*back
     fill=[-.067,.021,.058]
   }else{
     start=2.27+.024*Math.abs(x)+(l>.65?.045:0)
     span=[.145,h*.035,.041];strength=.76
     onset=3.49+.014*(8-x)+(l>.65?-.016:0)
     fill=[(x>0?-1:1)*.014*w,h*.045,.011]
   }
   function tick(px,py,pz,material=false){
     const u=((px-x)*c-(pz-z)*s)/w,v=(py-y)/h,f=((px-x)*s+(pz-z)*c)/l
     const speed=material?fill:span
     return (material?onset:start)+(.5+(x>0?u:-u))*speed[0]+(.5+v)*speed[1]+(.5-f)*speed[2]
   }
   stamp(g,(...p)=>tick(...p,true))
   if(Math.abs(x)>12.1)return
   const geo=new T.EdgesGeometry(g)
   const buf=geo.attributes.position.array
   for(let j=0;j<buf.length;j+=6){
     const a=buf.subarray(j,j+3),b=buf.subarray(j+3,j+6)
     if(slim&&j%12!==0)continue
     if(Math.max(a[1],b[1])<0)continue
     segment(a,b,tick(...a),tick(...b),strength)
     if(center)segment(b,a,1.53+(tick(...a)-start)*.74+(y>1?.17:0),1.53+(tick(...b)-start)*.74+(y>1?.17:0),.61)
     if(!slim)segment(a,b,tick(...a,true)-.022,tick(...b,true)-.022,-strength)
   }
   geo.dispose()
 }
 function finish(){
   const g=new T.BufferGeometry()
   for(const [name,a,n] of [['position',vertices,3],['tip',ends,3],['timing',times,3],['sideUV',coords,2]])g.setAttribute(name,new T.Float32BufferAttribute(a,n))
   g.setIndex(indices)
   const m=new T.ShaderMaterial({
     uniforms:{t:U.t,pixels:U.pixels},transparent:true,blending:T.AdditiveBlending,
     side:T.DoubleSide,depthWrite:false,depthTest:true,forceSinglePass:true,
     vertexShader:`
       attribute vec3 tip,timing;
       attribute vec2 sideUV;
       uniform vec2 pixels;
       uniform float t;
       varying vec3 info;
       void main(){
         if(t<timing.x||t>timing.y+1.42){
           gl_Position=vec4(2.,2.,2.,1.);info=vec3(0.);return;
         }
         vec4 a=projectionMatrix*modelViewMatrix*vec4(position,1.);
         vec4 b=projectionMatrix*modelViewMatrix*vec4(tip,1.);
         vec2 delta=(b.xy/b.w-a.xy/a.w)*pixels;
         vec2 normal=vec2(-delta.y,delta.x)/max(.01,length(delta));
         float age=t-mix(timing.x,timing.y,sideUV.x);
         vec4 clip=mix(a,b,sideUV.x);
         float width=4.6*clamp(pixels.y/1000.,.75,1.65)*min(1.,.44+abs(timing.z));
         clip.xy+=normal*sideUV.y*width*2./pixels*clip.w;
         clip.z-=.000035*clip.w;
         gl_Position=clip;
         info=vec3(sideUV.y,age,timing.z);
       }`,
     fragmentShader:`
       uniform float t;
       varying vec3 info;
       void main(){
         float age=info.y;
         if(age<-.008||age>1.41)discard;
         float x=abs(info.x);
         float glow=exp(-5.2*x*x);
         float pulse=exp(-max(0.,age)*31.);
         float line=1.-smoothstep(.019,.136+.084*pulse,x);
         float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
         float tail=.275+.35*exp(-age*6.);
         vec3 c=vec3(.69,.81,1.)*(line+.087*glow)*tail*(.57+.6*grain);
         c+=vec3(.83,.91,1.)*pulse*(1.31*line+.27*glow);
         c*=(1.-smoothstep(.28,1.39,age));
         if(info.z<0.)c=vec3(.48,.7,1.)*(line+.42*glow)*exp(-abs(age-.016)*47.)*1.36;
         else c*=1.-.85*smoothstep(2.72,3.15,t);
         c*=smoothstep(-.008,.008,age)*abs(info.z);
         gl_FragColor=vec4(c,1.);
       }`
   })
   const strokes=new T.Mesh(g,m)
   strokes.frustumCulled=false;strokes.renderOrder=3;scene.add(strokes)
   return strokes
 }
 return {segment,block,stamp,finish}
}
