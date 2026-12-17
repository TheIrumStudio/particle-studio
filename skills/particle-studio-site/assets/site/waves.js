import * as T from 'three'
import vertexShader from './waves.glsl'

// Each strip samples a 3D surface in (u,v). Sparse samples of the same
// surface produce the luminous halo. Detached motes use seeded offsets.
function waveGeometry(){
 const vertices=[],seeds=[]
 let state=1977
 const rand=()=> (state=state*16807%2147483647)/2147483647
 function add(u,v,layer){
  vertices.push(u,v,layer)
  seeds.push(rand(),rand(),rand())
 }
 for(let j=0;j<45;j++){
  for(let i=0;i<560;i++){
   add(i/560,j/44,0)
   // Broad glow sprites overlap heavily. Stagger them across every other row.
   if(j%2===0 && (i+j*3)%16===0) add(i/560,j/44,1)
  }
 }
 for(let i=0;i<2250;i++)add(rand(),rand(),2)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setAttribute('seed',new T.Float32BufferAttribute(seeds,3))
 return geometry
}

export function initWaves(section){
 const slots=[...section.querySelectorAll('.study')]
 const screen=document.createElement('canvas')
 screen.className='waveforms'
 screen.setAttribute('aria-hidden','true')
 const rows=slots.map(slot=>({slot,hover:0,target:0,visible:false}))
 let renderer,points,camera,uniforms,frame,previous=0,time=0,paused=true,dirty=true
 let unavailable=false
 function create(){
  const context=screen.getContext('webgl2',{alpha:true,depth:false,powerPreference:'low-power'})
  if(!context){
   unavailable=true
   section.classList.add('text-only')
   return false
  }
  renderer=new T.WebGLRenderer({canvas:screen,context,alpha:true,depth:false})
  renderer.autoClear=false
  section.append(screen)
  uniforms={time:{value:0},kind:{value:0},resolution:{value:0},lift:{value:0}}
  const material=new T.ShaderMaterial({
   uniforms,vertexShader,fragmentShader:`
    varying vec3 energy;
    varying float halo;
    void main(){
     vec2 q=gl_PointCoord*2.-1.;
     float d=dot(q,q);
     float k=max(0.,1.-d);
     vec3 rgb=energy*k*k*mix(1.,k*k,halo);
     gl_FragColor=vec4(rgb,max(rgb.r,max(rgb.g,rgb.b)));
    }`,
   transparent:true,depthTest:false,depthWrite:false,
   blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcColorFactor,
   blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor
  })
  points=new T.Points(waveGeometry(),material)
  points.frustumCulled=false
  camera=new T.Camera()
  screen.addEventListener('webglcontextrestored',()=>{dirty=true;wake()})
  return true
 }
 // One small transparent WebGL strip spans the three slots. The hero
 // retains its own renderer, camera, depth and postprocessing pipeline.
 function layout(){
  const base=section.getBoundingClientRect()
  const boxes=slots.map(s=>s.getBoundingClientRect())
  const first=boxes[0],height=boxes.at(-1).bottom-first.top
  const scale=Math.min(2.5,Math.max(2,devicePixelRatio),460/first.width,3600/height)
  Object.assign(screen.style,{left:(first.left-base.left)+'px',top:(first.top-base.top)+'px',width:first.width+'px',height:height+'px'})
  const w=Math.round(first.width*scale),h=Math.round(height*scale)
  renderer.setSize(w,h,false)
  uniforms.resolution.value=w
  rows.forEach((row,i)=>{
   row.y=h-Math.round((boxes[i].bottom-first.top)*scale)
   row.height=Math.round(boxes[i].height*scale)
  })
  dirty=false
 }
 function wake(){
  if(!unavailable&&!frame&&!document.hidden&&rows.some(row=>row.visible))frame=requestAnimationFrame(draw)
 }
 function draw(now){
  frame=0
  if(document.hidden||!rows.some(row=>row.visible)){previous=0;return}
  if(!renderer&&!create())return
  if(!paused&&!dirty&&now-previous<15){wake();return}
  if(dirty)layout()
  const dt=previous?Math.min(.08,(now-previous)*.001):0
  previous=now
  if(!paused)time+=dt
  uniforms.time.value=time
  renderer.clear()
  rows.forEach((row,i)=>{
   if(!row.visible)return
   if(!paused)row.hover+=(row.target-row.hover)*(1-Math.exp(-dt*5))
   uniforms.kind.value=i
   uniforms.lift.value=row.hover
   renderer.setViewport(0,row.y,uniforms.resolution.value,row.height)
   renderer.render(points,camera)
  })
  if(!paused)wake()
 }
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries)rows.find(r=>r.slot===e.target).visible=e.isIntersecting
  wake()
 },{rootMargin:'60px 0px'})
 const size=new ResizeObserver(()=>{dirty=true;wake()})
 size.observe(section)
 for(const row of rows){
  observer.observe(row.slot)
  size.observe(row.slot.parentElement)
  row.slot.parentElement.addEventListener('pointerenter',()=>row.target=1)
  row.slot.parentElement.addEventListener('pointerleave',()=>row.target=0)
 }
 document.addEventListener('visibilitychange',()=>{previous=0;wake()})
 return stop=>{paused=stop;previous=0;wake()}
}
