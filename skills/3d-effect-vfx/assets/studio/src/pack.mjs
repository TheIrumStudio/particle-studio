import fs from 'node:fs';
const read=file=>fs.readFileSync(new URL(file,import.meta.url),'utf8');
let seed=458755;
function rng(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;
}
function noiseAtlas(){
  const out=new Uint8Array(512*512*4), base=Float32Array.from({length:512*512},rng);
  function value(x,y,k) {
    const ix=Math.floor(x), iy=Math.floor(y), mask=k-1;
    const vx=x-ix,vy=y-iy,s=vx*vx*(3-2*vx),t=vy*vy*(3-2*vy);
    let a=(iy&mask)*512, b=((iy+1)&mask)*512, l=ix&mask,r=(ix+1)&mask;
    return (base[a+l]*(1-s)+base[a+r]*s)*(1-t)+(base[b+l]*(1-s)+base[b+r]*s)*t;
  }
  const clip=x=>Math.max(0,Math.min(255,Math.round(x*255)));
  for(let j=0;j<512;j++) for(let i=0;i<512;i++){
    const p=4*(j*512+i);
    let cloud=0,powder=0,veins=0;
    for(let b=0;b<5;b++){
      const k=32<<b, x=i*k/512,y=j*k/512;
      cloud+=(value(x+12.3*b,y+13.1*b,k)-.5)*Math.pow(.53,b);
      powder+=(value(y+2.8+7.3*b,38.4-x,k)-.5)*Math.pow(.84,b);
      const u=value(x-y+b*3.3+9.11,x+y+3.8*b+6.07,k)-.5;
      veins+=(Math.exp(-u*u*64)-.37)*Math.pow(.55,b);
    }
    out[p]=base[p/4]*255;out[p+1]=clip(.5+cloud*.76);
    out[p+2]=clip(.5+powder*.573);out[p+3]=clip(.48+veins*.58);
  }
  return out;
}
function grid(nx,ny,fn) {
  const verts=[], indices=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    let p=verts.length/12;
    const data=fn(i/nx,j/ny);
    verts.push(...data,...Array(12-data.length).fill(0));
    if(i&&j)indices.push(p-nx-2,p-nx-1,p,p-nx-2,p,p-1);
  }
  return {verts,indices};
}
function particles(count) {
  const verts=[],indices=[];
  for(let i=0;i<count;i++){
    let p=i*4, data=[i/count,rng(),rng(),rng(),rng(),rng(),rng(),rng(),rng(),rng()];
    for(let k=0;k<4;k++)verts.push(k%2*2-1,(k>>1)*2-1,...data);
    indices.push(p,p+1,p+3,p,p+3,p+2);
  }
  return {verts,indices};
}
function arrayGrid(count,x,y,fn){
  const verts=[],indices=[];
  for(let i=0;i<count;i++){
    const item=grid(x,y,(u,v)=>fn(i,u,v));
    const offset=verts.length/12;
    for(const j of item.indices)indices.push(offset+j);
    for(const f of item.verts)verts.push(f);
  }
  return {verts,indices};
}
const out=process.argv[2]||'out';
const pick=['all','tide','eclipse','lotus'].indexOf(process.argv[3]||'all');
if(pick<0) throw Error('Expected all, tide, eclipse or lotus');
fs.mkdirSync(out,{recursive:true});
fs.mkdirSync(out+'/.build',{recursive:true});
const quad=grid(1,1,(u,v)=>[u*2-1,v*2-1]);
const seedCloud=particles(7200);
const passes=[
  ['floor',quad,0],
  ['tide',arrayGrid(2,160,100,(i,u,v)=>[u,v,i*2-1]),11],
  ['crystal',quad,12],
  ['eclipse',grid(2,2,(u,v)=>[u*2-1,v*2-1]),21],
  ['pillar',arrayGrid(8,1,1,(i,u,v)=>[2*u-1,v,i]),22],
  ['lotus',arrayGrid(42,24,26,(i,u,v)=>[2*u-1,v,i]),30],
  ['stamen',arrayGrid(94,1,22,(i,u,v)=>[2*u-1,v,i]),32],
  ['flurry',arrayGrid(186,5,6,(i,u,v)=>[2*u-1,v,i]),31],
  ['stream',arrayGrid(18,152,1,(i,u,v)=>[u,2*v-1,i]),2],
  ['spark',seedCloud,2],
  ['post',quad,4],
].filter(([_,__,m])=>pick===0||m<10||Math.floor(m/10)===pick);
const src=read('common.glsl');
const data=[];
function binary(ar){data.push(Buffer.from(ar.buffer,ar.byteOffset,ar.byteLength));}
function length(n){binary(new Uint32Array([n]));}
function str(t){let blob=Buffer.from(t);length(blob.length);data.push(blob);}
binary(noiseAtlas());
length(passes.length);
for(const [name,{verts,indices},mode] of passes){
  length(mode);
  str('layout(location=0) in vec4 a;\nlayout(location=1) in vec4 b;\nlayout(location=2) in vec4 c0;\n'+src+read(name+'.vert'));
  str('out vec4 color;\n'+src+read(name+'.frag'));
  length(verts.length);binary(new Float32Array(verts));
  length(indices.length);binary(new Uint32Array(indices));
}
const pack=Buffer.concat(data);
fs.writeFileSync(out+'/.build/scene.bin',pack);
const {gzipSync}=await import('node:zlib');
fs.writeFileSync(out+'/Studio.html',(read('demo.html').replace('</body>', '<a style="position:fixed;right:12px;bottom:6px;font:11px Arial;color:#a8c0da;z-index:20" href="https://github.com/TheIrumStudio/particle-studio/blob/main/LICENSE">Noncommercial license</a><!--\n'+read('../LICENSE')+'\n--></body>')).replace('__PICK__',String(pick)).replace('__PACK__',gzipSync(pack,{level:7}).toString('base64')));
console.log('Packed',passes.length,'passes to',out+'/Studio.html');
