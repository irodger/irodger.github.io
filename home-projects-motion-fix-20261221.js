import {drawVoitiMotion,trackMotionPanel} from './home-motion-fix-20261221.js'
import {drawFontScene,drawFontBadge,fontSpecimen} from './comic-nefors/card.js'
import {drawHandbookScene,drawHandbookBadge} from './handbook-card.js'

import {drawOmni,drawOmniBadge,drawSvg,drawSvgBadge} from './tool-cards.js'

export const projects=[
 ['Shaft Shift','Мобильная игра про шахтёров','Спуститься в шахту','./shaft-shift/',32,454,69,764,mine,'game'],
 ['Backlog Defence','Офисный tower defense','Защитить бэклог','./projects/backlog-defence/',422,454,457,765,office,'game'],
 ['Войти Вайти','Симулятор айтишника','В айти войти','./projects/voiti-vaiti/',805,454,842,765,bed,'game'],
 ['Quarto Tournament','Настольная игра в кварто','Quarto!','./projects/quarto-tournament/',32,856,71,1140,board,'game'],
 ['Block Punks','Пошаговая тактическая арена на четверых','В разработке','./?project=block-punks',0,0,0,0,null,'block-punks'],
 ['Руклес','Генератор словосочетаний','Сгенерировать руклес','./rukles/',422,856,461,1140,fox,'experiment'],
 ['A8t0m4t','Антистресс с матюками','Выругаться','./a8t0m4t/',805,856,846,1139,arcade,'experiment'],
 ['Comic Nefors','Шрифт для комиксов','Попробовать шрифт','./comic-nefors/',0,0,0,0,drawFontScene,'font'],
 ['Designers Handbook','Гайд по макетам для разработки','Читать гайд','./projects/designers-handbook/',0,0,0,0,drawHandbookScene,'handbook'],
 ['Omni Pixel Agents','Пиксельный офис для ИИ-агентов','О проекте','./projects/omni-pixel-agents/',0,0,0,0,drawOmni,'omni'],
 ['SVG ID Randomizer','Мой Figma-плагин для уникальных ID в SVG','О плагине','./projects/svg-id-randomizer/',0,0,0,0,drawSvg,'svg']
]
const SCENE_DURATION_MS=2400
function mine({rect,copy,shine,t,p}){
 const y=Math.floor(143*Math.max(0,(p-.38)/.62)**2)
 shine(38,54,33,.29+.12*Math.sin(t*7))
 shine(319,54,33,.31+.1*Math.cos(t*7))
 if(p){
  rect(160,84,90,110,'#120e20')
  copy(160,84,90,110,160,84+y)
  const w=Math.min(45,Math.round(p*119))
  for(const x of [160,250-w]){
   rect(x,84+y,w,110,'#524259');rect(x+1,86+y,w-2,4,'#a18269')
   for(let j=2;j<w;j+=7)rect(x+j,90+y,2,110,'#342b43')
  }
 }else shine(206,139,32,.37+.22*Math.sin(t*4))
}
function office({rect,shine,t,p}){
 for(let i=0;i<5;i++){
  rect(157,129+i*4,5+Math.floor((t*15+i*19)%28),1,'#96edff')
  rect(124,49+i*3,2,2,'#ac87ff')
 }
 shine(175,137,45,.28,'95,158,255')
 for(let i=0;i<3&&p;i++){
  const y=110-80*Math.sin(p*3+i*.25),x=92+i*57
  rect(x,y,24,20,'#221935');rect(x+2,y+2,20,16,'#7c65dc')
  rect(x+5,y+8,4,4,'#fff');rect(x+9,y+12,4,4,'#fff')
  rect(x+13,y+8,4,4,'#fff');rect(x+17,y+4,3,4,'#fff')
 }
}
function bed({rect,shine,t,p}){
 shine(145,151,35,.23+Math.sin(t*3)*.07,'130,150,255')
 for(let i=0;i<3;i++)rect(32+Math.sin(i+t*2)*4,185-(i*7+t*9)%21,2,4,'#ffe8cd82')
 if(p){
  rect(254,145,50,24,'#312a5a')
  rect(258,161,Math.ceil(41*p),3,'#77ffcf')
  rect(259,151,6,2,'#fff');rect(263,154,2,2,'#fff')
  shine(278,155,60,p*.6,'72,221,255')
 }
}
function board({rect,shine,t,p}){
 shine(77,121,22,.3+.1*Math.sin(t*4))
 if(!p)return
 const y=Math.round(121-112*(1-p)**2)
 rect(60,y-23,34,26,'#512024');rect(62,y-22,14,24,'#f69348');rect(76,y-22,16,24,'#bb5126')
 for(let i=-8;i<=8;i++){const w=17-Math.abs(i)*2;rect(77-w,y-24+i,2*w,1,'#ffcb71')}
}
function fox({copy,rect,shine,t,p}){
 const q=p*13+t
 copy(190,143,21,34,190+Math.round(Math.sin(q)*3),142+Math.round(Math.cos(q)*2))
 if(p)for(let i=0;i<12*p;i++){
  const a=i*Math.PI/6,x=281+Math.cos(a)*38,y=119+Math.sin(a)*34
  rect(x-1,y-4,2,9,'#ffef9a');rect(x-4,y-1,9,2,'#fffada')
  shine(x,y,12,.65)
 }
}
function arcade({rect,shine,t,p,copy}){
 shine(106,94,46,.24+.11*Math.sin(t*4))
 if(p){
  for(let i=0;i<3;i++)copy(73+i*25,99,19,19,73+i*25,99-Math.floor(Math.abs(Math.sin(p*10+i))*24))
  const x=126+p*66,y=176-43*Math.abs(Math.sin(p*5))
  rect(x-10,y-8,20,16,'#470e2b');rect(x-8,y-10,16,20,'#ff9437')
  rect(x-5,y-7,5,4,'#fff5b0');shine(x,y,31,.6)
 }
}
export function gallery(sheet,reduced){
 let opened,filter='all'
 const panels=[]
 const close=(focus=true)=>{
  if(!opened)return
  const {overlay,button}=opened
  overlay.hidden=true;button.disabled=false;button.setAttribute('aria-expanded','false')
  if(focus)button.focus({preventScroll:true})
  opened=null
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})
 document.addEventListener('pointerdown',e=>{if(opened&&!opened.button.parentNode.contains(e.target))close(false)})
 const scenes=projects.map(([title,desc,cta,url,x,y,ix,iy,draw,kind])=>{
  const panel=document.createElement('article')
  const category=({'block-punks':'game',font:'design',handbook:'design',omni:'tool',svg:'tool'})[kind]??kind
  const illustrated=['font','handbook','omni','svg'].includes(kind)
 const platform=kind==='game'?(draw===mine?'Android':'Веб'):''
  panel.dataset.projectCategory=category
  panels.push({panel,category})
  if(kind==='block-punks'){
   panel.innerHTML=`<button type="button" class="scene" aria-expanded="false"><span style="position:relative;display:block;overflow:hidden;aspect-ratio:1.86;border-bottom:1px solid #443163;background:#282024"><img alt="" width="1536" height="1024" loading="lazy" decoding="async" src="./projects/block-punks/screens/arena.webp" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></span><div class="caption"><div><h3>${title}</h3><small><span data-block-punks-desc>${desc}</span> <span class="project-platform" data-block-punks-status>${cta}</span></small></div><svg class="arrow" aria-hidden="true" viewBox="0 0 16 16"><path d="M3 1h3v2h2v2h2v2h2v2h-2v2H8v2H6v2H3v-3h2v-2h2V6H5V4H3Z"/></svg></div></button><div class="overlay" hidden><a class="cta" href="${url}">О проекте</a><button type="button" class="close" aria-label="Закрыть">×</button></div>`
   document.querySelector('#grid').append(panel)
   const button=panel.querySelector('.scene'),overlay=panel.querySelector('.overlay')
   const art=button.querySelector('img'),link=overlay.querySelector('a'),dismiss=overlay.querySelector('.close')
   const reveal=()=>{overlay.hidden=false;button.disabled=true;link.focus({preventScroll:true})}
   const localizeBlockPunks=()=>{
    const en=window.portfolioLocale?.lang==='en'
    panel.querySelector('[data-block-punks-desc]').textContent=en?'A four-player tactical arena':desc
    panel.querySelector('[data-block-punks-status]').textContent=en?'In development':cta
    link.textContent=en?'About the project':'О проекте'
    dismiss.setAttribute('aria-label',en?'Close':'Закрыть')
    const preferred=new URL(location.href).searchParams.get('lang')
    link.href=preferred==='ru'||preferred==='en'?url+'&lang='+preferred:url
   }
   localizeBlockPunks()
   document.addEventListener('portfolio:language-ready',localizeBlockPunks,{once:true})
   button.onclick=()=>{
    close(false);opened={button,overlay,start:performance.now()}
    button.setAttribute('aria-expanded','true')
    if(reduced.matches)reveal()
   }
   overlay.onclick=e=>{if(e.target.tagName!=='A')close()}
   let previous=0
   return (_,now)=>{
    const active=opened?.button===button
    const p=active?reduced.matches?1:Math.min(1,Math.max(0,(now-opened.start)/480)):0
    if(p!==previous){
     previous=p
     const eased=1-(1-p)**3
     const motion=reduced.matches?0:eased
     art.style.transform=motion?'scale('+(1+.085*motion)+')':''
     art.style.filter=motion?'brightness('+(1+.18*Math.sin(Math.PI*motion)) + ')':''
    }
    if(active&&p===1&&overlay.hidden)reveal()
   }
  }
  if(illustrated)panel.classList.add(kind+'-project','illustrated-project')
  panel.innerHTML=`<button class="scene" aria-expanded="false"><canvas width="362" height="195"></canvas><div class="caption"><canvas width="44" height="44"></canvas><div><h3>${title}</h3><small>${desc}${platform?` <span class="project-platform">${platform}</span>`:""}</small></div><svg class="arrow" viewBox="0 0 16 16"><path d="M3 1h3v2h2v2h2v2h2v2h-2v2H8v2H6v2H3v-3h2v-2h2V6H5V4H3Z"/></svg></div></button><div class="overlay" hidden><a class="cta" href="${url}">${cta}</a><button class="close" aria-label="Закрыть">×</button></div>`
  if(draw===bed){panel.dataset.projectArt='voiti';trackMotionPanel(panel)}
  document.querySelector('#grid').append(panel)
  const button=panel.querySelector('button'),overlay=panel.querySelector('.overlay')
  const [c,badge]=[...panel.querySelectorAll('canvas')].map(el=>el.getContext('2d'))
  let badgeState
  if(kind==='handbook')drawHandbookBadge(badge)
  if(kind==='omni')drawOmniBadge(badge)
  if(kind==='svg')drawSvgBadge(badge)
  if(!illustrated){
  badge.drawImage(sheet,ix-22,iy-22,44,44,0,0,44,44)
  const pixels=badge.getImageData(0,0,44,44)
  for(let j=0;j<pixels.data.length;j+=4){
   const [r,g,b]=pixels.data.subarray(j,j+3)
   if(r<42&&g<37&&b<66)pixels.data[j+3]=0
  }
  badge.putImageData(pixels,0,0);badge.clearRect(0,42,44,2)
  }
  button.onclick=()=>{
   close(false);opened={button,overlay,start:kind==='font'&&fontSpecimen.status==='loading'?null:performance.now()}
   button.setAttribute('aria-expanded','true')
   if(reduced.matches)reveal()
  }
  function reveal(){
   overlay.hidden=false;button.disabled=true;overlay.querySelector('a').focus({preventScroll:true})
  }
  overlay.onclick=e=>{if(e.target.tagName!=='A')close()}
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
  function shine(x,y,r,a,rgb='255,155,43'){
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'transparent')
   rect(x-r,y-r,2*r,2*r,g)
  }
  const copy=(sx,sy,w,h,dx,dy)=>c.drawImage(sheet,x+sx,y+sy,w,h,dx,dy,w,h)
  return (t,now)=>{
   if(panel.hidden)return
   if(kind==='font'&&badgeState!==fontSpecimen.status){
    badgeState=fontSpecimen.status;drawFontBadge(badge)
   }
   const shows=opened?.button===button
   if(shows&&opened.start===null&&fontSpecimen.status!=='loading')opened.start=now
   const p=shows?(reduced.matches?1:opened.start===null?0:Math.max(0,Math.min(1,(now-opened.start)/SCENE_DURATION_MS))):0
   if(p===1&&overlay.hidden)reveal()
   if(draw===bed&&drawVoitiMotion(c,t,shows?p:null))return
   if(!illustrated)copy(0,0,362,195,0,0)
   draw({c,t,p,rect,copy,shine})
  }
 })
 const paint=(t,now)=>scenes.forEach(fn=>fn(t,now))
 paint.setFilter=next=>{
  if(next===filter)return
  close(false);filter=next
  for(const {panel,category} of panels)panel.hidden=filter!=='all'&&category!==filter
 }
 return paint
}


