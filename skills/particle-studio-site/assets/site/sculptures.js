// The ordering also defines shape IDs in sculptures.glsl.
export const works=[
 ['Celestial Whale', [.36,.74,1]],
 ['Genesis',         [.19,1,.73]],
 ['Neural Core',     [.19,.50,1]],
 ['Eternal Bloom',   [1,.49,.57]],
 ['Knot',        [.38,.91,.96]],
 ['Event Horizon',   [1,.78,.45]],
 ['Infinity',        [.45,.46,1]],
 ['Singularity',     [.63,.31,1]],
 ['Phoenix',         [1,.29,.06]],
 ['Afterglow',       [.96,.80,.65]]
]

// Two folded cerebral hemispheres and an internal graph. Cache the folds
// and paths once so the electric fronts only have to travel along them.
export function neuralCloud(count){
 let seed=1847
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const {sin,cos,abs,sqrt,exp,PI}=Math
 const data=new Float32Array(count*4)
 const nodes=Array.from({length:145},()=>{
  let x,y,z
  do{x=random()*2-1;y=random()*2-1;z=random()*2-1}while(x*x+y*y+z*z>1)
  return [x*1.44,.36+y*.96,z*1.13]
 })
 const links=nodes.map(a=>{
  const distance=b=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2
  return nodes.slice().sort((b,c)=>distance(b)-distance(c)).slice(1,6)
 })
 for(let i=0;i<count;i++){
  let x,y,z,w
  const k=random(),u=random(),a=random()*PI*2,b=2*u-1,h=sqrt(1-b*b)
  if(k<.73){
   const side=random()<.5?-1:1
   x=h*cos(a); y=b; z=abs(h*sin(a))
   // Broad sulci with secondary transverse folds and a longitudinal fissure.
   const p=8*x+1.6*sin(y*5+2*z)+.7*sin(6*z-2*x+side)
   const q=7*y+1.6*sin(x*4-z*6)+.53*sin(8*x+4*y)
   const fold=sin(p+1.45*cos(q+z*4))+.64*sin(q*1.78+.75*sin(10*x+z*8))+.31*sin(15*z+3*x)
   const cleft=exp(-fold*fold*7)
   const seam=exp(-z*z*92)
   const fissure=exp(-((y+.29-.14*x+.085*cos(4*x))**2)*220)*Math.max(0,1-2*x*x)
   const r=1-.113*cleft-.19*seam-.14*fissure+.016*cos(4*q+p)
   w=.06+.46*(1-cleft)*(1-.7*fissure)*(.49+.53*abs(fold))+.48*exp(-((abs(fold)-.38)**2)*90)
   z=side*(.028+1.24*z*r)
   y=.34+1.21*y*r-.145*x+.12*Math.max(0,-x)*Math.max(0,-y)
   x*=1.67*r
  }else if(k<.825){
   x=.76+.64*h*cos(a);y=-.60+.475*b;z=.85*h*sin(a)
   w=.43+.34*sin(42*y+2*cos(6*x))
  }else if(k<.864){
   x=.14+.27*u+.19*cos(a)*(.65+.43*u)+.14*sin(5*u)
   z=.22*sin(a)*(.7+.4*u)
   y=-1.48+1.06*u;w=.42+.42*u
  }else{
   const n=Math.floor(random()*nodes.length),start=nodes[n]
   const end=links[n][Math.floor(random()*5)]
   const f=random()<.18?0:u
   x=start[0]+(end[0]-start[0])*f
   y=start[1]+(end[1]-start[1])*f
   z=start[2]+(end[2]-start[2])*f
   w=f===0?-2:-1
  }
  data.set([x,y,z,w],i*4)
 }
 return data
}
