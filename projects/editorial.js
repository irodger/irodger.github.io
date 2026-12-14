const feedback=document.querySelector('#quarto-feedback')
for(const button of document.querySelectorAll('[data-quarto]')){
 button.addEventListener('click',()=>{
  feedback.textContent=button.dataset.quarto==='tall'?'Да. Высокая фигура завершит ряд из четырёх высоких.':'Низкая не завершит этот ряд. Опасно отдать высокую.'
 })
}
const svgFix=document.querySelector('#svg-fix')
if(svgFix){
 svgFix.addEventListener('click',()=>{
  const fixed=svgFix.getAttribute('aria-pressed')!=='true'
  svgFix.setAttribute('aria-pressed',String(fixed))
  svgFix.textContent=fixed?'Показать коллизию':'Развести ID'
  document.querySelector('#lab-circle').setAttribute('fill',fixed?'url(#design-paint)':'url(#sales-paint)')
  const ids=document.querySelectorAll('#svg-demo-ids code')
  ids[0].textContent=fixed?'url(#paint0-a)':'url(#paint0)'
  ids[1].textContent=fixed?'url(#paint0-b)':'url(#paint0)'
  document.querySelector('#svg-demo-caption').textContent=fixed?'У каждой фигуры теперь ссылка на свой градиент.':'Схема коллизии: обе фигуры ссылаются на один градиент.'
 })
}
