(()=>{
 let ctx,next=0,index=0
 const pref=k=>Number(localStorage.getItem('hike.'+k)??(k==='music'?35:65))/100
 function note(freq,t,d,v,type='sine',end=freq){
  if(!ctx||!v)return
  const osc=ctx.createOscillator(),gain=ctx.createGain()
  osc.type=type;osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+d)
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(v,t+.025);gain.gain.exponentialRampToValueAtTime(.0001,t+d)
  osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+d)
 }
 const melody=[76,79,81,0,79,76,74,0,72,74,76,79,74,0,0,0,69,72,76,0,79,81,83,0,81,79,76,74,72,0,0,0]
 const hz=n=>440*2**((n-69)/12)
 function play(){
  if(!ctx||ctx.state!=='running')return
  next=Math.max(next,ctx.currentTime)
  while(next<ctx.currentTime+.2){
   const k=index%32,v=pref('music')
   if(melody[k])note(hz(melody[k]),next,.88,v*.11)
   const bass=[48,43,45,41][Math.floor(k/8)]
   note(hz(bass+[0,7,12,7][k%4]),next,1.5,v*.075,'triangle')
   next+=.34;index++
  }
 }
 function unlock(){
  if(!window.AudioContext)return
  if(!ctx){ctx=new AudioContext();setInterval(play,125)}
  if(ctx.state==='suspended')ctx.resume()
 }
 for(const event of ['pointerdown','keydown'])document.addEventListener(event,unlock,true)
 document.addEventListener('visibilitychange',()=>{if(ctx)document.hidden?ctx.suspend():ctx.resume()})
 window.chime=kind=>{
  if(!ctx)return
  const t=ctx.currentTime,v=pref('effects')*.14
  if(kind.startsWith('ambush')){
   const voice=Number(kind.slice(-1))
   if(voice===0)[880,1175,880].forEach((f,i)=>note(f,t+.46+i*.105,.14,v*.65,'sine',f*.78))
   if(voice===1)[130,106,80].forEach((f,i)=>note(f,t+.45+i*.1,.32,v*.86,'triangle',48))
   if(voice===2)[587,698,523].forEach((f,i)=>note(f,t+.44+i*.19,.42,v*.55,'sine',f*.91))
   for(const delay of [0,.24]){
    note(640,t+delay,.22,v*1.15,'triangle',1040)
    note(320,t+delay,.22,v*.55,'sine',520)
   }
  }
  else if(kind==='win'||kind==='find')[523,659,784,...(kind==='win'?[1047,1318]:[])].forEach((f,i)=>note(f,t+i*.12,.65,v))
  else if(kind==='step')note(110,t,.09,v*.23,'triangle',58)
  else if(kind==='lost')note(330,t,.75,v,'triangle',82)
  else if(kind==='camera'){note(1200,t,.06,v);note(850,t+.07,.06,v)}
  else if(['j','h','k'].includes(kind))note(kind==='h'?145:480,t,.19,v,'triangle',65)
  else note(640,t,.12,v*.55,'sine',920)
 }
 document.addEventListener('click',e=>{if(e.target.closest('button,summary'))chime('tap')})
 const panel=document.createElement('dialog')
 panel.id="volume";panel.className='soundBox'
 panel.innerHTML='<button class="dismiss" aria-label="關閉">×</button><h2>音量設定</h2>'
 for(const [id,label] of [['music','背景音樂'],['effects','遊戲音效']]){
  const row=document.createElement('label')
  row.innerHTML=label+' <output></output><input type="range" min="0" max="100">'
  const input=row.querySelector('input')
  input.value=Math.round(pref(id)*100)
  const show=()=>row.querySelector('output').textContent=input.value+'%'
  show();input.oninput=()=>{localStorage.setItem('hike.'+id,input.value);show()}
  input.onchange=()=>chime('tap')
  panel.append(row)
 }
 panel.firstChild.onclick=()=>panel.close()
 document.body.append(panel)
 document.querySelector('#audio').onclick=()=>panel.showModal()
 const full=document.querySelector('#full'),root=document.documentElement
 const active=()=>document.fullscreenElement||document.webkitFullscreenElement
 const sync=()=>{if(!active())sessionStorage.removeItem('hike.full');full.textContent=active()?'退出全螢幕':'全螢幕'}
 for(const e of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(e,sync)
 async function enter(){
  try{
   if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'})
   else if(root.webkitRequestFullscreen)await root.webkitRequestFullscreen()
   else throw Error()
   sessionStorage.setItem('hike.full','1')
  }catch{
   sessionStorage.removeItem('hike.full')
   alert('瀏覽器未開放全螢幕。手機可嘗試從瀏覽器選單加入主畫面，再由主畫面啟動。')
  }
 }
 full.onclick=async()=>{
  if(!active())return enter()
  sessionStorage.removeItem('hike.full')
  if(document.exitFullscreen)await document.exitFullscreen()
  else document.webkitExitFullscreen()
 }
 document.addEventListener('click',e=>{
  if(e.target.closest('#depart,#go,.links a,#brief a,#teaEnd a')){
   if(active())sessionStorage.setItem('hike.full','1')
   else if(e.target.closest('#depart')&&sessionStorage.getItem('hike.full'))enter()
   else sessionStorage.removeItem('hike.full')
  }
 },true)
})()