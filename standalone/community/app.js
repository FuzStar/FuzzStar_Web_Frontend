const $=s=>document.querySelector(s),dlg=$('dialog'),esc=x=>String(x??'').replace(/[&<>"'`]/g,k=>'&#'+k.charCodeAt(0)+';'),PC=()=>matchMedia('(min-width:1024px)').matches,PHONE=()=>!PC()
const btn=(a,t,c='')=>`<button type="button" data-go="${esc(a)}" class="${c}">${t}</button>`,base='/api/v1/'
function uid(){const c=globalThis.crypto;if(!c)throw Error('当前环境不支持安全随机数，请使用 HTTPS 访问');if(typeof c.randomUUID==='function')return c.randomUUID();const b=c.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;let s='';for(let i=0;i<16;i++){if(i===4||i===6||i===8||i===10)s+='-';s+=b[i].toString(16).padStart(2,'0')}return s}
let user=JSON.parse(sessionStorage.getItem('session')||localStorage.getItem('session')||'null'),renew,seq=0,tab=0,page=5,gallery=false,items=[],challenge,ops=[],spec,delay=0
const nav=['广场','档案','探索','论坛','创作者','发现'],urls=['artworks','fursonas','conventions','forum/topics','creators'],filters=['最新','绘画','兽装摄影','关注'],auth=['login','register','login/otp','password/reset','login/mfa'],titles=['登录星绒','创建账号','验证码登录','重置密码','二次验证']
const ready=fetch('/spec.json').then(r=>r.json()).then(s=>{spec=s;for(let [path,obj] of Object.entries(s.paths))for(let [method,v] of Object.entries(obj))ops.push({...v,path,method})})
function save(u){
if(String(user?.userId)!==String(u?.userId)){likedFloors.clear();likedArts.clear();markedArts.clear();followedUsers.clear();ownIdPromise=null;meState.data=null;meState.tab=0}
user=u
if(u){sessionStorage.setItem('session',JSON.stringify(u));localStorage.setItem('session',JSON.stringify(u))}
else{sessionStorage.removeItem('session');localStorage.removeItem('session')}
bar()
}
async function api(path,method='get',body,extra={},anon=false){
if(!path.startsWith('/'))path=base+path
{
let safeUrl
try{safeUrl=new URL(path,location.origin)}catch(e){throw Error('非法请求地址')}
if(safeUrl.origin!==location.origin)throw Error('禁止向站外发送请求')
path=safeUrl.pathname+safeUrl.search
}
if(!anon&&user&&Date.parse(user.accessTokenExpiresAt)<Date.now()+20000){
let old=user
await (renew??=api('auth/refresh','post',{refreshToken:user.refreshToken},{},true).then(v=>{if(user===old)save(v)}).catch(e=>{if(e.status===401)save(null);throw e}).finally(()=>renew=null))}
let headers={'X-Station':'3007',...extra}
if(user&&!anon&&!path.startsWith('/api/open/'))headers.Authorization='Bearer '+user.accessToken
if(method!=='get')headers['Idempotency-Key']=uid()
if(body&&!(body instanceof FormData)){headers['Content-Type']='application/json';body=JSON.stringify(body)}
let r=await fetch(path,{method,headers,body,credentials:'same-origin',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)})
if(!r.ok&&r.status>=500)throw Error('服务暂时不可用，请稍后再试（'+r.status+'）')
if(r.ok&&!r.headers.get('content-type')?.includes('json'))return await r.text()
let j=await r.text().then(parseExact).catch(()=>null)
if(!r.ok||j?.success===false)throw Object.assign(Error(r.status===429?'操作太频繁，请稍后再试':j?.message||'请求失败 '+r.status),{status:r.status})
return j&&'data' in j?j.data:j
}

function modal(title,html){
dlg.setAttribute('aria-label',title);dlg.style.translate='';dlg.classList.remove('searchPage','fullDlg','bottomSheet','viewer','profileSheet','sideDrawer','passDlg','admAskDlg')
const scan=title==='我的设置'?btn('openScanner',icon('scan'),'round push'):''
dlg.innerHTML='<div class="row"><h2>'+esc(title)+'</h2>'+scan+btn('close',icon('close'),'round'+(scan?'':' push'))+'</div>'+html+'<div class="error" role="alert"></div>';dlg.showModal();dlg.scrollTop=0
}
let timer
function notice(s,ok){if(dlg.open){const e=dlg.querySelector('.error')||$('.error');e.textContent=s;e.dataset.tone=ok?'ok':'';return}$('aside').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('aside').textContent='',3500)}
function title(x){return x.title||x.name||x.nickname||x.username||x.displayName||x.content||x.subject||'详情 '+(x.id??'')}
function format(x){return '<pre>'+esc(JSON.stringify(x,null,2))+'</pre>'}

function parseExact(text){
return JSON.parse(text.replace(/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g,v=>/^-?\d{16,}$/.test(v)?'"'+v+'"':v))
}
async function images(id){
let idx=0
async function next(){
while(id===seq&&idx<items.length){
let i=idx++,x=items[i],cover=document.querySelectorAll('.cover')[i]
try{
let d=x.mediaIds?x:(x.detail??=await readOnce('artworks/'+x.id))
if(id!==seq||!d.mediaIds?.length)continue
let u=x.url??=await readOnce('media/'+d.mediaIds[0]+'/urls')
if(!u?.thumbUrl&&!u?.displayUrl)continue
let img=new Image();img.alt=title(x);img.onload=()=>cover.replaceChildren(img)
img.onerror=()=>{img.onerror=null;if(u.displayUrl)img.src=u.displayUrl}
img.src=u.thumbUrl||u.displayUrl
}catch(e){if(e.status===429||!e.status)return}
}}
await Promise.all([next(),next()])
}

const authTabs=[[0,'密码登录'],[1,'注册'],[2,'验证码登录'],[5,'扫码登录'],[3,'忘记密码']]
const authHeads={0:['欢迎回来','登录星绒社区，继续你的创作'],1:['加入星绒','创建属于你的社区档案'],2:['邮箱快捷登录','输入邮箱，收取一次性验证码'],3:['重设密码','验证邮箱后设置新的登录密码'],4:['二次验证','输入动态口令，完成安全验证'],5:['扫码登录','打开星绒 App，扫一扫确认']}
function passkeySupported(){return !!(window.PublicKeyCredential&&navigator.credentials?.get&&(location.protocol==='https:'||location.hostname==='localhost'))}
function passBrandMark(){return '<svg class="passMark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6 14.5 9.1 21.4 11.7 14.5 14.3 12 20.8 9.5 14.3 2.6 11.7 9.5 9.1Z"/><circle cx="19.2" cy="4.8" r="1.1"/></svg>'}
function passConstellation(){
return '<svg class="passConstellation" viewBox="0 0 300 260" aria-hidden="true">'
+'<path class="psMain" d="M188 16 216 96 300 104 236 154 258 238 188 190 118 238 140 154 76 104 160 96Z"/>'
+'<path class="psChord" d="M188 16 140 154M216 96 258 238M300 104 76 104M236 154 118 238M160 96 188 190"/>'
+'<circle cx="188" cy="16" r="3.6"/><circle cx="216" cy="96" r="3.6"/><circle cx="300" cy="104" r="3.6"/><circle cx="236" cy="154" r="3.6"/>'
+'<circle cx="258" cy="238" r="3.6"/><circle cx="188" cy="190" r="3.6"/><circle cx="118" cy="238" r="3.6"/><circle cx="140" cy="154" r="3.6"/>'
+'<circle cx="76" cy="104" r="3.6"/><circle cx="160" cy="96" r="3.6"/>'
+'<path class="psSpark" d="M56 34v16M48 42h16M254 30v12M248 36h12M36 196v12M30 202h12"/>'
+'</svg>'
}
function passBindQr(){
const r=dlg.querySelector('#qrRefresh'),c=dlg.querySelector('#qrCancel')
if(r)r.onclick=qrRefresh
if(c)c.onclick=()=>account(0)
qrRefresh()
}
function authErr(err){
const m=String(err?.message||'');
const rules=[[/invalid credentials/i,'用户名或密码错误'],[/invalid or expired verification code/i,'验证码错误或已过期'],[/requested too frequently/i,'验证码发送太频繁，稍后再试'],[/password length must be between/i,'密码需 8–128 位'],[/too common and weak/i,'密码太常见，换一个复杂点的'],[/must not contain your username/i,'密码不能包含用户名'],[/must not contain your email name/i,'密码不能包含邮箱名'],[/username already taken/i,'用户名已被占用'],[/email already registered/i,'该邮箱已注册'],[/invite code is invalid/i,'邀请码无效或已用完'],[/invite code is required/i,'请填写邀请码'],[/password must not be blank/i,'请输入密码'],[/registration is currently disabled/i,'注册暂未开放']];
for(const [re,s] of rules)if(re.test(m))return s;
return m||'操作失败';
}
let regState={step:1,username:'',password:'',email:'',otpCode:'',inviteCode:'',session:null}
let regCodeUntil=0
function regInner(step){
const bars='<div class="regBars" aria-hidden="true">'+[1,2,3].map(i=>'<i class="'+(i<=step?'on':'')+'"></i>').join('')+'</div>'
let body=''
if(step===1)body='<p class="regLead">先设置用户名和密码，下一步绑定邮箱。</p><form data-reg="1"><label>用户名<input name="username" autocomplete="username" maxlength="32" required value="'+esc(regState.username)+'" placeholder="3–32 位字母、数字或下划线"></label><label>密码<input type="password" name="password" autocomplete="new-password" maxlength="128" required value="'+esc(regState.password)+'" placeholder="至少 8 位"></label><button class="primary passSubmit">下一步</button></form>'
if(step===2)body='<p class="regLead">验证码会发到你的邮箱。</p><form data-reg="2"><label>邮箱<input type="email" name="email" autocomplete="email" maxlength="160" required value="'+esc(regState.email)+'" placeholder="you@example.com"></label><label>邮箱验证码</label><div class="regCodeRow"><input name="otpCode" inputmode="numeric" maxlength="16" required value="'+esc(regState.otpCode)+'" placeholder="请输入验证码"><button type="button" class="regSend" data-go="regSend">发送验证码</button></div><div class="regNav"><button type="button" class="regBackLink" data-go="regBack">上一步</button><button class="primary passSubmit">下一步</button></div></form>'
if(step===3)body='<p class="regLead">有邀请码就填，没有可以留空。</p><form data-reg="3"><label>邀请码（可选）<input name="inviteCode" maxlength="128" value="'+esc(regState.inviteCode)+'" placeholder="没有可留空"></label><div class="regNav"><button type="button" class="regBackLink" data-go="regBack">上一步</button><button class="primary passSubmit">完成注册</button></div></form>'
return '<div class="regWiz">'+bars+body+'</div>'
}
function regStep(step){
regState.step=step
const body=dlg.querySelector('#passBody')
if(!dlg.open||!dlg.classList.contains('passDlg')||!body)return account(1,true)
body.innerHTML=regInner(step);body.scrollTop=0;body.classList.remove('swap');void body.offsetWidth;body.classList.add('swap')
const err=dlg.querySelector('.passError');if(err){err.textContent='';err.dataset.tone=''}
}
function regBack(){
if(regState.step<=1)return account(0)
regStep(regState.step-1)
}
async function regSendCode(){
const email=dlg.querySelector('[name=email]')
if(!email||!email.reportValidity())return
if(Date.now()<regCodeUntil)return notice('请稍后再发送验证码')
const b=dlg.querySelector('[data-go="regSend"]')
if(b)b.disabled=true
try{
await api('auth/otp/send','post',{email:email.value.trim(),purpose:'REGISTER'},{},true)
regCodeUntil=Date.now()+60000
if(b)b.textContent='已发送'
notice('验证码已发送',true)
setTimeout(()=>{if(b&&b.isConnected){b.disabled=false;b.textContent='发送验证码'}},60000)
}catch(e){if(b)b.disabled=false;notice(authErr(e))}
}
async function regSubmit(f,step){
if(step===1){
const username=f.elements.username.value.trim(),password=f.elements.password.value
if(!/^[a-zA-Z0-9_]{3,32}$/.test(username))throw Error('用户名需 3–32 位字母、数字或下划线')
if(password.length<8||password.length>128)throw Error('密码需 8–128 位')
if(['123456','12345678','123456789','1234567890','password','password1','password123','qwerty','qwerty123','abc123','letmein','admin','admin123','iloveyou','fuzzstar','fuzzstar123','00000000','11111111'].includes(password.toLowerCase()))throw Error('密码太常见，换一个复杂点的')
if(username.length>=3&&password.toLowerCase().includes(username.toLowerCase()))throw Error('密码不能包含用户名')
regState.username=username;regState.password=password
return regStep(2)
}
if(step===2){
const email=f.elements.email.value.trim(),otp=f.elements.otpCode.value.trim()
if(!email)throw Error('请输入邮箱')
if(!otp)throw Error('请输入邮箱验证码')
regState.email=email;regState.otpCode=otp
return regStep(3)
}
if(step===3){
const invite=f.elements.inviteCode.value.trim()
const local=regState.email.split('@')[0]||''
if(local.length>=3&&regState.password.toLowerCase().includes(local.toLowerCase()))throw Error('密码不能包含邮箱名')
regState.inviteCode=invite
const u=await api('auth/register','post',{username:regState.username,nickname:regState.username,email:regState.email,password:regState.password,otpCode:regState.otpCode,inviteCode:invite},{},true)
if(!u?.accessToken)throw Error('注册未完成')
regState.session=u
save(u)
if(dlg.open)dlg.close()
load()
editIdentity(true)
}
}
function regSkip(){
dlg.close();load();notice('欢迎，'+(user?.username||''))
}

function passHeadHTML(head){return '<div class="passHead"><small>星绒社区</small><h2>'+esc(head[0])+'</h2><p>'+esc(head[1])+'</p>'+btn('scan',icon('scan')+'<span class="passQrTxt"><b>扫码登录</b><small>打开星绒 App 扫一扫</small></span>'+icon('chevronRight'),'passQrQuick')+'</div>'}
function account(n,force){
n=Number(n)||0
if(n===1)regState.step=1
if(force&&dlg.open)dlg.close()
if(typeof qrStop==='function')qrStop()
const head=authHeads[n]||authHeads[0]
const fields=[['identifier','password'],['username','nickname','email','otpCode','password','inviteCode'],['email','otpCode'],['email','otpCode','newPassword'],['code']][n]
const form=n===5?qrPassHTML():n===1?regInner(regState.step):'<form data-auth="'+n+'">'+(n===4?'<p class="passLead">请输入验证器中的六位动态口令，或使用一次性恢复码。</p>':'')+fields.map(k=>field(k,{type:'string'},!['nickname','inviteCode'].includes(k))+(k==='otpCode'?btn('send','发送邮箱验证码','round'):'')).join('')+'<button class="primary passSubmit">'+titles[n]+'</button>'+(n===0&&passkeySupported()?'<button type="button" class="passDevice" data-go="passkey">'+icon('fingerprint')+'<span>使用本机指纹 / 面容登录</span></button>':'')+'</form>'
const tabs=authTabs.map(([i,t])=>btn(i===5?'scan':'a'+i,t,'passTab'+(i===n?' on':''))).join('')
const active=n===5?'scan':'a'+n
if(dlg.open&&dlg.classList.contains('passDlg')&&dlg.querySelector('.passStage')){
dlg.setAttribute('aria-label',head[0])
dlg.classList.toggle('regMode',n===1)
const headBox=dlg.querySelector('.passHead')
if(headBox)headBox.outerHTML=passHeadHTML(head)
const body=dlg.querySelector('#passBody')
if(body){body.innerHTML=form;body.scrollTop=0;body.classList.remove('swap');void body.offsetWidth;body.classList.add('swap')}
dlg.querySelectorAll('.passTab').forEach(t=>t.classList.toggle('on',t.dataset.go===active))
const err=dlg.querySelector('.passError')
if(err){err.textContent='';err.dataset.tone=''}
const flip=dlg.querySelector('#passFlip')
if(flip)flip.classList.remove('ok')
if(n===5)passBindQr()
return
}
dlg.className='passDlg'+(n===1?' regMode':'')
dlg.setAttribute('aria-label',head[0])
dlg.innerHTML='<div class="passStage"><div class="passFloat"><div class="passTilt" id="passTilt"><div class="passFlip" id="passFlip">'
+'<section class="passFace front"><div class="passAura"></div>'+passConstellation()
+'<div class="passTop"><span class="passBrand">'+passBrandMark()+'XINGRONG</span></div><button type="button" class="passClose" data-go="close" aria-label="关闭">'+icon('close')+'</button>'
+passHeadHTML(head)
+'<div class="passBody" id="passBody">'+form+'</div>'
+'<div class="error passError" role="alert"></div>'
+'<div class="passTabs" role="tablist" aria-label="登录方式">'+tabs+'</div>'
+'<div class="passFoot"><span>FuzzStar · 星绒社区</span><span>安全登录</span></div>'
+'</section>'
+'<section class="passFace back">'+passConstellation()
+'<div class="passSeal">'+icon('check')+'</div><h2>登录成功</h2><p class="passWelcome" id="passName">—</p><small id="passMsg">正在进入星绒社区…</small>'
+'<div class="passBurst">'+Array.from({length:10},(_,i)=>'<i style="--i:'+i+'"></i>').join('')+'</div>'
+'</section>'
+'</div></div></div></div>'
if(!dlg.open){dlg.style.translate='';try{dlg.showModal()}catch(e){dlg.close();dlg.showModal()}}
dlg.scrollTop=0
if(n===5)passBindQr()
passMotion()
}
function authSuccess(u,message){
const flip=dlg.querySelector('#passFlip'),name=u?.nickname||u?.username||'星绒用户'
save(u)
if(!dlg.open||!flip){
if(dlg.open)dlg.close()
if(['/notifications','/messages'].includes(location.pathname))return location.reload()
if(location.pathname==='/qr')return
load();notice('欢迎，'+name)
return
}
const nameEl=dlg.querySelector('#passName'),msgEl=dlg.querySelector('#passMsg')
if(nameEl)nameEl.textContent=name
if(msgEl)msgEl.textContent=message||'登录成功'
flip.classList.add('ok')
setTimeout(()=>{
if(dlg.open)dlg.close()
if(['/notifications','/messages'].includes(location.pathname))return location.reload()
if(location.pathname==='/qr')return
load();notice('欢迎，'+name)
},1350)
}
let passMotionCleanup=null
function passMotion(){
if(passMotionCleanup){passMotionCleanup();passMotionCleanup=null}
const stage=dlg.querySelector('.passStage'),tilt=dlg.querySelector('#passTilt')
if(!stage||!tilt||matchMedia('(prefers-reduced-motion: reduce)').matches)return
let baseX=0,baseY=0,curX=0,curY=0,raf=0,pointer=false
const loop=()=>{
curX+=(baseX-curX)*.14;curY+=(baseY-curY)*.14
tilt.style.transform='rotateX('+curX.toFixed(2)+'deg) rotateY('+curY.toFixed(2)+'deg)'
if(Math.abs(baseX-curX)>.02||Math.abs(baseY-curY)>.02)raf=requestAnimationFrame(loop)
else{raf=0;tilt.style.transform='rotateX('+baseX+'deg) rotateY('+baseY+'deg)'}
}
const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)}
const move=e=>{
if(e.pointerType==='touch')return
const r=stage.getBoundingClientRect()
baseY=Math.max(-7,Math.min(7,((e.clientX-r.left)/r.width-.5)*13))
baseX=Math.max(-7,Math.min(7,-((e.clientY-r.top)/r.height-.5)*11))
pointer=true;kick()
}
const leave=()=>{pointer=false;baseX=0;baseY=0;kick()}
stage.addEventListener('pointermove',move)
stage.addEventListener('pointerleave',leave)
const orient=e=>{
if(pointer||e.gamma==null||e.beta==null)return
baseY=Math.max(-8,Math.min(8,e.gamma/4))
baseX=Math.max(-8,Math.min(8,(e.beta-45)/7))
kick()
}
let gyroAdded=false
const addGyro=()=>{if(gyroAdded)return;gyroAdded=true;addEventListener('deviceorientation',orient,{passive:true})}
const ask=()=>{DeviceOrientationEvent.requestPermission().then(p=>{if(p==='granted')addGyro()}).catch(()=>{})}
if(typeof DeviceOrientationEvent!=='undefined'){
if(typeof DeviceOrientationEvent.requestPermission==='function')stage.addEventListener('pointerdown',ask,{once:true})
else addGyro()
}
passMotionCleanup=()=>{
stage.removeEventListener('pointermove',move)
stage.removeEventListener('pointerleave',leave)
stage.removeEventListener('pointerdown',ask)
removeEventListener('deviceorientation',orient)
if(raf)cancelAnimationFrame(raf)
}
}
const b64u=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
const unb64u=s=>{s=String(s).replace(/-/g,'+').replace(/_/g,'/');s+='='.repeat((4-s.length%4)%4);const bin=atob(s);return Uint8Array.from(bin,c=>c.charCodeAt(0))}
async function passkeyLogin(){
if(!passkeySupported())return notice('当前浏览器不支持本机设备验证')
try{
const options=await api('auth/passkeys/login/options','post',{},{},true)
const publicKey={challenge:unb64u(options.challenge),rpId:options.rpId,timeout:options.timeout||60000,userVerification:'preferred'}
if(options.allowCredentialIds?.length)publicKey.allowCredentials=options.allowCredentialIds.map(id=>({type:'public-key',id:unb64u(id)}))
const credential=await navigator.credentials.get({publicKey})
if(!credential)throw Error('未选择设备凭证')
const r=credential.response
const u=await api('auth/passkeys/login/verify','post',{credentialId:credential.id,clientDataJsonB64:b64u(r.clientDataJSON),authenticatorDataB64:b64u(r.authenticatorData),signatureB64:b64u(r.signature),signCount:0},{},true)
if(!u?.accessToken)throw Error('设备验证未完成')
authSuccess(u,'设备验证成功')
}catch(e){
if(e.name==='NotAllowedError')return notice('已取消设备验证')
notice(e.message||'设备验证失败')
}
}
async function passkeyBind(){
if(!user)return account(0)
if(!passkeySupported())return notice('当前浏览器不支持本机设备验证')
try{
const options=await api('auth/passkeys/register/options','post',{})
const credential=await navigator.credentials.create({publicKey:{
challenge:unb64u(options.challenge),
rp:options.rp,
user:{id:new TextEncoder().encode(options.user.id),name:options.user.name,displayName:options.user.displayName},
pubKeyCredParams:options.pubKeyCredParams,
timeout:options.timeout||60000,
authenticatorSelection:{residentKey:'preferred',userVerification:'preferred'},
attestation:'none'
}})
if(!credential)throw Error('未创建设备凭证')
const spki=credential.response.getPublicKey?.()
if(!spki)throw Error('当前浏览器无法导出设备凭证')
const algorithm=credential.response.getPublicKeyAlgorithm?.()===-257?'RS256':'ES256'
await api('auth/passkeys/register/verify','post',{challenge:options.challenge,credentialId:credential.id,publicKeySpkiB64:btoa(String.fromCharCode(...new Uint8Array(spki))),algorithm,label:'本机设备'})
notice('本机验证已绑定，下次可直接用指纹或面容登录',true)
}catch(e){
if(e.name==='NotAllowedError')return notice('已取消绑定')
notice(e.message||'绑定失败')
}
}
const labels={identifier:'用户名或邮箱',username:'用户名（3–32 位字母、数字或下划线）',password:'密码',nickname:'昵称',email:'邮箱',otpCode:'邮箱验证码',newPassword:'新密码',inviteCode:'邀请码',code:'动态验证码',name:'名称',species:'物种',subSpecies:'亚种',tagline:'一句话介绍',loreMarkdown:'背景故事',title:'标题',description:'描述',kind:'类型',tags:'标签',visibility:'可见范围',mediaIds:'媒体编号',contentMd:'正文',boardId:'版块编号',humanCreatedDeclared:'我确认这是人工原创作品',noAiTraining:'禁止 AI 训练',publishStatus:'发布状态',genderLabel:'性别',file:'选择文件',conventionId:'展会编号',comment:'评论',content:'内容',q:'搜索关键词'}
function field(k,s={},req=false,pre='',value=''){
let type=s.format==='binary'?'file':/password|token|secret|api-key/i.test(k)?'password':k==='email'?'email':s.type==='boolean'?'checkbox':s.type==='integer'||s.type==='number'?'number':'text'
let attrs=' name="'+esc(pre+k)+'" '+(req?'required ':'')+(s.maxLength?'maxlength="'+s.maxLength+'" ':'')
let multi=['object','array'].includes(s.type)||s.$ref||/content|description|lore|json/i.test(k)
return '<label>'+esc(labels[k]||k)+(req?' *':'')+(k==='bio'?'':s.type==='array'?'（JSON 数组）':s.type==='object'||s.$ref?'（JSON）':'')+(multi?'<textarea '+attrs+'>'+esc(value)+'</textarea>':s.enum?'<select '+attrs+'>'+s.enum.map(t=>'<option>'+esc(t)+'</option>').join('')+'</select>':'<input type="'+type+'" '+attrs+' value="'+esc(value)+'">')+'</label>'
}
function catalog(q=''){
modal('功能中心','<input id="filter" placeholder="查找功能、模块或接口" value="'+esc(q)+'"><div id="ops"></div>')
let update=()=>$('#ops').innerHTML=ops.map((o,i)=>[o,i]).filter(([o])=>[o.path,o.tags,o.summary,o.operationId].join(' ').toLowerCase().includes($('#filter').value.toLowerCase())).map(([o,i])=>btn('op'+i,'<b>'+o.method.toUpperCase()+'</b><span>'+esc(o.summary||o.operationId)+'<small>'+esc(o.path)+'</small></span>','item')).join('')||'未找到匹配功能'
$('#filter').oninput=update;update()
}
function schema(o){let s=Object.values(o.requestBody?.content||{})[0]?.schema||{};return s.$ref?spec.components.schemas[s.$ref.split('/').pop()]:s}
function params(o){return (o.parameters||[]).filter(p=>!['User-Agent','Authorization'].includes(p.name))}
function operation(i,defaults={},label){
let o=ops[i],s=schema(o),props=s.properties||{}
modal(label||o.tags?.[0]||'功能',(!label?'<p>'+esc(o.summary)+'</p><small>'+esc(o.method.toUpperCase()+' '+o.path)+'</small>':'')+'<form data-op="'+i+'">'+(o.path.startsWith('/api/open/')&&!params(o).some(p=>p.name==='X-API-Key')?field('X-API-Key',{},true,'h:'):'')+params(o).map(p=>field(p.name,p.schema,p.required,'p:',defaults[p.name])).join('')+Object.entries(props).sort(([a],[b])=>Number(!!s.required?.includes(b))-Number(!!s.required?.includes(a))).map(([k,v])=>field(k,v,s.required?.includes(k),'b:',defaults[k])).join('')+(o.requestBody&&!s.properties?field('JSON',{type:'object'},true):'')+'<button class="primary">'+(o.method==='get'?'查看':'提交')+'</button></form>'+btn('catalog','全部功能'))
}
function openOp(path,method='get',d={},label){let i=ops.findIndex(o=>o.path===base+path&&o.method===method);if(i<0)return catalog(path);operation(i,d,label)}
async function submitOp(f,n){
let o=ops[n],s=schema(o),path=o.path,h={},q=new URLSearchParams(),body={},form=new FormData(),binary=false
function val(name,t={}){
let el=f.elements.namedItem(name),v=el.value
if(t.format==='binary'){binary=true;return el.files[0]}
if(t.type==='boolean')return el.checked
if(!v.trim())return
if(t.type==='integer'&&/^-?\d{16,19}$/.test(v))return v
if(['integer','number'].includes(t.type)){if(!Number.isFinite(+v)||t.type==='integer'&&!Number.isSafeInteger(+v))throw Error('数字超出范围');return +v}
if(t.$ref||['array','object'].includes(t.type)){let a=parseExact(v);if(t.type==='array'&&!Array.isArray(a))throw Error('请填写 JSON 数组');return a}
return v}
for(let p of params(o)){let v=val('p:'+p.name,p.schema);if(v===undefined)continue
if(p.in==='path'){if(/^\.+$/.test(v))throw Error('参数无效');path=path.replace('{'+p.name+'}',encodeURIComponent(v))}
else if(p.in==='header')h[p.name]=v
else q.set(p.name,v)}
if(f.elements.namedItem('h:X-API-Key'))h['X-API-Key']=val('h:X-API-Key')
for(let [k,t] of Object.entries(s.properties||{})){let v=val('b:'+k,t);if(v!==undefined){body[k]=v;form.append(k,v)}}
if(o.requestBody&&!s.properties)body=JSON.parse(f.elements.namedItem('JSON').value)
if(o.method!=='get'&&!confirm('确认提交 '+(o.summary||o.operationId)+'？'))return
let result=await api(path+(q.size?'?'+q:''),o.method,o.requestBody?binary?form:body:undefined,h)
if(f.isConnected)modal('操作完成',format(result??'成功')+btn('catalog','返回功能中心')+btn('retry','刷新列表','dark'))
}


document.addEventListener('submit',async e=>{
e.preventDefault();let f=e.target;if(f.busy)return;f.busy=true;let b=f.querySelector('button.primary');b.disabled=true
try{
let data=Object.fromEntries(new FormData(f))
if(f.id==='totpForm')return await submitTotp(f)
if(f.id==='recoveryRegenForm')return await submitRecoveryRegen(f)
if(f.id==='recoveryVerifyForm')return await submitRecoveryVerify(f)
if(f.id==='stepUpForm')return await submitStepUp(f)
if(f.id==='copyrightClaimForm')return await submitCopyrightClaim(f)
if(f.id==='copyrightCounterForm')return await submitCopyrightCounter(f)
if(f.id==='convSubmissionForm')return await submitConvSubmission(f)
if(f.id==='convClaimForm')return await submitConvClaim(f)
if(f.id==='convClaimSubmitForm')return await submitConvClaimFinal(f)
if(f.id==='sheetForm')return await sendSheet(f)
if(f.id==='lookup')return await lookupSearch(f)
if(f.id==='editProfile')return await updateProfile(f)
if(f.id==='publishArtwork')return await publishSubmit(f)
if(f.id==='addComment')return await addCommentSubmit(f)
if(f.id==='dmComposeForm')return await dmComposeSubmit(f)
if(f.id==='dmSend')return await dmSendSubmit(f)
if(f.id==='reportForm')return await reportSubmit(f)
if(f.id.startsWith('cvForm'))return await cvSubmit(f)
if(f.id==='minorBirth')return await minorBirthSubmit(f)
if(f.id==='idNameForm')return await idSaveName(f)
if(f.id==='idBirthForm')return await idSaveBirth(f)
if(f.id==='idSpeciesForm')return await idSaveSpecies(f)
if(f.dataset.reg!=null)return await regSubmit(f,+f.dataset.reg)
if(f.dataset.auth!=null){
let n=+f.dataset.auth
if(n===4){data.challengeToken=challenge;data.code=data.code.trim()}
let u=await api('auth/'+auth[n],'post',data,{},true)
if(n===3){account(0);return notice('密码已重置，请重新登录',true)}
if(u?.mfaRequired){challenge=u.mfaChallengeToken;return account(4)}
if(!u?.accessToken)throw Error('未取得有效会话')
challenge=null;authSuccess(u,'登录成功')
}else if(f.dataset.op!=null)await submitOp(f,+f.dataset.op)
else{
let r=await api('search?q='+encodeURIComponent(data.q.trim()))
if(!f.isConnected)return
let list=Object.entries(r||{}).flatMap(([k,v])=>Array.isArray(v)?v.map(x=>[k,x]):[])
$('#hits').innerHTML=list.map(([k,x])=>'<details><summary>'+esc(title(x))+' · '+esc(k)+'</summary>'+format(x)+'</details>').join('')||'未找到相关内容'
}
}catch(err){notice(authErr(err))}finally{f.busy=false;b.disabled=false}
})
document.addEventListener('click',async e=>{
let b=e.target.closest('[data-go]');if(!b)return
let a=b.dataset.go,n=Number(a.match(/\d+$/)?.[0])
let strong=b.matches('.primary,.dark,.card,nav button');b.classList.remove('pulse','heavy');void b.offsetWidth;b.classList.add(strong?'heavy':'pulse')
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){try{navigator.vibrate?.(strong?[13,22,9]:5)}catch{}}
try{
if(/^(al|ab|af|cmLike|vote|zoom|share|options|react|comments|replyTo):/.test(a)||a==='sheetComments'||a==='sheetReactions')return feedClick(a,b)

if(a==='morePeople')return modal('公开档案',items.map(x=>'<details class="toolItem"><summary>'+esc(x.name)+' · '+esc(x.species)+'</summary><p>'+esc(x.tagline||x.loreMarkdown||'')+'</p></details>').join(''))
if(a==='calendar'||a==='species'||a==='makers'){eventMode=a;selectedDay='';return load()}

if(a.startsWith('day-')){selectedDay=selectedDay===a.slice(4)?'':a.slice(4);return displayMonth()}
if(['prevMonth','nextMonth','today','allMonth'].includes(a)){
if(a==='today')month=new Date()
else if(a!=='allMonth')month=new Date(month.getFullYear(),month.getMonth()+(a==='prevMonth'?-1:1),1)
selectedDay='';return displayMonth()}
if(a==='sBack'){if(history.length>1)history.back();else location.assign('/community');return}
if(a==='notifications')return location.assign('/notifications')
if(a==='guide')return location.assign('/library?key=guidelines&from=me')
if(a==='libBack'){location.assign(b.dataset.back||'/community');return}
if(a==='dmMsgMore')return loadMessages(dmState.conv,false)
if(a==='dmPage')return location.assign('/messages')
if(a==='safety')return location.assign('/safety#minor')
if(a==='ntfAll'||a==='ntfUnread'){if(!$('#ntfBox'))return location.assign('/notifications'+(a==='ntfUnread'?'?unread':''))
ntfState.unreadOnly=a==='ntfUnread';ntfState.limit=10;history.replaceState(null,'','/notifications'+(ntfState.unreadOnly?'?unread':''));document.querySelectorAll('.subTabs button').forEach(x=>x.classList.toggle('on',x.dataset.go===a));return loadNotifPage(true)}
if(a==='ntfMore')return notifMore()
if(a==='dmMore')return loadConversations(false)
if(a==='dmBack'){history.replaceState(null,'','/messages');return loadConversations(true)}
if(a.startsWith('msgOpen:'))return openConversation(a.slice(8))
if(a.startsWith('dm:'))return dmCompose(a.slice(3))
if(a.startsWith('report:')){const [,type,id]=a.split(':');return reportSheet(type,id)}
if(a.startsWith('block:'))return blockUser(a.slice(6))
if(a.startsWith('unblock:'))return unblockUser(a.slice(8),b)
if(a==='deleteAccount')return deleteAccount()
if(a==='teenToggle')return teenToggle(b)
if(a==='readAll')return await readAll()
if(a.startsWith('al:'))return likeToggle(a.slice(3),b)
if(a.startsWith('ab:'))return bookmarkToggle(a.slice(3),b)
if(a.startsWith('af:'))return followToggle(a.slice(3),b)
if(a.startsWith('ar:'))return readOne(a.slice(3),b)
if(a==='site'){location.href='/';return}
if(a==='enter'){location.href='/community';return}
if(a.startsWith('open-')){location.href='/community#'+['square','profiles','events'][n];return}
if(a==='downloads'){modal('下载星绒',stores());return releases()}
if(a.startsWith('store-')){
let k=a.slice(6)
await releases()
if(b.dataset.available==='yes')location.href='/download/'+k
else notice(platforms[k]+(b.dataset.available==='no'?' 版暂未发布，可先使用网页版。':' 版暂不可用，请稍后再试。'))
return}
if(a.startsWith('tag-'))return searchOpen(a.slice(4))
if(a==='jump'){document.querySelector('.tools').scrollIntoView({behavior:'smooth'});return}

if(a.startsWith('hub-'))return hub(a.slice(4))
if(a.startsWith('talk'))return discussion(n)
if(a.startsWith('add-')){if(!user)return account(0);await ready;return openOp(a.slice(4),'post')};if(a==='close')return dlg.close()
if(/^p\d/.test(a)){if(location.pathname!=='/community')return location.assign('/community'+(n===5?'':'#'+['square','profiles','events','forum','creators'][n]));page=n;history.replaceState(null,'','/community'+(page===5?'':'#'+['square','profiles','events','forum','creators'][page]));tab=0;gallery=false;board=null;window.scrollTo(0,0);dlg.close();return load()}
if(/^t\d/.test(a)){if(n===3&&!user)return account(0);page=0;board=null;tab=n;history.replaceState(null,'','/community#square');return load()}
if(a.startsWith('board')){history.replaceState(null,'','/community#forum');window.scrollTo(0,0);board=boards[n];gallery=false;page=3;tab=0;return load()}
if(['grid','list'].includes(a)){gallery=a==='grid';return cards()}
if(a==='retry'){dlg.close();return load()}
if(/^a\d/.test(a)){const inCard=!!b.closest('.passDlg'),on=dlg.querySelector('.passTab.on');if(inCard&&on&&on.dataset.go===a)return;return account(n,!inCard)}
if(a==='send'){
if(Date.now()<delay)return notice('请稍后再发送验证码')
let email=b.form.elements.email;if(!email.reportValidity())return
b.disabled=true;try{await api('auth/otp/send','post',{email:email.value,purpose:{1:'REGISTER',2:'LOGIN',3:'PASSWORD_RESET'}[b.form.dataset.auth]},{},true);delay=Date.now()+60000;notice('验证码已发送',true)}finally{b.disabled=false}return}
if(a==='me'){if(location.pathname!=='/community')return location.assign('/community#creators');return mePage()}
if(a==='regBack')return regBack()
if(a==='skipOnboard'){dlg.close();notice('欢迎，'+(user?.username||''),true);return}
if(a==='regSend')return regSendCode()
if(a==='regSkip')return regSkip()
if(a==='passkey')return passkeyLogin()
if(a==='passkeyBind')return passkeyBind()
if(a==='editIdentity')return user?editIdentity(false):account(0)
if(a.startsWith('idField:'))return idField(a.slice(8))
if(a.startsWith('revokeDevice:'))return revokeDevice(a.slice(13))
if(a==='revokeOthers')return revokeOthers()
if(a.startsWith('delPasskey:'))return delPasskey(a.slice(11))
if(a==='manageAccount')return user?manageAccount():account(0)
if(a==='totp')return startTotp()
if(a==='stopTotp')return showTotpDisable()
if(a==='copySeed')return await copySeed(b)
if(a==='doneTotp')return manageAccount()
if(a==='recoveryCodes')return user?recoveryPage():account(0)
if(a==='stepUp')return user?stepUpPage():account(0)
if(a==='refreshRecovery')return loadRecoveryStatus()
if(a==='refreshStepUp')return loadStepUpStatus()
if(a==='copyRecoveryCodes')return await copyRecoveryCodes(b)
if(a==='copyright')return user?copyrightSheet():account(0)
if(a==='conventionCommunity')return user?conventionCommunitySheet():account(0)
if(a==='meMenu')return meMenuSheet()
if(a==='becomeCreator')return creatorApply()
if(a==='history'||a==='comments')return activityPage(a)
if(a==='clear-history'||a==='clear-comments'){
const type=a.slice(6)
if(confirm('清空本机记录？不会删除服务器上的评论。')){localStorage.removeItem(activityKey(type));activityPage(type)}
return
}
if(a.startsWith('record-')){
const r=readActivity(a.split('-')[1])[n]
if(r)return artworkView(n,{id:r.id,title:r.name})
return
}
if(a==='copyLink'){navigator.clipboard?.writeText(location.href).then(()=>notice('主页链接已复制'),()=>notice('复制失败'));return}
if(a==='logout'){if(user&&confirm('确认退出当前账号？'))return farewellLogout();return}
if(a==='search')return searchOpen('')
if(a==='searchHero')return searchOpen($('#query')?.value||'')
if(a.startsWith('pick-')){let v=a.slice(5),f=$('#lookup');if(f){f.elements.q.value=v;f.requestSubmit()}else searchOpen(v);return}
if(a==='clearRecent')return searchClear()
if(a.startsWith('hit'))return openHit(n)
if(a.startsWith('meOpen'))return openMeRow(n)
if(/^meTab\d/.test(a)){page=4;meState.tab=n;return mePage()}
if(a==='editProfile'||a==='editCover')return editProfile()
if(a.startsWith('detail')){
let x=items[n];if(page===3)return discussion(n);
if(page===0)return artworkView(n);if(page===5)return reader('fursonas/'+x.id,title(x),x);
if(page===2)return conventionView(n);
let d=x
if(!page&&tab!==3){d=x.detail??=await readOnce('artworks/'+x.id);let media=d.mediaIds?.[0]||x.mediaIds?.[0];if(media)x.url??=await readOnce('media/'+media+'/urls')}
modal(title(x),(x.url?'<img src="'+esc(x.url.displayUrl)+'">':'')+'<p>'+esc(x.description||x.loreMarkdown||x.tagline||x.contentMd)+'</p>'+(!page&&tab!==3?['点赞','收藏','查看评论'].map((s,i)=>btn(i===2?'talk'+n:'social'+i+'-'+n,s,'round')).join(''):'')+'<details><summary>查看全部资料</summary>'+format(d)+'</details>');return}
await ready
if(a==='openScanner')return openScannerPanel()
if(a==='catalog')return catalog()
if(a.startsWith('op'))return operation(n)
let links={guidelines:'guidelines/current',announcements:'announcements',profile:'users/me',notifications:'notifications',bookmarks:'social/bookmarks',sessions:'auth/sessions/details'}
if(links[a])return openOp(links[a])
if(!user)return account(0)
if(a==='draftShelf')return await draftShelf()
if(a==='create')return modal('发布到星绒',['发布作品','发起讨论','新建设子'].map((v,i)=>btn('new'+[2,3,1][i],icon('plus')+v,'item')).join('')+btn('draftShelf',icon('bookmark')+'作品草稿','item'))
if(a.startsWith('reply')){let x=items[n];return openOp(page===3?'forum/topics/{topicId}/posts':'social/artworks/{artworkId}/comments','post',{topicId:x.id,artworkId:x.id},page===3?'回复话题':'发表评论')}
if(a==='new2')return publishArtwork()
if(a.startsWith('new'))return openOp(['media/upload','fursonas','artworks','forum/topics'][n],'post',n===3&&board?{boardId:board.id}:{},['上传图片','新建设子','发布作品','发起讨论'][n])
if(a.startsWith('social')){let j=+a[6],id=items[n].id;return openOp('social/artworks/{artworkId}/'+['like','bookmark','comments'][j],'post',{artworkId:id,id})}
}catch(err){notice(err.message)}
})
document.addEventListener('keydown',e=>{if(!dlg.open&&e.key==='/'&&!e.target.closest('input,textarea,[contenteditable]')){e.preventDefault();searchOpen('')}})
new MutationObserver(()=>{document.querySelectorAll('button[data-go]:not([aria-label])').forEach(b=>{b.ariaLabel=b.textContent.trim()||({scan:'扫码登录',openScanner:'扫一扫',create:'发布',makers:'装师名录',meMenu:'我的设置',notifications:'消息',prevMonth:'上个月',nextMonth:'下个月',grid:'查看作品图片',list:'文字卡片',me:'我的账号',close:'关闭'}[b.dataset.go]||'轮播图 '+(Number(b.dataset.go.slice(-1))+1))})}).observe(document.body,{childList:true,subtree:true})
if(location.pathname==='/library')libraryPage()
else if(location.pathname==='/messages')messagesPage()
else if(location.pathname==='/notifications')notificationsPage()
else if(location.pathname==='/safety')safetyPage()
else if(location.pathname==='/search')searchPage()
else if(location.pathname==='/qr')qrConfirmPage()
else if(location.pathname==='/admin')adminPage()
else if(location.pathname.startsWith('/u/'))profileUserPage()
else if(portal)frontPage()
else{
let initial=['square','profiles','events','forum','creators'].indexOf(location.hash.slice(1))
if(initial===1)initial=4
page=initial<0?5:initial
load()
}
addEventListener('hashchange',()=>{if(portal)return;let i=['square','profiles','events','forum','creators'].indexOf(location.hash.slice(1));if(i<0)return;page=i===1?4:i;tab=0;board=null;load()})

/* ---------- 便捷操作 ---------- */
const toTop=document.createElement('button')
toTop.type='button'
toTop.className='toTop'
toTop.hidden=true
toTop.setAttribute('aria-label','回到顶部')
toTop.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>'
toTop.onclick=()=>scrollTo({top:0,behavior:'smooth'})
document.body.append(toTop)
addEventListener('scroll',()=>{toTop.hidden=scrollY<560},{passive:true})

document.addEventListener('keydown',e=>{
if(e.ctrlKey||e.metaKey){
if(e.key==='Enter'&&dlg.open){const f=dlg.querySelector('form');if(f){e.preventDefault();f.requestSubmit()}}
return
}
if(e.altKey||location.pathname==='/')return
const t=e.target
if(t&&t.closest&&t.closest('input,textarea,select,[contenteditable]'))return
if(dlg.open)return
if(e.key==='g')location.assign('/community#square')
else if(e.key==='d')location.assign('/community')
else if(e.key==='c')location.assign('/community#creators')
})

dlg.addEventListener('close',()=>{if(typeof qrStop==='function')qrStop();if(passMotionCleanup){passMotionCleanup();passMotionCleanup=null}})
dlg.addEventListener('click',e=>{if(dlg.classList.contains('passDlg')&&e.target===dlg)dlg.close()})
