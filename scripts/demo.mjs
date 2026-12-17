// Build a static, subpath-safe showcase. No deployment credentials required.
import {copyFileSync,readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {films} from '../skills/particle-studio-site/assets/site/check-public.mjs'
const site='skills/particle-studio-site/assets/site/'
if(existsSync(site+'model.glb'))throw Error('Move your private model outside the site before building the public showcase.')
const src=site+'public/'
const dest='dist/'
mkdirSync(dest+'films',{recursive:true})
for(const file of ['site.css','studio.js','scene.bin','mark.svg','LICENSE.txt',...films.flatMap(id=>['films/'+id+'.jpg','films/'+id+'-silent.mp4'])]){
 copyFileSync(src+file,dest+file)
}
const hash=path=>'sha384-'+createHash('sha384').update(readFileSync(dest+path)).digest('base64')
const html=readFileSync('scripts/showcase.html','utf8')
 .replace('{{STYLE_SRI}}',hash('site.css')).replace('{{SCRIPT_SRI}}',hash('studio.js'))
writeFileSync(dest+'index.html',html)
copyFileSync('out/Studio.html',dest+'effects.html')
copyFileSync('docs/media/social.jpg',dest+'social.jpg')
writeFileSync(dest+'.nojekyll','')
