const translate=(value)=>globalThis.portfolioLocale?.translate(value)??value
const lines=['Ну и шрифт','у тебя.']
const font='400 29px "Comic Nefors"'
export const fontSpecimen={status:'loading'}
document.fonts.load(font,lines.join(' ')).then(
 faces=>{fontSpecimen.status=faces.length?'ready':'error'},
 ()=>{fontSpecimen.status='error'}
)
const letterCount=lines.join('').replaceAll(' ','').length
function shape(c,points,fill){
 c.beginPath()
 points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
 c.closePath()
 c.fillStyle=fill;c.fill()
}
export function drawFontScene({c,rect,shine,p}){
 rect(0,0,362,195,'#221831')
 for(let y=18;y<195;y+=23){rect(0,y,362,2,'#2d2040');rect((y*29)%200,y+5,125,1,'#362543')}
 shine(187,79,156,.18,'218,148,104')
 shape(c,[[55,34],[269,25],[326,156],[79,176]],'#151021')
 shape(c,[[47,26],[255,18],[313,149],[70,166]],'#8f6576')
 shape(c,[[51,29],[253,22],[308,145],[73,162]],'#d6a685')
 shape(c,[[55,35],[261,31],[297,138],[77,155]],'#e9c9a0')
 for(const [x,y,w] of [[81,45,33],[237,46,22],[87,132,27],[243,130,25]])rect(x,y,w,1,'#bd8e83')
 c.lineWidth=2.2;c.strokeStyle='#352135'
 c.beginPath();c.moveTo(117,51);c.bezierCurveTo(101,52,94,58,95,71)
 c.lineTo(99,101);c.quadraticCurveTo(103,115,124,115);c.lineTo(133,115)
 c.lineTo(121,132);c.lineTo(151,115);c.lineTo(238,115)
 c.quadraticCurveTo(264,113,266,97);c.lineTo(265,68)
 c.quadraticCurveTo(265,47,238,47);c.closePath()
 c.fillStyle='#fff0ce';c.fill();c.stroke()
 shape(c,[[282,137],[326,103],[332,110],[287,145]],'#1b1528')
 shape(c,[[287,137],[324,109],[327,112],[290,141]],'#986470')
 shape(c,[[279,146],[282,137],[291,144]],'#291e2e')
 rect(28,114,11,26,'#382a4a');rect(29,109,9,7,'#6d4965')
 rect(30,124,7,9,'#b17f79');rect(32,125,3,7,'#e1ac79')
 if(fontSpecimen.status==='error'&&p>0){
  c.font='12px system-ui';c.fillStyle='#34213b';c.textAlign='center'
  c.fillText(translate('Шрифт не загрузился'),181,83);return
 }
 if(!p||fontSpecimen.status!=='ready')return
 c.font=font;c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#302033'
 const amount=Math.max(0,Math.min(1,(p-.055)/.88))*letterCount
 let letter=0
 lines.forEach((line,i)=>{
  const width=c.measureText(line).width,scale=Math.min(1,151/width)
  c.save();c.translate(181,0);c.scale(scale,1)
  const base=-width/2,y=77+i*26
  for(let n=0;n<line.length;n++){
   const character=line[n]
   if(character===' ')continue
   const x=base+c.measureText(line.slice(0,n)).width
   const progress=Math.min(1,amount-letter++)
   if(progress<=0)continue
   if(progress<1){
    const w=c.measureText(character).width
    c.save();c.beginPath();c.moveTo(x-3,y-36);c.lineTo(x-3+(w+8)*progress,y-36)
    c.lineTo(x-6+(w+8)*progress,y+7);c.lineTo(x-3,y+7);c.closePath();c.clip()
    c.fillText(character,x,y);c.restore()
   }else c.fillText(character,x,y)
  }
  c.restore()
 })
}
export function drawFontBadge(c){
 c.clearRect(0,0,44,44)
 shape(c,[[4,8],[39,8],[42,13],[42,31],[36,36],[23,36],[14,42],[15,36],[6,36],[2,32],[2,12]],'#f1cc9a')
 if(fontSpecimen.status!=='ready')return
 c.font='400 27px "Comic Nefors"';c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#312037'
 c.fillText('Ы',22,33)
}
