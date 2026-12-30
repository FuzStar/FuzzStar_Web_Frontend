const $=s=>document.querySelector(s),dlg=$('dialog'),esc=x=>String(x??'').replace(/[&<>"']/g,k=>'&#'+k.charCodeAt(0)+';')
const btn=(a,t,c='')=>`<button type="button" data-go="${esc(a)}" class="${c}">${t}</button>`,base='/api/v1/'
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
if(!anon&&user&&Date.parse(user.accessTokenExpiresAt)<Date.now()+20000){
let old=user
await (renew??=api('auth/refresh','post',{refreshToken:user.refreshToken},{},true).then(v=>{if(user===old)save(v)}).catch(e=>{if(e.status===401)save(null);throw e}).finally(()=>renew=null))}
let headers={'X-Station':'3007',...extra}
if(user&&!anon&&!path.startsWith('/api/open/'))headers.Authorization='Bearer '+user.accessToken
if(method!=='get')headers['Idempotency-Key']=crypto.randomUUID()
if(body&&!(body instanceof FormData)){headers['Content-Type']='application/json';body=JSON.stringify(body)}
let r=await fetch(path,{method,headers,body,signal:AbortSignal.timeout(30000)})
if(!r.ok&&r.status>=500)throw Error('服务暂时不可用，请稍后再试（'+r.status+'）')
if(r.ok&&!r.headers.get('content-type')?.includes('json'))return await r.text()
let j=await r.text().then(parseExact).catch(()=>null)
if(!r.ok||j?.success===false)throw Object.assign(Error(r.status===429?'操作太频繁，请稍后再试':j?.message||'请求失败 '+r.status),{status:r.status})
return j&&'data' in j?j.data:j
}

function modal(title,html){dlg.setAttribute('aria-label',title);dlg.style.translate='';dlg.classList.remove('searchPage','fullDlg','bottomSheet','viewer','profileSheet','sideDrawer');dlg.innerHTML='<div class="row"><h2>'+esc(title)+'</h2>'+btn('close',icon('close'),'round push')+'</div>'+html+'<div class="error" role="alert"></div>';dlg.showModal();dlg.scrollTop=0}
let timer
function notice(s,ok){if(dlg.open){const e=$('.error');e.textContent=s;e.dataset.tone=ok?'ok':'';return}$('aside').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('aside').textContent='',3500)}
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

function account(n){
let fields=[['identifier','password'],['username','nickname','email','otpCode','password','inviteCode'],['email','otpCode'],['email','otpCode','newPassword'],['code']][n]
modal(titles[n],(n===0?'<button type="button" class="qrEntryBtn" data-go="scan">'+icon('scan')+'<span>扫码登录<small>用户会话 / 管理员私钥，同一张码</small></span></button>':'')+'<form data-auth="'+n+'">'+(n===4?'<p>请输入验证器中的六位动态口令，或使用一次性恢复码。</p>':'')+fields.map(k=>field(k,{type:'string'},!['nickname','inviteCode'].includes(k))+(k==='otpCode'?btn('send','发送邮箱验证码','round'):'')).join('')+'<button class="primary">'+titles[n]+'</button></form>'+[0,1,2,3].filter(i=>i!==n).map(i=>btn('a'+i,['密码登录','注册','验证码登录','忘记密码'][i])).join(''))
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
if(f.id==='sheetForm')return await sendSheet(f)
if(f.id==='lookup')return await lookupSearch(f)
if(f.id==='editProfile')return await updateProfile(f)
if(f.id==='publishArtwork')return await publishSubmit(f)
if(f.id==='addComment')return await addCommentSubmit(f)
if(f.id==='dmComposeForm')return await dmComposeSubmit(f)
if(f.id==='dmSend')return await dmSendSubmit(f)
if(f.id==='reportForm')return await reportSubmit(f)
if(f.id==='minorBirth')return await minorBirthSubmit(f)
if(f.dataset.auth!=null){
let n=+f.dataset.auth
if(n===4){data.challengeToken=challenge;data.code=data.code.trim()}
let u=await api('auth/'+auth[n],'post',data,{},true)
if(n===3){account(0);return notice('密码已重置，请重新登录',true)}
if(u?.mfaRequired){challenge=u.mfaChallengeToken;return account(4)}
if(!u?.accessToken)throw Error('未取得有效会话')
challenge=null;save(u);dlg.close();if(['/notifications','/messages'].includes(location.pathname))return location.reload();load();notice('欢迎，'+u.username)
}else if(f.dataset.op!=null)await submitOp(f,+f.dataset.op)
else{
let r=await api('search?q='+encodeURIComponent(data.q.trim()))
if(!f.isConnected)return
let list=Object.entries(r||{}).flatMap(([k,v])=>Array.isArray(v)?v.map(x=>[k,x]):[])
$('#hits').innerHTML=list.map(([k,x])=>'<details><summary>'+esc(title(x))+' · '+esc(k)+'</summary>'+format(x)+'</details>').join('')||'未找到相关内容'
}
}catch(err){notice(err.message)}finally{f.busy=false;b.disabled=false}
})
document.addEventListener('click',async e=>{
let b=e.target.closest('[data-go]');if(!b)return
let a=b.dataset.go,n=Number(a.match(/\d+$/)?.[0])
let strong=b.matches('.primary,.dark,.card,nav button');b.classList.remove('pulse','heavy');void b.offsetWidth;b.classList.add(strong?'heavy':'pulse')
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)navigator.vibrate?.(strong?[13,22,9]:5)
try{
if(/^(al|ab|af|cmLike|vote|zoom|share|options|react|comments|replyTo):/.test(a)||a==='sheetComments'||a==='sheetReactions')return feedClick(a,b)
if(a==='menu')return location.assign('/tools')
if(a.startsWith('tool-'))return location.assign('/tools?key='+encodeURIComponent(a.slice(5)))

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
if(/^a\d/.test(a))return account(n)
if(a==='send'){
if(Date.now()<delay)return notice('请稍后再发送验证码')
let email=b.form.elements.email;if(!email.reportValidity())return
b.disabled=true;try{await api('auth/otp/send','post',{email:email.value,purpose:{1:'REGISTER',2:'LOGIN',3:'PASSWORD_RESET'}[b.form.dataset.auth]},{},true);delay=Date.now()+60000;notice('验证码已发送',true)}finally{b.disabled=false}return}
if(a==='me'){if(location.pathname!=='/community')return location.assign('/community#creators');return mePage()}
if(a==='manageAccount')return user?manageAccount():account(0)
if(a==='totp')return startTotp()
if(a==='stopTotp')return showTotpDisable()
if(a==='copySeed')return await copySeed(b)
if(a==='doneTotp')return manageAccount()
if(a==='meMenu')return meMenuSheet()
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
new MutationObserver(()=>{document.querySelectorAll('button[data-go]:not([aria-label])').forEach(b=>{b.ariaLabel=b.textContent.trim()||({menu:'工具台',scan:'扫一扫',create:'发布',makers:'装师名录',meMenu:'我的设置',notifications:'消息',prevMonth:'上个月',nextMonth:'下个月',grid:'查看作品图片',list:'文字卡片',me:'我的账号',close:'关闭'}[b.dataset.go]||'轮播图 '+(Number(b.dataset.go.slice(-1))+1))})}).observe(document.body,{childList:true,subtree:true})
if(location.pathname==='/tools')toolsPage()
else if(location.pathname==='/library')libraryPage()
else if(location.pathname==='/messages')messagesPage()
else if(location.pathname==='/notifications')notificationsPage()
else if(location.pathname==='/safety')safetyPage()
else if(location.pathname==='/search')searchPage()
else if(location.pathname==='/qr')qrConfirmPage()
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

watchRegisterCard()


