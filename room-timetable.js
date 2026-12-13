// Wall-clock slots in Moscow. A walk takes precedence over window/guitar.
const min=60,hour=60*min
export const walkOutSeconds=9.4,walkInSeconds=10.4
const walks=[[12*hour+30*min,13*hour],[19*hour,19*hour+30*min]]
export function walkAt(seconds){
 for(const [from,to] of walks){
  if(seconds>=from&&seconds<to){
   const elapsed=seconds-from
   return {type:elapsed<walkOutSeconds?'out':'away',elapsed}
  }
  if(seconds>=to&&seconds<to+walkInSeconds)return {type:'in',elapsed:seconds-to}
 }
 return null
}
export function activitySlot(seconds){
 const base=Math.floor(seconds/hour)*hour, offset=seconds-base
 if(offset>=50*min)return {type:'guitar',start:base+50*min,end:base+hour}
 for(const slot of [10,30])if(offset>=slot*min&&offset<(slot+5)*min){
  const first=base+slot*min
  return {type:'window',start:first+(first===19*hour+30*min?walkInSeconds:0),end:first+5*min}
 }
 return null
}
