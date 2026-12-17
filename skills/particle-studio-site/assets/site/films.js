export function initFilms(section){
 const english=document.documentElement.lang==='en'
 const find=s=>section.querySelector(s)
 const choices=[...section.querySelectorAll('.film-track button')]
 const cover=find('.film-cover'), frame=find('.film-frame'), video=find('video')
 const status=find('.film-status')
 const prev=find('#film-prev'), next=find('#film-next')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let index=0, version=0, start=null, swallowClick=false
 const source=ext=>{
  const path='/films/'+choices[index].dataset.file+ext
  return OFFLINE?window.demoAssets[path]:'.'+path
 }

 function reset(){
  version++
  video.pause()
  video.hidden=true
  video.controls=false
  if(video.hasAttribute('src')){
   video.removeAttribute('src')
   video.load()
  }
  cover.hidden=false
  status.textContent=''
 }
 function failed(){
  const focus=video===document.activeElement
  reset()
  status.textContent=english?'Playback failed. ':'재생할 수 없습니다. 다시 재생하거나 '
  const link=document.createElement('a')
  link.href=source('-silent.mp4')
  link.textContent=english?'Open the video file.':'영상 파일을 열어 주세요.'
  status.append(link)
  if(focus)cover.focus({preventScroll:true})
 }
 function play(){
  const ticket=++version
  const focus=cover===document.activeElement
  status.textContent=''
  video.muted=true
  video.poster=source('.jpg')
  video.src=source('-silent.mp4')
  video.hidden=false
  video.controls=true
  cover.hidden=true
  if(focus)video.focus({preventScroll:true})
  video.play().catch(error=>{
   if(ticket!==version||error.name==='AbortError')return
   if(error.name==='NotAllowedError')reset()
   else failed()
  })
 }
 function select(direction){
  const resume=!video.paused&&!video.ended
  reset()
  index=(index+direction+choices.length)%choices.length
  const choice=choices[index], title=choice.getAttribute('aria-label')
  choices.forEach((btn,i)=>btn.setAttribute('aria-current',String(i===index)))
  find('#film-title').textContent=title
  cover.setAttribute('aria-label',english?'Play '+title:title+' 재생')
  cover.querySelector('img').src=source('.jpg')
  cover.querySelector('time').textContent=choice.dataset.duration
  if(!motion.matches&&frame.animate){
   frame.getAnimations().forEach(anim=>anim.cancel())
   frame.animate([{transform:'translateX('+Math.sign(direction)*7+'%)',opacity:.25},{transform:'translateX(0)',opacity:1}],
    {duration:400,easing:'cubic-bezier(.22,.7,.2,1)'})
  }
  if(resume)play()
 }

 cover.onclick=play
 prev.onclick=()=>select(-1)
 next.onclick=()=>select(1)
 choices.forEach((button,i)=>button.onclick=()=>{if(i!==index)select(i-index)})
 section.addEventListener('keydown',e=>{
  // Keep the native player's seek keys available.
  if(e.target===video||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault()
   select(e.key==='ArrowLeft'?-1:1)
  }
 })
 frame.addEventListener('pointerdown',e=>{
  start=null
  swallowClick=false
  if(!e.isPrimary||e.button!==0)return
  if(!video.hidden&&e.clientY>frame.getBoundingClientRect().bottom-64)return
  start={id:e.pointerId,x:e.clientX,y:e.clientY}
  if(video.hidden)cover.setPointerCapture(e.pointerId)
 })
 frame.addEventListener('pointercancel',()=>{start=null})
 frame.addEventListener('pointerup',e=>{
  if(!start||e.pointerId!==start.id)return
  const dx=e.clientX-start.x,dy=e.clientY-start.y
  start=null
  if(Math.abs(dx)>Math.max(38,Math.abs(dy)*1.5)){
   swallowClick=true
   select(dx<0?1:-1)
  }
 })
 frame.addEventListener('click',e=>{
  if(swallowClick&&e.detail){e.preventDefault();e.stopPropagation()}
  swallowClick=false
 },true)
 video.addEventListener('error',()=>{if(video.error&&!video.hidden)failed()})
 video.addEventListener('ended',()=>{
  if(document.fullscreenElement||video.webkitDisplayingFullscreen)return
  const focus=video===document.activeElement
  reset()
  if(focus)cover.focus({preventScroll:true})
 })
 // Silence off-screen playback without automatically restarting on scroll.
 new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting&&!document.fullscreenElement&&!video.webkitDisplayingFullscreen)video.pause()
 }).observe(frame)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()})
}
