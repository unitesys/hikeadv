(()=>{
 const strap=document.querySelector('.lobby .strap')
 const brand=document.createElement('div')
 brand.className='v5Brand'
 const channel=document.createElement('a')
 channel.href='https://www.youtube.com/channel/UCfwpTLtPJEbrPRxIKJtxMwg'
 channel.target='_blank'
 channel.rel='noopener noreferrer'
 channel.title='前往趴趴走的青鳥 YouTube 頻道（另開分頁）'
 channel.innerHTML='<img src="../images/bluebird-logo09.png" alt="趴趴走的青鳥 YouTube 頻道（另開分頁）">'
 channel.querySelector('img').alt=''
 channel.append('青鳥山林誌')
 strap.before(brand)
 brand.append(channel,strap)
 const button=document.createElement('button')
 button.id='v5DemoOpen'
 button.type='button'
 button.setAttribute('aria-haspopup','dialog')
 button.innerHTML='<span aria-hidden="true">▶</span> 遊戲展示'
 const modal=document.createElement('dialog')
 modal.id='v5Demo'
 modal.setAttribute('aria-labelledby','v5DemoTitle')
 modal.innerHTML='<div><strong id="v5DemoTitle">遊戲展示 · 無耳茶壺山與七星山</strong><button type="button" aria-label="關閉展示" autofocus>×</button></div><video controls playsinline preload="none" aria-label="兩座山的實際登山畫面"></video><p role="status" hidden>影片載入失敗，請關閉後重試。</p>'
 document.body.append(button,modal)
 const video=modal.querySelector('video'),message=modal.querySelector('p')
 button.onclick=()=>{
  message.hidden=true
  modal.showModal()
  video.src='../recordings/v5-demo.mp4'
  video.play().catch(()=>{if(video.error&&modal.open)message.hidden=false})
 }
 video.onerror=()=>{if(modal.open)message.hidden=false}
 modal.querySelector('button').onclick=()=>modal.close()
 modal.onclick=e=>{if(e.target===modal)modal.close()}
 modal.onclose=()=>{
  video.pause()
  video.removeAttribute('src')
  video.load()
 }
 window.addEventListener('pagehide',()=>{if(modal.open)modal.close()})
})()
