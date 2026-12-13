import {room} from './room.js'
import {gallery} from './projects.js'
import './sound.js'
const v2=new URLSearchParams(location.search).get('scene')!=='v1'
if(v2)document.body.classList.add('room-v2')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const load=async name=>{const img=new Image();img.src='./references/'+name+'.png';await img.decode();return img}
const [sheet,world,atlas,assets]=await Promise.all([
 load('01-site-concept'),load('02-expanded-world'),load('03-asset-atlas-concept'),
 v2?Promise.all([import('./room-v2.js'),load('room-v2-plate'),load('room-v2-roman')])
   :Promise.all([load('fox-generated'),load('guitar-generated')])
])
let paint
if(v2){
 const [{roomV2},plate,roman]=assets
 paint=roomV2({plate,roman,world,atlas,reduced})
}else{
 const [fox,guitar]=assets
 paint=room(atlas,world,reduced,{fox,guitar})
}
const cards=gallery(sheet,reduced)
const start=performance.now()
let demo=null,lighting=null
const demoButtons=[...document.querySelectorAll('[data-room-test]')]
const lightButtons=[...document.querySelectorAll('[data-room-light]')]
function syncRoomControls(){
 for(const button of demoButtons)button.setAttribute('aria-pressed',String(demo?.mode===button.dataset.roomTest))
 for(const button of lightButtons)button.setAttribute('aria-pressed',String((lighting||'auto')===button.dataset.roomLight))
}
for(const button of demoButtons)button.addEventListener('click',()=>{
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
 paint(t,demo||lighting?{mode:demo?.mode,lighting,elapsed:demo?(now-demo.started)/1000:0}:null);cards(t,now)
}
tick()
setInterval(()=>{if(!document.hidden&&!reduced.matches)tick()},80)
setInterval(()=>{if(!document.hidden&&reduced.matches)tick()},1000)
document.addEventListener('change',tick)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()})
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
function focusRoom(active){
 document.body.classList.toggle('focus',active)
 for(const el of document.querySelectorAll('.bio,main,footer'))el.inert=active
 expand.setAttribute('aria-pressed',String(active))
 expand.querySelector('span').textContent=active?'Выйти из заставки':'Режим заставки'
 showControls(false,true)
}
toggle.onclick=()=>showControls(controls.hidden)
expand.onclick=()=>focusRoom(!document.body.classList.contains('focus'))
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
 if(e.key!=='Escape')return
 if(!controls.hidden)showControls(false,true)
 else if(document.body.classList.contains('focus'))focusRoom(false)
})
