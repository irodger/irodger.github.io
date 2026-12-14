// Materials for the existing art. Only the binding and hardware are graded;
// the alpha, geometry, characters, and all pose frames stay untouched.
const regions={
 front:{10:[[88,130,139,196],[97,75,122,98]]},
 master:{
  0:[[80,162,145,245],[96,91,127,124]],
  2:[[168,164,233,245],[184,90,215,124]],
  3:[[136,148,196,226],[152,79,180,112]],
  8:[[110,149,166,224],[125,83,153,110]]
 },
 walk:Object.fromEntries(Array.from({length:8},(_,i)=>[i,[[118,141,175,214],[133,77,162,105]]])),
 seat:{
  0:[[79,123,145,197],[147,68,174,98]],
  1:[[57,126,133,191],[151,101,179,128]],
  2:[[39,133,117,193],[148,112,171,140]],
  3:[[40,133,117,193],[149,114,172,140]],
  4:[[39,133,117,193],[148,112,172,140]],
  5:[[74,118,145,194],[147,68,177,98]],
  6:[[103,138,164,215],[121,83,149,109]],
  7:[[102,138,164,215],[117,85,145,112]]
 }
}
const bindingTones={
 front:[[232,202,175]],
 master:[[216,179,149]],
 walk:[[214,179,149],[236,199,167]],
 seat:[]
}
export function guitarMaterials(image,kind,cellWidth,cellHeight){
 const canvas=document.createElement('canvas')
 canvas.width=image.width;canvas.height=image.height
 const c=canvas.getContext('2d',{willReadFrequently:true})
 c.drawImage(image,0,0)
 const raster=c.getImageData(0,0,canvas.width,canvas.height),data=raster.data
 for(const [id,tiles] of Object.entries(regions[kind])){
  const ox=id%4*cellWidth,oy=Math.floor(id/4)*cellHeight
  for(const [material,[left,top,right,bottom]] of tiles.entries()){
   for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
    const i=((oy+y)*canvas.width+ox+x)*4
    const [r,g,b,a]=data.subarray(i,i+4)
    // The amber edge pixels are intentional variants of the cream binding,
    // not skin. Match them only inside the instrument's body region.
    const edgeTone=material===0&&bindingTones[kind].some(([rr,gg,bb])=>r===rr&&g===gg&&b===bb)
    if(!a||!edgeTone&&(r<114||g<103||Math.abs(r-g)>27||g-b< -9))continue
    const level=(r*.32+g*.55+b*.13)
    // Keep a soft gray light on the side wall without a bright front outline.
    // The tiny chrome pins keep a brighter cool reflection than the binding.
    const side=1-Math.max(0,Math.min(1,((x-left)/(right-left)-.30)/.54))
    const ySide=Math.max(0,Math.min(1,(y-top)/(bottom-top)*1.6))
    const tint=material?Math.round(68+level*.46):Math.round(25+side*ySide*30+level*.28)
    data[i]=material?tint-4:tint;data[i+1]=tint;data[i+2]=material?tint+9:tint+4
   }
  }
 }
 c.putImageData(raster,0,0)
 return canvas
}
