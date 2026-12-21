import {room} from './room.js'
import {gallery} from './home-projects-motion-fix-20261221.js'
import {armGuitarMusic,syncGuitarMusic,cancelGuitarMusic} from './sound.js?v=room-interactions'
import {mountRoomThought} from './home-room-thought-20261219.js'
import {roomMenuVisible} from './home-room-decor-extra-20261219.js'
const params=new URLSearchParams(location.search)
const showRoomMenu=roomMenuVisible(location.hostname,params)
if(!showRoomMenu)document.querySelector('.room-menu').style.display='none'
const v2=params.get('scene')!=='v1'
if(v2)document.body.classList.add('room-v2')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const load=async name=>{const img=new Image();img.src='./references/'+name+'.png';await img.decode();return img}
const [sheet,world,atlas,assets]=await Promise.all([
 load('01-site-concept'),load('02-expanded-world'),load('03-asset-atlas-concept'),
 v2?Promise.all([import('./home-room-motion-fix-20261221.js'),load('room-v2-plate'),load('room-v2-roman')])
   :Promise.all([load('fox-generated'),load('guitar-generated')])
])
let paint,foxFrame,guitarTarget,fireActive=false
const roomElement=document.querySelector('.room')
let placeFox=()=>{},placeGuitar=()=>{},updateThought=()=>{}
if(v2){
 const [{roomV2},plate,roman]=assets
 paint=roomV2({plate,roman,world,atlas,reduced,showRoomMenu,onFoxFrame:(...bounds)=>{
  foxFrame=bounds[0]===null?null:bounds;placeFox()
 },onGuitarTarget:bounds=>{
  guitarTarget=bounds;placeGuitar()
 }})
}else{
 const [fox,guitar]=assets
 paint=room(atlas,world,reduced,{fox,guitar})
}
const cards=gallery(sheet,reduced)
const start=performance.now()
let demo=null,lighting=null
const demoButtons=[...document.querySelectorAll('[data-room-test]')]
const lightButtons=[...document.querySelectorAll('[data-room-light]')]
if(v2)for(const button of demoButtons)if(button.hasAttribute('data-room-v2'))button.hidden=false
function syncRoomControls(){
 for(const button of demoButtons)button.setAttribute('aria-pressed',String(demo?.mode===button.dataset.roomTest))
 for(const button of lightButtons)button.setAttribute('aria-pressed',String((lighting||'auto')===button.dataset.roomLight))
}
for(const button of demoButtons)button.addEventListener('click',()=>{
 paint.cancelGuitar?.();cancelGuitarMusic()
 demo={mode:button.dataset.roomTest,started:performance.now()}
 syncRoomControls();tick()
})
for(const button of lightButtons)button.addEventListener('click',()=>{
 const next=button.dataset.roomLight
 lighting=next==='auto'?null:next
 if(next==='auto'||demo?.mode==='night')demo=null
 syncRoomControls();tick()
})
function tick(){
 const now=performance.now()
 const t=reduced.matches?0:(now-start)/1000
 if(demo&&now-demo.started>=(paint.demoDuration?.(demo.mode)??Infinity)*1000){
  demo=null
  syncRoomControls()
 }
 paint(t,demo||lighting?{mode:demo?.mode,lighting,elapsed:demo?(now-demo.started)/1000:0}:null,fireActive);cards(t,now);updateThought(now)
 syncGuitarMusic(roomElement.dataset.test==='guitar-shortcut'&&roomElement.dataset.state==='play',now)
}
tick()
setInterval(()=>{if(!document.hidden&&!reduced.matches)tick()},80)
setInterval(()=>{if(!document.hidden&&reduced.matches)tick()},1000)
document.addEventListener('change',tick)
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelGuitarMusic();else tick()})
document.addEventListener('click',()=>requestAnimationFrame(tick))

const menu=document.querySelector('.room-menu')
const toggle=document.querySelector('#scene-toggle')
const controls=document.querySelector('#scene-controls')
const expand=document.querySelector('#expand')
function showControls(open,restoreFocus=false){
 controls.hidden=!open
 toggle.setAttribute('aria-expanded',String(open))
 if(restoreFocus)toggle.focus({preventScroll:true})
}
function focusRoom(active,restoreFocus=true){
 document.body.classList.toggle('focus',active)
 for(const el of document.querySelectorAll('.bio,main,footer'))el.inert=active
 expand.setAttribute('aria-pressed',String(active))
 expand.querySelector('span').textContent=active?'Выйти из заставки':'Режим заставки'
 showControls(false,restoreFocus)
}
toggle.onclick=()=>showControls(controls.hidden)
expand.onclick=()=>focusRoom(!document.body.classList.contains('focus'))
const filters=document.querySelector('.project-filters')
const filterButtons=[...(filters?.querySelectorAll('[data-project-filter]')??[])]
const projectsHeading=document.querySelector('#projects-heading')
function setProjectFilter(next){
 cards.setFilter(next)
 for(const button of filterButtons)button.setAttribute('aria-pressed',String(next===button.dataset.projectFilter))
 tick()
}
for(const button of filterButtons)button.addEventListener('click',()=>setProjectFilter(button.dataset.projectFilter))
if(filters)filters.hidden=false
if(v2&&filters&&document.querySelector('#fox-card')){
 const room=document.querySelector('.room'),canvas=room.querySelector('canvas')
 const poster=document.querySelector('#games-poster'),shelf=document.querySelector('#comic-shelf')
 const posterArt=new Image()
 posterArt.src='./home-nefors-sign-20261218.svg'
 const sign=document.createElement('canvas')
 sign.className='games-poster-art'
 sign.setAttribute('aria-hidden','true')
 const pixels=sign.getContext('2d',{willReadFrequently:true})
 const gameFont=['0110/1000/1011/1001/0111','0110/1001/1111/1001/1001','10001/11011/10101/10001/10001','1111/1000/1110/1000/1111','0111/1000/0110/0001/1110']
 let signKey=''
 function paintPoster(){
  if(!fit||!posterArt.complete||!posterArt.naturalWidth||poster.hidden)return
  const dpr=window.devicePixelRatio||1, rect=poster.getBoundingClientRect()
  const width=Math.round(148*fit.scale*dpr),height=Math.round(62*fit.scale*dpr)
  if(width<24||height<16)return
  const x=(Math.round((rect.left+rect.width/2)*dpr-width/2)/dpr)-rect.left
  const y=(Math.round((rect.top+rect.height/2)*dpr-height/2)/dpr)-rect.top
  Object.assign(sign.style,{left:x+'px',top:y+'px',width:width/dpr+'px',height:height/dpr+'px'})
  const key=width+':'+height
  if(key===signKey)return
  signKey=key;sign.width=width;sign.height=height
  const upper=Math.round(height*36/62)
  pixels.drawImage(posterArt,0,0,148,36,0,0,width,upper)
  const ink=pixels.getImageData(0,0,width,upper)
  for(let i=0;i<ink.data.length;i+=4){
   if(ink.data[i+3]<124){ink.data[i+3]=0;continue}
   const red=ink.data[i+1]<170
   ink.data.set(red?[255,107,89,255]:[255,240,220,255],i)
  }
  pixels.putImageData(ink,0,0)
  const unit=Math.max(1,Math.floor(height/34))
  const gap=unit+Math.max(1,Math.floor(width/85))
  const wordWidth=21*unit+4*gap
  const left=Math.round(width*88/148-wordWidth/2)
  const tall=height>=40
  const top=Math.round(height*44/62-(tall?3.5:2.5)*unit)
  let cursor=left
  pixels.fillStyle='#ffce9c'
  for(const glyph of gameFont){
   const base=glyph.split('/')
   const rows=tall?[base[0],base[1],base[1],base[2],base[3],base[3],base[4]]:base
   rows.forEach((row,y)=>[...row].forEach((bit,x)=>{
    if(bit==='1')pixels.fillRect(cursor+x*unit,top+y*unit,unit,unit)
   }))
   cursor+=rows[0].length*unit+gap
  }
  const lineY=top+(tall?3:2)*unit, lineStart=Math.round(width*.20),lineEnd=Math.round(width*.94)
  pixels.fillStyle='#da8567'
  if(left-lineStart>7)pixels.fillRect(lineStart,lineY,left-lineStart-4,1)
  if(lineEnd-left-wordWidth>7)pixels.fillRect(left+wordWidth+4,lineY,lineEnd-left-wordWidth-4,1)
 }
 posterArt.decode().then(()=>{
  poster.append(sign)
  paintPoster()
  room.dataset.posterRendering='vector'
  tick()
 }).catch(()=>{})
 window.addEventListener('resize',paintPoster)
 const fox=document.querySelector('#fox-hotspot'),foxCard=document.querySelector('#fox-card')
 const guitar=document.querySelector('#guitar-hotspot')
 const fireplace=document.querySelector('#fireplace-hotspot'),fireSound=controls.querySelector('[data-track="fire"]')
 let fit
 const thought=mountRoomThought(room,{allowed:()=>!demo&&controls.hidden&&!foxCard.open&&!document.body.classList.contains("focus")})
 updateThought=thought.update
 const last=new WeakMap()
 function place(target,[x,y,w,h]){
  if(!fit)return
  const {left,top,scale}=fit
  const width=Math.max(44,w*scale),height=Math.max(44,h*scale)
  const rect=[left+(x+w/2)*scale-width/2,top+(y+h/2)*scale-height/2,width,height]
  const key=rect.join(',')
  if(last.get(target)===key)return
  last.set(target,key)
  Object.assign(target.style,Object.fromEntries(['left','top','width','height'].map((name,i)=>[name,rect[i]+'px'])))
  target.hidden=false
 }
 placeFox=()=>{if(foxFrame){place(fox,foxFrame);fox.hidden=false}else fox.hidden=true}
 placeGuitar=()=>{
  if(!guitar)return
  if(guitarTarget){place(guitar,guitarTarget);guitar.hidden=false}
  else guitar.hidden=true
 }
 // Match the drawn canvas content, not the room box (mobile clips empty wall).
 function placeHotspots(){
  const bounds=canvas.getBoundingClientRect(),host=room.getBoundingClientRect()
  if(!bounds.width||!bounds.height)return
  const scale=Math.min(bounds.width/canvas.width,bounds.height/canvas.height)
  fit={scale,left:bounds.left-host.left+(bounds.width-canvas.width*scale)/2,
   top:bounds.top-host.top+(bounds.height-canvas.height*scale)/2}
  place(shelf,[25,24,122,136])
  place(poster,[166,25,148,62])
  paintPoster()
  if(fireplace&&fireSound)place(fireplace,[650,194,94,113])
  thought.fit(fit);placeFox();placeGuitar()
 }
 const observer=new ResizeObserver(placeHotspots)
 observer.observe(canvas);observer.observe(room)
 placeHotspots()
 function openFox(){if(!foxCard.open)foxCard.showModal()}
 function onDoubleActivation(target,action,skipTouchDblClick=false){
  let lastTap=-Infinity,lastTouch=-Infinity
  target.addEventListener('pointerup',e=>{
   if(e.pointerType!=='touch')return
   const now=performance.now()
   lastTouch=now
   if(now-lastTap<=400){lastTap=-Infinity;action()}
   else lastTap=now
  })
  target.addEventListener('dblclick',event=>{
   if(!skipTouchDblClick||(!event.sourceCapabilities?.firesTouchEvents&&performance.now()-lastTouch>400))action()
  })
  target.addEventListener('click',e=>{if(e.detail===0)action()})
 }
 onDoubleActivation(fox,openFox)
 if(guitar)onDoubleActivation(guitar,()=>{if(paint.requestGuitar?.()){armGuitarMusic();tick()}})
 if(fireplace&&fireSound){
  const syncFire=()=>{
   fireActive=fireSound.getAttribute('aria-pressed')==='true'
   fireplace.setAttribute('aria-pressed',String(fireActive));tick()
  }
  onDoubleActivation(fireplace,()=>fireSound.click(),true)
  new MutationObserver(syncFire).observe(fireSound,{attributeFilter:['aria-pressed']})
  syncFire()
 }
 foxCard.addEventListener('click',e=>{
  if(e.target!==foxCard)return
  const {left,right,top,bottom}=foxCard.getBoundingClientRect()
  if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)foxCard.close()
 })
 poster.onclick=()=>{
  focusRoom(false,false)
  setProjectFilter('game')
  projectsHeading.focus({preventScroll:true})
  projectsHeading.scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'})
 }
}
for(const button of [...demoButtons,...lightButtons])button.addEventListener('click',()=>showControls(false,true))
const season=controls.querySelector('select')
season.addEventListener('change',()=>{
 if(!season.matches(':focus-visible'))showControls(false,true)
})
function closeOutside(e){
 if(!controls.hidden&&!menu.contains(e.target))showControls(false)
}
document.addEventListener('pointerdown',closeOutside)
document.addEventListener('focusin',closeOutside)
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||document.querySelector('#fox-card')?.open)return
 if(!controls.hidden)showControls(false,true)
 else if(document.body.classList.contains('focus'))focusRoom(false)
})
