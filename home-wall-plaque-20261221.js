export function createWallLanguagePlaque(room,canvas,c){
 let button=null, pending=true, plate=null
 const resize=new ResizeObserver(()=>{pending=true})
 resize.observe(room);resize.observe(canvas)
 const placement=new MutationObserver(()=>{pending=true})
 const children=new MutationObserver(()=>{pending=true})
 children.observe(room,{childList:true})
 window.addEventListener('resize',()=>{pending=true},{passive:true})
 function measure(){
  pending=false
  const next=room.querySelector('#site-language.locale-toggle--room')
  if(next!==button){
   if(button)resize.unobserve(button)
   placement.disconnect()
   button=next
   if(button){resize.observe(button);placement.observe(button,{attributes:true,attributeFilter:['style']})}
  }
  if(!button||!button.isConnected){plate=null;return}
  const b=button.getBoundingClientRect(),v=canvas.getBoundingClientRect()
  const scale=Math.min(v.width/canvas.width,v.height/canvas.height)
  if(!scale||!b.width){plate=null;delete room.dataset.wallLanguagePlaque;return}
  const ox=v.left+(v.width-canvas.width*scale)/2,oy=v.top+(v.height-canvas.height*scale)/2
  const s=getComputedStyle(button,'::before')
  const width=parseFloat(s.width)/scale,height=parseFloat(s.height)/scale
  const x=(b.left+b.width/2-ox)/scale-width/2
  const y=(b.top+parseFloat(s.top)-oy)/scale-height/2
  plate={x,y,width,height,scale,spans:[...button.children].map(el=>{
   const r=el.getBoundingClientRect(), style=getComputedStyle(el)
   return {text:el.textContent,x:(r.left+r.width/2-ox)/scale,
    y:(r.top+r.height/2-oy)/scale,size:parseFloat(style.fontSize)/scale,
    color:el.classList.contains('locale-current')?'#ffd6a1':'#c9af9b',
    alpha:el.classList.contains('locale-divider')?.62:1}
  })}
  room.dataset.wallLanguagePlaque='true'
 }
 return ()=>{
  if(pending)measure()
  if(!plate||!button?.isConnected)return
  const {x,y,width:w,height:h,scale,spans}=plate,px=1/scale
  c.save()
  c.fillStyle='#1a1415';c.fillRect(x,y+px*2,w,h)
  const bg=c.createLinearGradient(0,y,0,y+h)
  const hover=button.matches(':hover')
  bg.addColorStop(0,hover?'#724a5d':'#61404f');bg.addColorStop(1,hover?'#533854':'#463047')
  c.fillStyle='#211827';c.fillRect(x,y,w,h)
  c.fillStyle=bg;c.fillRect(x+px,y+px,w-px*2,h-px*2)
  c.fillStyle='#865b63';c.fillRect(x+px,y+px,w-px*2,px)
  c.fillStyle='#382335';c.fillRect(x+px,y+h-px*2,w-px*2,px)
  c.textAlign='center';c.textBaseline='middle'
  for(const s of spans){
   c.font='700 '+s.size+'px system-ui, sans-serif'
   c.globalAlpha=s.alpha
   c.fillStyle='#201611';c.fillText(s.text,s.x+px,s.y+px)
   c.fillStyle=s.color;c.fillText(s.text,s.x,s.y)
  }
  c.restore()
 }
}
