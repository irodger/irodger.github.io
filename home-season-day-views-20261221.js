const days=new Image()
days.src=new URL('./home-header-season-day-20261221.webp',import.meta.url)
let summer=null

function summerPlate(){
 if(summer)return summer
 const width=230,height=170
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 const c=canvas.getContext('2d')
 c.drawImage(days,width,0,width,height,0,0,width,height)
 const frame=c.getImageData(0,0,width,height)
 const px=frame.data
 for(let i=0;i<px.length;i+=4){
  const luma=px[i]*.2126+px[i+1]*.7152+px[i+2]*.0722
  // Deepen the mids without blowing out the daylight sky or stucco.
  const lift=(luma-141)*.17
  const sat=.30*(1-Math.abs(luma-136)/170)+.09
  for(let j=0;j<3;j++)px[i+j]+=lift+(px[i+j]-luma)*sat
 }
 c.putImageData(frame,0,0);summer=canvas
 return summer
}

export function drawSeasonDay(c,season,x,y,w,h){
 if(!Number.isInteger(season)||season<1||season>3||!days.complete||days.naturalWidth!==690)return false
 if(season===2)c.drawImage(summerPlate(),x,y,w,h)
 else c.drawImage(days,(season-1)*230,0,230,170,x,y,w,h)
 return true
}
