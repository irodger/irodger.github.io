import {phase,roomTime,weatherAt,clock,query,seasons} from './room.js'
const W=1086,H=362,desk=244,stand=154,seat=558,floor=335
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
const [studio,items,poses,hound,logo,performance,workstation,deskArt,seatAction,beanbag]=await Promise.all(
 ['studio.png','props.png','poses.png','hound.png','nefors.svg','roman-performance.png','workstation.png','desk-actions.png','roman-seat.png','beanbag.png'].map(async file=>{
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
 // The concept drawing has a second plant baked into its lower left pane.
 skyLayer.drawImage(world,594,156,78,64,0,0,94,69);
 skyLayer.drawImage(world,700,132,155,116,94,0,94,69);
 skyLayer.globalCompositeOperation='destination-in';
 const edge=skyLayer.createLinearGradient(0,0,0,69);edge.addColorStop(0,'transparent');edge.addColorStop(.28,'#fff');edge.addColorStop(1,'#fff');
 skyLayer.fillStyle=edge;skyLayer.fillRect(0,0,188,69);
 // Only the studio glass is saturated blue. Keep leaf, pot and outline pixels
 // at native resolution, then composite them in front of ALL sky and weather.
 const plant=document.createElement('canvas');plant.width=26;plant.height=18;
 const leaf=plant.getContext('2d');leaf.drawImage(studio,-236,-107);
 const matte=leaf.getImageData(0,0,26,18);
 for(let i=0;i<matte.data.length;i+=4)if(matte.data[i+2]>62)matte.data[i+3]=0
 leaf.putImageData(matte,0,0)
 const leftPane=[[350,40],[440,40],[440,189],[350,189]];
 const rightPane=[[460,39],[556,39],[556,189],[460,189]];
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
    c.save();c.globalCompositeOperation='screen';light(515,y,21,day?'#fff5b480':'#bfd9ff70');c.restore()
    c.fillStyle=day?'#fff0c8':'#e0e0fc';c.beginPath();c.arc(515,y,rad,0,Math.PI*2);c.fill();
   }
   c.globalAlpha=day?.58:twilight?.77:.92;
   c.drawImage(skyline,j*94,0,94,69,j?460:350,122,j?96:90,69);
   c.globalAlpha=1;
   if(weather!=='clear')for(let i=0;i<46;i++){
    const snow=weather==='snow',x=348+(i*53+t*(snow?2+(i%3):16))%210,y=41+(i*17+t*(snow?10+(i%7):108))%147;
    if(snow&&day)box(x+1,y+1,2,2,'#597b9a80');
    box(x,y,snow?1+(i%3===0):1,snow?2:6,snow?'#e7f2ffdc':'#afd3ff75');
   }
   c.restore();
  }
  c.drawImage(plant,356,161,39,28)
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
 // Split generated sprites on their existing ink outlines, at native resolution.
 function layer(img,paint){
  const out=document.createElement('canvas');out.width=img.width;out.height=img.height
  const g=out.getContext('2d');g.imageSmoothingEnabled=false;paint(g);return out
 }
 // The workstation uses complete registered frames: hands, neck, torso
 // and chair are drawn together. Only the small typing motion bends fingers.
 const typing=Array.from({length:4},(_,i)=>layer(deskArt,g=>{
  g.drawImage(deskArt,0,0,158,230,0,0,158,230)
  if(!i)return
  const source=g.getImageData(0,0,158,230),frame=g.createImageData(158,230)
  const pixels=new Uint32Array(source.data.buffer),out=new Uint32Array(frame.data.buffer)
  out.set(pixels)
  for(let y=112;y<135;y++)for(let x=11;x<31;x++){
   const far=(i&1)&&x<24&&y<126?ease(1-Math.abs(x-17)/8)*ease(1-Math.abs(y-120)/6):0
   const near=(i&2)&&x>=20&&y>=119?ease(1-Math.abs(x-26)/7)*ease(1-Math.abs(y-128)/7):0
   out[x+y*158]=pixels[x+(y+Math.round(Math.max(far,near)))*158]
  }
  g.putImageData(frame,0,0)
 }))
 function teaFrame(p){
  const t=4.1*Math.min(p,1-p)
  return t<.24?0:t<.46?1:t<.66?2:3
 }
 const lidBack=layer(deskArt,g=>{
  g.drawImage(deskArt,520,230,94,64,0,0,94,64)
  g.globalCompositeOperation='source-atop';g.fillStyle='#32243d';g.fillRect(0,0,94,64)
 })
 function notebook(q){
  const x=167,y=161
  if(q<.025){c.drawImage(deskArt,320,230,94,64,x,y,94,64);return}
  if(q>=.88){c.drawImage(deskArt,320,297,81,23,x+13,y+41,81,23);return}
  c.drawImage(deskArt,420,230,94,64,x,y,94,64)
  const a=q*1.72,u=Math.sin(a),slope=-.86*u,down=Math.max(-.11,Math.cos(a)-.24*u)
  c.save();c.translate(x+14,y+56)
  c.transform((33+14*slope)/33,(-14+14*down)/33,slope,down,0,0)
  c.drawImage(deskArt,520,230,94,64,-14,-56,94,64)
  c.globalAlpha=ease((q-.38)/.43)
  c.drawImage(lidBack,0,0,94,64,-14,-56,94,64)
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
  c.save();c.translate(x-10,y);c.rotate(angle);c.scale(-1,1)
  c.drawImage(items,153,165,79,71,-23,-13,27,24);c.restore()
 }
 function seated(name,p,t,lid,tea){
  if(tea){c.drawImage(deskArt,158*tea,0,158,230,189,92,158,230);return}
  const move=name==='close'?p:name==='open'?1-p:0
  if(lid>=.88||move>.10){
   const raised=lid<.64
   c.drawImage(deskArt,raised?0:158,230,158,230,189,92,158,230)
   return
  }
  c.drawImage(typing[[0,1,0,2,3,2,0,1][Math.floor(t*9)%8]],189,92)
 }

 // One acoustic, one set of contours, three grips.
 function acoustic(x,y,angle=0,pivot=157){
  c.save();c.translate(Math.round(x),Math.round(y));c.rotate(angle)
  c.scale(1.00,1.00);c.drawImage(workstation,160,0,60,138,-30,114-pivot,60,138);c.restore()
 }
 function resting(){shadow(86,332,29);acoustic(83,332,-.04,251)}
  // Match each generated pose to its support before changing elevation.
  function fox(name,p){
   const pouf=[568,270],rug=[674,333],toe=[589,271],edge=[610,335]
   const curled=[6,42,110,62],alert=[131,21,115,79]
   const sit=[18,18,91,92],stand=[126,18,110,91],crouch=[252,26,118,86]
   const stepA=[11,143,112,86],stepB=[135,143,105,86],stepC=[259,143,113,86]
   function dog([x,y],sprite,frame,faceRight=false,air=false){
    if(!air)shadow(x,y,30)
    local(x,y,.78,faceRight,()=>{
     const [sx,sy,w,h]=frame
     c.drawImage(sprite,sx,sy,w,h,-w/2,-h,w,h)
    })
   }
   function walkDog(from,to,u,right){
    const cycle=Math.min(3,Math.floor(clamp(u)*4))
    dog([mix(from[0],to[0],u),mix(from[1],to[1],u)],hound,[stepA,stepB,stepC,stepB][cycle],right)
   }
   function hop(from,to,u,right){
    const x=mix(from[0],to[0],u),y=mix(from[1],to[1],u)-23*4*u*(1-u)
    shadow(x,334,18)
    dog([x,y],hound,stepA,right,true)
   }
   if(name==='pickup'){
    if(p<.45)dog(pouf,items,curled)
    else dog(pouf,items,alert)
    return
   }
   if(name==='carry'){
    const t=p*5.05
    if(t<.12)dog(pouf,items,alert)
    else if(t<.31)dog(pouf,hound,sit)
    else if(t<.60)walkDog(pouf,toe,(t-.31)/.29,true)
    else if(t<.82)dog(toe,hound,crouch,true)
    else if(t<1.29)hop(toe,edge,(t-.82)/.47,true)
    else if(t<1.43)dog(edge,hound,crouch,true)
    else if(t<2.10)walkDog(edge,rug,(t-1.43)/.67,true)
    else if(t<2.29)dog(rug,hound,stand)
    else if(t<2.50)dog(rug,items,alert)
    else dog(rug,items,curled)
    return
   }
   if(name==='carryBack'){
    const t=p*5.05
    if(t<2.05)dog(rug,items,curled)
    else if(t<2.32)dog(rug,items,alert)
    else if(t<2.55)dog(rug,hound,stand)
    else if(t<3.22)walkDog(rug,edge,(t-2.55)/.67,false)
    else if(t<3.44)dog(edge,hound,crouch)
    else if(t<3.99)hop(edge,toe,(t-3.44)/.55,false)
    else if(t<4.13)dog(toe,hound,crouch)
    else if(t<4.43)walkDog(toe,pouf,(t-4.13)/.30,false)
    else if(t<4.62)dog(pouf,hound,sit)
    else if(t<4.85)dog(pouf,items,alert)
    else dog(pouf,items,curled)
    return
   }
   if(['sit','play','up'].includes(name))dog(rug,items,curled)
   else dog(pouf,items,curled)
  }
 // Full cels share one authored head/body scale. They are never cut or warped.
 function fullCel(n,x,y,left=false){
  c.save();c.translate(Math.round(x),Math.round(y));if(left)c.scale(-1,1)
  c.drawImage(performance,n%4*218,Math.floor(n/4)*218,218,218,-109,-214,218,218)
  c.restore()
 }
 // Register the planted heel of the contact pose and the same shoe in the
 // passing pose to one point. Travel occurs at cel changes, not by sliding
 // the planted shoe along with a continuously moving origin.
 function step(from,to,p,held){
  const dir=Math.sign(to-from),distance=Math.abs(to-from)
  const steps=Math.max(1,Math.round(distance/45)),stride=distance/steps
  const i=Math.min(steps-1,Math.floor(p*steps)),u=clamp(p*steps-i)
  const base=held?4:0
  if(p<.025||p>.978){
   const x=p<.025?from:to
   shadow(x,floor,27);fullCel(base,x,floor,dir<0);return
  }
  const contact=(i%2===0?1:3)
  const point=from+dir*(stride*i+stride*.42)
  const x=point-dir*(u<.51? (held?(contact===1?124:135):(contact===1?122:126))-109:95-109)
  shadow(x,floor,27)
  fullCel(base+(u<.51?contact:2),x,floor,dir<0)
 }
 function pickup(p,returning){
  shadow(stand,floor,27)
  if(p<.11){resting();fullCel(0,stand,floor,true);return}
  const i=returning?Math.min(1,Math.floor((p-.11)*3)):Math.min(3,Math.floor((p-.11)*4.65))
  const centre=[130,119,112,109][i]
  fullCel(8+i,stand+109-centre,floor)
 }
 function musician(t,q,returning){
  if(q<.13){fullCel(4,seat,floor,returning);return}
  if(q<.86){
   const cel=q<.48?0:1
   c.drawImage(seatAction,cel*218,0,218,218,455,121,218,218)
   return
  }
  const beat=[13,13,14,14,15,13,13,14,15,15,13,13]
  const frame=q<.99?13:beat[Math.floor(t*11)%beat.length]
  c.drawImage(performance,frame%4*218,3*218,218,218,445,121,218,218)
 }
 function actor(name,p,t,lid,tea){
  const rising=name==='rise'?p:name==='seat'?1-p:null
  const atDesk=['code','tea','close','open'].includes(name)||rising!==null&&rising<.18
  if(!['pickup','carry','sit','play','up','carryBack','drop'].includes(name))resting()
  const chair=289+54*(atDesk?0:rising===null?1:ease((rising-.18)/.72))
  shadow(chair,323,45)
  if(atDesk){seated(name,p,t,lid,tea);return}
  local(chair,323,1.64,false,()=>c.drawImage(roman,0,0,118,132,-59,-130,118,132))
  if(name==='absent')return
  if(rising!==null){
   shadow(desk,323+12*ease((rising-.18)/.8),29)
   if(rising<.47)local(desk,323,1.64,false,()=>c.drawImage(roman,0,132,118,132,-65,-129,118,132))
   else if(rising<.77)local(desk,326,1.75,false,()=>c.drawImage(poses,274,10,69,113,-40,-111,69,113))
   else fullCel(0,desk,floor,true)
   return
  }
  if(name==='pickup'||name==='drop'){pickup(name==='drop'?1-p:p,name==='drop');return}
  if(name==='play'||name==='sit'||name==='up'){musician(t,name==='play'?1:name==='sit'?p:1-p,name==='up');return}
  const routes={toGuitar:[desk,stand],carry:[stand,seat],carryBack:[seat,stand],toDesk:[stand,desk],exit:[desk,-99],enter:[-99,desk]}
  if(routes[name]){
   const [a,b]=routes[name]
   step(a,b,p,name==='carry'||name==='carryBack')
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

  const [name,p]=scene(seconds,t,demo,reduced.matches)
  const hr=hour+minute/60,[rise,set]=[[9,16.3],[6,20.1],[4.5,22.3],[7.5,18.75]][season];
  const day=hr>=rise&&hr<set, twilight=!day&&demo?.mode!=='night'&&(Math.abs(hr-rise)<.8||Math.abs(hr-set)<.8);
  const weather=weatherAt({...parts,month,day:dayDate},hour,minute,season);

  const ending=name==='close'||name==='open'
  const closed=name==='absent'||name==='enter'||name==='exit'||name==='rise'&&(demo?.mode==='night'||query.get('act')==='leave'||!demo&&hour===4)||name==='seat'&&(query.get('act')==='return'||!demo&&hour===11&&minute===0&&seconds<39600+duration(enter))
  const shut=ending?(name==='close'?p:1-p):closed?1:0
  const lid=ease((shut-.22)/.48)
  const lamp=!day&&name!=='absent'&&!(name==='exit'&&p>=.48)&&!(name==='enter'&&p<.52)
  const tea=name==='tea'?teaFrame(p):0
  Object.assign(hero.dataset,{state:name,weather,light:day?'day':twilight?'twilight':'night',deskLight:lamp?'on':'off',test:demo?.mode||'auto',lid:lid===1?'closed':lid===0?'open':'moving'})
  c.imageSmoothingEnabled=false;c.clearRect(0,0,W,H)
  c.drawImage(studio,0,0,W,H)
  outside(day,twilight,season,weather,t);poster();holiday(season,month,dayDate)
  worklight(lamp)
  c.drawImage(workstation,222,0,57,41,53,298,66,39)
  notebook(lid)

  c.save();c.globalCompositeOperation='screen'
  light(693,267,106,'rgba(255,87,20,'+(.35+.07*Math.sin(t*8))+')')
  const fx=[943,992,1045,1097][Math.floor(t*8)%4]
  c.drawImage(atlas,fx,282,42,58,669,224,43,59);c.restore()
   const seatedAtDesk=['code','tea','close','open'].includes(name)||name==='rise'&&p<.18||name==='seat'&&p>.82
  const mug=()=>{shadow(242,219,10);coffee(242,209,0)}
  if(!tea&&!seatedAtDesk)mug()
  const occupied=name==='play'||name==='sit'&&p>=.13||name==='up'&&p<=.87
  if(!occupied)c.drawImage(beanbag,470,222)
  fox(name,p);actor(name,p,t,lid,tea)
  if(!tea&&seatedAtDesk)mug()
  c.save()
  if(day){
   c.globalCompositeOperation='screen';light(442,179,446,season===0?'#adcfff79':'#f9d38977');light(156,202,267,season===0?'#86accc40':'#fdc58b47')
  }else if(!lamp)box(0,0,W,H,'#0a0c235e')
  c.restore()
 }
}

