(()=>{
 const online=location.hostname==='unitesys.github.io'&&location.pathname.startsWith('/hikeadv/')
 const root='projects/hikeadv-6656c/databases/(default)/documents'
 const api='https://firestore.googleapis.com/v1/'+root
 const stages=['teapot','qixing']
 const key=s=>'hike.stats.web.'+s
 const localCount=s=>Number(localStorage.getItem(key(s))||0)
 // 本機試玩與公開網站分開計數，不傳送帳號或裝置識別碼。
 async function record(stage){
  if(!stages.includes(stage))return
  if(!online){localStorage.setItem(key(stage),String(localCount(stage)+1));return}
  const writes=[{update:{name:root+'/hikeadvStats/'+stage,fields:{}},
   updateMask:{fieldPaths:['updatedAt']},
   updateTransforms:[{fieldPath:'web',increment:{integerValue:'1'}},{fieldPath:'updatedAt',setToServerValue:'REQUEST_TIME'}]}]
  const response=await fetch(api+':commit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({writes}),keepalive:true})
  if(!response.ok)throw Error()
 }
 window.addEventListener('hike:start',e=>record(e.detail).catch(()=>console.warn('本次遊玩未計入統計')))
 const dialog=document.querySelector('#playStats')
 if(!dialog)return
 const output=dialog.querySelector('output')
 const values=dialog.querySelectorAll('[data-count]')
 const format=new Intl.NumberFormat('zh-TW')
 async function count(stage){
  if(!online)return localCount(stage)
  const r=await fetch(api+'/hikeadvStats/'+stage,{cache:'no-store',signal:AbortSignal.timeout(8000)})
  const data=await r.json()
  if(r.status===404&&data.error?.status==='NOT_FOUND'&&data.error.message.includes('/hikeadvStats/'))return 0
  if(!r.ok)throw Error()
  return Number(data.fields.web.integerValue)
 }
 const refresh=dialog.querySelector('#refreshStats')
 async function load(){
  if(refresh.disabled)return
  refresh.disabled=true
  output.textContent='讀取中…'
  values.forEach(v=>v.textContent='—')
  try{
   const totals=await Promise.all(stages.map(count))
   if(totals.some(n=>!Number.isSafeInteger(n)||n<0))throw Error()
   const sum=totals[0]+totals[1]
   values.forEach(v=>v.textContent=format.format(v.dataset.count==='all'?sum:totals[Number(v.dataset.count)]))
   output.textContent=online?'全站累計 · 自統計功能上線起':'本機試玩 · 僅此瀏覽器'
  }catch{output.textContent='無法取得統計，請稍後重新整理。'}
  finally{refresh.disabled=false}
 }
 document.querySelector('#showStats').onclick=()=>{dialog.showModal();load()}
 refresh.onclick=load
})()
