const tabs=Array.from(document.querySelectorAll('[role=tab]'))
function selectPage(tab){
 for(const button of tabs){
  const chosen=button===tab
  button.setAttribute('aria-selected',chosen)
  button.tabIndex=chosen?0:-1
  const page=document.getElementById(button.getAttribute('aria-controls'))
  page.hidden=!chosen
  if(chosen)page.scrollTop=0
 }
 history.replaceState(null,'','#'+tab.getAttribute('aria-controls'))
}
function fromHash(){
 selectPage(tabs.find(tab=>tab.getAttribute('aria-controls')===location.hash.slice(1))||tabs[0])
}
function closeBook(){
 if(window.opener&&!window.opener.closed)window.close()
 else location.href='v4-home.html'
}
for(const button of document.querySelectorAll('[data-dismiss]'))button.onclick=closeBook
for(const [index,tab] of tabs.entries()){
 tab.onclick=()=>selectPage(tab)
 tab.onkeydown=e=>{
  const n=tabs.length
  const next={ArrowRight:(index+1)%n,ArrowLeft:(index+n-1)%n,Home:0,End:n-1}[e.key]
  if(next===undefined)return
  e.preventDefault()
  selectPage(tabs[next])
  tabs[next].focus()
 }
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeBook()})
window.addEventListener('hashchange',fromHash)
fromHash()
