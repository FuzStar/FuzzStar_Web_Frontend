/* 星绒社区 3007 · 个人主页 / 搜索页 / 工具台 / 体感倾斜
   依赖 art.js 的 icon、readOnce 与 app.js 的 btn、field、modal、api 等全局函数。
   本文件只声明函数与状态，不依赖加载顺序执行逻辑。 */
const meState={ticket:0,tab:0,data:null,id:null,list:[]}
let searchHits=[],lastQuery=''
const RECENT_KEY='xingrong:recent:3007'
const groupTitle={artworks:'作品',fursonas:'设子',conventions:'展会',topics:'话题',users:'用户',creators:'创作者',boards:'版块',fursuits:'兽装',tags:'标签'}
const groupIcon={artworks:'image',fursonas:'bookmark',conventions:'calendar',topics:'forum',users:'user',creators:'user',boards:'forum',fursuits:'scissors',tags:'hash'}
const asList=v=>Array.isArray(v)?v:v?.items||v?.records||v?.content||[]

/* ---------- 个人主页 ---------- */
function mePage(){
page=4
if(location.pathname==='/community')history.replaceState(null,'','/community#creators')
const hero=$('#hero');hero.className='nohero';hero.innerHTML=''
$('#content').className='stream meStream'
bar();window.scrollTo(0,0)
if(!user){$('#content').innerHTML=signedOut();return}
$('#content').innerHTML='<div class="empty">'+icon('refresh')+'加载中</div>'
loadMe()
}
function profileTabs(){
return '<div class="meTabs">'+['档案','作品','收藏'].map((t,i)=>btn('meTab'+i,t,meState.tab===i?'on':'')).join('')+'</div>'
}
function signedOut(){
meState.data=null;meState.id=null;meState.list=[]
const name=['档案','作品','收藏'][meState.tab]
return '<div class="meWrap"><div class="meCover guest">'+btn('meMenu',icon('bars'),'meMore')+'</div><div class="meHead"><div class="meAva guest">'+icon('user')+'</div></div>'
+'<div class="meMeta"><div class="meName"><h1>未登录</h1><div class="meBtns">'+btn('a0','登录')+btn('a1','注册','primary')+'</div></div><div class="meHandle">星绒社区 · 创作者主页</div><p class="meBio">登录后，可以在这里管理设子档案、发布作品和查看收藏。</p></div>'
+profileTabs()+'<div class="meEmpty">'+icon('lock')+'<span>登录后查看你的'+name+'</span>'+btn('a0','登录星绒','primary')+'</div></div>'
}
async function loadMe(){
const ticket=++meState.ticket
try{
const p=await readOnce('users/me')
if(!user||ticket!==meState.ticket||page!==4)return
meState.data=p;meState.id=p.id??p.userId??user.userId
const nick=p.nickname||p.username||user.username
$('#content').innerHTML='<div class="meWrap"><div id="meCover" class="meCover">'+btn('meMenu',icon('bars'),'meMore')+btn('editCover',icon('camera')+'更换封面','coverBtn')+'</div>'
+'<div class="meHead"><button type="button" id="meAva" class="meAva" data-go="editProfile" aria-label="修改头像">'+esc(Array.from(nick||'星')[0])+'</button></div>'
+'<div class="meMeta"><div class="meName"><h1>'+esc(nick)+'</h1><div class="meBtns">'+btn('editProfile','编辑资料','round')+btn('create',icon('plus')+'发布','primary')+'</div></div><div class="meHandle">@'+esc(p.username||user.username)+' '+esc(p.region)+'</div><p class="meBio">'+esc(p.bio||'写下你的第一句自我介绍。')+'</p></div>'
+profileTabs()+'<div class="meList" id="meList"><div class="meEmpty">加载中</div></div></div>'
meMotion()
const handle=$('.meHandle')
readOnce('growth/me').then(g=>{
if(!handle.isConnected||!g?.currentLevel&&!g?.levelTitle)return
const badge=document.createElement('span')
badge.className='growthLevel'
badge.textContent=[g.currentLevel!=null?'Lv.'+g.currentLevel:'',g.levelTitle].filter(Boolean).join(' · ')
handle.append(badge)
}).catch(()=>{})
for(const [id,key] of [['meCover','bannerMediaId'],['meAva','avatarMediaId']]){
const el=document.getElementById(id)
if(p[key])mediaImage(p[key]).then(src=>{
if(!src||!el.isConnected)return
if(key==='bannerMediaId'){el.style.backgroundImage='url('+JSON.stringify(src)+')';el.classList.add('has')}
else el.innerHTML='<img alt="" src="'+esc(src)+'">'
})
}
await renderMeList()
}catch(e){
if(page===4&&ticket===meState.ticket)$('#content').innerHTML='<div class="meEmpty">'+esc(e.message)+btn('retry','重试','round')+btn('a0','重新登录','primary')+'</div>'
}
}
function toolsPage(){
document.title='工具台 · 星绒社区'
bar()
$('#hero').className='nohero'
const box=$('#content')
box.className='subPage servicePage'
const key=new URLSearchParams(location.search).get('key')
const entries=[['downloads','下载应用','download'],...services.filter(([k])=>!['dm/conversations','notifications'].includes(k)),['guidelines','社区规范','shield'],['catalog','全部功能','grid']]
if(/XingrongAndroid\//i.test(navigator.userAgent))entries.shift()
const selected=entries.find(([k])=>k===key)
if(!selected){
box.innerHTML='<div class="subHead"><h1>工具台</h1></div><div class="serviceGrid">'+entries.map(([k,t,ic])=>btn('tool-'+k,'<i>'+icon(ic)+'</i>'+esc(t)+icon('chevronRight'))).join('')+'</div>'
return
}
box.innerHTML='<div class="subHead">'+btn('menu',icon('arrowLeft')+'工具台','link')+'<h1>'+esc(selected[1])+'</h1></div><div id="libBox" class="toolPanel"></div>'
if(key==='downloads'){$('#libBox').innerHTML=stores();releases();return}
if(key==='catalog'){ready.then(()=>{if($('#libBox'))$('#libBox').innerHTML=btn('catalog','浏览全部功能 · '+ops.length,'primary')});return}
loadLibrary(key)
}


async function renderMeList(){
const box=$('#meList');if(!box)return
const tab=meState.tab
let list=[],err=''
try{
if(tab===0){if(!meState.id)throw Error('暂时无法读取账号信息');list=asList(await readOnce('fursonas?ownerUserId='+encodeURIComponent(meState.id)))}
else if(tab===1){const v=await api('artworks?limit=40');list=asList(v).filter(x=>String(x.authorUserId)===String(meState.id))}
else list=asList(await api('social/bookmarks'))
}catch(e){err=e.message}
if(!box.isConnected)return
if(!box.isConnected||meState.tab!==tab)return
meState.list=[]
if(err){box.innerHTML='<div class="meEmpty">'+icon('alert')+'<span>'+esc(err)+'</span></div>';return}
if(!list.length){
const cta=[btn('new1',icon('plus')+'新建档案','primary'),btn('new2',icon('plus')+'发布作品','primary'),''][tab]
box.innerHTML='<div class="meEmpty">'+icon(['bookmark','image','bookmark'][tab])+'<span>'+['还没有设子档案','近期广场暂无你的作品','还没有收藏内容'][tab]+'</span>'+cta+'</div>'
return
}
const rows=list.map((x,i)=>{
meState.list.push(x)
const meta=[x.species||x.kind||x.city,x.tagline||x.description||x.title||'',(x.createdAt||'').slice(0,10)].filter(Boolean).join(' · ')
return btn('meOpen'+i,'<i>'+icon(['bookmark','image','bookmark'][tab])+'</i><span><b>'+esc(title(x))+'</b><small>'+esc(meta)+'</small></span>','meRow')
})
box.innerHTML='<div class="meRows">'+rows.join('')+'</div>'
}
async function openMeRow(i){
const x=meState.list[i];if(!x)return
const tab=meState.tab
if(tab===0)return reader('fursonas/'+x.id,title(x))
if(tab===1)return artworkView(i,x)
const target=x.targetId||x.artworkId||x.id
return x.targetType==='ARTWORK'||!x.targetType?artworkView(i,{id:target,title:title(x)}):reader('',title(x),x)
}
// No account-wide history endpoint. Keep browser-only records scoped to the signed-in user.
function activityKey(type){const id=user?.userId||user?.username;return id?'xingrong:3007:'+id+':'+type:null}
function readActivity(type){
try{const rows=JSON.parse(localStorage.getItem(activityKey(type))||'[]')
return Array.isArray(rows)?rows.filter(x=>x&&/^\d+$/.test(x.id)):[]}catch{return[]}
}
function rememberActivity(type,id,name,comment=''){
const key=activityKey(type)
if(!key||!/^\d+$/.test(id))return
const rows=readActivity(type).filter(x=>type==='comments'||x.id!==String(id))
rows.unshift({id:String(id),name,comment,at:Date.now()})
try{localStorage.setItem(key,JSON.stringify(rows.slice(0,100)))}catch{}
}
function openDrawer(){
dlg.classList.add('sideDrawer')
}
document.addEventListener('DOMContentLoaded',()=>{
const drawer=document.querySelector('dialog')
drawer.addEventListener('click',e=>{
if(drawer.classList.contains('sideDrawer')&&e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left)drawer.close()
})
let start
drawer.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true})
drawer.addEventListener('touchend',e=>{
if(!start||!drawer.classList.contains('sideDrawer')||e.target.closest('input,textarea,select'))return
const t=e.changedTouches[0],dx=t.clientX-start.clientX
if(dx>68&&dx>Math.abs(t.clientY-start.clientY)*1.6)drawer.close()
start=null
},{passive:true})
})
function meMenuSheet(){
const top=btn('editIdentity',icon('idcard')+'编辑信息'+icon('chevronRight'),'accountLink')+btn('manageAccount',icon('user')+'账号管理'+icon('chevronRight'),'accountLink')+'<div id="settingsAdminSlot"></div>'
const rows=[
['becomeCreator','paw','成为创作者'],['history','history','观看历史'],['comments','comment','我的评论'],['copyright','shield','版权投诉'],['conventionCommunity','calendar','会展投稿与认领'],['safety','shield','未成年人保护'],
['guide','bookmark','社区规范'],['site','home','回到首页'],user?['logout','logout','退出账号']:['a0','user','登录账号']
].map(([a,ic,label])=>btn(a,icon(ic)+label+icon('chevronRight'),'settingRow')).join('')
modal('我的设置','<div class="settingsList">'+top+'</div><div class="settingsList settingsListSub">'+rows+'</div>')
dlg.classList.add('fullDlg')
if(user){
 api('users/me').then(p=>{
  const slot=$('#settingsAdminSlot');if(!slot?.isConnected)return
  const role=p?.role||'USER'
  if(role==='ADMIN'||role==='MODERATOR'){
   slot.innerHTML=btn('xadm:home',icon('shield')+(role==='ADMIN'?'进入管理员后台':'进入审核后台')+icon('chevronRight'),'settingRow adminEntry')
  }
 }).catch(()=>{})
}
}
symbols.history='<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2"/>'
symbols.idcard='<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10.5" r="2"/><path d="M5.6 15.6c.5-1.8 1.5-2.7 2.9-2.7s2.4.9 2.9 2.7M14 9.5h4M14 13h3"/>'
symbols.bars='<path d="M3 6h18M3 12h18M3 18h18"/>'
function activityPage(type){
if(!user)return account(0)
const rows=readActivity(type),comments=type==='comments'
modal(comments?'我的评论':'观看历史','<div class="activityTop">'+btn('meMenu',icon('arrowLeft')+'设置','link')+(rows.length?btn('clear-'+type,'清空本机记录','link push'):'')+'</div><small>仅显示当前账号在此浏览器中'+(comments?'成功发送的作品评论':'查看过的作品')+'，最多保留 100 条。</small>'+(rows.length?rows.map((x,i)=>btn('record-'+type+'-'+i,'<span><b>'+esc(comments?x.comment:x.name)+'</b><small>'+esc((comments?x.name+' · ':'')+new Date(x.at).toLocaleDateString())+'</small></span>'+icon('chevronRight'),'meRow')).join(''):'<div class="meEmpty">'+icon(comments?'comment':'history')+'还没有记录</div>'))
openDrawer()
}


function editProfile(){
labels.bio='个人简介';labels.pronouns='代词';labels.region='所在地区'
const p=meState.data||{}
modal('编辑资料','<form id="editProfile" enctype="multipart/form-data">'
+field('nickname',{maxLength:64},false,'',p.nickname||'')
+'<label>个人简介<textarea name="bio" maxlength="500">'+esc(p.bio||'')+'</textarea></label>'
+field('pronouns',{maxLength:32},false,'',p.pronouns||'')
+field('region',{maxLength:64},false,'',p.region||'')
+'<label>头像图片<input type="file" name="avatar" accept="image/png,image/jpeg,image/webp"></label>'
+'<label>封面图片<input type="file" name="banner" accept="image/png,image/jpeg,image/webp"></label>'
+'<button class="primary">保存资料</button></form>')
openDrawer()
}
async function updateProfile(f){
const els=f.elements,body={}
const nick=els.nickname?.value.trim()
if(nick)body.nickname=nick
body.bio=els.bio?.value.trim()||''
if(els.pronouns?.value.trim())body.pronouns=els.pronouns.value.trim()
if(els.region?.value.trim())body.region=els.region.value.trim()
for(const [key,name] of [['avatarMediaId','avatar'],['bannerMediaId','banner']]){
const file=els[name]?.files?.[0]
if(!file)continue
const m=await uploadMedia(file)
const id=m?.id??m?.mediaId??m?.media?.id
if(id==null)throw Error('图片上传失败，请重试')
body[key]=String(id)
}
await api('users/me','put',body)
meState.data=null
dlg.close();notice('资料已更新');mePage()
}
async function uploadMedia(file){
const fd=new FormData();fd.append('file',file)
return await api('media/upload','post',fd)
}

/* ---------- 搜索页 ---------- */
function searchRecent(){
try{const v=JSON.parse(localStorage.getItem(RECENT_KEY)||'[]');return Array.isArray(v)?v:[]}catch{return[]}
}
function searchSave(q){
const v=searchRecent().filter(x=>x!==q);v.unshift(q)
try{localStorage.setItem(RECENT_KEY,JSON.stringify(v.slice(0,8)))}catch{}
}
function searchClear(){
try{localStorage.removeItem(RECENT_KEY)}catch{}
if($('#recentBlock'))drawRecent();else searchOpen('')
}
function searchOpen(q=''){
const url='/search'+(q?'?q='+encodeURIComponent(q):'')
if(location.pathname==='/search'){
const f=$('#lookup')
if(f){f.elements.q.value=q;f.requestSubmit()}else location.assign(url)
return
}
location.assign(url)
}
function drawRecent(){
const box=$('#recentBlock');if(!box)return
const recent=searchRecent()
box.innerHTML=recent.length?'<div class="searchHead"><b>最近搜索</b><button type="button" class="link" data-go="clearRecent">清除</button></div><div class="chips">'+recent.map(t=>btn('pick-'+t,esc(t))).join('')+'</div>':''
}
function searchPage(){
document.body.classList.add('searching')
document.title='搜索 · 星绒社区'
const dock=$('nav');if(dock)dock.hidden=true
$('#hero').className='nohero';$('#hero').innerHTML=''
$('#content').className='searchPage'
$('#content').innerHTML='<div class="searchTop"><button type="button" class="round" data-go="sBack" aria-label="返回">'+icon('arrowLeft')+'</button>'
+'<form id="lookup" role="search"><input name="q" type="search" placeholder="搜索作品、设子、展会或创作者" maxlength="120" autocomplete="off"><button class="primary">搜索</button></form></div>'
+'<div class="searchBlock" id="recentBlock"></div><div class="searchHint" id="searchHint">'+icon('search')+'<span>输入关键词，搜索作品、设子、展会与创作者</span></div><div id="hits"></div>'
drawRecent()
const trends=document.createElement('div');trends.className='searchBlock trends';$('#recentBlock').after(trends)
readOnce('search/trending-tags').then(v=>{if(trends.isConnected&&v.length)trends.innerHTML='<b>热门搜索</b><div class="chips">'+v.slice(0,10).map(x=>btn('pick-'+x.tag,'# '+esc(x.tag))).join('')+'</div>'}).catch(()=>{})
const q=new URLSearchParams(location.search).get('q')||''
const input=$('#lookup [name=q]')
if(q)input.value=q
input.focus()
if(q)$('#lookup').requestSubmit()
}
async function lookupSearch(f){
const q=f.elements.q.value.trim();if(!q)return
lastQuery=q;searchSave(q)
if(location.pathname==='/search')history.replaceState(null,'','/search?q='+encodeURIComponent(q))
drawRecent()
const hint=$('#searchHint');if(hint)hint.remove()
const hits=$('#hits');if(!hits)return
hits.innerHTML='<div class="meEmpty">'+icon('refresh')+'<span>搜索中</span></div>'
try{
const r=await api('search?q='+encodeURIComponent(q)+'&limit=20')
if(!hits.isConnected)return
renderHits(r)
}catch(e){hits.innerHTML='<div class="meEmpty">'+icon('alert')+'<span>'+esc(e.message)+'</span></div>'}
}
function renderHits(r){
const order=['artworks','fursonas','conventions','topics','users','creators','boards','fursuits','tags']
const groups=Object.entries(r||{}).filter(([,v])=>Array.isArray(v)&&v.length)
groups.sort((a,b)=>(order.indexOf(a[0])+1||99)-(order.indexOf(b[0])+1||99))
searchHits=[];let html=''
for(const [k,list] of groups){
html+='<div class="hitGroup"><h3>'+esc(groupTitle[k]||k)+'</h3>'
for(const x of list.slice(0,6)){
const i=searchHits.push([k,x])-1
const raw=typeof x==='string'
const name=raw?x:title(x)
let meta=''
if(!raw){
if(k==='users'||k==='creators')meta='@'+(x.username||'')
else meta=[x.authorNickname||x.species||x.city||x.tagline||x.description||'',(x.createdAt||x.startDate||'').slice(0,10)].filter(Boolean).join(' · ')
}
html+=btn('hit'+i,'<i>'+icon(groupIcon[k]||'search')+'</i><span><b>'+esc(name)+'</b>'+(meta?'<small>'+esc(meta)+'</small>':'')+'</span>','hit')
}
html+='</div>'
}
$('#hits').innerHTML=html||'<div class="meEmpty">'+icon('search')+'<span>没有找到与“'+esc(lastQuery)+'”相关的内容</span></div>'
}
function hitPath(k,x){
if(k==='artworks'||k==='fursonas')return k+'/'+x.id
if(k==='conventions')return 'conventions/'+(x.slug||x.id)
if(k==='topics')return 'forum/topics/'+x.id
if(k==='users'||k==='creators')return 'users/'+(x.username||x.id)+'/profile'
if(k==='boards')return 'forum/topics?boardId='+x.id
return ''
}
async function openHit(i){
const hit=searchHits[i];if(!hit)return
const [k,x]=hit
if(typeof x==='string')return searchOpen(x)
if(k==='artworks')return artworkView(i,x)
const path=hitPath(k,x)
if(!path)return reader('',title(x),x)
return reader(path,title(x))
}
function profileSheet(){
dlg.classList.add('bottomSheet','profileSheet')
dlg.insertAdjacentHTML('afterbegin','<div class="dragGrip" aria-hidden="true"></div>')
bindSheetGrip()
}
async function reader(path,name,seed){
modal(name||'详情','<div id="reader" class="meEmpty">'+icon('refresh')+'<span>加载中</span></div>')
if(/^(fursonas|users|creators)\//.test(path))profileSheet()
const el=$('#reader')
let d=seed||null
if(path){
try{d=await api(path)}catch(e){
if(el)el.innerHTML='<div class="meEmpty">'+icon('alert')+'<span>'+esc(e.message)+'</span>'+btn('close','关闭')+'</div>'
return
}}
if(!el||!el.isConnected)return
if(!d){el.innerHTML='<p>暂无内容</p>';return}
await renderReader(el,d)
if(el.isConnected&&/^users\/[^/]+\/profile$/.test(path)&&d.username)el.insertAdjacentHTML('afterbegin','<div class="pfJump">'+btn('pf:u:'+d.username,icon('user')+'查看主页','primary')+'</div>')
if(el.isConnected&&/^fursonas\/\d+$/.test(path)){
const forms=await readOnce('profile-showcase/'+path+'/forms').catch(()=>[])
if(el.isConnected&&asList(forms).length)el.insertAdjacentHTML('beforeend','<h3>其他形态</h3>'+asList(forms).map(x=>'<details class="toolItem"><summary>'+esc(x.formName)+'</summary><p>'+esc(x.description||'暂未填写介绍')+'</p></details>').join(''))
}
}
async function renderReader(el,d){
const text=d.description||d.bio||d.contentMd||d.loreMarkdown||d.tagline||d.summary||d.body||d.content||''
const facts=[]
const add=(k,v)=>{if(v!=null&&v!=='')facts.push('<span>'+esc(k)+'：'+esc(String(v))+'</span>')}
add('作者',d.authorNickname||d.nickname||d.ownerNickname)
add('物种',d.species)
add('地点',d.city||d.region)
add('时间',(d.createdAt||d.startDate||'').slice(0,10))
const tags=Array.isArray(d.tags)?d.tags:[]
el.innerHTML=(text?'<p class="readerText">'+esc(text)+'</p>':'')
+(facts.length?'<div class="readerFacts">'+facts.join('')+'</div>':'')
+(tags.length?'<div class="chips">'+tags.map(t=>btn('pick-'+t,'# '+esc(t))).join('')+'</div>':'')
const media=d.mediaIds?.[0]
if(media){const src=await mediaImage(media);if(src&&el.isConnected)el.insertAdjacentHTML('afterbegin','<img class="readerImg" alt="" src="'+esc(src)+'">')}
}

/* ---------- 工具台 ---------- */
function toolbox(){
const android=/Android/i.test(navigator.userAgent)
modal('工具台',btn('me',icon('user')+'我的主页','item')
+(android?'':btn('downloads',icon('download')+'下载应用','item'))
+services.filter(([key])=>key!=='dm/conversations').map(([key,name,svg])=>btn('hub-'+key,icon(svg)+name,'item')).join('')+btn('dmPage',icon('forum')+'私信','item')
+btn('catalog',icon('grid')+'全部功能 · '+ops.length,'item')
+btn('announcements',icon('bell')+'社区公告','item')
+btn('guidelines',icon('shield')+'社区规范','item'))
}

/* ---------- 通行证体感 ---------- */
let gyroOn=false
function startGyro(){
if(gyroOn||!window.DeviceOrientationEvent)return
gyroOn=true
let base=null
const on=e=>{
if(e.beta==null&&e.gamma==null)return
if(!base)base={b:e.beta||0,g:e.gamma||0}
const face=document.querySelector('.turntable .pass')
if(!face||document.querySelector('.turntable.moving'))return
let dy=Math.max(-20,Math.min(20,(e.beta||0)-base.b))
let dx=Math.max(-20,Math.min(20,(e.gamma||0)-base.g))
const d=Math.hypot(dx,dy)
if(d<1.2){face.style.transform='';return}
face.style.transform='rotate3d('+(-dy/d)+','+(dx/d)+',0,'+Math.min(40,d*2)+'deg)'
}
addEventListener('deviceorientation',on)
}
async function mediaImage(id){
try{
const u=await readOnce('media/'+id+'/urls')
return u?.displayUrl||u?.thumbUrl||''
}catch{return''}
}

/* ---------- 个人主页动态 ---------- */
let meScrollBound=false
function meMotion(){
if(meScrollBound||matchMedia('(prefers-reduced-motion: reduce)').matches)return
meScrollBound=true
let raf=0
const apply=()=>{
raf=0
const cover=$('#meCover')
if(!cover)return
const y=Math.min(240,scrollY)
cover.style.setProperty('--me-shift',(y*.32).toFixed(1)+'px')
}
addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(apply)},{passive:true})
}


;/* bundled TOTP */
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

(function (factory) {
  if (typeof define === 'function' && define.amd) {
      define([], factory);
  } else if (typeof exports === 'object') {
      module.exports = factory();
  }
}(function () {
    return qrcode;
}));

;
function accDeviceName(label){
const raw=String(label||'未知设备')
const m=raw.match(/(Edge|Chrome|Firefox|Safari)\/([\d.]+).*?(Windows|Macintosh|Mac OS|Linux|Android|iPhone|iPad)/i)
if(m)return m[1]+' · '+m[3].replace('Macintosh','macOS').replace('Mac OS','macOS')
return raw.length>54?raw.slice(0,54)+'…':raw
}
function accWhen(v){
if(!v)return '—'
const d=new Date(v)
return Number.isNaN(d.getTime())?'—':d.toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})
}
function manageAccount(){
modal('账号管理','<div class="accHub">'
+'<section class="accSec"><div class="accHead"><h3>登录设备</h3><button type="button" class="accLink" data-go="revokeOthers">退出其他设备</button></div><div id="accDevices" class="accList"><div class="empty">加载中…</div></div></section>'
+'<section class="accSec"><div class="accHead"><h3>安全验证</h3></div><div class="accActions">'+btn('totp',icon('shield')+'两步验证'+icon('chevronRight'),'accountLink')+btn('recoveryCodes',icon('key')+'恢复码'+icon('chevronRight'),'accountLink')+btn('stepUp',icon('lock')+'敏感操作验证'+icon('chevronRight'),'accountLink')+btn('passkeyBind',icon('fingerprint')+'本机验证'+icon('chevronRight'),'accountLink')+'</div><div id="accPasskeys" class="accList"></div></section>'
+'</div>')
dlg.classList.add('fullDlg')
loadAccountDevices()
loadPasskeys()
}
async function loadAccountDevices(){
const box=$('#accDevices');if(!box)return
try{
const list=await api('auth/sessions/details')
if(!box.isConnected)return
box.innerHTML=(Array.isArray(list)?list:[]).map(d=>{
const cur=user&&String(d.familyId)===String(user.sessionFamilyId)
return '<div class="accRow"><div class="accRowMain"><b>'+esc(accDeviceName(d.deviceLabel))+(cur?' <span class="accTag">当前设备</span>':'')+'</b><small>'+esc(d.deviceLabel||'未知设备')+' · 最近活跃 '+esc(accWhen(d.lastUsedAt))+'</small></div>'+(cur?'':'<button type="button" class="accDanger" data-go="revokeDevice:'+esc(d.familyId)+'">下线</button>')+'</div>'
}).join('')||'<div class="empty">暂无登录设备</div>'
}catch(e){if(box.isConnected)box.innerHTML='<div class="empty">'+esc(e.message)+'</div>'}
}
async function loadPasskeys(){
const box=$('#accPasskeys');if(!box)return
try{
const list=await api('auth/passkeys')
if(!box.isConnected)return
box.innerHTML=(Array.isArray(list)?list:[]).map(p=>'<div class="accRow"><div class="accRowMain"><b>'+esc(p.label||'本机设备')+'</b><small>'+esc(p.algorithm||'')+' · 绑定于 '+esc(accWhen(p.createdAt))+'</small></div><button type="button" class="accDanger" data-go="delPasskey:'+esc(p.id)+'">移除</button></div>').join('')||'<div class="empty">还没有绑定本机验证</div>'
}catch(e){if(box.isConnected)box.innerHTML=''}
}
async function revokeDevice(id){
if(!id)return
if(!confirm('确认下线这台设备？'))return
try{await api('auth/sessions/'+encodeURIComponent(id),'delete');notice('设备已下线',true);loadAccountDevices()}catch(e){notice(e.message)}
}
async function revokeOthers(){
if(!user?.sessionFamilyId)return notice('无法识别当前设备')
if(!confirm('确认退出除当前设备以外的所有设备？'))return
try{
const r=await api('auth/sessions/others?keepFamilyId='+encodeURIComponent(user.sessionFamilyId),'delete')
notice('已下线 '+((r&&r.revokedCount)||0)+' 台设备',true)
loadAccountDevices()
}catch(e){notice(e.message)}
}
async function delPasskey(id){
if(!id)return
if(!confirm('确认移除这台设备的验证？'))return
try{await api('auth/passkeys/'+encodeURIComponent(id),'delete');notice('已移除',true);loadPasskeys()}catch(e){notice(e.message)}
}
let identityState={me:null,fursona:null,onboard:false}
async function editIdentity(onboard){
const keep=onboard===undefined?!!identityState.onboard:!!onboard
modal(keep?'完善资料':'编辑信息','<div class="idSheet"><div class="empty">加载中…</div></div>')
dlg.classList.add('fullDlg')
try{
const me=await api('users/me')
let fs=null
if(me.primaryFursonaId){try{fs=await api('fursonas/'+me.primaryFursonaId)}catch{}}
identityState={me,fursona:fs,onboard:keep}
renderIdentity()
}catch(e){const box=dlg.querySelector('.idSheet');if(box)box.innerHTML='<div class="empty">'+esc(e.message)+'</div>'}
}
function renderIdentity(){
const box=dlg.querySelector('.idSheet');if(!box||!identityState.me)return
const me=identityState.me,fs=identityState.fursona
const initial=Array.from(me.nickname||me.username||'星')[0]
box.innerHTML='<div class="idCard"><div class="idCardTop"><span>星绒社区 · XINGRONG</span><span>@'+esc(me.username||'')+'</span></div>'
+'<div class="idCardBody"><button type="button" class="idAva" data-go="idField:avatar" aria-label="更换头像">'+esc(initial)+'</button>'
+'<div class="idInfo"><button type="button" class="idName" data-go="idField:name"><b>'+esc(me.nickname||me.username||'未设置昵称')+'</b><small>点击修改昵称</small></button>'
+'<div class="idMeta"><button type="button" data-go="idField:birth"><small>出生</small><b>'+esc(String(me.birthday||'').slice(0,10)||'未设置')+'</b></button><button type="button" data-go="idField:species"><small>物种</small><b>'+esc(fs?.species||'未设置')+'</b></button></div>'
+'<p class="idBio">'+esc(me.bio||'写一句你的自我介绍。')+'</p></div></div>'
+'<div class="idCardFoot"><span>FuzzStar</span><span>ID · '+esc(me.id??me.userId??'')+'</span></div></div>'
+'<div class="idActions">'+(identityState.onboard?btn('skipOnboard','跳过','round'):'')+btn('editProfile','更多资料','round')+'</div>'
if(me.avatarMediaId)mediaImage(me.avatarMediaId).then(src=>{const a=dlg.querySelector('.idAva');if(src&&a)a.innerHTML='<img alt="" src="'+esc(src)+'">'}).catch(()=>{})
}
function idField(kind){
if(kind==='avatar'){
const input=document.createElement('input')
input.type='file';input.accept='image/png,image/jpeg,image/webp'
input.onchange=async()=>{
const file=input.files&&input.files[0]
if(!file)return
try{
const m=await uploadMedia(file)
const id=m?.id??m?.mediaId??m?.media?.id
if(id==null)throw Error('上传失败')
await api('users/me','put',{avatarMediaId:id})
notice('头像已更新',true);editIdentity()
}catch(e){notice(e.message)}
}
input.click();return
}
const me=identityState.me||{}
if(kind==='name'){
modal('修改昵称','<form id="idNameForm"><label>昵称<input name="nickname" maxlength="64" required value="'+esc(me.nickname||'')+'"></label><button class="primary">保存</button></form>')
return
}
if(kind==='birth'){
modal('修改出生日期','<form id="idBirthForm"><label>出生日期<input type="date" name="birthday" required value="'+esc(String(me.birthday||'').slice(0,10))+'"></label><label class="idCheck"><input type="checkbox" name="showBirthday" '+(me.showBirthday!==false?'checked':'')+'> 在主页显示</label><button class="primary">保存</button></form>')
return
}
if(kind==='species'){
const fs=identityState.fursona
if(!fs)return notice('还没有设子档案，先在“我的”里新建一个')
modal('修改物种','<form id="idSpeciesForm"><label>物种<input name="species" maxlength="64" required value="'+esc(fs.species||'')+'"></label><button class="primary">保存</button></form>')
}
}
async function idSaveName(f){
const nickname=f.elements.nickname.value.trim()
if(!nickname)throw Error('请输入昵称')
await api('users/me','put',{nickname})
notice('昵称已更新',true);editIdentity()
}
async function idSaveBirth(f){
const birthday=f.elements.birthday.value
if(!birthday)throw Error('请选择日期')
await api('users/me','put',{birthday,showBirthday:!!f.elements.showBirthday.checked})
notice('出生日期已更新',true);editIdentity()
}
async function idSaveSpecies(f){
const species=f.elements.species.value.trim()
if(!species)throw Error('请输入物种')
if(!identityState.fursona)throw Error('没有可修改的设子档案')
await api('fursonas/'+identityState.fursona.id,'put',{species,changeSummary:'更新物种'})
notice('物种已更新',true);editIdentity()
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

/* ---------- 安全接口：恢复码（status / regenerate / verify）与敏感操作验证（step-up status / verify） ---------- */
function recoveryPage(){modal('恢复码','<section id="recoveryPanel"><div id="recoveryStatusBox"><p role="status">正在读取恢复码状态…</p></div><div class="accSec"><div class="accHead"><h3>重新生成恢复码</h3></div><form id="recoveryRegenForm" autocomplete="off"><p>重新生成后，旧恢复码会立即全部失效。请确认当前密码或动态口令以完成安全验证。</p><label>当前密码（可选）<input type="password" name="password" maxlength="128" autocomplete="current-password"></label><label>动态口令或恢复码（可选）<input name="totpCode" maxlength="64" autocomplete="one-time-code" autocapitalize="off" spellcheck="false"></label><button class="primary" type="submit">重新生成恢复码</button></form><div id="recoveryCodesBox"></div></div><div class="accSec"><div class="accHead"><h3>验证并消费恢复码</h3></div><form id="recoveryVerifyForm" autocomplete="off"><label>恢复码<input name="code" required maxlength="64" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="例如 XXXXX-XXXXX-…"></label><button class="primary" type="submit">验证恢复码</button><small>验证成功会消耗该恢复码，每个恢复码只能使用一次。</small></form></div><div class="accActions">'+btn('refreshRecovery',icon('refreshCw')+'刷新恢复码状态','link')+'</div></section>');dlg.classList.add('fullDlg');loadRecoveryStatus()}
async function loadRecoveryStatus(){
const box=$('#recoveryStatusBox');if(!box)return
try{
const s=await api('auth/recovery-codes/status')||{}
const total=Number(s.totalCount??0),unused=Number(s.unusedCount??0),hints=Array.isArray(s.unusedHints)?s.unusedHints:[]
if(!box.isConnected)return
box.innerHTML='<div class="accSec"><div class="accHead"><h3>恢复码状态</h3></div><p>剩余 <b>'+esc(String(unused))+'</b> / '+esc(String(total))+' 个可用恢复码'+(s.configuredLength?'，每组长度 '+esc(String(s.configuredLength)):'')+'。</p>'+(hints.length?'<div class="recoveryList">'+hints.map(c=>'<code>'+esc(c)+'</code>').join('')+'</div><small>仅显示脱敏提示；完整恢复码只在生成时展示一次。</small>':'<p>当前没有可用的恢复码，可以在下方重新生成。</p>')+'</div>'
}catch(e){if(box.isConnected)box.innerHTML='<div class="accSec"><p>恢复码状态读取失败：'+esc(e.message)+'</p></div>'}
}
async function submitRecoveryRegen(f){
const password=f.elements.password?.value||'',totpCode=f.elements.totpCode?.value.trim()||''
const body={};if(password)body.password=password;if(totpCode)body.totpCode=totpCode
const btnEl=f.querySelector('button.primary');if(btnEl)btnEl.disabled=true
try{
const codes=await api('auth/recovery-codes/regenerate','post',body)
if(!f.isConnected)return
const box=$('#recoveryCodesBox')
if(box)box.innerHTML='<div class="accSec"><div class="accHead"><h3>新的恢复码</h3></div><p>请立即保存到安全的地方；离开本页后不再完整显示。</p><div class="recoveryList">'+(Array.isArray(codes)?codes:[]).map(c=>'<code>'+esc(c)+'</code>').join('')+'</div><button type="button" class="link" data-go="copyRecoveryCodes">复制全部恢复码</button></div>'
notice('恢复码已重新生成，旧恢复码已失效',true);loadRecoveryStatus()
}catch(e){notice(secErrText(e,'恢复码生成失败'))}
finally{if(btnEl)btnEl.disabled=false}
}
async function submitRecoveryVerify(f){
const code=f.elements.code?.value.trim()||'';if(!code)return notice('请输入恢复码')
const btnEl=f.querySelector('button.primary');if(btnEl)btnEl.disabled=true
try{
const r=await api('auth/recovery-codes/verify','post',{code})
if(!f.isConnected)return
notice(r?.verified===true?'恢复码有效，已消费':'恢复码验证未通过',r?.verified===true)
if(r?.verified===true){f.reset();loadRecoveryStatus()}
}catch(e){notice(secErrText(e,'恢复码验证失败'))}
finally{if(btnEl)btnEl.disabled=false}
}
async function copyRecoveryCodes(b){
const codes=[...document.querySelectorAll('#recoveryCodesBox .recoveryList code')].map(x=>x.textContent)
if(!codes.length)return
try{await navigator.clipboard.writeText(codes.join('\n'));b.textContent='已复制恢复码'}catch{b.textContent='请长按恢复码手动复制'}
}
function stepUpPage(){modal('敏感操作验证','<section id="stepUpPanel"><div id="stepUpStatusBox"><p role="status">正在读取验证状态…</p></div><div class="accSec"><div class="accHead"><h3>验证身份</h3></div><form id="stepUpForm" autocomplete="off"><p>敏感操作需要短时间内重新验证身份。输入当前密码或验证器中的动态口令即可解锁。</p><label>当前密码（可选）<input type="password" name="password" maxlength="256" autocomplete="current-password"></label><label>动态口令（可选）<input name="totpCode" maxlength="64" autocomplete="one-time-code" inputmode="numeric" autocapitalize="off" spellcheck="false"></label><button class="primary" type="submit">验证并解锁</button></form></div><div id="stepUpResultBox"></div><div class="accActions">'+btn('refreshStepUp',icon('refreshCw')+'刷新验证状态','link')+'</div></section>');dlg.classList.add('fullDlg');loadStepUpStatus()}
async function loadStepUpStatus(){
const box=$('#stepUpStatusBox');if(!box)return
try{
const s=await api('auth/step-up/status')||{}
if(!box.isConnected)return
box.innerHTML='<div class="accSec"><div class="accHead"><h3>当前状态</h3></div><p>'+(s.active===true?'<b>已验证</b>：敏感操作已解锁，仍在有效期内。':'<b>未验证</b>：当前没有有效的敏感操作授权。')+'</p></div>'
}catch(e){if(box.isConnected)box.innerHTML='<div class="accSec"><p>验证状态读取失败：'+esc(e.message)+'</p></div>'}
}
async function submitStepUp(f){
const password=f.elements.password?.value||'',totpCode=f.elements.totpCode?.value.trim()||''
if(!password&&!totpCode)return notice('请输入当前密码或动态口令')
const body={};if(password)body.password=password;if(totpCode)body.totpCode=totpCode
const btnEl=f.querySelector('button.primary');if(btnEl)btnEl.disabled=true
try{
const r=await api('auth/step-up','post',body)||{}
if(!f.isConnected)return
const box=$('#stepUpResultBox')
if(box)box.innerHTML='<div class="accSec"><div class="accHead"><h3>验证成功</h3></div><p>方式：'+esc(r.method==='TOTP'?'动态口令':'密码')+'，有效期 '+esc(String(r.ttlSeconds??'—'))+' 秒'+(r.expiresAt?'，到期时间 '+esc(accWhen(r.expiresAt)):'')+'。</p></div>'
notice('敏感操作验证已通过',true);f.reset();loadStepUpStatus()
}catch(e){notice(secErrText(e,'验证失败'))}
finally{if(btnEl)btnEl.disabled=false}
}
function secErrText(e,fallback){
 const m=String(e?.message||'')
 if(e?.status===429||/too many|frequent/i.test(m))return '尝试过于频繁，请稍后再试。'
 if(/step-up verification failed/i.test(m))return '敏感操作验证失败，请检查当前密码或动态口令。'
 if(/step-up verification required|recent totp step-up/i.test(m))return '此操作需要敏感操作验证：请输入当前密码或动态口令后重试。'
 if(/invalid or already used recovery code/i.test(m))return '恢复码无效或已被使用。'
 if(/invalid totp or recovery code/i.test(m))return '动态口令或恢复码无效。'
 return m||fallback
}
