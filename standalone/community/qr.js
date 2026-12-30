'use strict'
symbols.scan='<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z"/>'
function qrSvg(text){
 const qr=qrcode(0,'M')
 qr.addData(text)
 qr.make()
 return qr.createSvgTag({cellSize:6,margin:8,scalable:true})
}
let qrState=null
function qrStatus(text,tone){
 const el=dlg.querySelector('#qrStatus')
 if(el){el.textContent=text;el.dataset.tone=tone||''}
}
function qrSetImage(payload){
 const box=dlg.querySelector('#qrBox')
 if(!box)return
 box.innerHTML=qrSvg(payload)
 box.dataset.ready='1'
}
async function qrRefresh(){
 if(!dlg.open)return
 clearInterval(qrState?.timer)
 qrStatus('正在生成二维码…')
 const old=qrState
 if(old?.id)fetch('/qr/cancel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:old.id})}).catch(()=>{})
 try{
  const r=await fetch('/qr/create',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})
  if(!r.ok)throw Error('二维码生成失败')
  const j=await r.json()
  qrState={...j,timer:null}
  qrSetImage(j.payload)
  const code=dlg.querySelector('#qrCode');if(code)code.textContent=j.code
  const badge=dlg.querySelector('#qrPassBadge')
  if(badge)badge.textContent=j.pass?'管理员私钥通道已就绪':'管理员通道暂不可用'
  qrStatus('等待扫码…')
  qrState.timer=setInterval(qrPoll,1800)
 }catch(e){qrStatus(e.message,'error')}
}
async function qrPoll(){
 const s=qrState
 if(!s||!s.id)return
 try{
  const r=await fetch('/qr/status?id='+encodeURIComponent(s.id)+'&secret='+encodeURIComponent(s.secret),{cache:'no-store'})
  const j=await r.json()
  if(j.state==='user'){
   clearInterval(s.timer)
   if(j.user?.profile)delete j.user.profile
   save(j.user)
   dlg.close()
   notice('扫码登录成功，欢迎，'+(user?.username||''))
   if(!['/qr'].includes(location.pathname))load()
   return
  }
  if(j.state==='admin'){
   clearInterval(s.timer)
   qrStatus('管理员私钥双签通过，正在进入管理台…','ok')
   const target='https://localhost:3009/PyAdmin#handoff='+encodeURIComponent(j.admin.session)
   setTimeout(()=>location.assign(target),650)
   return
  }
  if(j.state==='expired'){clearInterval(s.timer);qrStatus('二维码已过期，请刷新','error');return}
  qrStatus('等待扫码…')
 }catch(e){qrStatus('网络异常，稍后重试','error')}
}
function openScanPanel(mode='auto'){
 qrState=null
 modal('扫码登录','<div class="qrPanel"><div class="qrHead"><span class="qrDot"></span><b>一张码，两种身份</b></div>'
 +'<div class="qrFrame"><div id="qrBox" class="qrBox"><span class="qrLoading">正在生成…</span></div><i class="qrCorner a"></i><i class="qrCorner b"></i><i class="qrCorner c"></i><i class="qrCorner d"></i></div>'
 +'<div class="qrBadges"><span>普通用户 · 会话确认</span><span id="qrPassBadge">管理员 · 私钥双签</span></div>'
 +'<p class="qrStatus" id="qrStatus" role="status">正在生成二维码…</p>'
 +'<div class="qrCodeRow"><small>核对码</small><b id="qrCode">------</b></div>'
 +'<div class="qrActions"><button type="button" class="primary" id="qrRefresh">刷新二维码</button><button type="button" class="link" id="qrCancel">取消</button></div>'
 +'<small class="qrHint">用户：用手机打开码内链接并确认。管理员：用星绒通行证 App 扫码，双签通过后自动进入 3009。</small></div>')
 openDrawer()
 dlg.querySelector('#qrRefresh').onclick=qrRefresh
 dlg.querySelector('#qrCancel').onclick=()=>dlg.close()
 dlg.addEventListener('close',()=>{clearInterval(qrState?.timer);if(qrState?.id)fetch('/qr/cancel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:qrState.id})}).catch(()=>{});qrState=null},{once:true})
 qrRefresh()
}
function qrConfirmPage(){
 const q=new URLSearchParams(location.search),id=q.get('id'),code=q.get('code')
 document.title='确认扫码登录 · 星绒社区'
 const hero=$('#hero');hero.className='nohero';hero.innerHTML=''
 const content=$('#content');content.className='subPage'
 if(!id||!code){content.innerHTML='<div class="meEmpty">'+icon('alert')+'<span>登录码无效</span></div>';return}
 if(!user){
  content.innerHTML='<div class="qrConfirm"><div class="qrPassIcon">'+icon('scan')+'</div><h1>扫码登录确认</h1><p>请先登录星绒社区，再确认这次登录。</p><div class="qrConfirmCode">核对码 <b>'+esc(code)+'</b></div>'+btn('a0','登录后确认','primary')+'</div>'
  return
 }
 content.innerHTML='<div class="qrConfirm"><div class="qrPassIcon">'+icon('scan')+'</div><h1>确认登录</h1><p>确认后，电脑端会以 <b>'+esc(user.nickname||user.username||'当前账号')+'</b> 登录。</p><div class="qrConfirmCode">核对码 <b>'+esc(code)+'</b></div><button type="button" class="primary" id="qrConfirmBtn">确认登录</button><p class="qrConfirmMsg" id="qrConfirmMsg" role="status"></p></div>'
 const b=$('#qrConfirmBtn')
 b.onclick=async()=>{
  b.disabled=true
  try{
   const r=await fetch('/qr/confirm',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+user.accessToken},body:JSON.stringify({id,code,session:user})})
   const j=await r.json()
   if(!r.ok)throw Error(j.error||'确认失败')
   $('#qrConfirmMsg').textContent='已确认，请回到电脑继续。'
   $('#qrConfirmMsg').dataset.tone='ok'
  }catch(e){$('#qrConfirmMsg').textContent=e.message;$('#qrConfirmMsg').dataset.tone='error';b.disabled=false}
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-go="scan"]')
 if(!b)return
 e.preventDefault();e.stopPropagation()
 openScanPanel(b.dataset.mode||'auto')
},true)
