import {drawSeasonDay} from './home-season-day-views-20261221.js'
import {createWallLanguagePlaque} from './home-wall-plaque-20261221.js'
import {drawWindowMotion} from './home-motion-fix-20261221.js'
import {paintRoomExtras,familyFrameImage} from './home-room-decor-extra-20261219.js'
import {edge as deskEdge,legL,legR,draftDesk,deskGift,wallClock,drawStockings,decorArt} from './home-decor-art-20261218.js'
import {createSeasonalWindow,seasonalOpening} from './home-seasonal-scenery-20261221.js'
import {phase,roomTime,weatherAt,clock,query,seasons} from './room.js'
import {activitySlot,walkAt,walkOutSeconds,walkInSeconds} from './room-timetable.js'
import {guitarMaterials} from './room-guitar-materials.js?v=guitar-rim-notes'
const STANDING=1.13
const MUG_RIMS=[[62, 111], [62, 111], [71, 96], [96, 75], [102, 65]]
const W=1086,H=362,desk=179,guitarRest=405,stand=guitarRest-84,returnStand=guitarRest+84,seat=558,floor=335,windowX=382,windowY=302
const clamp=n=>Math.max(0,Math.min(1,n)), mix=(a,b,t)=>a+(b-a)*clamp(t), ease=t=>clamp(t)**2*(3-2*clamp(t))
const duration=list=>list.reduce((s,[,d])=>s+d,0)
const CARRY_OUT=2.18,CARRY_BACK=1.30,BACK_WALK=.92,DOG_BACK=2.40,DROP=1.55,SIT=1.35
const go=[['rise',1.25],['toGuitar',1.55],['pickup',1.55],['carry',CARRY_OUT],['sit',SIT]]
const back=[['up',1.35],['carryBack',CARRY_BACK],['drop',DROP],['toDesk',1.55],['seat',1.25]]
const leave=[['close',2.2],['rise',1.25],['switch',.72],['exit',4.25]]
const enter=[['enter',4.25],['seat',1.25],['open',1.6]]
const arriveInDark=[enter[0],['arrivalSwitch',.72],...enter.slice(1)]
const romanFollowsFox=1.55
const guitar=[...go,['play',12],...back]
const toWindow=[['rise',1.25],['windowOut',2.45],['windowTurn',.58]]
const fromWindow=[['windowUnturn',.58],['windowBack',2.45],['seat',1.25]]
const vacationOut=[...leave.slice(0,3),['exit',walkOutSeconds-duration(leave.slice(0,3))]]
const daylightOut=[...leave.slice(0,2),['exit',walkOutSeconds-duration(leave.slice(0,2))]]
const windowDemo=[...toWindow,['windowLook',7],...fromWindow]
const walkDemoReturn=walkOutSeconds+6
function walkDemoAt(elapsed){
 if(elapsed<walkOutSeconds)return {type:'out',elapsed}
 if(elapsed<walkDemoReturn)return {type:'away',elapsed}
 return {type:'in',elapsed:elapsed-walkDemoReturn}
}
const windowStates=['windowOut','windowTurn','windowLook','windowUnturn','windowBack']
const awayAt=seconds=>seconds>=14400&&seconds<39600
const guitarDuration=duration(guitar)
const leaveDuration=duration(leave)
const demos={guitar,leave,return:enter,tea:[['tea',4.1]]}
// Choreography follows real local time. The manual demo shortens only the performance.
function scene(seconds,t,demo,still,party,slot){
 const requested=query.get('act')
 if(demo?.mode==='night')return still||demo.elapsed>=duration(leave)?['absent',0]:phase(leave,demo.elapsed)
 if(demo?.mode==='guitar')return still?['play',0]:phase(guitar,demo.elapsed)
 if(demo?.mode==='window')return still?['windowLook',0]:phase(windowDemo,demo.elapsed)
 if(demo?.mode==='walk'){
  if(party.type==='out')return still?['absent',0]:phase(vacationOut,party.elapsed)
  if(party.type==='away')return ['absent',0]
  return still?['code',0]:phase(enter,party.elapsed)
 }
 if(!demo?.mode){
  if(requested==='absent')return ['absent',0]
  if(Object.hasOwn(demos,requested)){
   const list=demos[requested]
   if(still)return [requested==='guitar'?'play':requested==='leave'?'absent':'code',0]
   const u=t%(duration(list)+3)
   return requested==='leave'&&u>=duration(list)?['absent',0]:phase(list,u)
  }
  if(awayAt(seconds))return !still&&seconds<14400+duration(leave)?phase(leave,seconds-14400):['absent',0]
  if(!still&&seconds>=39600&&seconds<39600+duration(enter))return phase(enter,seconds-39600)
  if(party?.type==='out')return still?['absent',0]:phase(vacationOut,party.elapsed)
  if(party?.type==='away')return ['absent',0]
  if(party?.type==='in'&&!still)return phase(enter,party.elapsed)
  if(slot&&seconds>=slot.start){
   const before=seconds-slot.start,after=seconds-slot.end
   if(slot.type==='guitar'){
    if(still)return ['play',0]
    if(before<duration(go))return phase(go,before)
    if(after>=-duration(back))return phase(back,after+duration(back))
    return ['play',0]
   }
   if(still)return ['windowLook',0]
   if(before<duration(toWindow))return phase(toWindow,before)
   if(after>=-duration(fromWindow))return phase(fromWindow,after+duration(fromWindow))
   return ['windowLook',0]
  }
 }
 const sip=(seconds+17)%83
 return !still&&sip>=0&&sip<4.1?['tea',sip/4.1]:['code',0]
}
const [studio,items,hound,logo,performanceSource,workstation,facingDesk,beanbag,guitarMasterSource,guitarWalkSource,guitarSeatSource,riseCels,mugCels,tableTop,switchCels,windowTurns,foxWalk,firewood]=await Promise.all(
 ['room-no-pouf.png','props.png','hound.png','nefors.svg','roman-performance.png','workstation.png','facing-desk.png','beanbag.png','guitar-master.png','guitar-master-walk.png','guitar-seat-poses.png','rise.png','mug-action.png','table-top.png','lamp-switch.png','window-turns.png','fox-walk.png','firewood.png'].map(async file=>{
  const img=new Image();img.src=new URL('./references/room-v2-'+file,import.meta.url)
  await img.decode();return img
 })
)
export function roomV2({plate,roman,world,atlas,reduced,showRoomMenu=true,onFoxFrame,onGuitarTarget}){
 const hero=document.querySelector('.room'),canvas=hero.querySelector('canvas'),c=canvas.getContext('2d');
 canvas.width=W;canvas.height=H;c.imageSmoothingEnabled=false;
 const wallLanguagePlaque=createWallLanguagePlaque(hero,canvas,c)
 const select=document.querySelector('#seasonIcon').nextElementSibling;
 const performance=guitarMaterials(performanceSource,'front',218,218)
 const guitarMaster=guitarMaterials(guitarMasterSource,'master',256,256)
 const guitarWalk=guitarMaterials(guitarWalkSource,'walk',224,248)
 const guitarSeat=guitarMaterials(guitarSeatSource,'seat',224,256)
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
 const drawSeasonalWindow=createSeasonalWindow(c,studio,W,H)
 const frameImage=familyFrameImage()
 const narrowMenu=matchMedia('(max-width: 700px)')
 const winterCity=new Image();
 winterCity.src=new URL('./home-header-winter-day-20261221.webp',import.meta.url);
 const leftPane=[[350,40],[440,40],[440,189],[350,189]];
 const rightPane=[[460,39],[556,39],[556,189],[460,189]];
 function outside(day,twilight,season,weather,t){
  for(const [j,p] of [leftPane,rightPane].entries()){
   c.save();path(p);c.clip();
   // One landscape shared by both clips, so the roofs meet behind the mullion.
   const winterDay=day&&season===0&&winterCity.complete&&winterCity.naturalWidth===206;
   if(winterDay)c.drawImage(winterCity,350,39,206,150);
   const motion=winterDay||(day&&drawSeasonDay(c,season,350,39,206,150))||(!day&&!twilight&&drawWindowMotion(c));
   if(!motion){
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
   }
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
  if(hero.dataset.posterRendering==='vector')return
  c.drawImage(print,174,34,132,28)
  box(184,71,29,1,'#da8567');box(267,71,29,1,'#da8567')
  c.fillStyle='#ffce9c';c.textAlign='center';c.font='bold 10px sans-serif';c.fillText('G A M E S',240,75)
 }
 function shadow(x,y,r){c.fillStyle='#12091d99';c.beginPath();c.ellipse(x,y-1,r,3,0,0,2*Math.PI);c.fill()}
 function local(x,y,s,flip,fn){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(flip?-s:s,s);fn();c.restore()
 }
 // The parked mug is an independent prop. The generated mug action
 // contains no furniture; the table and laptop are registered once.
 // Apply the mug palette at render setup, preserving the sprite and its alpha.
 const mugInk=document.createElement('canvas')
 mugInk.width=mugCels.width;mugInk.height=mugCels.height
 const ink=mugInk.getContext('2d',{willReadFrequently:true})
 ink.drawImage(mugCels,0,0)
 const swatch=ink.getImageData(0,0,mugInk.width,mugInk.height)
 for(let i=0;i<swatch.data.length;i+=4){
  const [r,g,b,a]=swatch.data.subarray(i,i+4)
  if(a&&g-r>=7&&g-b>=7){
   const shade=Math.round(g*.60)
   swatch.data[i]=shade;swatch.data[i+1]=shade;swatch.data[i+2]=shade+3
  }
 }
 // Remove the rose-coloured backdrop left under the parked mug.
 for(let frame=0;frame<2;frame++)for(let y=129;y<=136;y++)for(let x=45;x<=72;x++){
  const i=(y*swatch.width+frame*224+x)*4
  if(swatch.data[i]===83&&swatch.data[i+1]===51&&swatch.data[i+2]===60)swatch.data[i+3]=0
 }
 ink.putImageData(swatch,0,0)
 const deskScale=217/224, deskX=71, deskY=122
 const deskSections=[[0,120,31,104],[174,120,50,104],[31,140,143,12],[31,152,43,72]]
 const deskCels=Array.from({length:12},(_,i)=>{
  const cel=document.createElement('canvas');cel.width=cel.height=224
  const g=cel.getContext('2d');g.imageSmoothingEnabled=false
  const f=i<8?i:7
  g.drawImage(facingDesk,f%4*224,Math.floor(f/4)*224,224,224,0,0,224,224)
  g.save();g.globalCompositeOperation='destination-out'
  g.drawImage(facingDesk,2*224+32,224+106,34,19,32,106,34,19);g.restore()
  g.save();g.beginPath();g.rect(32,125,33,3);g.rect(32,128,38,11);g.clip()
  g.clearRect(32,125,38,14)
  g.drawImage(tableTop,0,0,34,13,32,125,38,13)
  g.drawImage(tableTop,0,12,34,1,32,138,38,1);g.restore()
  if(i>=8){
   const n=i-7
   // Beneath the unmoving table, use the same shoes and chair as coding.
   g.clearRect(0,149,224,75)
   g.drawImage(facingDesk,0,149,224,75,0,149,224,75)
   g.save();g.beginPath();g.rect(0,0,224,113);g.rect(0,113,72,111);g.rect(76,113,148,111);g.clip()
   g.drawImage(mugInk,n*224,0,224,224,0,0,224,224)
   g.restore()
   g.save();g.beginPath();g.roundRect(76,88,75,51,3);g.clip()
   g.drawImage(facingDesk,0,0,224,224,0,0,224,224);g.restore()
  }
  for(const [x,y,w,h] of deskSections){
   g.clearRect(x,y,w,h)
   g.drawImage(facingDesk,x,y,w,h,x,y,w,h)
  }
  draftDesk(g,deskEdge,legL,legR);return cel
 })
 function workstationCel(i){
  c.drawImage(deskCels[i],deskX,deskY,217,217)
 }
 function parkedMug(){
  c.drawImage(mugInk,0,0,224,224,deskX,deskY,217,217)
 }
 function teaFrame(p){
  const t=4.1*Math.min(p,1-p)
  return t<.16?0:t<.38?1:t<.64?2:t<.94?3:4
 }
 // The origin follows the rim of the mug in each authored pose.
 function steam(t,tea,warmth){
  const [mx,my]=MUG_RIMS[tea]
  const x=deskX+mx*deskScale,y=deskY+my*deskScale
  c.save();c.lineWidth=1.2;c.lineCap='round'
  for(let i=0;i<2;i++){
   const age=(t*.58+i*.5)%1
   const rise=age*17
   c.strokeStyle='rgba(222,198,197,'+(.55*warmth*Math.sin(age*Math.PI))+')'
   c.beginPath()
   for(let j=0;j<5;j++){
    const dx=Math.sin(age*7+j*.8+i)*1.6-age*3
    const px=x+i*2+dx,py=y-2-rise-j*1.6
    if(j)c.lineTo(px,py);else c.moveTo(px,py)
   }
   c.stroke()
  }
  c.restore()
 }
 function worklight(lit){
  // Draw the shade and its beam in the same lamp-local coordinates.
  c.save();c.translate(268,202);c.scale(-39/93,50/119)
  c.drawImage(items,272,126,93,119,0,0,93,119)
  if(lit){
   const lip=[[54,48],[63,41],[80,35],[87,34],[89,36],[81,43],[64,51],[56,52]]
   c.save();c.globalCompositeOperation='screen'
   // Soft pools from the shade and on the desk; no rectangle over the actor.
   c.translate(107,85);c.scale(1.36,.78)
   light(0,0,66,'#ffc28243');c.restore()
   c.save();c.globalCompositeOperation='screen'
   light(75,45,22,'#ffcf9c2c');c.restore()
   shape(lip,'#ffdd94')
  }
  c.restore()
 }
 function workstationFrame(name,p,t,lid,tea){
  const rising=name==='rise'?p:name==='seat'?1-p:null
  const working=['code','tea','close','open'].includes(name)||rising!==null&&rising<.36
  if(!working)return lid>=.88?6:7
  if(tea)return 7+tea
  if(lid>=.88)return 5
  if(lid>.055)return 4
  return 0
 }

 // One sheet supplies all the instrument poses, including the parked prop.
 function guitarCel(n,x,y,left=false){
  c.save();c.translate(Math.round(x),Math.round(y));if(left)c.scale(-1,1)
  c.drawImage(guitarMaster,n%4*256,Math.floor(n/4)*256,256,256,-112,-247,256,256)
  c.restore()
 }
 function resting(){
  shadow(guitarRest,333,29)
  guitarCel(0,guitarRest,floor)
 }
  // Match each generated pose to its support before changing elevation.
  function fox(name,p,party){
   // The sleeping and landing poses share the real cushion contact line.
   const pouf=[552,286],rug=[674,335],toe=[591,284],edge=[610,335]
   const curled=[6,42,110,62,59],alert=[131,21,115,79,78]
   const sit=[18,18,91,92,88],stand=[126,18,110,91,87],crouch=[252,26,118,86,83]
   const stepA=[11,143,112,86,84],stepB=[135,143,105,86,83],stepC=[259,143,113,86,83]
   function dog([x,y],sprite,frame,faceRight=false,air=false){
    const [, ,width,height,sole]=frame
    onFoxFrame?.(Math.round(x)-width*.39,Math.round(y)-sole*.78,width*.78,height*.78)
    // Cushion art already has its own contact shading; the floor gets a shadow.
    if(!air&&y>=310)shadow(x,y,frame===curled?32:25)
    local(x,y,.78,faceRight,()=>{
     const [sx,sy,w,h,sole]=frame
     c.drawImage(sprite,sx,sy,w,h,-w/2,-sole,w,h)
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
   if(party){
    const t=party.elapsed
    if(party.type==='away'||reduced.matches&&party.type==='out'){
     onFoxFrame?.(null);return
    }
    const ledge=[591,284],front=[607,348]
    function travel(from,to,u){
     const x=mix(from[0],to[0],u),y=mix(from[1],to[1],u)
     const strides=Math.abs(to[0]-from[0])/57
     const cel=Math.floor(u*strides*6)%6
     dog([x,y],foxWalk,[cel*144,0,144,112,106],to[0]>from[0])
    }
    if(party.type==='out'){
     if(t<.38)dog(pouf,items,curled)
     else if(t<.74)dog(pouf,items,alert)
     else if(t<1.32)walkDog(pouf,ledge,(t-.74)/.58,true)
     else if(t<1.86)hop(ledge,front,(t-1.32)/.54,true)
     else travel(front,[-84,348],clamp((t-1.86)/(walkOutSeconds-1.86)))
    }else{
     if(reduced.matches||t>=10.1)dog(pouf,items,curled)
     // Фокс входит первым, Роджер не наступает ему на пятки.
     else if(t<8.48)travel([-84,348],front,t/8.48)
     else if(t<9.07)hop(front,ledge,(t-8.48)/.59,false)
     else if(t<9.68)walkDog(ledge,pouf,(t-9.07)/.61,false)
     else dog(pouf,items,alert)
    }
    return
   }
   if(name==='pickup'){
    if(p<.45)dog(pouf,items,curled)
    else dog(pouf,items,alert)
    return
   }
   if(name==='carry'||name==='sit'){
    const t=name==='carry'?p*CARRY_OUT:CARRY_OUT+p*SIT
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
   if(name==='carryBack'||name==='drop'){
    const elapsed=name==='carryBack'?p*CARRY_BACK:CARRY_BACK+p*DROP
    const t=elapsed<.34?elapsed*(2.55/.34):2.55+(elapsed-.34)*(2.5/(DOG_BACK-.34))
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
   if(['play','up'].includes(name))dog(rug,items,curled)
   else dog(pouf,items,curled)
  }
 // Full cels share one authored head/body scale. They are never cut or warped.
 function fullCel(n,x,y,left=false){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(left?-STANDING:STANDING,STANDING)
  c.drawImage(performance,n%4*218,Math.floor(n/4)*218,218,218,-109,-214,218,218)
  c.restore()
 }
 // Register the planted heel of the contact pose and the same shoe in the
 // passing pose to one point. Travel occurs at cel changes, not by sliding
 // the planted shoe along with a continuously moving origin.
 function step(from,to,p,held,ground=()=>floor){
  const dir=Math.sign(to-from),distance=Math.abs(to-from)
  const steps=Math.max(1,held?Math.floor(distance/54):Math.round(distance/45)),stride=distance/steps
  const i=Math.min(steps-1,Math.floor(p*steps)),u=clamp(p*steps-i)
  const base=held?4:0
  if(p<.025||p>.978){
   const x=p<.025?from:to
   const y=ground(x)
   shadow(x,y,27);if(held)guitarCel(8,x,y,dir<0);else fullCel(base,x,y,dir<0);return
  }
  if(held){
   const cel=(i%2)*4+Math.min(3,Math.floor(u*4))
   const travel=[32,16,0,-17,32,17,2,-17][cel]
   const x=from+dir*(stride*i+stride*.54-travel)
   const y=ground(x)
   shadow(x,y,27)
   c.save();c.translate(Math.round(x),Math.round(y));if(dir<0)c.scale(-1,1)
   c.drawImage(guitarWalk,cel%4*224,Math.floor(cel/4)*248,224,248,-112,-245,224,248)
   c.restore()
   return
  }
  const contact=(i%2===0?1:3)
  const point=from+dir*(stride*i+stride*.42)
  const x=point-dir*(u<.51?(contact===1?122:126)-109:95-109)*STANDING
  const y=ground(point)
  shadow(x,y,27)
  fullCel(u<.51?contact:2,x,y,dir<0)
 }
 // Follow the far side of the table, then step around its right end.
 // Depth follows the planted shoe, not a phase-dependent layer switch.
 function deskRouteGround(x){
  return floor-11*ease((x-desk)/43)*(1-ease((x-278)/(stand-278)))
 }
 function windowGround(x){
  const atDesk=floor-11*ease((x-desk)/43)
  return mix(atDesk,windowY,ease((x-277)/(windowX-277)))
 }
 function windowPose(n){
  shadow(windowX,windowY,24)
  c.drawImage(windowTurns,n*218,0,218,218,
   Math.round(windowX-109*STANDING),Math.round(windowY-214*STANDING),218*STANDING,218*STANDING)
 }
 const farFloor=floor-5
 function risingCel(p,left,y=floor){
  const n=p<.54?0:p<.72?1:2
  if(y<floor)shadow(desk-6,y,25)
  c.save();c.translate(desk,Math.round(y));if(left)c.scale(-1,1)
  c.drawImage(riseCels,n*224,0,224,240,-112,-237,224,240)
  c.restore()
 }
 function switchCel(p){
  const n=p<.28?0:p<.66?1:2
  shadow(desk-7,farFloor,25)
  c.drawImage(switchCels,n*256,0,256,240,desk-112,farFloor-237,256,240)
 }
 function pickup(p,returning){
  const x=returning?returnStand:stand;
  shadow(x,floor,27)
  if(p<.11){resting();fullCel(0,x,floor,returning);return}
  if(p>=.68){guitarCel(8,x,floor,returning);return}
  const touch=returning?guitarRest+89:guitarRest-89
  guitarCel(p<.41?2:3,touch,floor,returning)
 }
 // The pouf is permanent room furniture. Only the player and guitar
 // change pose, and the same planted feet anchor both directions.
 function seatCel(n,left=false){
  c.save();c.translate(seat,floor);if(left)c.scale(-1,1)
  c.drawImage(guitarSeat,n%4*224,Math.floor(n/4)*256,224,256,-112,-247,224,256)
  c.restore()
 }
 // The note head starts at the strings over the sound hole, not the headstock.
 function musicNotes(t,day){
  c.save()
  const tone=day?'#d8bad7':'#e5bfeb'
  const outline='#362140'
  for(let i=0;i<2;i++){
   const age=(t+i*1.14)%2.28
   if(age>1.82)continue
   const x=seat-24+i*2-Math.round(57*(1-Math.exp(-age*2.1)))
   const y=floor-103+i*2-Math.round(age*(37+i*3))
   c.globalAlpha=.88*clamp(Math.min(age/.14,(1.82-age)/.48))
   box(x-1,y+7,8,7,outline);box(x+4,y-1,4,11,outline)
   box(x+5,y-1,9,5,outline);box(x,y+8,6,5,tone)
   box(x+5,y,2,10,tone);box(x+6,y,7,2,tone);box(x+11,y+2,2,2,tone)
  }
  c.restore()
 }
 function musician(t,name,p){
  if(name==='sit'){
   if(p<.12){guitarCel(8,seat,floor);return}
   seatCel(p<.40?0:p<.72?1:2)
   return
  }
  if(name==='up'){
   if(p<.79)seatCel(p<.13?2:p<.38?1:p<.57?5:6)
   else if(p<.91)fullCel(10,seat,floor)
   else seatCel(7,true)
   return
  }
  const beat=[2,2,2,3,3,4,4,2,2]
  seatCel(beat[Math.floor(t*10)%beat.length])
 }
 // Step toward the camera before crossing the pouf, then join the
 // pickup mark again at its original depth. The standing and pickup
 // cels stay anchored at either end of this foreground route.
 function pastPouf(x){
  const front=524
  const depth=x>=front?(seat-x)/(seat-front):(x-returnStand)/(front-returnStand)
  return floor+13*clamp(depth)
 }
 function actor(name,p,t,walkBehindDesk,standBehindDesk,party){
  const rising=name==='rise'?p:name==='seat'?1-p:null
  if(!party&&!['pickup','carry','sit','play','up','carryBack','drop',...windowStates].includes(name))resting()
  if(['absent','arrivalPause','arrivalSwitch','code','tea','close','open'].includes(name))return
  if(rising!==null){
   if(rising>=.74&&!standBehindDesk)fullCel(0,desk,floor,true)
   return
  }
  if(name==='windowTurn'||name==='windowLook'||name==='windowUnturn'){
   windowPose(name==='windowLook'?1:name==='windowTurn'?Number(p>=.55):p<.42?1:2)
   return
  }
  if(name==='windowOut'||name==='windowBack'){
   if(!walkBehindDesk)step(name==='windowOut'?desk:windowX,name==='windowOut'?windowX:desk,p,false,windowGround)
   return
  }
  if(name==='pickup'||name==='drop'){pickup(name==='drop'?1-p:p,name==='drop');return}
  if(name==='play'||name==='sit'||name==='up'){musician(t,name,p);return}
  const routes={toGuitar:[desk,stand],carry:[stand,seat],carryBack:[seat,returnStand],toDesk:[returnStand,desk],exit:[desk,-99],enter:[-99,desk]}
  if(routes[name]&&!walkBehindDesk){
   const [a,b]=routes[name]
   if(name==='carryBack')step(a,b,clamp(p*CARRY_BACK/BACK_WALK),true,pastPouf)
   else step(a,b,p,name==='carry')
  }
 }

 function holiday(season,month,date){
  if(season===0){
   c.drawImage(atlas,1366,271,111,148,711,178,98,131)
   c.drawImage(atlas,1541,325,57,51,736,285,38,35)
  }
  if(season===3&&((month===10&&date>=20)||(month===11&&date<=2)||manual))c.drawImage(atlas,1480,319,56,55,731,282,38,37)
 }
 let requestPending=false,started=null,targetAvailable=false,skippedWindow=null,windowExit=null,lateGuitar=null
 const timeParts=now=>Object.fromEntries(clock.formatToParts(now).map(({type,value})=>[type,+value]))
 function render(t,demo,fireActive=false){
  const now=new Date(),parts=timeParts(now);
  let {hour,minute,seconds}=roomTime(parts,now);
  const scheduleTime=seconds
  let party=demo?.mode==='walk'?walkDemoAt(demo.elapsed):!demo?.mode&&!query.get('act')?walkAt(scheduleTime):null
  const interval=activitySlot(scheduleTime)
  const away=awayAt(scheduleTime)||party?.type==='out'||party?.type==='away'
  const month=+query.get('month')||parts.month,dayDate=+query.get('day')||parts.day;
  if(!manual)select.value=String(Math.floor(month%12/3));
  const season=+select.value;
  if(chosen!==season){icon.innerHTML='<path fill="none" stroke="currentColor" stroke-width="2" d="'+seasonIcons[season]+'"/>';chosen=season;}
  let lighting=demo?.mode==='night'?'leave':demo?.lighting
  if(lighting==='day'){hour=14;minute=0;seconds=14*3600;}
  if(lighting==='evening'){hour=23;minute=0;seconds=23*3600;}
  if(lighting==='leave'){hour=4;minute=0;seconds=4*3600+demo.elapsed;}

  const slot=interval?.start===skippedWindow?null:interval&&lateGuitar?.slot===interval.start?{...interval,start:lateGuitar.start}:interval
  let [name,p]=scene(scheduleTime,t,demo,reduced.matches,party,slot)
  if(away)requestPending=false
  if(requestPending&&name==='windowLook'&&interval&&windowExit===null){
   skippedWindow=interval.start
   windowExit=globalThis.performance.now()
  }
  if(windowExit!==null){
   const elapsed=(globalThis.performance.now()-windowExit)/1000
   if(elapsed<duration(fromWindow)&&!reduced.matches){[name,p]=phase(fromWindow,elapsed)}
   else {windowExit=null;name='code';p=0}
  }
  if(requestPending&&name==='code'&&started===null&&windowExit===null){
   started=globalThis.performance.now()
   requestPending=false
  }
  let secret=''
  if(started!==null){
   const elapsed=(globalThis.performance.now()-started)/1000
   const elapsedAfterPlay=elapsed-guitarDuration
   const scheduledGuitar=interval?.type==='guitar'&&!away&&!party&&!demo?.mode
   const playingNow=reduced.matches||elapsed>=duration(go)&&elapsed<duration(go)+12
   if(elapsed<guitarDuration&&scheduledGuitar&&name==='play'&&playingNow){
    // Already in the same armchair pose: continue the clock-driven performance.
    started=null
   }else if(elapsed<guitarDuration){
    [name,p]=reduced.matches?['play',0]:phase(guitar,elapsed)
    if(interval?.type==='window')skippedWindow=interval.start
    if(party?.type==='out'||party?.type==='away')party=null
    secret='guitar'
   }else if(awayAt(scheduleTime)&&!reduced.matches&&elapsedAfterPlay<leaveDuration){
    [name,p]=phase(leave,elapsedAfterPlay)
    hour=4;minute=0;lighting='leave';secret='leave'
   }else if((party?.type==='out'||party?.type==='away')&&!reduced.matches&&elapsedAfterPlay<walkOutSeconds){
    // If a double-click landed just before departure, finish putting the guitar
    // away and then leave together. Do not cut either actor to the doorway.
    party={type:'out',elapsed:elapsedAfterPlay}
    ;[name,p]=phase(vacationOut,elapsedAfterPlay)
   }else{
    started=null
    if(scheduledGuitar&&scheduleTime-interval.start<guitarDuration){
     lateGuitar={slot:interval.start,start:scheduleTime}
     name=reduced.matches?'play':'rise';p=0
    }else if(away){
     name='absent';p=0
     if(awayAt(scheduleTime)){hour=4;minute=0;lighting='leave'}
    }
   }
  }
  targetAvailable=!away&&!['window','walk','night'].includes(demo?.mode)&&started===null&&windowExit===null&&['code','tea','enter','open','seat',...windowStates].includes(name)
  onGuitarTarget?.(targetAvailable?[guitarRest-34,floor-161,69,161]:null)
  const hr=hour+minute/60,[rise,set]=[[9,16.3],[6,20.1],[4.5,22.3],[7.5,18.75]][season];
  const opening=seasonalOpening(month,dayDate,hour,minute)
  const day=hr>=rise&&hr<set, twilight=!day&&!lighting&&(opening.whiteNight||Math.abs(hr-rise)<.8||Math.abs(hr-set)<.8);
  const weather=weatherAt({...parts,month,day:dayDate},hour,minute,season);
  if(party&&!reduced.matches&&secret!=='guitar'){
   if(party.type==='out'&&day)[name,p]=phase(daylightOut,party.elapsed)
   else if(party.type==='in'){
    const elapsed=party.elapsed-romanFollowsFox
    ;[name,p]=elapsed<0?['arrivalPause',0]:phase(day?enter:arriveInDark,elapsed)
   }
  }

  const ending=name==='close'||name==='open'
  const nightRise=name==='rise'&&(secret==='leave'||party?.type==='out'||demo?.mode==='night'||query.get('act')==='leave'||!demo&&!secret&&scheduleTime<14500)
  const closed=['absent','arrivalPause','enter','exit','switch','arrivalSwitch'].includes(name)||nightRise||name==='seat'&&(party?.type==='in'||query.get('act')==='return'||!demo&&scheduleTime>=39600&&scheduleTime<39600+duration(enter))
  const shut=ending?(name==='close'?p:1-p):closed?1:0
  const lid=ease((shut-.22)/.48)
  const lamp=!day&&!['absent','arrivalPause','exit','enter'].includes(name)&&!(name==='switch'&&p>=.28)&&!(name==='arrivalSwitch'&&p<.72)
  const tea=name==='tea'?teaFrame(p):0
  // Show steam while the desk is in use, never in the empty room.
  const brewAge=seconds%1800
  const warmth=name==='tea'?1:name==='code'?.42+.58*clamp((240-brewAge)/175):0
  Object.assign(hero.dataset,{state:name,weather,light:day?'day':twilight?'twilight':'night',deskLight:lamp?'on':'off',teaSteam:warmth>0?'on':'off',outing:party?.type||'home',fire:fireActive?'on':'off',test:secret==='guitar'?'guitar-shortcut':demo?.mode||lighting||'auto',lid:lid===1?'closed':lid===0?'open':'moving'})
  c.imageSmoothingEnabled=false;c.clearRect(0,0,W,H)
  c.drawImage(studio,0,0,W,H)
  hero.dataset.openPanes=String(opening.openPanes)
  hero.dataset.whiteNight=String(opening.whiteNight)
  if(opening.openPanes)drawSeasonalWindow(opening,day,twilight,weather,t)
  else outside(day,twilight,season,weather,t)
  // Daylight spill belongs to the room, not a screen wash over every sprite.
  if(day){
   c.save();c.globalCompositeOperation='screen'
   light(442,179,446,season===0?'#adcfff48':'#f9d38949');light(156,202,267,season===0?'#86accc25':'#fdc58b28')
   c.restore()
  }
  poster();wallLanguagePlaque();holiday(season,month,dayDate)
  c.save();if(showRoomMenu&&narrowMenu.matches)c.translate(-49,0)
  wallClock(c,hour,minute);c.restore()
  drawStockings(c,decorArt,month,dayDate)
  paintRoomExtras(c,{month,day:dayDate,time:t,still:reduced.matches,frameImage})
  const rising=name==='rise'?p:name==='seat'?1-p:null
  const furniture=workstationFrame(name,p,t,lid,tea)
  workstationCel(furniture)
  const walkingToStand=name==='toGuitar'
  // Hand off depth in the open aisle, after his whole silhouette clears the pouf
  // and before it can touch the desk. On either side there is only one actor draw.
  const walkingBackToDesk=name==='toDesk'&&mix(returnStand,desk,p)<=376
  const doorPath=name==='exit'||name==='enter',lampGesture=name==='switch'||name==='arrivalSwitch'
  const walkingAtWindow=name==='windowOut'||name==='windowBack'
  const windowFrom=name==='windowOut'?desk:windowX,windowTo=name==='windowOut'?windowX:desk
  const windowBehindDesk=walkingAtWindow&&mix(windowFrom,windowTo,p)<306
  const walkBehindDesk=walkingToStand||walkingBackToDesk||doorPath||windowBehindDesk
  const standBehindDesk=rising!==null&&rising>=.36
  if(standBehindDesk||walkBehindDesk||lampGesture){
   // The chair is behind the walker; the authored tabletop and supports
   // occlude him as he follows the wall on the far side of the desk.
   if(doorPath)step(name==='exit'?desk:-99,name==='exit'?-99:desk,p,false,()=>farFloor)
   else if(lampGesture)switchCel(name==='arrivalSwitch'?1-p:p)
   else if(windowBehindDesk)step(windowFrom,windowTo,p,false,windowGround)
   else if(walkBehindDesk)step(walkingToStand?desk:returnStand,walkingToStand?stand:desk,p,false,deskRouteGround)
   else risingCel(rising,name==='seat',(nightRise||name==='seat'&&closed)?mix(floor,farFloor,ease((rising-.36)/.5)):floor)
   const scale=217/224
   const front=(x,y,w,h)=>c.drawImage(deskCels[furniture],x,y,w,h,71+x*scale,122+y*scale,w*scale,h*scale)
   if(lid<.88)front(74,90,78,43)
   front(29,107,39,22)
   front(9,124,206,25)
   front(10,149,202,10) // black apron stays in front of the walker
   front(10,149,64,74)
   front(184,149,30,74)
  }
  if(month===9&&dayDate===13)deskGift(c,decorArt)
  if(!tea)parkedMug()
  worklight(lamp)
  if(warmth>0)steam(reduced.matches ? .86 : t,tea,warmth)
  c.drawImage(workstation,222,0,57,41,guitarRest-33,298,66,39)

  c.drawImage(firewood,660,263,66,20)
  if(fireActive){
   c.save();c.globalCompositeOperation='screen'
   light(693,267,106,'rgba(255,87,20,'+(.35+.07*Math.sin(t*8))+')')
   const fx=[943,992,1045,1097][Math.floor(t*8)%4]
   c.drawImage(atlas,fx,282,42,58,669,224,43,59);c.restore()
  }
  c.drawImage(beanbag,467,215,182,120)
  if(party)resting()
  fox(name,p,party);actor(name,p,t,walkBehindDesk,standBehindDesk,party)
  if(windowStates.includes(name))resting()
  if(!day&&!lamp)box(0,0,W,H,'#0a0c235e')
  if(name==='play'&&!reduced.matches)musicNotes(t,day)
 }
 render.requestGuitar=()=>{
  const now=new Date()
  const time=roomTime(timeParts(now),now).seconds
  if(!targetAvailable||awayAt(time)||['out','away'].includes(walkAt(time)?.type))return false
  requestPending=true
  return true
 }
 render.cancelGuitar=()=>{requestPending=false;started=null;windowExit=null}
 render.demoDuration=mode=>mode==='window'?duration(windowDemo):mode==='walk'?walkDemoReturn+walkInSeconds:Infinity
 return render
}
