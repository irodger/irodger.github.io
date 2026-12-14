const message=document.querySelector('#message')
const preview=document.querySelector('#preview-text')
const size=document.querySelector('#size')
const value=document.querySelector('#size-value')
function update(){
 preview.textContent=message.value
 preview.style.setProperty('--sample-weight',document.querySelector('[name="weight"]:checked').value)
 preview.style.setProperty('--sample-size',size.value+'px')
 value.textContent=size.value+' px'
}
message.addEventListener('input',update)
size.addEventListener('input',update)
for(const option of document.querySelectorAll('[name="weight"]'))option.addEventListener('change',update)
update()
