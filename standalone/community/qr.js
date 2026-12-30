'use strict'
symbols.scan='<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M4.5 12h15"/>'
symbols.switchCam='<path d="M4 8.5h3l1.5-2h7L17 8.5h3a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1Z"/><path d="M9 14a3 3 0 0 1 5.2-2M15 14a3 3 0 0 1-5.2 2"/><path d="M14.5 10.5V12H13M9.5 17.5V16H11"/>'
symbols.fingerprint='<path d="M12 4.2a7.8 7.8 0 0 0-7.8 7.8v2.2M12 4.2a7.8 7.8 0 0 1 7.8 7.8v3.2a2.8 2.8 0 0 1-2.8 2.8M8.2 12a3.8 3.8 0 0 1 7.6 0v3.4a4.6 4.6 0 0 0 4.6 4.6M5.4 18.4A4.6 4.6 0 0 1 4.2 15v-3a7.8 7.8 0 0 1 3.6-6.6M12 12v4.2a6.6 6.6 0 0 0 6.6 6.6"/>'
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
}
function qrStop(){
 if(qrState?.timer)clearInterval(qrState.timer)
 qrState=null
}
async function qrRefresh(){
 if(!dlg.open)return
 qrStop()
 qrStatus('正在生成二维码…')
 try{
  const j=await api('auth/qr/create','post',{}, {}, true)
  qrState={...j,timer:null}
  qrSetImage(j.qrPayload)
  qrStatus('等待星绒 App 扫码…')
  qrState.timer=setInterval(qrPoll,j.pollIntervalMs||2000)
 }catch(e){qrStatus(e.message||'二维码生成失败','error')}
}
async function qrPoll(){
 const s=qrState
 if(!s)return
 try{
  const j=await api('auth/qr/'+encodeURIComponent(s.qrId)+'/status?pollSecret='+encodeURIComponent(s.pollSecret))
  if(j.status==='CONFIRMED'){
   qrStop()
   qrStatus('已确认，正在登录…','ok')
   const pair=await api('auth/qr/'+encodeURIComponent(s.qrId)+'/exchange','post',{pollSecret:s.pollSecret},{},true)
   authSuccess(pair,'扫码登录成功')
   return
  }
  if(j.status==='SCANNED'){qrStatus('已扫码'+(j.maskedNickname?'：'+j.maskedNickname:'')+'，请在手机上确认');return}
  if(j.status==='EXPIRED'){qrStop();qrStatus('二维码已过期，请刷新','error');return}
  if(j.status==='CANCELLED'){qrStop();qrStatus('已在手机上取消，请刷新','error');return}
  if(j.status==='CONSUMED'){qrStop();qrStatus('本次登录已完成','ok');return}
  qrStatus('等待星绒 App 扫码…')
 }catch(e){qrStatus('网络异常，稍后重试','error')}
}
function qrPassHTML(){
 return '<div class="qrPanel passQr"><div class="qrHead"><span class="qrDot"></span><b>星绒 App 扫码登录</b></div>'
 +'<div class="qrFrame"><div id="qrBox" class="qrBox"><span class="qrLoading">正在生成…</span></div><i class="qrCorner a"></i><i class="qrCorner b"></i><i class="qrCorner c"></i><i class="qrCorner d"></i></div>'
 +'<p class="qrStatus" id="qrStatus" role="status">正在生成二维码…</p>'
 +'<div class="qrActions"><button type="button" class="passQrRefresh" id="qrRefresh">刷新二维码</button><button type="button" class="passQrCancel" id="qrCancel">返回密码登录</button></div>'
 +'</div>'
}
function openScanPanel(){
 if(dlg.classList.contains('passDlg')&&dlg.open&&dlg.querySelector('.passTab.on[data-go="scan"]'))return
 account(5)
}
function qrConfirmPage(){
 document.title='扫码登录 · 星绒社区'
 const hero=$('#hero');hero.className='nohero';hero.innerHTML=''
 const content=$('#content');content.className='subPage'
 content.innerHTML='<div class="qrConfirm"><div class="qrPassIcon">'+icon('scan')+'</div><h1>请使用星绒 App 扫码</h1><p>这个二维码由星绒后端签发，网页端不能直接确认。请打开星绒 App 的扫一扫。</p>'+btn('a0','去登录','primary')+'</div>'
}

/* ---------- 真正的扫一扫：全屏摄像头取景框 + 相册识别 ---------- */
let scanner=null
function openScannerPanel(){
 if(scanner){return}
 const el=document.createElement('dialog')
 el.className='scanOverlay'
 el.setAttribute('aria-label','扫一扫')
 el.innerHTML='<div class="scanTop">'
 +'<button type="button" class="scanRoundBtn" data-scan="close" aria-label="关闭扫一扫">'+icon('close')+'</button>'
 +'<b>扫一扫</b>'
 +'<button type="button" class="scanRoundBtn" data-scan="torch" aria-label="手电筒">'+icon('zap')+'</button>'
 +'</div>'
 +'<div class="scanStage">'
 +'<video class="scanVideo" playsinline muted autoplay></video>'
 +'<div class="scanMask"><div class="scanFrame"><i class="sc a"></i><i class="sc b"></i><i class="sc c"></i><i class="sc d"></i><span class="scanLaser"></span></div></div>'
 +'<div class="scanHint" id="scanHint">将二维码放入框内，即可自动扫描</div>'
 +'<div class="scanError" id="scanError" hidden></div>'
 +'</div>'
 +'<div class="scanBottom">'
 +'<button type="button" class="scanAction" data-scan="album">'+icon('image')+'<span>相册</span></button>'
 +'<button type="button" class="scanAction" data-scan="flip">'+icon('switchCam')+'<span>翻转</span></button>'
 +'</div>'
 +'<input type="file" accept="image/*" class="scanFile" id="scanFile" aria-label="从相册选择二维码图片">'
 +'<div class="scanSheet" id="scanSheet" hidden></div>'
 document.body.append(el)
 el.showModal()
 el.addEventListener('cancel',e=>{e.preventDefault();closeScannerPanel()})
 document.body.classList.add('scanOpen')
 scanner={el,facing:'environment',stream:null,timer:0,canvas:document.createElement('canvas'),torch:false,active:true}
 const video=el.querySelector('.scanVideo')
 video.addEventListener('loadedmetadata',()=>{try{video.play()}catch(e){}})
 el.addEventListener('click',e=>{
  const b=e.target.closest('[data-scan]')
  if(!b)return
  const a=b.dataset.scan
  if(a==='close')closeScannerPanel()
  else if(a==='flip')flipScanner()
  else if(a==='album')el.querySelector('#scanFile').click()
  else if(a==='torch')toggleScannerTorch()
  else if(a==='retry')startScanner()
  else if(a==='again')resetScannerView()
  else if(a==='open'&&scanner?.resultUrl)location.href=scanner.resultUrl
  else if(a==='copy'&&scanner?.resultText)copyScannerText()
 })
 el.querySelector('#scanFile').addEventListener('change',e=>{
  const f=e.target.files?.[0]
  e.target.value=''
  if(f)scanImageFile(f)
 })
 document.addEventListener('keydown',scannerKeydown)
 startScanner()
}
function scannerKeydown(e){
 if(e.key==='Escape'&&scanner)closeScannerPanel()
}
function closeScannerPanel(){
 if(!scanner)return
 const s=scanner
 scanner=null
 s.active=false
 clearTimeout(s.timer)
 if(s.stream)s.stream.getTracks().forEach(t=>t.stop())
 document.removeEventListener('keydown',scannerKeydown)
 document.body.classList.remove('scanOpen')
 try{s.el.close()}catch(e){}
 s.el.remove()
}
function stopScannerStream(){
 if(!scanner?.stream)return
 scanner.stream.getTracks().forEach(t=>t.stop())
 scanner.stream=null
}
async function startScanner(){
 const s=scanner
 if(!s)return
 stopScannerStream()
 const video=s.el.querySelector('.scanVideo')
 const err=s.el.querySelector('#scanError')
 const hint=s.el.querySelector('#scanHint')
 s.el.classList.remove('scanFail')
 err.hidden=true;hint.hidden=false
 if(!navigator.mediaDevices?.getUserMedia){
  scannerCameraError('当前浏览器不支持调用摄像头。请使用手机浏览器或从相册选择二维码图片。')
  return
 }
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:s.facing==='user'?'user':{ideal:s.facing}}})
  if(scanner!==s){stream.getTracks().forEach(t=>t.stop());return}
  s.stream=stream
  video.srcObject=stream
  try{await video.play()}catch(e){}
  s.timer=setTimeout(scannerTick,260)
 }catch(e){
  const name=e?.name||''
  const msg=name==='NotAllowedError'?'摄像头权限被拒绝，请在浏览器设置里允许访问摄像头，或从相册选择二维码图片。'
   :name==='NotFoundError'?'没有检测到摄像头，可以从相册选择二维码图片识别。'
   :name==='NotReadableError'?'摄像头正被其他应用占用，请关闭占用后重试，或从相册选图。'
   :'无法打开摄像头：'+(e?.message||'未知错误')
  scannerCameraError(msg)
 }
}
function scannerCameraError(msg){
 if(!scanner)return
 const s=scanner
 s.el.classList.add('scanFail')
 const hint=s.el.querySelector('#scanHint')
 const err=s.el.querySelector('#scanError')
 hint.hidden=true
 err.hidden=false
 err.innerHTML='<b>暂时无法使用摄像头</b><small>'+esc(msg)+'</small><button type="button" data-scan="retry">重新尝试</button>'
}
function scannerTick(){
 const s=scanner
 if(!s||!s.active)return
 const video=s.el.querySelector('.scanVideo')
 if(video.readyState>=2&&video.videoWidth>0){
  try{
   const w=Math.min(720,video.videoWidth),h=Math.round(video.videoHeight*w/video.videoWidth)
   const c=s.canvas
   if(c.width!==w||c.height!==h){c.width=w;c.height=h}
   const ctx=c.getContext('2d',{willReadFrequently:true})
   ctx.drawImage(video,0,0,w,h)
   const data=ctx.getImageData(0,0,w,h)
   let text=''
   if(typeof jsQR==='function'){
    const r=jsQR(data.data,w,h,{inversionAttempts:'attemptBoth'})
    if(r?.data)text=r.data
   }
   if(text){scannerHit(text);return}
  }catch(e){}
 }
 s.timer=setTimeout(scannerTick,170)
}
function scannerStopLoop(){
 if(scanner){clearTimeout(scanner.timer);scanner.timer=0}
}
function flipScanner(){
 if(!scanner)return
 scanner.facing=scanner.facing==='environment'?'user':'environment'
 scannerStopLoop()
 startScanner()
}
async function toggleScannerTorch(){
 const s=scanner
 if(!s)return
 const track=s.stream?.getVideoTracks?.()[0]
 if(!track){notice('请先打开摄像头');return}
 const caps=track.getCapabilities?.()||{}
 if(!caps.torch){notice('当前摄像头不支持手电筒');return}
 try{
  s.torch=!s.torch
  await track.applyConstraints({advanced:[{torch:s.torch}]})
  s.el.querySelector('[data-scan="torch"]')?.classList.toggle('on',s.torch)
 }catch(e){notice('手电筒切换失败')}
}
function scanImageFile(file){
 if(!scanner)return
 const s=scanner
 if(!file.type.startsWith('image/')){notice('请选择图片文件');return}
 const fr=new FileReader()
 fr.onload=()=>{
  if(scanner!==s)return
  const img=new Image()
  img.onload=()=>{
   if(scanner!==s)return
   try{
    const w=Math.min(1200,img.naturalWidth||img.width),h=Math.round((img.naturalHeight||img.height)*w/(img.naturalWidth||img.width))
    const c=s.canvas;c.width=w;c.height=h
    const ctx=c.getContext('2d',{willReadFrequently:true})
    ctx.drawImage(img,0,0,w,h)
    const data=ctx.getImageData(0,0,w,h)
    let text=''
    if(typeof jsQR==='function'){
     const r=jsQR(data.data,w,h,{inversionAttempts:'attemptBoth'})
     if(r?.data)text=r.data
    }
    if(text)scannerHit(text)
    else notice('没有识别到二维码，请换一张清晰的图片')
   }catch(e){notice('图片解析失败')}
  }
  img.onerror=()=>notice('图片加载失败')
  img.src=String(fr.result||'')
 }
 fr.onerror=()=>notice('读取图片失败')
 fr.readAsDataURL(file)
}
function resetScannerView(){
 const s=scanner
 if(!s)return
 s.resultText='';s.resultUrl=''
 const sheet=s.el.querySelector('#scanSheet')
 sheet.hidden=true;sheet.innerHTML=''
 s.el.classList.remove('is-result','hide')
 sheet.hidden=true;sheet.innerHTML=''
 startScanner()
}
async function scannerHit(text){
 const s=scanner
 if(!s||s.resultText)return
 s.resultText=text
 scannerStopLoop()
 stopScannerStream()
 const sheet=s.el.querySelector('#scanSheet')
 s.el.classList.add('is-result','hide')
 sheet.hidden=false
 sheet.innerHTML='<div class="scanSheetCard"><div class="scanSheetIcon">'+icon('scan')+'</div><h3>已识别二维码</h3><p class="scanSheetText">'+esc(text)+'</p><div class="scanSheetMsg" id="scanSheetMsg"></div><div class="scanSheetActions"></div></div>'
 const msg=sheet.querySelector('#scanSheetMsg')
 const actions=sheet.querySelector('#scanSheetActions')
 let u=null
 try{u=new URL(text,location.origin)}catch(e){}
 s.resultUrl=u&&/^https?:$/.test(u.protocol)?u.href:''
 const isStarQr=u&&u.pathname==='/qr'&&u.searchParams.get('id')&&u.searchParams.get('code')
 if(isStarQr&&user){
  msg.textContent='正在确认这是星绒登录二维码…'
  const id=u.searchParams.get('id'),code=u.searchParams.get('code')
  try{
   await api('auth/qr/'+encodeURIComponent(id)+'/scan','post')
   await api('auth/qr/'+encodeURIComponent(id)+'/confirm','post',{confirmCode:code})
   msg.dataset.tone='ok'
   msg.textContent='扫码成功，已确认登录'
   s.el.querySelector('.scanSheetIcon').innerHTML=icon('check')
   actions.innerHTML='<button type="button" class="primary" data-scan="close">完成</button>'
   setTimeout(()=>{if(scanner===s)closeScannerPanel()},1200)
   return
  }catch(e){
   msg.dataset.tone='error'
   msg.textContent=e.status===401?'需要先登录当前网页账号才能确认登录':(e.message||'确认登录失败')
  }
 }
 if(s.resultUrl){
  actions.innerHTML='<button type="button" class="primary" data-scan="open">打开链接</button><button type="button" data-scan="again">继续扫描</button><button type="button" data-scan="close">关闭</button>'
 }else{
  actions.innerHTML='<button type="button" class="primary" data-scan="copy">复制内容</button><button type="button" data-scan="again">继续扫描</button><button type="button" data-scan="close">关闭</button>'
  msg.textContent='这个二维码里是一段文本'
 }
}
function copyScannerText(){
 if(!scanner?.resultText)return
 navigator.clipboard?.writeText(scanner.resultText).then(()=>notice('已复制')).catch(()=>notice('复制失败，请长按选择'))
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-go="scan"]')
 if(!b)return
 // 登录弹窗里的“扫码登录”标签仍然展示登录二维码；设置里的扫一扫用 openScanner，不会走到这里。
 if(b.closest('dialog.passDlg')||b.classList.contains('passTab')){e.preventDefault();e.stopPropagation();openScanPanel()}
},true)
