const mix=(from,to,p)=>from+(to-from)*p
function ease(p){
 p=Math.max(0,Math.min(1,p));return p*p*(3-2*p)
}
function box(c,x,y,width,height,r,color){
 c.fillStyle=color;c.beginPath();c.roundRect(Math.round(x),Math.round(y),Math.round(width),Math.round(height),r);c.fill()
}
export function drawHandbookScene({c,rect,shine,p}){
 rect(0,0,362,195,'#17192a')
 shine(182,82,170,.30,'124,108,211')
 // Editor chrome and an off-grid page inside it.
 box(c,36,23,290,153,9,'#0e1221')
 box(c,34,21,290,152,8,'#2c2842')
 rect(35,38,288,1,'#655783')
 for(let i=0;i<3;i++)rect(46+i*9,29,4,4,['#e29a82','#d9b786','#77c1b5'][i])
 rect(39,44,37,122,'#212238')
 for(const [x,y,w] of [[48,55,17],[53,69,11],[53,78,13],[47,93,19],[53,107,12],[53,116,8]])rect(x,y,w,2,'#766b98')
 rect(82,43,196,123,'#201e33')
 rect(282,44,37,122,'#24213a')
 for(let i=0;i<7;i++)rect(287,68+7*i,20-i%3*3,2,'#756892')
 const align=ease((p-.11)/.66)
 const labels=ease((p-.45)/.45)
 const grid=ease(p*4)*(1-ease((p-.83)/.18))
 if(grid){
  c.save();c.globalAlpha=.35*grid
  for(let x=92;x<271;x+=8)rect(x,47,1,113,'#8dccd8')
  for(let y=50;y<162;y+=8)rect(88,y,185,1,'#8dccd8')
  c.restore()
 }
 const titleX=mix(105,92,align)
 box(c,titleX,54,mix(105,88,align),7,1,'#eccba5')
 box(c,titleX,66,mix(74,112,align),3,1,'#a5a0bc')
 const starts=[[91,81,48,62],[150,87,56,53],[216,77,46,74]]
 const oldButtons=[[9,40,30,7],[14,34,34,10],[5,46,35,12]]
 for(const [i,[ox,oy,ow,oh]] of starts.entries()){
  const x=mix(ox,92+i*60,align),y=mix(oy,82,align),w=mix(ow,52,align),h=mix(oh,64,align)
  box(c,x+2,y+2,w,h,4,'#191020')
  box(c,x,y,w,h,4,'#3b3557')
  box(c,mix(x+5,x+6,align),y+7,w-12,mix(17+i%2*4,20,align),3,['#76598f','#527b88','#836685'][i])
  box(c,x+7,y+mix(28+i%2*5,31,align),w-15,2,1,'#b9afd1')
  const [bx,by,bw,bh]=oldButtons[i]
  box(c,x+mix(bx,6,align),y+mix(by,47,align),mix(bw,40,align),mix(bh,9,align),3,
   labels>.58?'#79c1ba':['#ae7768','#718bcb','#b885a9'][i])
 }
 if(labels>.2){
  c.save();c.globalAlpha=labels;c.font='bold 9px system-ui';c.fillStyle='#9ce1d2';c.fillText('8 px',290,57);c.restore()
 }else{
  c.font='bold 13px system-ui';c.fillStyle='#f29b89';c.fillText('?',296,60)
 }
}
export function drawHandbookBadge(c){
 c.clearRect(0,0,44,44)
 box(c,5,4,33,36,5,'#4e406b')
 box(c,7,6,29,32,4,'#ddc1a4')
 for(const y of [12,20,28]){
  c.strokeStyle='#4b645d';c.lineWidth=2;c.beginPath();c.moveTo(12,y+2);c.lineTo(15,y+5);c.lineTo(19,y);c.stroke()
  box(c,22,y+2,9,2,0,'#846789')
 }
}
