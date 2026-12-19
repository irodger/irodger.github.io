// Room decoration only. Dates are the Moscow scene date passed by the renderer.
export function roomMenuVisible(host,params){
 return !['irodger.ru','www.irodger.ru'].includes(host)||params.get('menu')==='1'
}
export function roomDecorDates(month,day){
 return {garland:(month===12&&day>=25)||(month===1&&day<=7),hearts:month===2&&day===14}
}
export function familyFrameImage(){
 const img=new Image()
 img.src='data:image/png;base64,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'
 return img
}
const top=Array.from({length:14},(_,i)=>[326+i*19,16+Math.round(6*Math.sin(i*Math.PI/13))])
const legs=Array.from({length:9},(_,i)=>[329-i/4,32+i*18])
const wire=[...legs.slice().reverse(),...top,...legs.map(([x,y])=>[897-x,y])]
const colors=[['#793b43','#f66b70'],['#81653e','#ffcf76'],['#3d6255','#8cd9aa'],['#4a4977','#aaa2ff']]
const hearter=[
 '0110110','1111111','1111111','0111110','0011100','0001000'
]
function px(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function heart(c,x,y,s,color){
 px(c,x-3,y+6*s,7*s+6,2,'#1a102599')
 px(c,x+3*s-1,y+4*s,3,2*s+2,'#633241')
 for(let r=0;r<hearter.length;r++)for(let j=0;j<7;j++)if(hearter[r][j]==='1'){
  px(c,x+j*s+1,y+r*s+1,s+1,s+1,'#522639')
  px(c,x+j*s,y+r*s,s,s,color)
 }
 px(c,x+s,y+s,s,s,'#ffd0c3')
}
export function paintRoomExtras(c,{month,day,time,still,frameImage}){
 const state=roomDecorDates(month,day)
 if(frameImage?.complete&&frameImage.naturalWidth)c.drawImage(frameImage,96,108,47,38)
 if(state.hearts){
  heart(c,77,58,2,'#ed7e82')
  heart(c,662,138,3,'#d45b74')
 }
 if(!state.garland)return
 c.save()
 c.strokeStyle='#362231';c.lineWidth=1.5;c.beginPath()
 wire.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()
 const phase=still?0:Math.floor(time/.36)
 for(let i=0;i<wire.length;i++){
  const [x,y]=wire[i], lit=((i+phase)%4+4)%4<2, [dye,shine]=colors[i%4]
  px(c,x-1,y-1,3,2,'#392532')
  px(c,x-2,y+1,5,5,lit?shine:dye)
  if(lit){px(c,x-3,y+2,7,3,shine+'55');px(c,x-1,y+1,1,2,'#fff6c4')}
 }
 c.restore()
}
