import {makeRoomArt} from './room-art.js'
const query = new URLSearchParams(location.search)
const clock = new Intl.DateTimeFormat('en-GB',{timeZone:query.get('tz')||'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
const seasons = ['Зима','Весна','Лето','Осень']
const select = document.querySelector('select')
const icon = document.querySelector('#seasonIcon')
const walk = [[18,39,50,128],[85,39,50,128],[142,40,47,128],[188,39,56,128],[245,39,58,128],[306,39,56,128]]
const stand = walk[0]
const acts = {
 guitar:[['rise',.5],['toGuitar',2],['pickup',.5],['carry',4],['sit',.5],['play',14],['up',.5],['carryBack',4],['drop',.5],['toDesk',2],['seat',.5]],
 tea:[['tea',3.5]],
 phone:[['rise',.5],['stroll',3],['phone',6],['back',3],['seat',.5]],
 leave:[['rise',.5],['exit',7],['absent',4]],
 return:[['enter',7],['seat',.5]]
}
function phase(list,t){
 for(const [name,d] of list){
  if(t<d)return [name,t/d]
  t-=d
 }
 return ['code',0]
}
const guitarStart=[...acts.guitar.slice(0,5)]
const guitarEnd=acts.guitar.slice(6)
const duration=list=>list.reduce((sum,[,seconds])=>sum+seconds,0)
const playStart=105*60, playEnd=120*60
const teaPeriod=83
function roomTime(parts,now){
 const hour=query.has('hour')?+query.get('hour'):parts.hour
 const minute=query.has('minute')?+query.get('minute'):parts.minute
 const second=query.has('second')?+query.get('second'):parts.second+now.getMilliseconds()/1000
 return {hour,minute,seconds:3600*hour+60*minute+second}
}
function activity(seconds,t,reduced){
 const forced=query.get('act')
 if(forced==='absent')return ['absent',0]
 if(acts[forced]){
  if(reduced)return [forced==='guitar'?'play':forced==='tea'?'tea':'code',0]
  const list=acts[forced]
  return phase(list,t%(duration(list)+2))
 }
 if(seconds>=4*3600&&seconds<11*3600){
  if(!reduced&&seconds<4*3600+7.5)return phase(acts.leave,seconds-4*3600)
  return ['absent',0]
 }
 if(!reduced&&seconds>=11*3600&&seconds<11*3600+7.5)return phase(acts.return,seconds-11*3600)
 if(seconds>=playStart&&seconds<playEnd){
  if(!reduced&&seconds<playStart+duration(guitarStart))return phase(guitarStart,seconds-playStart)
  return ['play',0]
 }
 if(!reduced&&seconds>=playEnd&&seconds<playEnd+duration(guitarEnd))return phase(guitarEnd,seconds-playEnd)
 const teaOffset=(t+teaPeriod-6)%teaPeriod
 if(!reduced&&t>=6&&teaOffset<duration(acts.tea))return phase(acts.tea,teaOffset)
 return ['code',0]
}
function weatherAt(parts,hour,minute,season){
 const manual=query.get('weather')
 if(['clear','rain','snow'].includes(manual))return manual
 if(season===0)return 'snow'
 if(season!==3)return 'clear'
 // A stable 45-minute shower on some autumn days, not a reroll per visitor.
 const seed=parts.year*372+parts.month*31+parts.day
 const mixed=Math.imul(seed ^ (seed>>>16),0x45d9f3b)
 const n=(Math.imul(mixed ^ (mixed>>>16),0x45d9f3b) ^ (mixed>>>11))>>>0
 const start=7*60+((n>>>9)%11)*60+((n>>>21)%4)*15
 const time=hour*60+minute
 return n%5<2&&time>=start&&time<start+45?'rain':'clear'
}

export function room(atlas,world,reducedMotion,{fox,guitar}){
 const hero=document.querySelector('.room')
 const {fx,deskDay,worktop,drawGuitar,playHands}=makeRoomArt(atlas,guitar)
 const c=document.querySelector('canvas').getContext('2d')
 c.imageSmoothingEnabled=false
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  box(x-r,y-r,r*2,r*2,g)
 }
 function sprite([x,y,w,h],cx,bottom,height=h,flip=false,source=atlas){
  const width=Math.round(w*height/h)
  c.save();c.translate(Math.round(cx),Math.round(bottom));if(flip)c.scale(-1,1)
  c.drawImage(source,x,y,w,h,-Math.round(width/2),-Math.round(height),width,Math.round(height));c.restore()
 }
 function polygon(points,draw){
  c.save();c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  c.closePath();c.clip();draw();c.restore()
 }
 let lastSeason,lastMonth,manualSeason=false
 select.onchange=()=>{manualSeason=true}
 function sky(hour,season,t,weather,day,twilight){
  c.save();c.beginPath();c.rect(307,32,51,121);c.rect(372,26,105,132);c.clip();
  if(day||twilight){
   const g=c.createLinearGradient(0,20,0,159);
   const colors=twilight?['#513680','#ff9563']:[['#95b3cf','#e0e6ea'],['#6cb5eb','#ffd6de'],['#4885dd','#ffe4a6'],['#7dabd8','#ffe2c4']][season];
   g.addColorStop(0,colors[0]);g.addColorStop(1,colors[1]);
   const city=[[305,20],[480,20],[480,96],[469,96],[469,88],[450,88],[450,103],[439,103],[439,112],[409,112],[409,100],[396,100],[396,115],[355,115],[355,88],[305,88]];
   polygon(city,()=>{
    box(305,20,175,100,g);
    const winter=season===0, x=season===2?410:422, y=winter?78:season===2?41:55, radius=winter?7:season===2?12:10;
    if(day&&weather!=='rain'){
     glow(x,y,winter?19:27,winter?'#fff5de7a':'#ffe6a5a9');
     c.fillStyle=winter?'#fff9e0':'#fff4c2';c.beginPath();c.arc(x,y,radius,0,2*Math.PI);c.fill();
    }
   });
   box(305,20,180,140,day?'#b4d4ff35':'#ffa77033');
  }else glow(421,56,25,'rgba(155,191,255,'+(.25+.12*Math.sin(t))+')');
  if(weather!=='clear')for(let i=0;i<65;i++){
   const snow=weather==='snow',x=305+(i*113+Math.sin(i+t)*3)%174,y=22+(i*29+t*(snow?10+i%13:114))%139;
   if(snow&&day)box(x+1,y+1,2,2,'#7494b08a');
   box(x,y,snow?1+i%2:1,snow?2:6,snow?'#ffffffd2':'#b4d7ff70');
  }
  c.restore();
 }
 function fire(t){
  const k=Math.floor(t*9)%4
  glow(616,191,76,'rgba(255,88,10,'+(.25+.09*Math.sin(t*9))+')')
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.55
  sprite([[943,282,42,58],[992,282,42,58],[1045,282,42,58],[1097,282,42,58]][k],616,207,54)
  c.restore()
  for(let i=0;i<6;i++)box(604+i*5+Math.sin(t+i)*4,204-(t*25+i*21)%48,1,2,'#ffb345')
 }
 function dog(t){
  const u=t%54
  const moving=(u>=25&&u<31)||(u>=40&&u<46)
  const x=u<25?390:u<31?390+(u-25)*25:u<40?540:u<46?540-(u-40)*25:390
  const sleeping=u<22||u>49
  const step=Math.floor((u%1)*4)
  const frame=sleeping?0:moving?[3,4,5,4][step]:1
  c.save()
  c.translate(Math.round(x),239)
  if(u>=31&&u<48)c.scale(-1,1)
  c.imageSmoothingEnabled=false
  c.drawImage(fox,frame%3*98,Math.floor(frame/3)*68,98,68,-49,-68,98,68)
  c.restore()
 }
 function coder(t,drinking,p){
  const sipping=drinking&&p>.12&&p<.9
  // Use poses from the same Roman atlas as standing, walking and guitar.
  if(sipping){
   c.save();c.translate(237,241);c.scale(-1,1)
   polygon([[-44,-121],[32,-121],[43,-68],[45,-53],[21,-50],[44,-27],[45,0],[-45,0]],()=>c.drawImage(atlas,267,566,103,133,-49,-123,98,123))
   c.restore()
  }else{
   c.save();c.translate(233,241);c.scale(-1,1)
   c.scale(1.12,1.15)
   polygon([[-43,-104],[6,-104],[21,-95],[24,-76],[21,-65],[27,-51],[39,-46],[39,-42],[19,-39],[19,-24],[33,-10],[34,0],[-43,0]],()=>c.drawImage(atlas,491,61,83,115,-43,-106,91,106))
   c.restore()
   if(!drinking&&Math.floor(t*5)%4!==0)box(181,150,4,1,'#da9a7e')
  }
  glow(174,142,34,'rgba(112,146,255,'+(.11+.06*Math.sin(t*4))+')')
 }
 function actor(name,p,t){
  const route={toGuitar:[235,90],carry:[90,498],carryBack:[498,90],toDesk:[90,235],stroll:[235,458],back:[458,235],exit:[235,831],enter:[831,235]}
  const held=['carry','sit','play','up','carryBack'].includes(name)||(name==='pickup'&&p>.48)||(name==='drop'&&p<.52)
  if(!held)drawGuitar(c,87,215,1.26,-.06)
  if(name==='absent')return
  if(name==='code'||name==='tea'||(name==='rise'&&p<.28)||(name==='seat'&&p>.72)){coder(t,name==='tea',p);return}
  let x=235,y=243,frame=stand,h=132,left=true
  if(route[name]){
   const [a,b]=route[name];x=a+(b-a)*p;left=a>b
   frame=walk[1+Math.floor(p*Math.abs(b-a)/15)%5]
  }
  if(name==='pickup'||name==='drop'){x=90;h-=8*Math.sin(Math.PI*p)}
  if(name==='phone'){x=458;frame=[753,43,62,126]}
  if(name==='rise'||name==='seat'){
   const upright=name==='rise'?Math.max(0,(p-.28)/.72):Math.max(0,1-p/.72)
   h=116+Math.round(16*upright)
  }
  if(['sit','up','play'].includes(name)){
   x=498
   const seated=name==='play'?1:name==='sit'?p:1-p
   y=243
   if(seated>.45){
    frame=[1532,60,91,130];h=131
    if(!reducedMotion.matches&&t%14<8)for(let i=0;i<2;i++){
     c.fillStyle='#e2baff';c.font='bold 17px sans-serif'
     c.fillText('♫',432+i*16+Math.sin(t+i)*6,160-(t*25+i*22)%66)
    }
   }
  }
  c.fillStyle='#10091bb5';c.beginPath();c.ellipse(Math.round(x),244,frame[0]===1532?27:18,2.1,0,0,2*Math.PI);c.fill();
  if(frame[0]===1532){
   sprite(frame,x,y,h,false,fx)
   drawGuitar(c,x-14,y-55,.84,1.02)
   playHands(c,x,y,h,reducedMotion.matches?0:t)
  }else if(held){
   sprite(frame,x,y,h,left)
   const lift=name==='pickup'?(p-.48)/.52:name==='drop'?(.52-p)/.52:1
   drawGuitar(c,x+(left?-11:13),y-21-19*Math.max(0,lift),1.02,left?-.22:.22)
  }else sprite(frame,x,y,h,left)
 }
 return (t,demo)=>{
  const now=new Date()
  const parts=Object.fromEntries(clock.formatToParts(now).map(({type,value})=>[type,+value]))
  let {hour,minute,seconds}=roomTime(parts,now)
  if(demo?.lighting==='day'){hour=14;minute=0;seconds=14*3600}
  if(demo?.lighting==='evening'){hour=23;minute=0;seconds=23*3600}
  if(demo?.mode==='night'){hour=4;minute=0;seconds=4*3600+demo.elapsed}
  if(demo?.mode==='guitar'&&!demo?.lighting){hour=1;minute=45;seconds=playStart+demo.elapsed}
  const month=+query.get('month')||parts.month
  const day=+query.get('day')||parts.day
  if(!select.options.length){
   seasons.forEach((s,i)=>select.add(new Option(s,i)))
   }
  if(!manualSeason&&month!==lastMonth){
   select.value=Math.floor(month%12/3)
   lastMonth=month
  }
  const season=+select.value
  if(lastSeason!==season){
   icon.innerHTML='<path fill="none" stroke="currentColor" stroke-width="2" d="'+['M12 1V23M2 6L22 18M2 18L22 6M8 3L12 7L16 3M8 21L12 17L16 21','M12 22V10Q3 12 3 3Q12 2 12 10Q12 3 21 3Q21 12 12 12','M12 7a5 5 0 1 0 .1 0M12 1V5M12 19V23M1 12H5M19 12H23M4 4L7 7M17 17L20 20M4 20L7 17M17 7L20 4','M3 22L16 9M6 19Q1 5 21 3Q21 22 6 19'][season]+'"/>'
   lastSeason=season
  }
  const reduced=reducedMotion.matches
  const [name,p]=demo?.mode==='guitar'?(reduced?['play',0]:phase(acts.guitar,demo.elapsed))
   :demo?.mode==='night'?(reduced?['absent',0]:demo.elapsed<7.5?phase(acts.leave,demo.elapsed):['absent',0])
   :demo?.lighting?['code',0]:activity(seconds,t,reduced)
  const weather=weatherAt({...parts,month,day},hour,minute,season)
  const lightTime=hour+minute/60,[sunrise,sunset]=[[9,16.3],[6,20.1],[4.5,22.3],[7.5,18.75]][season]
  const daylight=lightTime>=sunrise&&lightTime<sunset
  const twilight=demo?.mode!=='night'&&!daylight&&(Math.abs(lightTime-sunrise)<.8||Math.abs(lightTime-sunset)<.8)
  hero.dataset.state=name
  hero.dataset.weather=weather
  hero.dataset.light=daylight?'day':twilight?'twilight':'night'
  const off=name==='absent'||name==='enter'||(name==='exit'&&p>=.16)
  hero.dataset.deskLight=off||daylight?'off':'on'
  hero.dataset.test=demo?.mode||demo?.lighting||'auto'
  box(0,0,790,246,'#140c25')
  c.save();if(off)c.filter='brightness(42%) saturate(55%)'
  if(daylight)c.drawImage(deskDay,0,0)
  else c.drawImage(atlas,12,262,274,246,0,0,274,246)
  if(off){
   // Continue the lit plaster below the lamp across the open screen.
   const wall=c.createLinearGradient(150,129,212,162)
   wall.addColorStop(0,'#ffb349');wall.addColorStop(1,'#ae533c')
   polygon([[146,122],[202,122],[212,165],[156,165]],()=>box(145,121,68,45,wall))
   box(155,163,58,4,'#0c0b21');box(159,162,50,1,'#64527b')
   box(163,104,20,3,'#201429')
  }else{
   glow(174,142,38,'rgba(120,156,255,'+(.18+.1*Math.sin(t*4))+')')
   box(170+Math.floor(t*4)%12,153,2,2,'#e3cdff')
  }
  c.restore()
  worktop(c,t,name==='tea'&&p>.12&&p<.9,off,daylight)
  c.drawImage(world,540,0,655,392,274,0,411,246)
  c.drawImage(atlas,785,262,108,246,685,0,108,246)
  // Extend radiator and rug behind the independent dog sprite.
  c.drawImage(world,655,286,169,16,346,180,106,32)
  
  box(346,211,106,7,'#170f25')
  c.drawImage(world,618,366,213,18,324,217,134,18)
  c.drawImage(world,619,366,43,16,324,207,25,11)
  
  c.drawImage(world,619,366,41,12,324,204,23,13)
  // Cover the original chair edge with the continuation of the desk wall.
  c.drawImage(atlas,286,384,30,123,274,122,19,124)
  c.drawImage(world,578,192,9,147,293,121,6,92)
  if(hero.dataset.light==='day'){
   const ray=c.createRadialGradient(401,123,12,401,123,345)
   ray.addColorStop(0,'#ffedbe73');ray.addColorStop(.58,'#ecd9ed25');ray.addColorStop(1,'#ecd9ed00')
   c.save();c.globalCompositeOperation='screen';box(0,0,790,246,ray);c.restore()
  }else if(off){
   box(0,0,790,246,'#100d2b63')
  }
  sky(hour,season,t,weather,daylight,twilight)
  fire(t)
  if(season===0){
   sprite([1366,271,111,148],721,237,197)
   sprite([1541,325,57,51],687,242,44)
   for(let i=0;i<6;i++)glow(693+i*8,145+Math.sin(i*3)*46,11,'rgba(255,174,42,'+(.5+.4*Math.sin(i+t*2))+')')
  }
  if(season===3&&(manualSeason||(month===10&&day>=20)||(month===11&&day<=2)))sprite([1480,319,56,55],666,232,44)
  if(name!=='code'&&name!=='tea'&&!(name==='rise'&&p<.28)&&!(name==='seat'&&p>.72)){
   c.save();c.translate(-66,0);c.scale(.628,.628)
   polygon([[485,321],[518,223],[528,216],[565,216],[575,227],[550,337],[527,352],[550,364],[548,381],[441,381],[442,369],[480,357]],()=>c.drawImage(world,0,0))
   c.restore()
  }
  c.save()
  if(off)c.filter='brightness(59%) saturate(78%)'
  actor(name,p,t);dog(t)
  c.restore()
 }
}
export {acts,activity,phase,roomTime,weatherAt,clock,query,seasons}
