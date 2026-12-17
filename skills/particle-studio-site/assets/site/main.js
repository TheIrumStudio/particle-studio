import * as T from 'three'
import {initWaves} from './waves.js'
import {initFilms} from './films.js'
import {makeHall} from './gallery/hall.js'
import {lens} from './lens.js'
import {veil} from './gallery/veil.js'
import vertexShader from './sculptures.glsl'
import {works,neuralCloud} from './sculptures.js'
const $=s=>document.querySelector(s)
initFilms($('#work'))
const dwell=12, firstChange=17
const english=document.documentElement.lang==='en'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let current=0,paused=reduced,angle=0,clock=reduced?8:0
let nextAt=firstChange
let seed=711
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const U={gain:{value:1},flash:{value:0},burst:{value:0},power:{value:1},phaseA:{value:0},phaseB:{value:0},gravity:{value:0},forest:{value:0},t:{value:0},from:{value:0},to:{value:0},k:{value:1},intro:{value:1},startup:{value:1},size:{value:2},tint:{value:new T.Vector3()},pixels:{value:new T.Vector2()},angle:{value:0}}

const canvas=$('.hero canvas'),hero=$('.hero')
const copy=$('#copy')
if(copy&&navigator.clipboard?.writeText){
 copy.hidden=false
 copy.onclick=async()=>{
   try {await navigator.clipboard.writeText($('.mail a').textContent.trim());$('#status').textContent='이메일 주소를 복사했습니다.'}
   catch {$('#status').textContent='주소를 선택해 직접 복사해 주세요.'}
 }
}
function select(i){
 current=(i+works.length)%works.length
 $('#title').textContent=works[current][0]
 canvas.setAttribute('aria-label',works[current][0]+(english?' particle sculpture. Drag to rotate.':' 입자 조형물. 좌우로 드래그하면 회전합니다.'))
 $('#num').textContent=String(current+1).padStart(2,'0')+' / '+works.length
 clock=Math.max(7.1,clock)
 nextAt=clock+dwell
 if(paused){U.phaseA.value=U.phaseB.value=4.8;U.to.value=U.from.value=current;U.k.value=1;U.tint.value.fromArray(works[current][1])}
 angle=0
}
// Deep links skip the assembly sequence and open the chosen sculpture.
const requested=Number(new URLSearchParams(location.search).get('scene'))
if(Number.isInteger(requested)&&requested>=1&&requested<=works.length){
 select(requested-1)
 U.to.value=U.from.value=current
 U.phaseA.value=U.phaseB.value=4
 clock=9
 nextAt=clock+dwell
}
const updateWaves=initWaves($('#expertise'))
function showPause(){
 updateWaves(paused)
 $('#caption').setAttribute('aria-live',paused?'polite':'off')
 const label=english?(paused?'Play':'Pause'):(paused?'재생':'일시 정지')
 $('#pause').title=label
 $('#pause').setAttribute('aria-label',label)
 $('#pause path').setAttribute('d',paused?'M7 5l11 7-11 7z':'M9 5v14M15 5v14')
}
$('#prev').onclick=()=>select(current-1);$('#next').onclick=()=>select(current+1)
$('#replay').onclick=()=>{
 clock=0;nextAt=firstChange;U.phaseA.value=U.phaseB.value=0;paused=false;angle=U.angle.value=0
 U.k.value=1;U.from.value=U.to.value=current
 mx=my=0;showPause()
}
$('#pause').onclick=()=>{paused=!paused;if(paused)angle=U.angle.value;showPause()}
showPause()
let drag=null,mx=0,my=0

canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e.clientX;canvas.style.cursor='grabbing'}
canvas.onpointermove=e=>{
 if(drag!==null){angle+=(e.clientX-drag)*.009;drag=e.clientX}
 else if(!reduced){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}
}
canvas.style.cursor='grab'
canvas.onlostpointercapture=()=>{drag=null;canvas.style.cursor='grab'}
function buildCloud(buffer){
 const bytes=new Uint8Array(buffer)
 const samples=new Int16Array(bytes.buffer),count=samples.length/3
 const orb=[],tree=[],data=[],model=[]
 const vec=(...v)=>new T.Vector3(...v)
 const twigs=[]
 function grow(o,dir,len,radius,n){
   let a=o.clone()
   for(let j=0;j<8;j++){
     dir.add(vec(random()-.5,.57-random(),random()-.5).multiplyScalar(.30)).normalize()
     let b=a.clone().addScaledVector(dir,len/8)
     twigs.push([a,b,radius*(1-j*.043),n])
     a=b
   }
   if(!n)return
   const count=n>3?3:2
   const phase=random()*6.28
   for(let i=0;i<count;i++){
    const ang=phase+6.283*i/count
    const d=dir.clone().multiplyScalar(.7).add(vec(Math.cos(ang)*.85,n>3?.27:.13,Math.sin(ang)*.8)).normalize()
    grow(a,d,len*(.59+random()*.23),radius*.64,n-1)
   }
 }
 grow(vec(0,-2.18,0),vec(.03,1,.06),1.35,.116,6)
 const bounds=new T.Box3().setFromPoints(twigs.map(a=>a[0])),centre=bounds.getCenter(vec()),scale=3.85/Math.max(...bounds.getSize(vec()).toArray())
 const weights=twigs.map(([a,b,r])=>a.distanceTo(b)*Math.pow(r,1.25)),total=weights.reduce((a,b)=>a+b)
 for(let i=1;i<weights.length;i++)weights[i]+=weights[i-1]
 for(let i=0;i<count;i++){
   const ph=random()*Math.PI*2
   orb.push(random(),random(),random())
   data.push(random(),random(),random())
   model.push(samples[3*i]/10400,samples[3*i+1]/10400,samples[3*i+2]/10400)
   let k=0,hi=weights.length-1,x=random()*total
   while(hi>k){const mid=(k+hi)>>1;if(weights[mid]<x)k=mid+1;else hi=mid}
   const [a,b,r,n]=twigs[k],v=a.clone().lerp(b,random()).sub(centre).multiplyScalar(scale)
   const width=(r*.65+.004+(n===0?.075:0))*(1+random()**8*3.2)
   tree.push(v.x+width*Math.sin(ph),v.y+width*(random()-.5),v.z+width*Math.cos(ph))
 }
 const g=new T.BufferGeometry()
 for(const [key,arr] of Object.entries({position:orb,surface:model,branch:tree,data}))g.setAttribute(key,new T.Float32BufferAttribute(arr,3))

 g.setAttribute('cortex',new T.BufferAttribute(neuralCloud(count),4))
 const points=new T.Points(g,new T.ShaderMaterial({uniforms:U,vertexShader,
 fragmentShader:'varying vec3 color,streak;void main(){vec2 a=gl_PointCoord-.5;float along=dot(a,streak.xy),across=dot(a,vec2(-streak.y,streak.x))*streak.z;float f=max(0.,1.-4.*(along*along+across*across));gl_FragColor=vec4(color*f*f,1.);}',
 transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 points.position.y=2.76;points.frustumCulled=false
 return points
}
function run(buffer){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.1,75),ref=cam.clone()
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false})
 const fx=lens(renderer,U,random)
 const {mirror,floor,strokes}=makeHall(scene,U,random)
 const points=buildCloud(buffer);scene.add(points)
 const curtain=veil(scene,U,random)
 let onscreen=true
 new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;if(onscreen)lastState=''}).observe(hero)
 const full=points.geometry.attributes.position.count
 const baseTint=new T.Vector3()
 function resize(){
   const w=hero.clientWidth,h=hero.clientHeight
   const mobile=w<761||w<=h
   const count=mobile?Math.floor(full*.47):full
   points.geometry.setDrawRange(0,count)
   const ratio=Math.min(Math.max(devicePixelRatio,1.33),2,Math.sqrt((mobile?1.2e6:2.4e6)/(w*h)))
   renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
   renderer.getDrawingBufferSize(U.pixels.value)
   const {x,y}=U.pixels.value
   fx.resize(x,y)
   mirror.setSize(Math.ceil(x*.48),Math.ceil(y*.48))
   const ar=w/h,portrait=mobile
   cam.aspect=ar;cam.fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(portrait?.53:.356,(portrait?.313:.55)/ar)))
   cam.updateProjectionMatrix()
   cam.projectionMatrix.elements[8]=portrait?0:-.328
   cam.projectionMatrix.elements[9]=portrait?-.305:0
   cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
   ref.copy(cam);ref.projectionMatrix.elements[9]*=-1
   ref.projectionMatrixInverse.copy(ref.projectionMatrix).invert()
   const nominal=y*cam.projectionMatrix.elements[5]/1250*Math.sqrt(full/count)
   U.size.value=Math.max(1.18,nominal)
   U.gain.value=1.04*Math.min(1,(nominal/1.18)**1.55)
 }
 addEventListener('resize',resize);resize()
 const smooth=(v,a,b)=>T.MathUtils.smoothstep(v,a,b)
 let prev=performance.now(),lastState='',viewX=0,viewY=0
 function draw(now){
   requestAnimationFrame(draw)
   if(!onscreen||document.hidden){prev=now;return}
   const elapsed=Math.min(.10,(now-prev)/1000);prev=now
   const state=paused?[current,angle,innerWidth,innerHeight,clock].join('/') : ''
   if(paused&&state===lastState)return
   lastState=state
   const dt=paused?0:elapsed
   clock+=dt
   if(drag!==null)nextAt=clock+dwell
   if(!paused&&clock>=nextAt)select(current+1)
   U.t.value=clock
   strokes.visible=clock<4.55
   points.visible=clock>5.04

   U.intro.value=.21+.79*smooth(clock,.08,2.29)
   U.startup.value=smooth(clock,5.05,7.04)
   U.flash.value=smooth(clock,2.81,3.065)*(1.-smooth(clock,3.16,3.39))
   curtain.visible=U.flash.value>.001
   if(clock<=7.05)U.phaseA.value=U.phaseB.value=Math.max(0,clock-5.05)
   else if(U.phaseA.value===0&&reduced&&paused)U.phaseA.value=U.phaseB.value=4.8
   else {U.phaseA.value+=dt;U.phaseB.value+=dt}
   if(current!==U.to.value){
     // Interrupting an in-flight transition starts at the dominant shape.
     if(U.k.value>=.5){U.from.value=U.to.value;U.phaseA.value=U.phaseB.value}
     U.to.value=current;U.phaseB.value=0;U.k.value=0
     if(current===U.from.value){U.k.value=1;U.phaseB.value=U.phaseA.value}
   }
   U.k.value=Math.min(1,U.k.value+dt/1.95)
   if(U.k.value===1){U.from.value=U.to.value;U.phaseA.value=U.phaseB.value}
   const q=smooth(U.k.value,0,1),cross=4*q*(1-q)
   U.forest.value=T.MathUtils.lerp(+(U.from.value===9),+(U.to.value===9),q)
   U.gravity.value=T.MathUtils.lerp(+(U.from.value===7),+(U.to.value===7),q)*U.startup.value
   const wing=T.MathUtils.lerp(+(U.from.value===8),+(U.to.value===8),q)
   U.burst.value=smooth(clock,3.04,3.19)*(1.-smooth(clock,3.19,3.64))+.42*smooth(clock,4.7,5.4)*(1.-smooth(clock,5.4,6.55))+cross*.67+wing*.22*(1+Math.sin(U.phaseB.value*2.47))
   U.power.value=(.21+.74*U.startup.value+.12*Math.sin(1.54*clock))*(1.-.47*cross)*(1.-.39*U.forest.value)
   U.tint.value.fromArray(works[U.from.value][1]).lerp(baseTint.fromArray(works[U.to.value][1]),q)
   U.angle.value=paused?angle:T.MathUtils.lerp(U.angle.value,angle,1-Math.exp(-dt*9))
   viewX=T.MathUtils.lerp(viewX,mx,1-Math.exp(-dt*3.7))
   viewY=T.MathUtils.lerp(viewY,my,1-Math.exp(-dt*3.7))
   const approach=1.-smooth(clock,.15,6.37)
   const framing=1.-smooth(clock,3.89,6.53)
   const x=-1.52+viewX*1.05+.24*Math.sin(clock*.32)-1.15*approach
   cam.position.set(x,1.51+viewY*.46+.04*Math.sin(clock*.48)+1.48*approach-.38*framing,9.91+framing*(cam.aspect<1.1?3.38:1.01)+approach*(1.52+Math.max(0,1.12-cam.aspect)*11.7)+.11*Math.sin(clock*.52)+.24*cross)
   cam.lookAt(0,2.59,0)
   ref.position.copy(cam.position);ref.position.y*=-1;ref.lookAt(0,-2.59,0)
   floor.visible=false;renderer.setRenderTarget(mirror);renderer.render(scene,ref)
   floor.visible=true;renderer.setRenderTarget(fx.target);renderer.render(scene,cam);fx.show(cam)
 }

 hero.classList.add('active')
 $('.player').hidden=false
 requestAnimationFrame(draw)
}
function fallback(){
 hero.classList.remove('active')
 $('.player').hidden=true
}
canvas.addEventListener('webglcontextlost',fallback)
if(canvas.getContext('webgl2',{alpha:false,antialias:false})){
 if(OFFLINE)run(Uint8Array.from(atob(window.demoAssets.scene),c=>c.charCodeAt(0)).buffer)
 else fetch('./scene.bin',{integrity:SCENE_SRI,mode:'same-origin'}).then(r=>{if(!r.ok)throw Error('Scene unavailable');return r.arrayBuffer()}).then(run).catch(e=>{fallback();console.error(e)})
}
