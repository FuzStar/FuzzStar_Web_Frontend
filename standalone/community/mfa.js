function manageAccount(){
modal('账号管理',btn('meMenu',icon('arrowLeft')+'我的设置','link')+btn('totp',icon('shield')+'两步验证'+icon('chevronRight'),'accountLink'))
openDrawer()
accountExtras()
}
function totpPage(body){
modal('两步验证','<section id="totpPanel">'+body+'</section>')
return dlg.querySelector('#totpPanel')
}
let setupPending=false
async function startTotp(){
if(!user)return account(0)
const panel=totpPage('<p role="status">正在读取验证状态…</p>')
try{
const status=await api('auth/mfa/status')
if(!panel.isConnected||!dlg.open)return
if(status?.totpEnabled===true){
const count=status.recoveryCodes?.unusedCount
panel.innerHTML='<h3>已开启两步验证</h3><p>登录时请使用验证器中的动态口令。</p>'+
(Number.isInteger(count)?'<p>剩余恢复码 '+count+' 个</p>':'')+btn('stopTotp','关闭两步验证','round')+btn('manageAccount','返回账号管理','link')
return
}
if(status?.totpEnabled!==false||setupPending)throw Error()
setupPending=true
let setup
try{setup=await api('auth/mfa/totp/setup','post',{})}finally{setupPending=false}
if(!panel.isConnected||!dlg.open)return
const seed=setup.secretBase32,uri=new URL(setup.otpAuthUri)
if(!seed||uri.protocol!=='otpauth:'||uri.hostname!=='totp'||uri.searchParams.get('secret')!==seed)throw Error()
let svg=''
try{
const qr=qrcode(0,'M')
qr.addData(setup.otpAuthUri);qr.make()
svg=qr.createSvgTag({cellSize:5,margin:20,scalable:true})
}catch{}
panel.innerHTML='<p>在 Microsoft Authenticator 或 Google Authenticator 中添加账号，'+(svg?'扫描下方二维码。':'选择手动输入密钥。')+'</p>'+
(svg?'<div class="totpQR" role="img" aria-label="验证器绑定二维码">'+svg+'</div>':'')+
'<details '+(svg?'':'open')+'><summary>手动输入密钥</summary><p>选择基于时间的动态口令。</p><code id="totpSeed">'+esc(seed)+'</code>'+btn('copySeed','复制密钥','link')+'</details>'+
'<small>请勿分享二维码或密钥。重新进入会生成新的绑定码。</small>'+totpForm(false)
}catch(e){if(panel.isConnected&&dlg.open)panel.innerHTML='<p>'+(/currently disabled/i.test(e.message)?'当前服务尚未开放动态口令。':'暂时无法读取绑定信息，请稍后重试。')+'</p>'+btn('totp','重试','round')}
}
async function copySeed(b){
const text=$('#totpSeed')?.textContent
if(!text)return
try{await navigator.clipboard.writeText(text);b.textContent='已复制'}catch{b.textContent='请长按密钥复制'}
}
function totpForm(off){
return '<form id="totpForm" data-action="'+(off?'disable':'enable')+'"><label>'+(off?'动态口令或恢复码':'六位动态口令')+'<input required name="code" autocomplete="one-time-code" autocapitalize="off" spellcheck="false" '+(off?'maxlength="64"':'inputmode="numeric" pattern="[0-9]{6}" maxlength="6"')+'></label><button class="primary">'+(off?'确认关闭两步验证':'验证并开启')+'</button></form>'
}
function showTotpDisable(){
totpPage('<p>关闭后，登录将不再要求输入验证器中的口令。</p>'+totpForm(true)+btn('manageAccount','取消','link'))
}
async function submitTotp(f){
const off=f.dataset.action==='disable',code=f.elements.code.value.trim()
if(!code)return notice('请输入验证码')
const close=dlg.querySelector('[data-go=close]')
close.disabled=true
f.setAttribute('aria-busy','true')
try{
const result=await api('auth/mfa/totp/'+(off?'disable':'enable'),'post',{code})
if(!f.isConnected)return
if(off){totpPage('<h3>两步验证已关闭</h3>'+btn('doneTotp','完成','primary'));return}
if(!result?.enabled)throw Error()
const codes=result.recoveryCodes
totpPage('<h3>两步验证已开启</h3>'+(Array.isArray(codes)&&codes.length?
'<p>请将恢复码保存到安全的地方。每个码只能使用一次，关闭后本页不再显示。</p><div class="recoveryList">'+codes.map(c=>'<code>'+esc(c)+'</code>').join('')+'</div>':'<p>未收到恢复码，请保留验证器。</p>')+btn('doneTotp','完成','primary'))
}catch(e){if(f.isConnected){f.elements.code.value='';notice(e.status===429?'尝试过于频繁，请稍后再试。':'验证未完成，请检查口令和设备时间后重试。')}}
finally{f.removeAttribute('aria-busy');close.disabled=false}
}
document.addEventListener('DOMContentLoaded',()=>{
const d=document.querySelector('dialog')
d.addEventListener('cancel',e=>{if(d.querySelector('#totpForm[aria-busy=true]'))e.preventDefault()})
d.addEventListener('close',()=>{if(!d.open&&d.querySelector('#totpPanel'))d.replaceChildren()})
window.addEventListener('pagehide',()=>{if(d.querySelector('#totpPanel')){d.close();d.replaceChildren()}})
})
