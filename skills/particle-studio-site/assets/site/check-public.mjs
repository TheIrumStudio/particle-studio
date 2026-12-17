// Firebase predeploy. A stray PDF, raw film, source map or symlink must not go live.
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
import {lstatSync,readFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,join} from 'node:path'

export const films=['tide','eclipse','lotus']
export const files=['LICENSE.txt','index.html','studio.js','site.css','scene.bin','mark.svg','404.html',...films.map(id=>'films/'+id+'.jpg')]
const allowed=[...files,...films.map(id=>'films/'+id+'-silent.mp4')].sort()
const root=fileURLToPath(new URL('./public',import.meta.url))
export function checkPublic(dir=root){
 assert(lstatSync(dir).isDirectory(),'public must be a real directory')
 const found=[]
 function walk(prefix){
  for(const entry of readdirSync(join(dir,prefix),{withFileTypes:true})){
   const path=prefix+entry.name
   if(entry.isDirectory()&&path==='films'){walk('films/');continue}
   assert(entry.isFile()&&allowed.includes(path),'Unexpected public entry: '+path)
   found.push(path)
  }
 }
 walk('')
 assert.deepEqual(found.sort(),allowed)
 const read=file=>readFileSync(join(dir,file))
 const integrity=file=>'sha384-'+createHash('sha384').update(read(file)).digest('base64')
 for(const file of ['index.html','404.html']){
  const html=read(file).toString()
  assert.doesNotMatch(html,/<style\b|\s(?:style|on\w+)\s*=|<base\b|\{\{\w+\}\}/i,file)
  assert(html.includes('href="/site.css" integrity="'+integrity('site.css')+'"'),file+' CSS integrity')
  const scripts=html.match(/<script\b[^>]*>/gi)||[]
  assert.deepEqual(scripts,file==='index.html'?['<script type="module" src="/studio.js" integrity="'+integrity('studio.js')+'">']:[])
 }
 assert(read('studio.js').includes(integrity('scene.bin')),'scene integrity')
 if(process.argv.includes('--deploy')){
  assert(!/hello@example\.com|Luma Lab|데모용 주소|Portfolio demo/i.test(read('index.html')+read('404.html')), 'Replace the demo name, mail and footer before deploying.')
 }
 console.log('OK public file allowlist and SHA-384 integrity',found.length)
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))checkPublic()
