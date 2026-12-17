import * as T from 'three'
import {tracing} from './trace.js'
import hall from './hall.glsl'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export function makeHall(scene,U,random){
 const noise=new T.DataTexture(Uint8Array.from({length:75536},()=>255*random()),256,256,T.RedFormat)
 noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.generateMipmaps=true;noise.needsUpdate=true
 const mirror=new T.WebGLRenderTarget(1,1)
 const groups=Array.from({length:7},()=>[])
 const trace=tracing(scene,U)
 function box(k,x,y,z,w,h,l,rot=0,outline=false){
   const g=new T.BoxGeometry(w,h,l).rotateY(rot).translate(x,y,z)
   groups[k].push(g)
   trace.block(g,k,x,y,z,w,h,l,rot,outline)
 }
 box(1,0,8,-16,64,26,.15)
 for(let i=-5;i<=5;i++){
   if(i===-1||i===-2)continue
   box(0,4*i,5,-9.8,3.96,12,.6)
   box(0,4*i,3,-9.15,3.64,5,.7)
   if(i>0){
     if(i>1)box(3,4*i,5.6,-8.85,1.45,.028,.12)
     for(let v=0;v<9;v++)box(2,4*i-1.55+v*.39,3.31,-8.66,.044,3.81,.22)
   }
   box(0,4*i,6.2,-8.44,4,.64,1.6)
 }
 for(const sign of [-1,1]){
   for(let r=0;r<4;r++){
     const x=(5.25+.26*r)*sign,z=.9-4.02*r
     box(0,x,5.9,z,1.6,12,1.86,.02)
     box(0,x,5.9,z-1.,1.74,12,.26)
     box(0,x,.18,z,1.95,.36,2.4)
     box(3,x,.41,z+.96,.84,.028,.085)
     box(3,x-sign*.84,.42,z,.04,.057,1.19)
   }
   for(let j=0;j<3;j++){
     const x=sign*(5.4+j*.32)
     box(2,x,.08+j*.13,-4,3.4,.14,13)
     if(j===1) box(3,x-sign*1.71,.205,-4,.02,.013,12)
   }
 }
 // Small branch silhouettes in the courtyard, built once and batched.
 function limb(x,y,z,angle,len,rad,level,start=1.89){
   const dx=len*Math.sin(angle),dy=len*Math.cos(angle),dz=len*(random()-.5)*.64
   const dir=new T.Vector3(dx,dy,dz)
   const g=new T.CylinderGeometry(rad*.63,rad,dir.length(),5)
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
   g.translate(x+dx/2,y+dy/2,z+dz/2)
   const end=start+.019+len*.052
   trace.stamp(g,(a,b,c)=>3.367-b*.039-.016*(a+5.6)+.003*(-6-c))
   if(level>1){
     for(const sign of [-1,1])trace.segment([x+sign*rad,y,z],[x+dx+sign*.63*rad,y+dy,z+dz],start,end,level>4?.56:.23)
   }else trace.segment([x,y,z],[x+dx,y+dy,z+dz],start,end,.116)
   groups[5].push(g)
   x+=dx;y+=dy;z+=dz
   if(level>0) for(const s of [-1,1])limb(x,y,z,angle+s*(.18+.51*random()),len*(.57+.29*random()),rad*.66,level-1,end)
   else for(let j=0;j<11;j++){const leaf=new T.OctahedronGeometry(.032+.13*random()).scale(1.65,.35,1).rotateZ(random()*1.6-.8).translate(x+random()-.5,y+random()*.42,z+random()-.5)
     trace.stamp(leaf,(a,b,c)=>3.367-b*.039-.016*(a+5.6)+.003*(-6-c)+.002*j)
     if(j===0){
       const q=leaf.attributes.position.array
       trace.segment(q.subarray(0,3),q.subarray(3,6),end,end+.046,.14)
     }
     groups[5].push(leaf)
   }
 }
 limb(-5.63,0,-6.4,.44,2.07,.16,7);limb(-7.5,0,-11,-.16,3.26,.24,7)
 limb(-4.56,0,-11,.23,2.08,.16,6)
 // Forest floor. Curved leaf blades follow a central stem, with uneven edges.
 const leaves=[],leafTimes=[]
 for(let i=0;i<2050;i++){
   const sign=random()<.5?-1:1
   const x=sign*(4.03+random()*1.32),z=-8.4+random()*10.8
   const yaw=random()*6.283,dx=Math.cos(yaw),dz=Math.sin(yaw)
   const h=.07+random()**2*.47,w=.014+random()*.046,reach=.06+.34*random()
   const begin=2.08+.025*(2.4-z)+.071*Math.abs(x-sign*4.03)+.06*reach
   const fill=3.28+.012*(2.4-z)+.047*Math.abs(x-sign*4.03)+.045*reach
   let last
   for(let j=0;j<=4;j++){
     const u=j*.25,r=w*Math.sin(Math.PI*u),y=.37+h*(1.5*u-.69*u*u*u)
     const l=[x+dx*u*reach-dz*r,y,z+dz*u*reach+dx*r],rt=[x+dx*u*reach+dz*r,y+.35*r,z+dz*u*reach-dx*r]
     if(j){
       const a=begin+.024*(j-1),b=a+.024
       const t0=fill+.013*(j-1),t1=t0+.013
       leaves.push(...last[0],...l,...rt,...last[0],...rt,...last[1])
       leafTimes.push(t0,t1,t1,t0,t1,t0)
       if(i%3===0)trace.segment(last[0],l,a,b,.14)
     }
     last=[l,rt]
   }
 }
 const blades=new T.BufferGeometry()
 blades.setAttribute('arrival',new T.Float32BufferAttribute(leafTimes,1))
 blades.setAttribute('position',new T.Float32BufferAttribute(leaves,3));blades.computeVertexNormals()
 groups[6].push(blades)
 for(let j=0;j<26;j++){
   const y=.52+j*.223
   box(0,6.3,y,-4.7,.11,.145,12)
 }
 for(let i=0;i<3;i++){
   const z=-2.8-i*4.
   box(0,5.23,5.12,z,2.17,.61,3.98)
   box(3,5.61,4.77,z,.48,.034,1.27)
 }
 for(let i=0;i<3;i++){
   const w=3.35-i*.14
   box(2,0,.065+i*.107,0,w,.10,w,.55,true)
   box(2,0,5.35+i*.26,0,3.0+i*.09,.25,3.0+i*.09,.55,true)
 }
 box(4,0,-.06,0,65,.12,60)
 let floor
 groups.forEach((list,kind)=>{
  const obj=new T.Mesh(mergeGeometries(list.map(g=>g.index?g.toNonIndexed():g)),new T.ShaderMaterial({
   side:kind===6?T.DoubleSide:T.FrontSide,uniforms:{...U,kind:{value:kind},seed:{value:kind*7},noiseMap:{value:noise},mirror:{value:kind===4?mirror.texture:null}},
   vertexShader:'attribute float arrival; varying float built; varying vec3 P,N; void main(){built=arrival;P=position;N=normal;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}',fragmentShader:hall
  }))
  scene.add(obj);if(kind===4) floor=obj
  list.forEach(g=>g.dispose())
 })
 return {strokes:trace.finish(),mirror,floor}
}
