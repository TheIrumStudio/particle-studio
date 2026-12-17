import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,existsSync,readdirSync} from 'node:fs'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshSurfaceSampler} from 'three/examples/jsm/math/MeshSurfaceSampler.js'
import {Box3,Mesh,TorusKnotGeometry,Vector3} from 'three'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const text=file=>readFileSync(file,'utf8')
const integrity=data=>'sha384-'+createHash('sha384').update(data).digest('base64')

// Optional static, untextured GLB. Reject linked assets before parsing the scene.
function readModel(){
 const buf=readFileSync('model.glb')
 if(buf.toString('ascii',0,4)!=='glTF'||buf.readUInt32LE(4)!==2||buf.toString('ascii',16,20)!=='JSON')throw Error('Expected GLB 2.0')
 const json=JSON.parse(buf.toString('utf8',20,20+buf.readUInt32LE(12)))
 if(json.images?.length||json.buffers?.some(b=>b.uri)||json.skins?.length||json.animations?.length)
  throw Error('Export a static mesh without textures, linked files, rigging or animation.')
 return new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length),'').then(file=>file.scene)
}
const custom=existsSync('model.glb')
const scene=custom?await readModel():new Mesh(new TorusKnotGeometry(1,.236,360,32,2,3))
let seed=59
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const parts=[]
scene.updateMatrixWorld(true)
const bounds=new Box3()
scene.traverseVisible(m=>{
 if(!m.isMesh)return
 if(m.isInstancedMesh||m.isSkinnedMesh)throw Error('Use static, non-instanced triangle meshes.')
 const geometry=m.geometry.clone().applyMatrix4(m.matrixWorld)
 const sampler=new MeshSurfaceSampler(new Mesh(geometry)).setRandomGenerator(random).build()
 const area=sampler.distribution.at(-1)
 if(!Number.isFinite(area)||area<=0)return
 geometry.computeBoundingBox()
 bounds.union(geometry.boundingBox)
 parts.push({sampler,weight:area**.77})
})
if(!parts.length)throw Error('The scene needs a mesh with nonzero area.')
const center=bounds.getCenter(new Vector3())
const scale=3.38/Math.max(...bounds.getSize(new Vector3()).toArray())
const total=parts.reduce((s,p)=>s+p.weight,0)
const n=148000,samples=new Int16Array(n*3),p=new Vector3()
for(let i=0;i<n;i++){
 let t=random()*total
 const part=parts.find(a=>(t-=a.weight)<=0)||parts.at(-1)
 part.sampler.sample(p)
 p.sub(center).multiplyScalar(scale*10400)
 if(!Number.isFinite(p.lengthSq())||p.length()>32767)throw Error('Invalid mesh sample')
 samples.set([p.x,p.y,p.z],i*3)
}
const binary=Buffer.from(samples.buffer)
const compile=async offline=>{
 const result=await build({absWorkingDir:process.cwd(),entryPoints:['main.js'],bundle:true,write:false,minify:true,
  loader:{'.glsl':'text'},target:'es2020',define:{OFFLINE:String(offline),SCENE_SRI:JSON.stringify(integrity(binary))}})
 return result.outputFiles[0].text+'\n/* Three.js\n'+text('THREE-LICENSE.txt')+'\n'+text('LICENSE')+'*/\n'
}
const script=await compile(false)
const css=text('site.css')
writeFileSync('public/LICENSE.txt',text('LICENSE'))
writeFileSync('public/site.css',css)
writeFileSync('public/scene.bin',binary)
writeFileSync('public/studio.js',script)
for(const [source,file] of [['page.html','index.html'],['404.html','404.html']]){
 const html=text(source).replace('{{STYLE_SRI}}',integrity(css)).replace('{{SCRIPT_SRI}}',integrity(script))
 writeFileSync('public/'+file,html)
}
console.log(custom?'model.glb':'Torus knot',n,'points',parts.length,'meshes')

// Local demo only. Keep inline scripts and media out of the public Hosting folder.
if(process.argv.includes('--offline')){
 const dataURL=(path,type)=>'data:'+type+';base64,'+readFileSync('public'+path).toString('base64')
 const media={scene:binary.toString('base64')}
 for(const file of readdirSync('public/films')){
  if(!/^[a-z0-9-]+\.(mp4|jpg)$/.test(file))continue
  const path='/films/'+file
  media[path]=dataURL(path,file.endsWith('.jpg')?'image/jpeg':'video/mp4')
 }
 const source='window.demoAssets='+JSON.stringify(media)+';\n'+await compile(true)
 const html=text('page.html').replace(/<link rel="stylesheet".*?>/,()=>'<style>'+css+'</style>')
  .replaceAll('/mark.svg',dataURL('/mark.svg','image/svg+xml'))
  .replace(/src="(\/films\/[a-z0-9-]+\.jpg)"/g,(_,src)=>'src="'+media[src]+'"')
  .replace(/<script type="module".*?<\/script>/,()=>'<script>'+source.replace(/<\/script/gi,'<\\/script')+'</script>')
 writeFileSync('Preview.html',html)
}
