// 3007 单列动态。只在内容接近视口时申请私有媒体地址。
const reactions={PAW:['paw','爪印'],SPARKLE:['sparkles','闪耀'],CAMERA:['camera','拍得好'],HUG:['hug','抱抱'],HEART:['heart','喜欢'],FIRE:['flame','火热']}
symbols.paw='<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.2" ry="3"/><ellipse cx="9" cy="5" rx="2.2" ry="3"/><ellipse cx="15" cy="5" rx="2.2" ry="3"/><ellipse cx="20" cy="10" rx="2.2" ry="3"/><path d="M5 17q7-14 14 0c3 8-5 3-7 3s-10 5-7-3Z"/></g>'
symbols.hug='<circle cx="12" cy="12" r="10"/><path d="M7 10q1-3 3 0m4 0q2-3 3 0M4 14l8 6 8-6M10 14q2 2 4 0"/>'
symbols.sendOut='<path d="M3 20Q3 9 14 9V4l8 8-8 7v-5Q7 14 3 20Z"/>'
symbols.dots='<path stroke-width="3.5" d="M5 12h.01m7 0h.01m7 0h.01"/>'
const activeReactions=new Set(),commentLikes=new Set(),busyActions=new Set()
let sheet=null,mediaWatcher,mediaQueue=[],runningMedia=0
function actionButton(action,symbol,label,count,active=false){
return '<button type="button" aria-label="'+esc(label)+'" data-go="'+esc(action)+'" class="postAct '+(active?'on':'')+'">'+icon(symbol)+(count==null?'':'<b>'+esc(count)+'</b>')+'</button>'
}
function byline(uid,name,date){
return '<span class="portrait" data-person="'+esc(uid)+'">'+esc(Array.from(name||'星')[0])+'</span><div class="authorLine"><strong data-name="'+esc(uid)+'">'+esc(name||'星绒用户')+'</strong><time>'+esc((date||'').slice(0,10))+'</time></div>'
}
function feedPost(x,i){
const uid=String(x.authorUserId||''),id=String(x.id),mine=user&&String(user.userId)===uid
const media=x.mediaIds?.slice(0,9)||[]
const cover=media.length?'<div class="postImages '+(media.length===1?'solo':media.length===2?'pair':'')+'">'+media.map((m,j)=>'<button type="button" class="picture" data-media="'+esc(m)+'" data-go="zoom:'+i+':'+j+'" aria-label="查看原图">'+icon('image')+'</button>').join('')+'</div>':''
return '<article class="channelPost card" data-feed="'+esc(id)+'"><div class="byline">'+byline(uid,x.authorNickname||x.authorUsername,x.createdAt)+(uid&&!mine?btn('af:'+uid,followedUsers.has(uid)?'已关注':'关注','followBtn'):'')+actionButton('options:'+i,'dots','更多操作')+'</div>'
+'<div class="postText">'+esc(title(x))+(x.description&&x.description!==x.title?'<p>'+esc(x.description)+'</p>':'')+'</div>'+cover
+(x.tags?.length?'<div class="postTags">'+x.tags.slice(0,5).map(t=>btn('pick-'+t,'# '+esc(t))).join('')+'</div>':'')
+'<div class="postBar">'+actionButton('al:'+id,'heart','点赞',x.likeCount||0,likedArts.has(id))+actionButton('react:'+i,'paw','表态')+actionButton('comments:'+i,'comment','评论',x.commentCount||0)+actionButton('ab:'+id,'bookmark','收藏',x.bookmarkCount||0,markedArts.has(id))+actionButton('share:'+i,'sendOut','分享')+'</div></article>'
}
function drawFeed(){
const box=$('#results')
box.innerHTML=items.map(feedPost).join('')
mediaWatcher?.disconnect();mediaQueue=[]
mediaWatcher=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){
mediaWatcher.unobserve(entry.target);mediaQueue.push(entry.target)
}pumpMedia()},{rootMargin:'280px'})
box.querySelectorAll('.picture').forEach(el=>mediaWatcher.observe(el))
loadPeople(box,items)
}
function pumpMedia(){
while(runningMedia<3&&mediaQueue.length){
const node=mediaQueue.shift()
if(!node.isConnected)continue
runningMedia++
readOnce('media/'+node.dataset.media+'/urls').then(v=>{
if(!node.isConnected||!v?.displayUrl&&!v?.thumbUrl)return
const img=new Image();img.alt=node.closest('article')?.querySelector('.postText')?.textContent.slice(0,60)||'作品'
img.onload=()=>{node.replaceChildren(img);node.classList.add('ready')}
img.onerror=()=>{img.onerror=null;if(v.displayUrl&&v.displayUrl!==img.src)img.src=v.displayUrl}
img.src=v.thumbUrl||v.displayUrl
}).catch(e=>{if(e.status===429)mediaQueue=[];node.textContent='点按重试'}).finally(()=>{runningMedia--;pumpMedia()})
}}
async function loadPeople(root,rows){
const ids=[...new Set(rows.map(x=>String(x.authorUserId)).filter(v=>/^\d+$/.test(v)))].slice(0,50)
if(!ids.length)return
try{
const list=await api('users/lookup','post',{ids})
if(!root.isConnected||!Array.isArray(list))return
for(const person of list){
if(!/^\d+$/.test(person.id))continue
const name=person.nickname||person.username
if(name)root.querySelectorAll('[data-name="'+person.id+'"]').forEach(el=>el.textContent=name)
root.querySelectorAll('[data-person="'+person.id+'"]').forEach(el=>{
if(name)el.textContent=Array.from(name)[0]
if(person.avatarMediaId){el.dataset.media=person.avatarMediaId;mediaQueue.push(el)}
})
}
pumpMedia()
}catch{}
}
function openSheet(i,mode){
const x=items[i]
if(!x)return
sheet={x,i,mode,reply:null}
modal('评论','<div class="dragGrip" aria-hidden="true"></div><div class="sheetTabs">'+btn('sheetReactions','表态',mode==='react'?'selected':'')+btn('sheetComments','评论 '+(x.commentCount||''),mode==='comments'?'selected':'')+actionButton('close','close','关闭')+'</div><div class="sheetScroll"></div><div class="composeArea"></div>')
dlg.querySelector('.row').remove();dlg.classList.add('bottomSheet');dlg.setAttribute('aria-label','作品评论和表态')
bindSheetGrip()
drawSheet()
}
function bindSheetGrip(){
const grip=$('.dragGrip')
let y=null
grip.onpointerdown=e=>{y=e.clientY;grip.setPointerCapture(e.pointerId)}
grip.onpointermove=e=>{if(y!=null)dlg.style.translate='0 '+Math.max(0,e.clientY-y)+'px'}
grip.onpointerup=e=>{if(e.clientY-y>65)dlg.close();dlg.style.translate='';y=null}
grip.onpointercancel=()=>{dlg.style.translate='';y=null}
}
function drawSheet(){
const {x,mode}=sheet
const reactionsTab=mode==='react'
$('.sheetTabs').children[0].classList.toggle('selected',reactionsTab)
$('.sheetTabs').children[1].classList.toggle('selected',!reactionsTab)
$('.sheetScroll').innerHTML='<div id="thread" class="meEmpty">加载中…</div>'
$('.composeArea').innerHTML=reactionsTab?'':x.commentsDisabled?'<small>作者已关闭评论</small>':user?'<form id="sheetForm"><input aria-label="评论内容" name="content" maxlength="1000" placeholder="说点什么…" required><button class="primary">发送</button></form>':btn('a0','登录后参与评论','primary')
if(reactionsTab)drawReactions()
else if(!user)$('#thread').textContent='登录后查看评论'
else if(x.commentsDisabled)$('#thread').textContent='评论已关闭'
else thread()
}
async function drawReactions(){
const root=$('#thread'),x=sheet.x
try{
const counts=await readOnce('engagement/interactions/reactions?targetType=ARTWORK&targetId='+x.id)
if(!root.isConnected)return
root.className='reactionGrid'
root.innerHTML=Object.entries(reactions).map(([k,[s,t]])=>btn('vote:'+k,icon(s)+esc(t)+'<b>'+esc(counts?.[k]||0)+'</b>',activeReactions.has(x.id+':'+k)?'on':'')).join('')
}catch(e){root.textContent=user?e.message:'登录后查看表态';if(!user)root.insertAdjacentHTML('beforeend',btn('a0','登录','primary'))}
}
async function thread(){
const root=$('#thread'),state=sheet
try{
const r=await api('social/artworks/'+state.x.id+'/comments?limit=50')
if(!root.isConnected||sheet!==state)return
const list=asList(r)
if(!list.length){root.textContent='还没有评论，来说第一句';return}
root.className='commentList';state.comments=list
const ids=new Set(list.map(c=>String(c.id)))
const one=(c,i)=>'<article class="commentLine">'+byline(c.authorUserId,c.authorNickname||c.nickname,c.createdAt)+actionButton('cmLike:'+c.id,'heart','赞评论',c.likeCount||0,commentLikes.has(String(c.id)))+'<div class="message">'+esc(c.content)+btn('replyTo:'+i,'回复','link')+'</div></article>'
root.innerHTML=list.map((c,i)=>!c.parentCommentId||!ids.has(String(c.parentCommentId))?one(c,i)+list.map((r,j)=>String(r.parentCommentId)===String(c.id)?'<div class="nested">'+one(r,j)+'</div>':'').join(''):'').join('')
loadPeople(root,list)
}catch(e){root.textContent=e.message}
}
async function sendSheet(f){
const state=sheet,text=f.elements.content.value.trim()
if(!text)return
const payload={content:text}
if(state.reply)payload.parentCommentId=state.reply.parentCommentId||state.reply.id
await api('social/artworks/'+state.x.id+'/comments','post',payload)
rememberActivity('comments',state.x.id,title(state.x),text)
state.x.commentCount=(state.x.commentCount||0)+1
const b=document.querySelector('[data-feed="'+state.x.id+'"] [data-go^="comments:"] b')
if(b)b.textContent=state.x.commentCount
if(!f.isConnected)return
state.reply=null;f.reset();f.elements.content.placeholder='说点什么…'
$('.sheetTabs').children[1].textContent='评论 '+state.x.commentCount
await thread()
notice('评论已发送',true)
}
async function feedClick(a,b){
const [type,id,idx]=a.split(':'),x=items[Number(id)]
if(busyActions.has(a))return
busyActions.add(a)
try{
if(type==='comments'||type==='react')return openSheet(Number(id),type)
if(type==='sheetComments'||type==='sheetReactions'){
if(!sheet)return
const mode=type==='sheetComments'?'comments':'react'
if(mode===sheet.mode)return
sheet.mode=mode;sheet.reply=null;return drawSheet()
}
if(type==='replyTo'){
sheet.reply=sheet.comments[id]
const input=$('#sheetForm input');input.placeholder='回复 '+(b.closest('article').querySelector('strong').textContent||'评论');input.focus();return
}
if(type==='options')return modal('更多操作',btn('detail'+id,'作品详情','item')+btn('report:ARTWORK:'+x.id,'举报作品','item'))
if(type==='share'){
const url=location.origin+'/community?artwork='+encodeURIComponent(x.id)+'#square'
if(navigator.share){try{await navigator.share({title:title(x),url})}catch(e){if(e.name!=='AbortError')throw e}}
else{await navigator.clipboard.writeText(url);notice('作品链接已复制')}
return
}
if(type==='zoom'){
const url=await mediaImage(x.mediaIds[idx])
if(!url)throw Error('图片暂不可用，请稍后再试')
modal(title(x),'<img class="largeMedia" alt="作品原图" src="'+esc(url)+'">')
dlg.classList.add('viewer')
rememberActivity('history',x.id,title(x))
return
}
if(!user)return account(0)
if(type==='al'||type==='ab'||type==='af'){
await (type==='al'?likeToggle(id,b):type==='ab'?bookmarkToggle(id,b):followToggle(id,b))
if(type==='af')document.querySelectorAll('[data-go="af:'+id+'"]').forEach(el=>{el.textContent=b.textContent;el.classList.toggle('on',b.classList.contains('on'))})
return
}
if(type==='cmLike'){
const on=commentLikes.has(id)
await api('social/comments/'+id+'/like',on?'delete':'post')
on?commentLikes.delete(id):commentLikes.add(id)
b.classList.toggle('on',!on)
const n=b.querySelector('b');n.textContent=Math.max(0,Number(n.textContent)+(on?-1:1))
return
}
if(type==='vote'){
const state=sheet,key=state.x.id+':'+id
const r=await api('engagement/interactions/reactions/toggle','post',{targetType:'ARTWORK',targetId:String(state.x.id),reactionCode:id})
r.active?activeReactions.add(key):activeReactions.delete(key)
if(b.isConnected){b.classList.toggle('on',r.active);const n=b.querySelector('b');n.textContent=Math.max(0,Number(n.textContent)+(r.active?1:-1))}
}
}catch(e){notice(e.message)}finally{busyActions.delete(a)}
}
document.addEventListener('DOMContentLoaded',()=>{
const dialog=document.querySelector('dialog')
dialog.addEventListener('click',e=>{if(e.target===dialog&&dialog.classList.contains('bottomSheet')&&e.clientY<dialog.getBoundingClientRect().top)dialog.close()})
dialog.addEventListener('close',()=>{sheet=null;dialog.style.translate='';dialog.classList.remove('bottomSheet','viewer')})
const shared=new URLSearchParams(location.search).get('artwork')
if(location.pathname==='/community'&&/^\d{1,19}$/.test(shared||'')){
history.replaceState(null,'','/community#square')
artworkView(0,{id:shared,title:'作品详情'})
}
})

