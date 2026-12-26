const $=s=>document.querySelector(s)
let hero=localStorage.getItem('guestHero')||'female'
function refresh(){
 for(const b of document.querySelectorAll('[data-hero]'))b.setAttribute('aria-pressed',b.dataset.hero===hero)
}
for(const b of document.querySelectorAll('.dismiss'))b.onclick=()=>b.closest('dialog').close()
for(const b of document.querySelectorAll('[data-hero]'))b.onclick=()=>{
 hero=b.dataset.hero
 localStorage.setItem('guestHero',hero)
 refresh()
}
$('#history').onclick=()=>$('#records').showModal()
refresh()
$('#guide').onclick=()=>{
 const book=window.open('v4-handbook.html','hikeHandbook')
 if(book)book.focus()
 else location.href='v4-handbook.html'
}
let stage='teapot'
for(const btn of document.querySelectorAll('[data-stage]'))btn.onclick=()=>{
 stage=btn.dataset.stage
 for(const b of document.querySelectorAll('[data-stage]'))b.setAttribute('aria-pressed',String(btn===b))
}
document.querySelector('[data-stage=teapot]').click()
$('#go').onclick=()=>location.href='v4-trail.html?'+stage
window.onpageshow=e=>{if(e.persisted)location.reload()}
