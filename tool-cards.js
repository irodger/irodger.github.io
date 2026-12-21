const translate=(value)=>globalThis.portfolioLocale?.translate(value)??value
const clamp=n=>Math.max(0,Math.min(1,n))
const tween=n=>{n=clamp(n);return n*n*(3-2*n)}
function text(c,value,x,y,color,size=10,mono=false){
 c.font=(mono?'600 '+size+'px ui-monospace,monospace':'600 '+size+'px system-ui,sans-serif')
 c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle=color;c.fillText(value,x,y)
}
function tick(c,x,y,color){
 c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+4,y+4);c.lineTo(x+11,y-4);c.stroke()
}
function badge(c,icon){
 c.clearRect(0,0,44,44);c.fillStyle='#504067';c.fillRect(4,4,36,36);c.fillStyle='#20182c';c.fillRect(6,6,32,32)
 text(c,icon,11,28,'#f1cb9c',15,true)
}
export const drawOmniBadge=c=>badge(c,'••')
export const drawSvgBadge=c=>badge(c,'<>')

function monitor(rect,x,y,codeColor,t,active){
 rect(x,y,58,40,'#130f21');rect(x+3,y+3,52,32,'#597b9b');rect(x+6,y+6,46,26,'#242b48')
 for(let j=0;j<4;j++)rect(x+10+(j%2)*4,y+10+j*5,10+Math.round((active?t*17+j*11:j*13)%24),2,codeColor)
 rect(x+26,y+40,7,5,'#262037');rect(x+19,y+45,21,3,'#49394f')
}
function operator(rect,x,y,shirt,hair){
 rect(x-12,y+15,29,27,'#262036');rect(x-9,y+8,26,27,shirt);rect(x-8,y+9,24,7,'#ad778360')
 rect(x-7,y-14,22,22,'#ae826b');rect(x-10,y-17,25,11,hair);rect(x-10,y-8,7,9,hair)
 rect(x+15,y+9,8,7,'#bd8a75');rect(x+18,y+13,11,5,'#bd8a75')
 rect(x-12,y+35,23,4,'#1b1429');rect(x-8,y+39,5,7,'#1b1429')
}
export function drawOmni({c,rect,shine,t,p}){
 rect(0,0,362,195,'#211830');rect(0,128,362,67,'#32273c')
 for(let x=0;x<362;x+=24)rect(x,135,1,60,'#4d3956')
 for(let y=134;y<195;y+=15)rect(0,y,362,1,'#4a3552')
 rect(109,16,146,39,'#17192e');rect(114,21,136,28,'#38294d')
 text(c,'OMNI PIXEL AGENTS',126,39,'#e4b7f4',12,true)
 shine(103,97,62,.27,'91,165,227');shine(256,97,62,.23,'176,123,238')
 for(const left of [46,204]){
  rect(left,119,111,12,'#8a5e64');rect(left,129,111,6,'#513a56')
  rect(left+8,135,8,24,'#553c59');rect(left+94,135,8,24,'#4d3755')
 }
 monitor(rect,78,71,'#95dff4',t,p<.49);monitor(rect,236,71,'#d7a9ef',t,p>.49)
 operator(rect,77,122,'#6b577f','#b1735e');operator(rect,234,122,'#615985','#513f65')
 if(p>0&&p<.80){
  const u=tween((p-.13)/.59),x=129+104*u,y=86-38*Math.sin(Math.PI*u)
  for(let i=0;i<5;i++)rect(x-i*6,y+8,3,2,'#be9cd5')
  rect(x,y,17,13,'#231830');rect(x+2,y,13,11,'#ffdea6')
  rect(x+5,y+3,7,1,'#9b6679');rect(x+5,y+6,6,1,'#9b6679')
 }
 if(p>.73){
  rect(273,52,22,18,'#3a354c');tick(c,279,61,'#94e1bd')
 }
}
function gradientIcon(c,x,y,colors){
 const g=c.createLinearGradient(x,y,x+56,y+42)
 g.addColorStop(0,colors[0]);g.addColorStop(1,colors[1]);c.fillStyle=g
 c.beginPath();c.roundRect(x,y,49,42,7);c.fill()
}
export function drawSvg({c,rect,shine,p}){
 rect(0,0,362,195,'#171826')
 shine(179,87,164,.27,'104,117,193')
 rect(34,24,294,139,'#282337')
 rect(34,24,294,20,'#40334d')
 for(let i=0;i<3;i++)rect(43+i*8,32,4,4,['#e9988c','#dcba88','#94c6b8'][i])
 text(c,'FIGMA → SVG',73,37,'#e3bedf',10,true)
 rect(44,55,96,98,'#211c30');rect(147,55,171,98,'#201e33')
 text(c,translate('ПЛАГИН'),55,72,'#b3a5cc',9,true)
 const applied=p>.60
 text(c,'#paint0',55,98,'#e4b38e',12,true)
 text(c,applied?'#paint1':'#paint0',55,120,applied?'#8fdfba':'#e4b38e',12,true)
 if(p>.19&&p<=.60){
  const w=Math.round(67*clamp((p-.19)/.41))
  rect(55,134,67,3,'#413351');rect(55,134,w,3,'#8fdfba')
 }
 if(applied)tick(c,55,136,'#8fdfba')
 for(const x of [167,244]){
  rect(x-5,76,59,56,'#332c49')
  gradientIcon(c,x,82,x===244&&applied?['#73d8cb','#4961bb']:['#f5c188','#bc648e'])
 }
 text(c,translate(applied?'ДВА ГРАДИЕНТА':'КОНФЛИКТ ID'),164,147,applied?'#8fdfba':'#e4b38e',10,true)
}
