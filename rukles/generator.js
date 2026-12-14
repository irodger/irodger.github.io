import first from './words/first.js'
import second from './words/second.js'
import third from './words/third.js'

const section=document.querySelector('#generator')
const theme=document.querySelector('#rukles-theme')
const generate=document.querySelector('#make-rukles')
const slots=[0,1,2].map(i=>document.querySelector('#word-'+i))
const rerolls=[...section.querySelectorAll('.reroll')]
const announcement=document.querySelector('#gen-announce')
const fact=document.querySelector('#gen-fact')
const history=document.querySelector('#gen-history')
const past=document.querySelector('#gen-past')
const source=[first,second,third]
const key='irodger-rukles-history-v1'
let current=[], recent=[]
try {
 const raw=JSON.parse(localStorage.getItem(key) || '[]')
 if(Array.isArray(raw))recent=raw.filter(t=>typeof t==='string' && t.length<200).slice(0,5)
} catch {}

function pool(i){
 return theme.value==='all'?source[i]:source[i].filter(entry=>entry.params.includes(theme.value))
}
function choose(i){
 const list=pool(i)
 const distinct=list.filter(entry=>entry.name!==current[i]?.name)
 const available=distinct.length?distinct:list
 return available[Math.floor(Math.random()*available.length)]
}
function renderHistory(){
 history.replaceChildren(...recent.map(text=>{
   const li=document.createElement('li')
   li.textContent=text
   return li
 }))
 past.hidden=!recent.length
}
function syncRerolls(){
 rerolls.forEach((b,i)=>{
   b.disabled=!current.length||!pool(i).some(entry=>entry.name!==current[i].name)
 })
}
function show(){
 slots.forEach((slot,i)=>slot.textContent=current[i].name)
 const phrase=current.map(entry=>entry.name).join(' ')
 announcement.textContent=phrase
 fact.textContent=current[1].description||''
 fact.hidden=!fact.textContent
 generate.textContent='Ещё один!'
 recent=[phrase,...recent.filter(prior=>prior!==phrase)].slice(0,5)
 try {localStorage.setItem(key,JSON.stringify(recent))} catch {}
 renderHistory()
 syncRerolls()
}
generate.addEventListener('click',()=>{current=source.map((_,i)=>choose(i));show()})
rerolls.forEach((b,i)=>b.addEventListener('click',()=>{
 if(!current.length||b.disabled)return
 current[i]=choose(i)
 show()
}))
theme.addEventListener('change',()=>{
 if(current.length){current=source.map((_,i)=>choose(i));show()}
 else syncRerolls()
})
renderHistory()
section.hidden=false
if(location.hash==='#generator')section.scrollIntoView()
