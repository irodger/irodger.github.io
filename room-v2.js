
import {acts,activity,phase,roomTime,weatherAt,clock,query,seasons} from './room.js'

const W=1086,H=362, deskX=295, deskY=322, guitarX=70, guitarActor=112, puffX=566, puffY=316, floorY=329;
const clamp=n=>Math.max(0,Math.min(1,n));
const lerp=(a,b,p)=>a+(b-a)*clamp(p);

export function roomV2({plate,roman,fox,world,atlas,guitar,reduced}){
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
 const rightPane=[[461,40],[554,40],[554,188],[461,188]];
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
 function atlasSprite(sheet,index,cols,sw,sh,x,y,scale,flip=false,filter='none'){
  c.save();c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1);
  c.imageSmoothingEnabled=false;c.filter=filter;
  const w=Math.round(sw*scale),h=Math.round(sh*scale);
  c.drawImage(sheet,index%cols*sw,Math.floor(index/cols)*sh,sw,sh,-Math.round(w/2),-h,w,h);c.restore();
 }
 const seatShadow=(x,y,r)=>{c.fillStyle='#160d22a0';c.beginPath();c.ellipse(x,y-1,r,2.4,0,0,Math.PI*2);c.fill()};
 function dog(t,col){
  const u=t%71,walk=u>=27&&u<34||u>=50&&u<57;
  const x=u<27?437:u<34?lerp(437,613,(u-27)/7):u<50?613:u<57?lerp(613,437,(u-50)/7):437;
  const frame=u<24||u>60?0:walk?[3,4,5,4][Math.floor(t*4)%4]:u>34&&u<39?2:1;
  seatShadow(x,338,frame===0?43:32);
  atlasSprite(fox,frame,3,106,76,x,339,1.04,u>=27&&u<50,col);
 }
 function props(t,season,month,day){
  if(season===0){
   c.drawImage(atlas,1366,271,111,148,694,125,109,188);
   c.drawImage(atlas,1541,325,57,51,733,285,38,35);
  }
  if(season===3&&((month===10&&day>=20)||(month===11&&day<=2)||manual))c.drawImage(atlas,1480,319,56,55,765,293,38,37);
 }
 function visuals(name,p,t,lamp,laptop,color){
  const seated=name==='code'||name==='tea'||name==='rise'&&p<.24||name==='seat'&&p>.76;
  const playing=name==='play'||name==='sit'&&p>.56||name==='up'&&p<.44;
  const routes={toGuitar:[deskX,guitarActor],carry:[guitarActor,puffX],carryBack:[puffX,guitarActor],toDesk:[guitarActor,deskX],exit:[deskX,-124],enter:[-124,deskX],stroll:[deskX,470],back:[470,deskX]};
  const held=playing||['carry','carryBack','sit','up'].includes(name)||name==='pickup'&&p>.5||name==='drop'&&p<.5;
  if(!held){
   c.save();c.translate(guitarX,330);c.rotate(-.08);c.filter=color;c.drawImage(guitar,0,0,40,102,-24,-129,49,131);c.restore();
  }
  // The desk image already includes its mug. No second mug is drawn in the preview.
  if(seated){
   seatShadow(deskX+14,deskY,46);
   atlasSprite(roman,1,3,118,132,deskX,deskY,1.60,false,color);
   return;
  }
  seatShadow(deskX+18,deskY,43);atlasSprite(roman,0,3,118,132,deskX+18,deskY,1.60,false,color);
  if(name==='absent')return;
  let frame=4,x=deskX,y=deskY,flip=false;
  const ground=x=>x===deskX?deskY:x===puffX?puffY:floorY;
  if(routes[name]){
   const [a,b]=routes[name];x=lerp(a,b,p);y=lerp(ground(a),ground(b),p);
   const steps=Math.floor(Math.abs(b-a)*p/14)%4;frame=[5,4,6,4][steps];flip=b>a;
  }
  if(name==='rise'||name==='seat')frame=name==='rise'?(p<.68?3:4):(p>.32?3:4);
  if(name==='pickup'||name==='drop'){x=guitarActor;y=floorY;frame=held?7:3;}
  if(name==='carry'||name==='carryBack')frame=7;
  if(['sit','up','play'].includes(name)){x=puffX;y=puffY;frame=playing?8:7;}
  if(name==='phone'){x=470;y=floorY;}
  seatShadow(x,y,playing?47:23);
  atlasSprite(roman,frame,3,118,132,x,y,playing?1.45:1.60,flip,color);
  if(playing&&!reduced.matches&&t%15<9){c.fillStyle='#e2baff';c.font='bold 14px sans-serif';for(let i=0;i<2;i++)c.fillText('♫',564+i*12+Math.sin(t+i)*4,216-(t*19+i*25)%53);}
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
  const [name,p]=demo?.mode==='guitar'?(reduced.matches?['play',0]:phase(acts.guitar,demo.elapsed))
   :demo?.mode==='night'?(reduced.matches||demo.elapsed>=7.5?['absent',0]:phase(acts.leave,demo.elapsed))
   :demo?.mode==='day'?['code',0]:activity(seconds,t,reduced.matches);
  const hr=hour+minute/60,[rise,set]=[[9,16.3],[6,20.1],[4.5,22.3],[7.5,18.75]][season];
  const day=hr>=rise&&hr<set, twilight=!day&&demo?.mode!=='night'&&(Math.abs(hr-rise)<.8||Math.abs(hr-set)<.8);
  const weather=weatherAt({...parts,month,day:dayDate},hour,minute,season);
  const asleep=name==='absent'||name==='enter'||name==='exit'&&p>=.16,lamp=!day&&!asleep;
  hero.dataset.state=name;hero.dataset.weather=weather;hero.dataset.light=day?'day':twilight?'twilight':'night';hero.dataset.deskLight=lamp?'on':'off';hero.dataset.test=demo?.mode||'auto';
  c.clearRect(0,0,W,H);c.imageSmoothingEnabled=false;
  c.drawImage(plate,1,2,plate.naturalWidth-2,plate.naturalHeight-4,0,0,W,H);
  outside(day,twilight,season,weather,t);
  props(t,season,month,dayDate);
  c.save();if(asleep&&!day)box(0,0,W,H,'#0b112452');c.globalCompositeOperation='screen';
  if(day) light(444,202,280,season===0?'#b9d5ff65':'#f9dfa16a');
  if(lamp){
   c.save();path([[187,120],[225,115],[293,222],[151,223]]);c.clip();
   light(206,139,112,'#ffb35e96');
   c.restore();shape([[194,120],[215,113],[220,114],[201,123]],'#ffdd9b');
  }
  if(!asleep){
   shape([[194,160],[253,157],[262,199],[201,201]],'#223a75');
   for(let i=0;i<6;i++)box(207+i%2*4,166+i*4,8+(i*11+Math.floor(t*3))%25,1,'#7696cf');
  }
  light(693,267,106,'rgba(255,87,20,'+(.45+.07*Math.sin(t*8))+')');c.restore();
  c.save();c.globalCompositeOperation='screen';
  const fx=[943,992,1045,1097][Math.floor(t*8)%4];
  c.drawImage(atlas,fx,282,42,58,669,224,43,59);
  c.restore();
  if(name==='tea')for(let i=0;i<3;i++){const f=(t*8+i*5)%17;box(169+Math.sin(t+i)*2,195-f,1,2,'#e6cdc380');}
  const grade=asleep&&!day?'brightness(.67) saturate(.62)':day?'brightness(1.02) saturate(.76)':'saturate(.88)';
  dog(t,grade);visuals(name,p,t,lamp,!asleep,grade);
 };
}
