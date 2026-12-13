import {room} from './room.js'
import {gallery} from './projects.js'
import './sound.js'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const [sheet,world,atlas]=await Promise.all(['01-site-concept','02-expanded-world','03-asset-atlas-concept'].map(async name=>{
 const img=new Image()
 img.src='./references/'+name+'.png'
 await img.decode()
 return img
}))
const v2=new URLSearchParams(location.search).get('scene')!=='v1'
const load=async name=>{const img=new Image();img.src='./references/'+name+'.png';await img.decode();return img}
const guitar=await load('guitar-generated')
let paint
if(v2){
 const [{roomV2},plate,roman,fox]=await Promise.all([import('./room-v2.js'),load('room-v2-plate'),load('room-v2-roman'),load('room-v2-fox')])
 document.body.classList.add('room-v2')
 paint=roomV2({plate,roman,fox,world,atlas,guitar,reduced})
}else paint=room(atlas,world,reduced,{fox:await load('fox-generated'),guitar})
const cards=gallery(sheet,reduced)
const start=performance.now()
let demo=null
const demoButtons=[...document.querySelectorAll('[data-room-test]')]
for(const button of demoButtons)button.addEventListener('click',()=>{
 const mode=button.dataset.roomTest
 demo=mode==='auto'?null:{mode,started:performance.now()}
 demoButtons.forEach(item=>item.setAttribute('aria-pressed',String(item===button)))
 tick()
})
function tick(){
 const now=performance.now()
 const t=reduced.matches?0:(now-start)/1000
 paint(t,demo&&{mode:demo.mode,elapsed:(now-demo.started)/1000});cards(t,now)
}
tick()
setInterval(()=>{if(!document.hidden&&!reduced.matches)tick()},80)
setInterval(()=>{if(!document.hidden&&reduced.matches)tick()},1000)
document.addEventListener('change',tick)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()})
document.addEventListener('click',()=>requestAnimationFrame(tick))
document.querySelector('#expand').onclick=()=>document.body.classList.toggle('focus')
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.body.classList.remove('focus');tick()}})
