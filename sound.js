let ctx
function fire(out){
 const buf=ctx.createBuffer(1,ctx.sampleRate*17,ctx.sampleRate)
 const data=buf.getChannelData(0)
 let crack=0,rumble=0
 for(let i=0;i<data.length;i++){
  const n=Math.random()*2-1
  if(Math.random()<6/ctx.sampleRate)crack=Math.random()**3*.65
  crack*=.995
  rumble=rumble*.983+n*.016
  data[i]=rumble*.85+n*(crack+.012)
 }
 const source=ctx.createBufferSource()
 source.buffer=buf;source.loop=true;source.connect(out);source.start()
 return ()=>source.stop()
}
function music(out){
 const chords=[[41,48,57,60,64],[40,47,55,59,62],[38,45,53,60,64],[43,50,53,59,62]]
 const melody=[76,72,69,67,71,74,67,64,69,72,76,79,74,71,67,62]
 function note(midi,at,level,duration,type='sine'){
  const o=ctx.createOscillator(),v=ctx.createGain()
  o.type=type;o.frequency.value=440*2**((midi-69)/12)
  v.gain.setValueAtTime(0,at);v.gain.linearRampToValueAtTime(level,at+.035)
  v.gain.exponentialRampToValueAtTime(.0001,at+duration)
  o.connect(v).connect(out);o.start(at);o.stop(at+duration)
 }
 let next=ctx.currentTime,bar=0
 function queue(){
  while(next<ctx.currentTime+1){
   const chord=chords[bar%4]
   chord.forEach((key,i)=>note(key,next+i*.024,i?.105:.23,4))
   for(let j=0;j<4;j++){
    const at=next+j*.8
    if(j%2===0)note(35,at,.21,.36)
    if((j+bar)%3)note(melody[bar%4*4+j],at+(j%2?.46:0),.08,1.8,'triangle')
   }
   bar++;next+=3.2
  }
 }
 queue()
 const id=setInterval(queue,300)
 return ()=>clearInterval(id)
}
const tracks=new Map()
let guitar=null
function prepareAudio(){
 ctx??=new AudioContext()
 if(ctx.state==='suspended')void ctx.resume().catch(()=>{})
}
for(const button of document.querySelectorAll('[data-track]')){
 const kind=button.dataset.track
 const slider=button.nextElementSibling
 let stop,out
 const isActive=()=>!!stop
 function setActive(enabled){
  if(enabled===isActive())return
  if(enabled){
   prepareAudio()
   out=ctx.createGain();out.gain.value=slider.value/100;out.connect(ctx.destination)
   stop=kind==='fire'?fire(out):music(out)
  }else{
   const old=out
   old.gain.setTargetAtTime(0,ctx.currentTime,.025)
   stop();stop=null;out=null
   setTimeout(()=>old.disconnect(),160)
  }
  button.setAttribute('aria-pressed',String(isActive()))
 }
 slider.oninput=()=>out?.gain.setTargetAtTime(slider.value/100,ctx.currentTime,.03)
 button.onclick=()=>{
  if(kind==='lofi')guitar=null // Manual control takes over, even during a performance.
  setActive(!isActive())
 }
 tracks.set(kind,{isActive,setActive})
}
export function armGuitarMusic(){
 const lofi=tracks.get('lofi')
 if(!lofi||lofi.isActive())return
 prepareAudio() // Unlock within the click/tap gesture; don't start music until the first pose.
 guitar={started:false,deadline:performance.now()+20_000}
}
export function syncGuitarMusic(playing,now){
 if(!guitar)return
 if(playing){
  if(!guitar.started){
   tracks.get('lofi').setActive(true)
   guitar.started=true
  }
 }else if(guitar.started||now>=guitar.deadline)cancelGuitarMusic()
}
export function cancelGuitarMusic(){
 if(guitar?.started)tracks.get('lofi')?.setActive(false)
 guitar=null
}
