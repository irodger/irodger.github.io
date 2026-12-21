const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const art=new Image()
art.src=new URL('./home-motion-20261221.webp',import.meta.url)
const clip=document.createElement('video')
clip.muted=true;clip.defaultMuted=true;clip.playsInline=true;clip.loop=true;clip.preload='none'
let inView=new Set()
function sync(){
 const wants=!reduced.matches&&!document.hidden&&inView.size>0
 if(wants){
  if(!clip.getAttribute('src'))clip.src=new URL('./home-motion-20261221.mp4',import.meta.url)
  if(clip.paused)clip.play().catch(()=>{})
 }else clip.pause()
}
const io=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries) {
  if(isIntersecting)inView.add(target)
  else inView.delete(target)
 }
 sync()
})
reduced.addEventListener('change',sync)
document.addEventListener('visibilitychange',sync)
for(const el of document.querySelectorAll('.room,footer'))io.observe(el)
export const trackMotionPanel=el=>io.observe(el)
function draw(c,sx,sy,sw,sh,dx,dy,dw,dh){
 let source=art,s=1
 if(!reduced.matches&&clip.readyState>=2){source=clip;s=clip.videoWidth/1536}
 else if(!art.complete||!art.naturalWidth)return false
 c.drawImage(source,sx*s,sy*s,sw*s,sh*s,dx,dy,dw,dh)
 return true
}
const wide=new Image()
wide.src=new URL('./home-voiti-wide-20261221.webp',import.meta.url)
const TAU=2*Math.PI
function polygon(c,points,fill){
 c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath()
 c.fillStyle=fill;c.fill()
}
export function drawVoitiMotion(c,t=0,opening=null){
 if(!wide.complete||!wide.naturalWidth)return false
 c.save();c.imageSmoothingEnabled=true
 c.drawImage(wide,0,0,362,195)
 if(!reduced.matches){
  c.scale(362/1708,195/920)
  for(const [i,delay] of [.05,.52].entries()){
   const p=(t/1.95+delay)%1
   const x=Math.round((300+Math.sin(p*4.5+i)*17+i*13)/4)*4
   const y=Math.round((712-p*91)/4)*4
   c.globalAlpha=Math.sin(Math.PI*p)*(i?.36:.61)
   c.fillStyle='#e7c6bd'
   for(const [dx,dy,w,h] of [[-2,0,7,9],[3,-7,7,9],[6,-15,7,10],[2,-23,7,9],[-2,-30,7,9]])
    c.fillRect(x+dx,y+dy,w,h)
  }
  c.globalAlpha=.06+.10*(.5+.5*Math.sin(TAU*t/3.6))
  polygon(c,[[727,505],[755,488],[811,484],[820,487],[812,499],[750,511]],'#879eff')
  const phase=t%4.8
  if(phase>2.48&&phase<2.64){
   c.globalAlpha=1
   polygon(c,[[668,315],[672,308],[686,307],[693,312],[695,327],[690,331],[675,331],[669,325]],'#ea8e6e')
   polygon(c,[[709,311],[713,304],[721,304],[726,309],[727,322],[718,323],[712,319]],'#ef9670')
   c.fillStyle='#4a2838';c.fillRect(672,320,19,4);c.fillRect(713,315,12,4)
  }
 }
 c.restore()
 if(opening!==null&&!reduced.matches){
  // Light the room from the CRT so starting the scene reads at card size.
  const p=Math.max(0,Math.min(1,opening))
  c.save()
  const brightness=.34+.24*Math.exp(-5*p)+.055*Math.sin(p*34)
  const halo=c.createRadialGradient(271,93,9,271,93,93)
  halo.addColorStop(0,'rgba(87,235,238,'+brightness+')')
  halo.addColorStop(.42,'rgba(92,197,249,'+brightness*.7+')')
  halo.addColorStop(1,'rgba(92,197,249,0)')
  c.globalCompositeOperation='screen'
  c.fillStyle=halo;c.fillRect(174,0,194,190)
  c.globalCompositeOperation='source-over'
  polygon(c,[[257,81],[291,81],[292,105],[258,108]],'#172b50')
  c.fillStyle='#b6fff1'
  const lines=[[261,85,12],[261,89,21],[261,93,16],[261,97,19]]
  for(let i=0;i<lines.length;i++){
   const [x,y,w]=lines[i]
   const n=Math.min(w,Math.max(0,Math.ceil((p-i*.09)*72)))
   if(n)c.fillRect(x,y,n,1)
  }
  c.fillStyle='#3b5e79';c.fillRect(261,101,26,3)
  c.fillStyle='#9dffe5';c.fillRect(261,101,Math.max(2,Math.ceil(26*p)),3)
  c.restore()
 }
 return true
}
export const drawWindowMotion=c=>draw(c,968,66,546,530,350,39,206,150)
const footer=document.querySelector('footer')
if(footer){
 const canvas=document.createElement('canvas')
 canvas.width=900;canvas.height=124;canvas.className='footer-motion'
 canvas.setAttribute('aria-hidden','true');footer.prepend(canvas)
 const c=canvas.getContext('2d')
 const paint=()=>{
  c.imageSmoothingEnabled=false
  if(draw(c,21,798,1494,203,0,0,900,124))footer.classList.add('footer-motion-ready')
 }
 art.addEventListener('load',paint,{once:true})
 if(art.complete)paint()
 reduced.addEventListener('change',paint)
 if('requestVideoFrameCallback' in clip){
  const next=()=>{if(inView.has(footer))paint();clip.requestVideoFrameCallback(next)}
  clip.requestVideoFrameCallback(next)
 } else {
  const next=()=>{if(inView.has(footer)&&!clip.paused)paint();requestAnimationFrame(next)}
  requestAnimationFrame(next)
 }
}
