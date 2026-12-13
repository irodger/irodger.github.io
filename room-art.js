export function makeRoomArt(atlas,instrument){
 const make=(w,h)=>{const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;return canvas};
 const box=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const shape=(c,color,points)=>{c.fillStyle=color;c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();c.fill()};
 const fx=make(atlas.naturalWidth,atlas.naturalHeight), art=fx.getContext("2d",{willReadFrequently:true});
 art.drawImage(atlas,0,0);
 // Neutralize the old instrument under the new guitar while preserving both hands.
 const hand=[[1552,125,19,10],[1593,110,13,12]];
 const old=art.getImageData(1545,96,79,56);
 const within=(x,y)=>((x-1563)/19)**2+((y-133)/17)**2<1.17 || (x>=1568&&Math.abs(y-(137-(x-1568)*.62))<8);
 for(let y=0;y<56;y++)for(let x=0;x<79;x++){
  const sx=x+1545,sy=y+96,i=(y*79+x)*4,[r,g,b]=old.data.subarray(i,i+3);
  if(!within(sx,sy)||hand.some(([a,b,w,h])=>sx>=a&&sx<a+w&&sy>=b&&sy<b+h)||r<g*1.1||g<b*.9)continue;
  const v=Math.round((r+g+b)/8);old.data.set([v-3,v-4,v+5],i);
 }
 art.putImageData(old,1545,96);
 const deskDay=make(274,246), light=deskDay.getContext('2d',{willReadFrequently:true});
 light.drawImage(atlas,12,262,274,246,0,0,274,246);
 const source=light.getImageData(0,0,274,246);
 for(let y=74;y<176;y++)for(let x=49;x<265;x++){
  const i=(y*274+x)*4,[r,g,b]=source.data.subarray(i,i+3);
  const bulb=y>=92&&y<=110&&x>=149&&x<=185;
  const spill=Math.max(0,1-Math.hypot((x-169)/117,(y-143)/57));
  const warm=Math.max(0,Math.min(1,(r-b-28)/130));
  const k=bulb&&r>150&&g>90?1:spill*warm*.92;
  source.data[i]=r*(1-k)+(bulb?53:r*.69)*k;
  source.data[i+1]=g*(1-k)+(bulb?35:Math.min(179,r*.61))*k;
  source.data[i+2]=b*(1-k)+(bulb?56:Math.min(194,r*.73))*k;
 }
 light.putImageData(source,0,0);
 const mug=make(18,18), m=mug.getContext("2d");
 shape(m,"#291528",[[2,4],[13,4],[13,6],[17,6],[17,13],[13,14],[12,16],[3,16],[2,14]]);
 box(m,"#a96a68",4,6,8,8);box(m,"#eeb397",4,5,8,2);box(m,"#6e3c4c",5,6,6,1);box(m,"#eeb397",13,7,3,2);box(m,"#a96a68",15,8,1,4);box(m,"#eeb397",13,11,2,2);box(m,"#d28c80",4,8,2,5);
 function drawGuitar(c,x,y,scale,angle=0){
  c.save();c.translate(Math.round(x),Math.round(y));c.rotate(angle);c.scale(scale,scale);c.drawImage(instrument,-20,-78);c.restore();
 }
 function worktop(c,t,sipping,off,day=false){
  // Patch the two ambiguous shapes out of the baked background, not over the real laptop.
  const wall=c.createLinearGradient(81,128,155,164);wall.addColorStop(0,off?"#281d32":day?"#62445f":"#85505c");wall.addColorStop(.40,off?"#362433":day?"#8b6a82":"#b47364");wall.addColorStop(.76,off?"#483029":day?"#b098a7":"#e09a70");wall.addColorStop(1,off?"#513329":day?"#b8a0ad":"#efa571");
  shape(c,wall,[[82,136],[122,136],[122,150],[126,156],[126,166],[80,166],[80,159],[82,151]]);
  shape(c,wall,[[127,148],[153,148],[154,157],[157,163],[157,166],[126,166],[126,160]]);
  box(c,off?"#513229":day?"#927080":"#ce844c",81,164,76,3);
  box(c,off?"#251823":"#66383e",125,163,25,3);
  box(c,off?"#51332d":"#a27554",129,160,17,4);box(c,off?"#3b2425":day?"#ae8698":"#e1a76f",131,159,12,2);
  box(c,off?"#302023":"#7f573d",133,139,3,21);box(c,off?"#483029":day?"#bba0ac":"#e4ad65",134,138,1,21);
  if(!sipping){c.drawImage(mug,99,150);if(!off)for(let i=0;i<3;i++){
   const y=151-(t*7+i*5)%16;if(y<148)box(c,"#ffe5bf65",106+Math.round(Math.sin(t+i)*2),y,1,3);
  }}
 }
 function playHands(c,x,y,h,t){
  c.save();c.translate(x-46,y-h);
  const parts=[[[1553,126],[1558,123],[1565,124],[1571,129],[1569,134],[1563,136],[1555,132]],[[1593,113],[1598,109],[1604,110],[1606,115],[1601,122],[1594,120]]];
  for(const [i,p] of parts.entries()){c.save();if(i===0&&t%14<8)c.translate(0,Math.round(Math.sin(t*21)));c.beginPath();for(const [a,b] of p)c.lineTo(a-1532,b-60);c.closePath();c.clip();c.drawImage(atlas,1532,60,91,130,0,0,91,130);c.restore();}
  c.restore();
 }
 return {fx,deskDay,worktop,drawGuitar,playHands};
}
