const $=s=>document.querySelector(s)
let player=null,hero=localStorage.getItem('guestHero')||'female',joining=false
const local=true
async function api(path,data){
 if(local)throw Error('線上試玩版不提供會員登入，照片與三角點牌保存在此瀏覽器')
 const r=await fetch('/api/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error('會員功能請使用 start.bat 啟動')
 const body=await r.json()
 if(!r.ok)throw Error(body.error)
 return body
}
function refresh(){
 $('#account').textContent=local?'訪客模式':player?'登出':'登入／註冊'
 $('#account').disabled=local
 $('#history').disabled=local
 $('#identity').textContent=player?player.name+'　·　完成 '+player.runs.length+' 次登山':'線上訪客試玩 · 照片與三角點牌保存在此瀏覽器'
 for(const b of document.querySelectorAll('[data-hero]'))b.setAttribute('aria-pressed',b.dataset.hero===hero)
}
function busy(value){for(const b of document.querySelectorAll('.lodge button:not(.stageGrid button)'))b.disabled=value;if(local){$('#account').disabled=true;$('#history').disabled=true}}
async function run(fn){
 busy(true);$('#status').textContent=''
 try{await fn()}catch(e){$('#status').textContent=e.message}finally{busy(false)}
}
for(const b of document.querySelectorAll('.dismiss'))b.onclick=()=>b.closest('dialog').close()
for(const b of document.querySelectorAll('[data-hero]'))b.onclick=()=>run(async()=>{
 const next=b.dataset.hero
 if(player)await api('hero',{hero:next,player:player.id})
 else localStorage.setItem('guestHero',next)
 hero=next;refresh()
})
$('#account').onclick=()=>run(async()=>{
 if(!player)return $('#member').showModal()
 await api('logout',{});player=null;hero=localStorage.getItem('guestHero')||'female';refresh()
})
$('#switchAuth').onclick=()=>{
 joining=!joining;$('#nickname').hidden=!joining;$('#nickname input').required=joining
 $('#auth input[type=password]').autocomplete=joining?'new-password':'current-password'
 $('#submitAuth').textContent=joining?'建立玩家':'登入'
 $('#switchAuth').textContent=joining?'已有帳號，登入':'建立新玩家'
 $('#auth output').textContent=''
}
$('#auth').onsubmit=async e=>{
 e.preventDefault();$('#submitAuth').disabled=true
 try{
  player=await api(joining?'signup':'login',{...Object.fromEntries(new FormData(e.target)),hero})
  hero=player.hero;e.target.reset();$('#auth output').textContent='';$('#member').close();refresh()
 }catch(e){$('#auth output').textContent=e.message}finally{$('#submitAuth').disabled=false}
}
$('#history').onclick=()=>{
 if(!player)return $('#member').showModal()
 const photos=player.items.filter(i=>i.kind==='photo')
 const names={greens:'野菜',berry:'野果',fungi:'蕈類'}
 $('#stats').textContent=['自然照片 '+photos.length+'/13',...player.items.filter(i=>i.kind!=='photo').map(i=>i.kind==='badge'?'茶壺山三角點牌 · '+i.value:names[i.item]+' × '+i.quantity)].join('　')
 $('#gallery').replaceChildren(...photos.map(i=>{const img=new Image();img.src=i.value;img.alt='自然照片';return img}))
 $('#runs').textContent=player.runs.length?'':'尚未完成登山挑戰'
 for(const r of player.runs){
  const row=document.createElement('div')
  row.textContent='無耳茶壺山 · '+new Date(r.finished).toLocaleString('zh-TW')+' · '+Math.floor(r.seconds/60)+' 分 '+(Math.floor(r.seconds)%60)+' 秒'
  $('#runs').append(row)
 }
 $('#records').showModal()
}
$('#guide').onclick=()=>{
 const book=window.open('handbook.html','hikeHandbook')
 if(book)book.focus()
 else location.href='handbook.html'
}
let stage='teapot'
for(const btn of document.querySelectorAll('[data-stage]'))btn.onclick=()=>{
 stage=btn.dataset.stage
 for(const b of document.querySelectorAll('[data-stage]'))b.setAttribute('aria-pressed',String(btn===b))
}
$('#go').onclick=()=>location.href='trail.html?'+stage
run(async()=>{if(!local)player=await api('me');hero=player?.hero||hero;refresh()})
window.onpageshow=e=>{if(e.persisted)location.reload()}
