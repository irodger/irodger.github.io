import {phase,roomTime,weatherAt,clock,query,seasons} from './room.js'
const W=1086,H=362,desk=244,stand=124,seat=535,floor=335
const clamp=n=>Math.max(0,Math.min(1,n)), mix=(a,b,t)=>a+(b-a)*clamp(t), ease=t=>clamp(t)**2*(3-2*clamp(t))
const duration=list=>list.reduce((s,[,d])=>s+d,0)
const go=[['rise',1.25],['toGuitar',1.55],['pickup',1.55],['carry',5.05],['sit',1.35]]
const back=[['up',1.35],['carryBack',5.05],['drop',1.55],['toDesk',1.55],['seat',1.25]]
const leave=[['close',2.2],['rise',1.25],['exit',4.25]]
const enter=[['enter',4.25],['seat',1.25],['open',1.6]]
const guitar=[...go,['play',12],...back]
const demos={guitar,leave,return:enter,tea:[['tea',4.1]]}
// Choreography follows real local time. The manual demo shortens only the performance.
function scene(seconds,t,demo,still){
 const requested=query.get('act')
 if(demo?.mode==='night')return still||demo.elapsed>=duration(leave)?['absent',0]:phase(leave,demo.elapsed)
 if(demo?.mode==='guitar')return still?['play',0]:phase(guitar,demo.elapsed)
 if(!demo){
  if(requested==='absent')return ['absent',0]
  if(Object.hasOwn(demos,requested)){
   const list=demos[requested]
   if(still)return [requested==='guitar'?'play':requested==='leave'?'absent':'code',0]
   const u=t%(duration(list)+3)
   return requested==='leave'&&u>=duration(list)?['absent',0]:phase(list,u)
  }
  if(seconds>=14400&&seconds<39600)return !still&&seconds<14400+duration(leave)?phase(leave,seconds-14400):['absent',0]
  if(!still&&seconds>=39600&&seconds<39600+duration(enter))return phase(enter,seconds-39600)
  if(seconds>=6300&&seconds<7200)return !still&&seconds<6300+duration(go)?phase(go,seconds-6300):['play',0]
  if(!still&&seconds>=7200&&seconds<7200+duration(back))return phase(back,seconds-7200)
 }
 const sip=(seconds+17)%83
 return !still&&sip>=0&&sip<4.1?['tea',sip/4.1]:['code',0]
}
const [studio,items,poses,walk,hound,logo]=await Promise.all(
 ['studio.png','props.png','poses.png','walk.png','hound.png','nefors.svg'].map(async file=>{
  const img=new Image();img.src=new URL('./references/room-v2-'+file,import.meta.url)
  await img.decode();return img
 })
)
export function roomV2({plate,roman,world,atlas,reduced}){
 const hero=document.querySelector('.room'),canvas=hero.querySelector('canvas'),c=canvas.getContext('2d');
 canvas.width=W;canvas.height=H;c.imageSmoothingEnabled=false;
 const select=document.querySelector('#seasonIcon').nextElementSibling;
 const seasonIcons=['M12 1V23M2 6L22 18M2 18L22 6','M12 23V10Q3 12 3 3Q12 2 12 10Q12 3 21 3Q21 12 12 10','M12 7a5 5 0 1 0 .1 0M12 1V5M12 19V23M1 12H5M19 12H23','M3 22L16 9M6 19Q1 5 21 3Q21 22 6 19'];
 const icon=document.querySelector('#seasonIcon');
 seasons.forEach((s,i)=>select.add(new Option(s,i)));
 let manual=false,chosen=-1;
 select.addEventListener('change',()=>{manual=true});
 const box=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(Math.floor(x),Math.floor(y),w,h)};
 function path(p){c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();}
 const shape=(p,fill)=>{path(p);c.fillStyle=fill;c.fill()};
 function light(x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');box(x-r,y-r,r*2,r*2,g);}
 const skyline=document.createElement('canvas');skyline.width=188;skyline.height=69;
 const skyLayer=skyline.getContext('2d');skyLayer.imageSmoothingEnabled=false;
 skyLayer.drawImage(world,592,153,79,111,0,0,94,69);
 skyLayer.drawImage(world,700,153,155,111,94,0,94,69);
 skyLayer.globalCompositeOperation='destination-in';
 const edge=skyLayer.createLinearGradient(0,0,0,69);edge.addColorStop(0,'transparent');edge.addColorStop(.28,'#fff');edge.addColorStop(1,'#fff');
 skyLayer.fillStyle=edge;skyLayer.fillRect(0,0,188,69);
 const leftPane=[[350,40],[438,40],[438,188],[393,188],[393,172],[382,163],[371,165],[359,172],[358,188],[350,188]];
 const rightPane=[[459,39],[556,39],[556,190],[459,190]];
 function outside(day,twilight,season,weather,t){
  for(const [j,p] of [leftPane,rightPane].entries()){
   c.save();path(p);c.clip();
   const g=c.createLinearGradient(0,38,0,187);
   g.addColorStop(0,day?(season===0?'#7295b9':season===2?'#487fc1':'#668fb7'):twilight?'#534274':'#131d45');
   g.addColorStop(1,day?(season===0?'#cfdeea':'#eec7b7'):twilight?'#dd8e78':'#314679');
   box(345,38,214,155,g);
   if(!day&&!twilight)for(let i=0;i<38;i++)box(350+(i*43)%207,42+(i*19)%72,1+(i%7===0),1,'#cabdfa8e');
   if(j===1&&weather!=='rain'&&!twilight){
    const y=day?(season===0?102:season===2?64:80):69,rad=day&&season===0?6:9;
    light(515,y,21,day?'#fff5b480':'#bfd9ff70');
    c.fillStyle=day?'#fff0c8':'#e0e0fc';c.beginPath();c.arc(515,y,rad,0,Math.PI*2);c.fill();
   }
   c.globalAlpha=day?.58:twilight?.77:.92;
   c.drawImage(skyline,j*94,0,94,69,j?461:350,122,94,69);
   c.globalAlpha=1;
   if(weather!=='clear')for(let i=0;i<46;i++){
    const snow=weather==='snow',x=348+(i*53+t*(snow?2+(i%3):16))%210,y=41+(i*17+t*(snow?10+(i%7):108))%147;
    if(snow&&day)box(x+1,y+1,2,2,'#597b9a80');
    box(x,y,snow?1+(i%3===0):1,snow?2:6,snow?'#e7f2ffdc':'#afd3ff75');
   }
   c.restore();
  }
 }

 const print=document.createElement('canvas');print.width=66;print.height=14
 print.getContext('2d').drawImage(logo,0,0,66,14)
 function poster(){
  box(169,29,148,62,'#110e2080');box(166,25,148,62,'#100d20')
  box(168,27,144,58,'#78415a');box(170,29,140,54,'#211634')
  c.drawImage(print,174,34,132,28)
  box(184,71,29,1,'#da8567');box(267,71,29,1,'#da8567')
  c.fillStyle='#ffce9c';c.textAlign='center';c.font='bold 10px sans-serif';c.fillText('G A M E S',240,75)
 }
 function shadow(x,y,r){c.fillStyle='#12091d99';c.beginPath();c.ellipse(x,y-1,r,3,0,0,2*Math.PI);c.fill()}
 function local(x,y,s,flip,fn){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(flip?-s:s,s);fn();c.restore()
 }
 // Project the generated lid about its hinge independently from the keyboard.
 function notebook(q,t){
  c.save();c.translate(171,208);c.scale(1.78,1.78)
  c.save();path([[0,-1],[44,-2],[56,4],[55,6],[9,7],[0,1]]);c.clip();c.drawImage(plate,-136,-138);c.restore()
  c.save()
  const a=q*1.78
  c.transform(1,0,-.32*Math.sin(a)+.14*(1-Math.cos(a)),Math.cos(a),0,0)
  path([[0,0],[-6,-33],[-5,-35],[37,-36],[39,-34],[45,-2],[44,0]])
  c.clip();c.drawImage(plate,-136,-138)
  if(q<.6){
   path([[-3,-32],[36,-33],[42,-5],[2,-4]]);c.clip()
   box(-6,-35,54,38,q>.26?'#130f26':'#192851')
   if(q<.26)for(let i=0;i<6;i++)box(2+i%3*2,-29+i*4,7+(i*7+(i===5?Math.floor(t*4):0))%20,1,i%3===0?'#cf94b8':'#7fa6cd')
  }
  c.restore()
  if(q>.89){
   shape([[0,-1],[44,-2],[56,4],[10,6]],'#35243e');shape([[1,-1],[44,-2],[54,3],[10,4]],'#67415c')
   shape([[22,1],[29,1],[31,2],[24,2]],'#ad7281')
  }
  c.restore()
 }
 function worklight(lit){
  c.drawImage(items,272,126,93,119,76,108,84,108)
  if(!lit)return
  c.save();c.globalCompositeOperation='screen'
  path([[120,154],[154,135],[242,222],[113,222]]);c.clip();light(151,159,102,'#ffc980ae');c.restore()
  shape([[121,154],[127,148],[151,137],[155,138],[148,144],[127,154]],'#ffdd94')
  c.save();c.globalCompositeOperation='screen';light(141,154,56,'#ffa85c66');c.restore()
 }
 function coffee(x,y,angle){
  c.save();c.translate(x,y);c.rotate(angle)
  c.drawImage(items,153,165,79,71,-23,-13,27,24);c.restore()
 }
 function seated(sip,reach,t){
  local(268,323,1.64,false,()=>{
   c.translate(-175,-130)
   // Back hand stays on the keys; only the nearer arm reaches for cup or lid.
   const arm=[[138,62],[156,62],[159,63],[167,63],[167,78],[165,79],[138,79]]
   c.save();c.beginPath();c.rect(118,0,118,132);c.moveTo(...arm[0]);for(const [x,y] of arm)c.lineTo(x,y)
   c.closePath();c.clip('evenodd');c.drawImage(roman,118,0,118,132,118,0,118,132);c.restore()
   const active=grip||reach
   c.save();c.translate(181,71);c.rotate(.175+(active?0:Math.sin(t*12)*.024));c.translate(-181,-71)
   path([[137,62],[161,62],[171,65],[176,71],[166,71],[164,67],[153,67],[148,76],[137,76]])
   c.clip();c.drawImage(roman,0,0);c.restore()
   // Fingertip targets, measured in stage coordinates. Move the elbow with the reach.
   const a=lid*1.78
   const x=mix(mix(229,cupX-2,grip),236+20*Math.sin(a)-9*(1-Math.cos(a)),reach)
   const y=mix(mix(215+(active?0:Math.sin(t*14)*1.6),cupY-4,grip),208-62*Math.cos(a),reach)
   const ex=181-7*grip*(1-sip)-5*reach,ey=71-10*sip-reach*17*(1-lid)
   const dx=ex-(175+(x-268)/1.64),dy=ey-(130+(y-323)/1.64)
   c.save();c.translate(ex,ey);c.rotate(Math.atan2(dy,dx)+.09)
   c.scale(Math.hypot(dx,dy)/32,1);c.translate(-181,-71)
   path([[148,72],[154,67],[164,67],[171,68],[183,68],[183,78],[164,80],[148,80]])
   c.clip();c.drawImage(roman,0,0);c.restore()
  })
 }
 let grip=0,cupX=0,cupY=0,lid=0

 // One acoustic, one set of contours, three grips.
 function acoustic(x,y,angle=0,pivot=157){
  c.save();c.translate(Math.round(x),Math.round(y));c.rotate(angle)
  c.scale(1.12,1.12);c.drawImage(items,35,114,65,138,-33,114-pivot,65,138);c.restore()
 }
 function resting(){shadow(86,332,29);acoustic(86,332,-.10,251)}
 function fox(name,p){
  let f=0
  if(name==='pickup')f=p*.36
  else if(name==='carry')f=.36+p*1.65
  else if(['sit','play','up'].includes(name))f=2
  else if(name==='carryBack')f=2-p*1.58
  else if(name==='drop')f=.42*(1-p)
  const returning=name==='carryBack'||name==='drop'
  const x=mix(568,670,ease((f-.44)/.64)),y=mix(270,342,ease((f-.44)/.32))
  let sprite=items,frame=[6,42,110,62],scale=.77,turn=false,angle=0
  if(f>0&&f<1.6){
   if(f<.21||f>1.31){frame=[131,21,115,79];scale=.78}
   else{
    sprite=hound;turn=!returning&&f>.3&&f<1.18
    if(f<.32||f>1.18){frame=[18,18,91,92];scale=.80}
    else if(f<.45||f>1.06){frame=[126,18,110,91];scale=.78}
    else if(f<.76){frame=[252,26,118,86];scale=.81;angle=returning?.38:0}
    else {frame=[[11,143,112,86],[135,143,105,86],[259,143,113,86],[135,143,105,86]][Math.floor((f-.76)*22)%4];scale=.79}
   }
  }
  if(f<.45||f>.76)shadow(x,y,33)
  local(x,y,scale,turn,()=>{
   c.rotate(angle);const [sx,sy,w,h]=frame
   c.drawImage(sprite,sx,sy,w,h,-w/2,-h,w,h)
  })
 }
 function step(x,y,right,distance,grip){
  // Anchor feet by travelled distance; register each frame on its own hip.
  const phase=distance/21.5,k=Math.floor(phase)%6
  const [hip,sole,belt]=[[72,114,70],[181,114,70],[292,114,70],[72,237,192],[185,237,192],[292,237,192]][k]
  const top=k<3?0:122,col=k%3*122
  local(x,y,1.78,right,()=>{
   const skew=((phase%1)-.5)*21.5/1.78/(sole-belt)
   if(!grip){
    c.drawImage(walk,col,top,122,belt-top,col-hip,top-sole,122,belt-top)
    c.transform(1,0,skew,1,skew*(sole-belt),0)
    c.drawImage(walk,col,belt,122,sole-belt,col-hip,belt-sole,122,sole-belt)
   }
   else{
    c.save();c.transform(1,0,skew,1,skew*(sole-belt),0);path([[-16,-47],[16,-47],[16,-34],[38,0],[-38,0],[-16,-34]]);c.clip()
    c.drawImage(walk,col,belt,122,sole-belt,col-hip,belt-sole,122,sole-belt);c.restore()
    c.drawImage(poses,155,2,63,76,-37,belt-sole-73,63,76)
    c.drawImage(poses,196,76,17,13,4,belt-sole+1,17,13)
   }
  })
  if(grip){
   const dir=right?1:-1
   acoustic(x+dir*42.7,y-119,dir*.055)
   local(x,y,1.78,right,()=>c.drawImage(poses,162,45,13,13,-30,-74,13,13))
  }
 }
 function turning(x,y,p){
  const right=p>=.5,dx=mix(-43,43,ease(p))
  local(x,y,1.78,right,()=>c.drawImage(poses,156,2,63,121,-36,-119,63,121))
  acoustic(x+dx,y-120,right?.05:-.05)
  local(x+dx,y-120,1.78,right,()=>c.drawImage(poses,162,45,13,13,-6,-7,13,13))
 }
 function pickup(p,returning){
  shadow(stand,floor,31)
  if(p>.55){turning(stand,floor,returning?0:(p-.55)/.45);return}
  if(p<.19){
   resting()
   local(stand,floor,1.64,false,()=>c.drawImage(roman,148,136,59,126,-30,-126,59,126))
   return
  }
  const q=ease((p-.27)/.27)
  local(stand,floor,1.78,false,()=>c.drawImage(poses,274,10,69,113,-40,-111,69,113))
  acoustic(mix(75,81,q),mix(232,216,q),mix(-.10,-.055,q))
  local(stand,floor,1.78,false,()=>c.drawImage(poses,276,60,17,11,-38,-61,17,11))
 }
 function musician(t,q,returning){
  const x=seat,y=floor
  if(q<.18){turning(x,y,returning?q/.18:1);return}
  if(q<.62){
   local(x,y,1.71,false,()=>c.drawImage(poses,29,133,78,116,-29,-113,78,116))
   const a=ease((q-.18)/.44)
   acoustic(x+58,y-104,mix(.07,1.27,a),mix(166,134,a))
   local(x,y,1.71,false,()=>c.drawImage(poses,86,184,18,15,28,-62,18,15))
   return
  }
  const down=ease((q-.62)/.38),x0=x-3,y0=y-3
  const strum=(Math.sin(t*10)+.22*Math.sin(t*20))*(Math.cos(t*1.7)>.91?.28:1)
  local(x0,y0,1.61,false,()=>c.drawImage(poses,136,133,96,115,-37,-112,96,115))
  acoustic(x0-8,y0-77,1.27+.014*Math.sin(t*3)*down,200)
  local(x0,y0,1.61,false,()=>{
   c.translate(-25,-51);c.rotate(.27*strum*down);c.translate(25,51)
   path([[-34,-55],[-23,-59],[-11,-54],[-5,-54],[4,-50],[6,-43],[-4,-39],[-20,-41],[-33,-45]])
   c.clip();c.drawImage(poses,-173,-245)
  })
  local(x0,y0,1.61,false,()=>{
   const chord=(Math.floor(t/2.2)%3)*-2
   c.drawImage(poses,212,176,17,17,39+chord,-69-chord*.25,17,17)
  })
 }
 function actor(name,p,t,sip,reach){
  const rising=name==='rise'?p:name==='seat'?1-p:null
  const atDesk=['code','tea','close','open'].includes(name)||rising!==null&&rising<.18
  if(!['pickup','carry','sit','play','up','carryBack','drop'].includes(name))resting()
  const chair=289+54*(atDesk?0:rising===null?1:ease((rising-.18)/.72))
  shadow(chair,323,45)
  if(atDesk){seated(sip,reach,t);return}
  local(chair,323,1.64,false,()=>c.drawImage(roman,0,0,118,132,-59,-130,118,132))
  if(name==='absent')return
  if(rising!==null){
   shadow(desk,323+12*ease((rising-.18)/.8),29)
   if(rising<.47)local(desk,323,1.64,false,()=>c.drawImage(roman,0,132,118,132,-65,-129,118,132))
   else if(rising<.77)local(desk,326,1.75,false,()=>c.drawImage(poses,274,10,69,113,-40,-111,69,113))
   else local(desk,floor,1.64,false,()=>c.drawImage(roman,148,136,59,126,-30,-126,59,126))
   return
  }
  if(name==='pickup'||name==='drop'){pickup(name==='drop'?1-p:p,name==='drop');return}
  if(name==='play'||name==='sit'||name==='up'){musician(t,name==='play'?1:name==='sit'?p:1-p,name==='up');return}
  const routes={toGuitar:[desk,stand],carry:[stand,seat],carryBack:[seat,stand],toDesk:[stand,desk],exit:[desk,-99],enter:[-99,desk]}
  if(routes[name]){
   const [a,b]=routes[name],x=mix(a,b,p)
   shadow(x,floor,27)
   step(x,floor,b>a,Math.abs(b-a)*p,name==='carry'||name==='carryBack')
  }
 }

 function holiday(season,month,date){
  if(season===0){
   c.drawImage(atlas,1366,271,111,148,711,178,98,131)
   c.drawImage(atlas,1541,325,57,51,736,285,38,35)
  }
  if(season===3&&((month===10&&date>=20)||(month===11&&date<=2)||manual))c.drawImage(atlas,1480,319,56,55,731,282,38,37)
 }
 return (t,demo)=>{
  const now=new Date(),parts=Object.fromEntries(clock.formatToParts(now).map(({type,value})=>[type,+value]));
  let {hour,minute,seconds}=roomTime(parts,now);
  const month=+query.get('month')||parts.month,dayDate=+query.get('day')||parts.day;
  if(!manual)select.value=String(Math.floor(month%12/3));
  const season=+select.value;
  if(chosen!==season){icon.innerHTML='<path fill="none" stroke="currentColor" stroke-width="2" d="'+seasonIcons[season]+'"/>';chosen=season;}
  if(demo?.mode==='day'){hour=14;minute=0;seconds=14*3600;}
  if(demo?.mode==='night'){hour=4;minute=0;seconds=4*3600+demo.elapsed;}
  if(demo?.mode==='guitar'){hour=1;minute=45;seconds=105*60+demo.elapsed;}

  const [name,p]=scene(seconds,t,demo,reduced.matches)
  const hr=hour+minute/60,[rise,set]=[[9,16.3],[6,20.1],[4.5,22.3],[7.5,18.75]][season];
  const day=hr>=rise&&hr<set, twilight=!day&&demo?.mode!=='night'&&(Math.abs(hr-rise)<.8||Math.abs(hr-set)<.8);
  const weather=weatherAt({...parts,month,day:dayDate},hour,minute,season);

  const ending=name==='close'||name==='open'
  const closed=name==='absent'||name==='enter'||name==='exit'||name==='rise'&&(demo?.mode==='night'||query.get('act')==='leave'||!demo&&hour===4)||name==='seat'&&(query.get('act')==='return'||!demo&&hour===11&&minute===0&&seconds<39600+duration(enter))
  const shut=ending?(name==='close'?p:1-p):closed?1:0
  lid=ease((shut-.22)/.48)
  const lamp=!day&&shut<.84
  const reach=ending?ease(shut/.22)*ease((.84-shut)/.15):0
  const sip=name==='tea'?ease((Math.min(p,1-p)-.13)/.30):0
  grip=name==='tea'?ease(Math.min(p,1-p)/.13):0
  cupX=203+57*sip
  cupY=217-37*Math.sin(sip*1.46)
  Object.assign(hero.dataset,{state:name,weather,light:day?'day':twilight?'twilight':'night',deskLight:lamp?'on':'off',test:demo?.mode||'auto',lid:lid===1?'closed':lid===0?'open':'moving'})
  c.imageSmoothingEnabled=false;c.clearRect(0,0,W,H)
  c.drawImage(studio,0,0,W,H)
  outside(day,twilight,season,weather,t);poster();holiday(season,month,dayDate)
  worklight(lamp);notebook(lid,t)
  coffee(cupX,cupY,sip*.28)
  c.save();c.globalCompositeOperation='screen'
  light(693,267,106,'rgba(255,87,20,'+(.35+.07*Math.sin(t*8))+')')
  const fx=[943,992,1045,1097][Math.floor(t*8)%4]
  c.drawImage(atlas,fx,282,42,58,669,224,43,59);c.restore()
  fox(name,p);actor(name,p,t,sip,reach)
  c.save()
  if(day){
   c.globalCompositeOperation='screen';light(442,179,446,season===0?'#adcfff79':'#f9d38977');light(156,202,267,season===0?'#86accc40':'#fdc58b47')
  }else if(!lamp)box(0,0,W,H,'#0a0c235e')
  c.restore()
 }
}
