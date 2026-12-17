import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync,readdirSync} from 'node:fs'
import {works} from '../skills/particle-studio-site/assets/site/sculptures.js'
const read=file=>readFileSync(file,'utf8')
const html=read('dist/index.html')
test('all ten scene links have a thumbnail and a shader slot',()=>{
 assert.equal(works.length,10)
 assert.equal(readFileSync('dist/scene.bin').length,148000*3*2)
 for(const [i,[title]] of works.entries()){
  const id=String(i+1).padStart(2,'0')
  assert.ok(existsSync('docs/media/'+id+'.jpg'),title)
  assert.ok(read('README.md').includes('?scene='+(i+1)+'"'),title)
 }
})
test('showcase works under a repository subpath',()=>{
 assert.doesNotMatch(html,/example\.com|Luma Lab|\{\{|(?:src|href)="\//)
 for(const [,path] of html.matchAll(/(?:src|href)="\.\/([^"]+)"/g))assert.ok(existsSync('dist/'+path),path)
 assert.ok(read('dist/studio.js').includes('./scene.bin'))
 assert.ok(read('dist/effects.html').includes('Noncommercial license'))
 assert.deepEqual(readdirSync('dist').sort(),['.nojekyll','LICENSE.txt','effects.html','films','index.html','mark.svg','scene.bin','site.css','social.jpg','studio.js'])
 assert.equal(readdirSync('dist/films').length,6)
})
test('both skills ship with the same terms as the project',()=>{
 for(const path of ['skills/particle-studio-site','skills/3d-effect-vfx','skills/particle-studio-site/assets/site','skills/3d-effect-vfx/assets/studio'])
  assert.equal(read(path+'/LICENSE'),read('LICENSE'))
 assert.equal(read('dist/LICENSE.txt'),read('LICENSE'))
})
