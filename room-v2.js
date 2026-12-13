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
const [studio,items,poses,walk,hound,logo,keys,strings,actions]=await Promise.all(
 ['studio.png','props.png','poses.png','walk.png','hound.png','nefors.svg','keys.png','strings.png','actions.png'].map(async file=>{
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
 function clipSprite(g,points){
  g.beginPath();for(const [x,y] of points)g.lineTo(x,y)
  g.closePath();g.clip()
 }
 // The entire acoustic is a single fixed projection of the standing instrument.
 // Only the isolated picking arm is transformed between frames.
 const arm=[[53,73],[57,66],[64,67],[70,72],[78,76],[84,76],[90,81],[90,86],[84,91],[79,90],[75,87],[69,86],[59,82]]
 const forearm=layer(strings,g=>{clipSprite(g,arm);g.drawImage(strings,0,0)})
 const player=layer(strings,g=>{
  g.drawImage(strings,0,0)
  g.clearRect(138,47,30,27)
  g.save();g.translate(92,82);g.rotate(1.23);g.scale(.79,.81)
  g.drawImage(items,35,114,65,138,-33,-87,65,138);g.restore()
  g.save();clipSprite(g,[[48,66],[60,60],[70,69],[72,73],[57,79],[48,79]])
  g.drawImage(strings,0,0);g.restore()
  clipSprite(g,[[124,73],[129,65],[132,65],[137,69],[137,75],[132,82],[126,82]])
  g.drawImage(strings,0,0)
 })
 const playFrames=Array.from({length:9},(_,i)=>layer(strings,g=>{
  g.drawImage(player,0,0);g.translate(57,73);g.rotate((i-4)*.036)
  g.drawImage(forearm,-57,-73)
 }))
 const typist=layer(keys,g=>{
  clipSprite(g,[[0,0],[160,0],[160,148],[0,148],[0,98],[80,98],[80,93],[57,93],[57,89],[50,89],[50,84],[55,78],[68,78],[68,49],[0,49]])
  g.drawImage(keys,0,0)
 })
 function variants(image){
  const w=image.width,h=image.height,source=document.createElement('canvas')
  source.width=w;source.height=h
  const read=source.getContext('2d');read.drawImage(image,0,0)
  const data=read.getImageData(0,0,w,h),src=new Uint32Array(data.data.buffer)
  return (l,top,r,b,sample)=>{
   const frame=document.createElement('canvas');frame.width=w;frame.height=h
   const dest=frame.getContext('2d'),out=dest.createImageData(w,h),pixels=new Uint32Array(out.data.buffer)
   pixels.set(src)
   for(let y=top;y<b;y++)for(let x=l;x<r;x++){
    const [u,v]=sample(x,y)
    pixels[x+w*y]=src[Math.round(u)+w*Math.round(v)]
   }
   dest.putImageData(out,0,0);return frame
  }
 }
 const typingFrame=variants(typist)
 const falloff=(x,center,width)=>ease(1-Math.abs(x-center)/width)
 const typeFrames=Array.from({length:4},(_,i)=>typingFrame(47,76,80,94,(x,y)=>{
  const left=(i&1)*falloff(x,54,10)*falloff(y,86,8)
  const right=(i>>1)*falloff(x,61,11)*falloff(y,90,7)
  return [x,y+.94*Math.max(left,right)]
 }))
 // Register each row of the perspective-drawn display to the same hinge.
 // Doing this once avoids magnifying the sprite's stair steps when it folds.
 const display=layer(actions,g=>{
  const raw=layer(actions,a=>a.drawImage(actions,0,0))
  const {data}=raw.getContext('2d').getImageData(0,0,actions.width,actions.height)
  for(let y=163;y<=204;y++){
   let l=20,r=65
   while(l<r&&data[4*(y*actions.width+l)+3]<128)l++
   while(r>l&&data[4*(y*actions.width+r)+3]<128)r--
   if(y>=169){
    const lit=x=>{
     const k=4*(y*actions.width+x)
     return data[k+2]>64&&data[k+2]-data[k]>28&&data[k+1]>34
    }
    while(l<r&&!lit(l))l++
    while(r>l&&!lit(r))r--
    // Register the original bezel and LCD independently, keeping their widths constant.
    g.drawImage(actions,22,173,7,1,0,y-163,6,1)
    g.drawImage(actions,l,y,r-l+1,1,6,y-163,55,1)
    g.drawImage(actions,52,173,3,1,61,y-163,4,1)
    continue
   }
   const inset=y<165?3:0
   g.drawImage(actions,l,y,r-l+1,1,inset,y-163,65-inset*2,1)
  }
 })
 const hingeY=200
 function notebook(q){
  if(q>=.86){c.drawImage(actions,148,201,68,21,188,198,74,22);return}
  c.drawImage(actions,34,205,70,16,189,200,75,21)
  const a=q*1.84
  c.save();c.translate(189,hingeY)
  c.transform(1,0,.20-.38*Math.sin(a),Math.cos(a),0,0)
  c.drawImage(display,0,0,65,42,0,-42,65,42);c.restore()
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
 // Restore the actual desk lip between the leg and torso layers, not a patch over the laptop.
 function deskLip(){
  c.save();path([[183,221],[287,221],[287,227],[275,231],[183,232]]);c.clip()
  c.drawImage(studio,0,0,W,H);c.restore()
 }
 function seated(sip,reach,t){
  if(!grip&&!reach&&!lid){
   const f=typeFrames[[0,1,3,2,0,2,1,0][Math.floor(t*8)%8]]
   c.drawImage(f,0,100,160,48,135,221,244,102)
   deskLip()
   c.drawImage(f,0,0,160,100,135,69,244,152)
   return
  }
  // Alternate pose: forearm and palm pivot as one from the shoulder. The
  // keyboard is separate only when his hands are no longer resting on it.
  if(sip>.96){
   c.drawImage(actions,116,90,115,46,146,219,190,104)
   deskLip()
   c.drawImage(actions,116,0,115,90,146,73,190,146)
   return
  }
  c.drawImage(actions,0,90,115,46,146,219,190,104)
  deskLip()
  c.drawImage(actions,0,0,115,54,146,73,190,88)
  c.drawImage(actions,63,54,52,13,250,161,86,21)
  c.drawImage(actions,0,67,115,23,146,182,190,37)
  const a=lid*1.84,armX=255,armY=170
  if(holding){
   // Hinge the sleeve at the elbow; the generated fingers and cup move as
   // a single unit. Both anchor points coincide with the complete sip frame.
   const elbowX=mix(199,226,sip),elbowY=mix(204,184,sip)
   const sleeve=(x,y,u,v)=>{
    c.save();c.translate(x,y);c.rotate(Math.atan2(y-v,x-u))
    const len=Math.hypot(u-x,v-y)
    c.drawImage(actions,37,54,28,13,-len-3,-10,len+6,21);c.restore()
   }
   sleeve(armX+1,armY,elbowX,elbowY)
   sleeve(elbowX,elbowY,cupX-14,cupY+8)
   c.save();c.translate(cupX,cupY);c.rotate(-.23*(1-sip))
   c.scale(1.65,1.62);c.translate(-172,-51)
   path([[157,43],[172,43],[178,45],[180,48],[178,55],[178,60],[157,60]])
   c.clip();c.drawImage(actions,0,0);c.restore()
   return
  }
  // As the lid flattens, transfer the fingertip from its raised outside
  // corner to the inset top of the case, then release the grip.
  const contact=ease((lid-.77)/.14)
  const tx=mix(mix(228,cupX-19,grip),209+16*Math.sin(a),reach)
  const ty=mix(mix(202+5*contact,cupY+6,grip)+6*Math.sin(grip*Math.PI),mix(hingeY-42*Math.cos(a),206,contact),reach)
  const dx=armX-tx,dy=armY-ty
  c.save();c.translate(armX,armY);c.rotate(Math.atan2(dy,dx))
  // Stretch the sleeve only: never stretch the fingers as they reach.
  const length=Math.hypot(dx,dy),hand=Math.min(length*.6,29)
  c.drawImage(actions,29,54,37,13,-length+hand-1,-10,length-hand+5,21)
  c.drawImage(actions,14,54,15,13,-length,-10,hand,21)
  c.restore()
 }
 let holding=false,grip=0,cupX=0,cupY=0,lid=0

 // One acoustic, one set of contours, three grips.
 function acoustic(x,y,angle=0,pivot=157){
  c.save();c.translate(Math.round(x),Math.round(y));c.rotate(angle)
  c.scale(1.12,1.12);c.drawImage(items,35,114,65,138,-33,114-pivot,65,138);c.restore()
 }
 function resting(){shadow(86,332,29);acoustic(86,332,-.10,251)}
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
  local(x,y,1.78,right,()=>{
   // Remove the original fist before bringing the gripping arm across the body.
   c.save();path([[-36,-119],[27,-119],[27,2],[-36,2],[-36,-56],[-10,-56],[-10,-76],[-36,-76]])
   c.clip();c.drawImage(poses,156,2,63,121,-36,-119,63,121);c.restore()
   const hand=-Math.abs(dx)/1.78
   c.drawImage(poses,162,45,21,17,hand-6,-76,21,17)
  })
  acoustic(x+dx,y-120,right?.05:-.05)
  local(x,y,1.78,right,()=>c.drawImage(poses,162,45,13,13,-Math.abs(dx)/1.78-6,-76,13,13))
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
   acoustic(x+60,y-99+6*a,mix(.07,1.27,a),157)
   local(x,y,1.71,false,()=>{
    c.drawImage(poses,86,184,18,15,28,-62,18,15)
    c.drawImage(poses,54,194,16,15,-4,-52,16,15)
   })
   return
  }
  const down=ease((q-.62)/.38)
  const strum=(Math.sin(t*10)+.22*Math.sin(t*20))*(Math.cos(t*1.7)>.91?.28:1)
  const pose=playFrames[4+Math.round(strum*3.6*down)]
  shadow(556,325,76)
  c.drawImage(pose,426,126,276,207)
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

  const [name,p]=scene(seconds,t,demo,reduced.matches)
  const hr=hour+minute/60,[rise,set]=[[9,16.3],[6,20.1],[4.5,22.3],[7.5,18.75]][season];
  const day=hr>=rise&&hr<set, twilight=!day&&demo?.mode!=='night'&&(Math.abs(hr-rise)<.8||Math.abs(hr-set)<.8);
  const weather=weatherAt({...parts,month,day:dayDate},hour,minute,season);

  const ending=name==='close'||name==='open'
  const closed=name==='absent'||name==='enter'||name==='exit'||name==='rise'&&(demo?.mode==='night'||query.get('act')==='leave'||!demo&&hour===4)||name==='seat'&&(query.get('act')==='return'||!demo&&hour===11&&minute===0&&seconds<39600+duration(enter))
  const shut=ending?(name==='close'?p:1-p):closed?1:0
  lid=ease((shut-.22)/.48)
  const lamp=!day&&name!=='absent'&&!(name==='exit'&&p>=.48)&&!(name==='enter'&&p<.52)
  const reach=ending?ease(shut/.22)*ease((.84-shut)/.15):0
  const sip=name==='tea'?ease((Math.min(p,1-p)-.13)/.30):0
  grip=name==='tea'?ease(Math.min(p,1-p)/.13):0
  holding=grip>.925
  cupX=161+78*sip
  cupY=208-52*Math.sin(sip*1.57)
  Object.assign(hero.dataset,{state:name,weather,light:day?'day':twilight?'twilight':'night',deskLight:lamp?'on':'off',test:demo?.mode||'auto',lid:lid===1?'closed':lid===0?'open':'moving'})
  c.imageSmoothingEnabled=false;c.clearRect(0,0,W,H)
  c.drawImage(studio,0,0,W,H)
  outside(day,twilight,season,weather,t);poster();holiday(season,month,dayDate)
  worklight(lamp)
  notebook(lid)
  if(!sip)shadow(161,218,11)
  if(!holding)coffee(cupX,cupY,0)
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

