import {drawSeasonDay} from './home-season-day-views-20261221.js'
const views=Object.fromEntries(await Promise.all(['spring','summer'].map(async season=>{
 const image=new Image()
 image.src=new URL('./home-window-'+season+'-20261218.png',import.meta.url)
 await image.decode()
 return [season,image]
})))

export function seasonalOpening(month, day, hour, minute){
 const openPanes=month>=6&&month<=8?2:month>=3&&month<=5?1:0
 const time=hour*60+minute
 const whiteNight=(month===6||(month===7&&day<=15))&&(time>=1335||time<285)
 return {openPanes,whiteNight}
}

export function createSeasonalWindow(c,studio,W,H){
 const box=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
 const shape=(p,fill)=>{
  c.beginPath()
  for(const [x,y] of p)c.lineTo(x,y)
  c.closePath();c.fillStyle=fill;c.fill()
 }
 // Preserve the entire original plant, including the leaves that spread below its crown.
 const sillPlant=document.createElement('canvas');sillPlant.width=44;sillPlant.height=48
 const sp=sillPlant.getContext('2d');sp.imageSmoothingEnabled=false
 sp.drawImage(studio,-352,-156,W,H)
 const spx=sp.getImageData(0,0,44,48)
 for(let y=0;y<48;y++)for(let x=0;x<44;x++){
  const i=(y*44+x)*4, gx=x+352,gy=y+156
  const [r,g,b]=spx.data.subarray(i,i+3)
  const foliage=gy>=159&&gy<=183&&gx>=356&&gx<=393&&!(b>r+6&&b>g+8)
  const pot=gy>=178&&gy<=202&&gx>=(gy<187?363:gy<197?365:367)&&gx<=(gy<188?388:gy<198?386:384)
  if(!foliage&&!pot)spx.data[i+3]=0
 }
 // Restore the dark one-pixel silhouette against the bright cityscape.
 const spAlpha=new Uint8Array(44*48)
 for(let i=0;i<spAlpha.length;i++)spAlpha[i]=spx.data[i*4+3]
 for(let y=2;y<27;y++)for(let x=2;x<42;x++){
  const n=y*44+x
  if(!spAlpha[n]&&(spAlpha[n-1]||spAlpha[n+1]||spAlpha[n-44]||spAlpha[n+44])){
   const i=n*4;spx.data[i]=42;spx.data[i+1]=30;spx.data[i+2]=40;spx.data[i+3]=220
  }
 }
 sp.putImageData(spx,0,0)
 function originalFrameWindow(both,day,twilight,whiteNight,weather,t){
  const {summer,spring}=views
  c.save();c.beginPath()
  if(both)c.rect(338,28,229,169)
  else{c.rect(338,28,106,169);c.rect(459,38,98,150)}
  c.clip()
  c.translate(326.45,7.76);c.scale(229/238,169/167)
  // Draw the same city once behind the physical opening. Preserve the sash,
  // existing weather overlays, and the white-night and nighttime branches.
  if(day&&drawSeasonDay(c,both?2:1,12,20,238,167)){
   if(!both){
    // Only the right sash has glass. The open left sash uses the unfiltered view.
    c.save();c.beginPath();c.rect(137.75,29.88,101.85,148.22);c.clip();
    box(138,30,102,149,'#30274742');
    shape([[222,31],[235,31],[181,92],[171,92]],'#e0e9f631');
    shape([[239,34],[244,34],[196,93],[192,93]],'#e0e9f621');c.restore()
   }
  }else if(day&&!both){
   c.drawImage(spring,59,26,105,151,12,20,111,167)
   c.save();c.filter='saturate(.60) brightness(.85)'
   c.drawImage(spring,177,26,80,151,137.75,29.88,101.85,148.22);c.restore()
  }else if(whiteNight){
   c.drawImage(summer,59,26,160,151,12,20,238,167)
  }else if(day){
   c.drawImage(spring,59,26,105,151,12,20,238,167)
  }else{
   c.save();c.filter=twilight?'brightness(.83) saturate(.8)':'brightness(.46) saturate(.73)'
   c.drawImage(summer,59,26,160,151,12,20,238,167);c.restore()
  }
  if(!both&&!day)box(131,20,119,167,'#211d427d')
  if(weather==='rain'){
   box(12,20,238,167,'#3b4c7060')
   for(let i=0;i<37;i++){
    const x=12+(i*53+Math.floor(t*(16+i%4)))%238
    const y=20+(i*17+Math.floor(t*(92+i%5)))%167
    box(x,y,1,4,'#c0cce99b')
   }
  }
  if(!both){
   c.save();c.beginPath();c.rect(132,20,118,167);c.clip()
   if(!day)shape([[224,25],[234,25],[181,90],[176,90]],'#cfd8ff6b')
   c.restore()
  }
  c.restore()
 }
 return (events,day,twilight,weather,t)=>{
  originalFrameWindow(events.openPanes===2,day,twilight,events.whiteNight&&twilight,weather,t)
  c.drawImage(sillPlant,352,156)
 }
}
