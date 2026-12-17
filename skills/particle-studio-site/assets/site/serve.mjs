// Preview only the checked publish folder, with the same CSP and video seeking.
import {createServer} from 'node:http'
import {statSync,readFileSync,createReadStream} from 'node:fs'
import {extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {checkPublic,films,files} from './check-public.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
checkPublic()
const paths=new Set([...files,...films.map(key=>'films/'+key+'-silent.mp4')])
const rules=JSON.parse(readFileSync('firebase.json','utf8')).hosting.headers
const types={'.txt':'text/plain; charset=utf-8','.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.jpg':'image/jpeg','.mp4':'video/mp4','.bin':'application/octet-stream'}
const port=Number(process.env.PORT||4173)
createServer((req,res)=>{
 const path=req.url.split('?')[0].slice(1)||'index.html'
 const exists=paths.has(path)
 const file=exists?path:'404.html'
 const disk='public/'+file
 const size=statSync(disk).size
 for(const {key,value} of rules[0].headers)res.setHeader(key,value)
 res.setHeader('Content-Type',types[extname(file)])
 if(/\.(js|css|bin|mp4)$/.test(file))res.setHeader('Cross-Origin-Resource-Policy','same-origin')
 let start=0,end=size-1,status=exists?200:404
 if(file.endsWith('.mp4')){
  res.setHeader('Accept-Ranges','bytes')
  if(req.headers.range){
   const parts=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
   if(parts){
    start=parts[1]?Number(parts[1]):Math.max(0,size-Number(parts[2]))
    if(parts[1]&&parts[2])end=Math.min(end,Number(parts[2]))
   }
   if(!parts||start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return}
   res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
   status=206
  }
 }
 res.writeHead(status,{'Content-Length':end-start+1})
 if(req.method==='HEAD'){res.end();return}
 const stream=createReadStream(disk,{start,end})
 stream.on('error',()=>res.destroy())
 res.on('close',()=>stream.destroy())
 stream.pipe(res)
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))
