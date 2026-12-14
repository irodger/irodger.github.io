const message=document.querySelector('#message')
const size=document.querySelector('#size')
const value=document.querySelector('#size-value')
const weight=document.querySelectorAll('[name="weight"]')
function fit(){
 message.style.height='auto'
 message.style.height='0px'
 message.style.height=message.scrollHeight+'px'
}
function update(){
 message.style.setProperty('--sample-weight',document.querySelector('[name="weight"]:checked').value)
 message.style.setProperty('--sample-size',size.value+'px')
 value.textContent=size.value+' px'
 fit()
}
message.addEventListener('input',fit)
size.addEventListener('input',update)
for(const option of weight)option.addEventListener('change',update)
for(const button of document.querySelectorAll('[data-sample]'))button.addEventListener('click',()=>{
 message.value=button.dataset.sample
 message.focus({preventScroll:true})
 message.setSelectionRange(message.value.length,message.value.length)
 fit()
})
let width=0
new ResizeObserver(([entry])=>{
 if(width===entry.contentRect.width)return
 width=entry.contentRect.width
 fit()
}).observe(message)
document.fonts.ready.then(fit)
document.fonts.addEventListener('loadingdone',fit)
update()
