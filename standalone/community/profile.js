/* 星绒社区 3007 · 公开个人主页（/u/{username}，X 式布局；数据来自公开接口 /api/v1/users/{username}/profile） */
const pfState={ticket:0,lt:0,tab:0,user:null,list:[]}
function profileUserPage(){
document.title='个人主页 · 星绒社区'
const hero=$('#hero');hero.className='nohero';hero.innerHTML=''
$('#content').className='stream meStream'
bar();window.scrollTo(0,0)
$('#content').innerHTML='<div class="empty">'+icon('refresh')+'加载中</div>'
pfLoad(++pfState.ticket)
}
async function pfLoad(ticket){
const uname=decodeURIComponent((location.pathname.split('/').filter(Boolean)[1]||''))
if(!uname)return location.assign('/community')
try{
const p=await api('users/'+encodeURIComponent(uname)+'/profile',undefined,undefined,undefined,true)
if(ticket!==pfState.ticket)return
pfState.user=p;pfState.tab=0;pfState.list=[]
document.title=(p.nickname||p.username)+' (@'+p.username+') · 星绒社区'
const isMe=!!user&&String(user.userId||'')===String(p.id)
const nick=p.nickname||p.username||uname
const joined=(p.createdAt||'').slice(0,10)
const badge=p.creatorStatusBadge&&p.creatorStatusBadge!=='NONE'?'<span class="pfBadge">'+esc(p.creatorStatusBadge)+'</span>':''
const roles=Array.isArray(p.creatorRoles)&&p.creatorRoles.length?'<span>'+esc(p.creatorRoles.join(' / '))+'</span>':''
$('#content').innerHTML='<div class="meWrap pfPage">'
+'<div id="pfCover" class="meCover pfCover">'+btn('sBack',icon('arrowLeft'),'pfBack')+(p.memorialized?'<span class="pfMem">纪念账号</span>':'')+'</div>'
+'<div class="meHead"><div class="meAva" id="pfAva">'+esc(Array.from(nick)[0]||'星')+'</div></div>'
+'<div class="meMeta"><div class="meName"><h1>'+esc(nick)+badge+'</h1><div class="meBtns">'+(isMe?btn('me','编辑资料','round'):btn('pf:follow','关注','primary'))+'</div></div>'
+'<div class="meHandle">@'+esc(p.username)+(p.region?' · '+esc(p.region):'')+'</div>'
+'<p class="meBio">'+esc(p.bio||'这个人很懒，什么都没写。')+'</p>'
+'<div class="pfMeta">'+(joined?'<span>'+icon('calendar')+esc(joined)+' 加入</span>':'')+roles+'</div></div>'
+'<div class="meTabs">'+['档案','作品'].map((t,i)=>btn('pf:t'+i,t,pfState.tab===i?'on':'')).join('')+'</div>'
+'<div class="meList" id="pfList"><div class="meEmpty">加载中</div></div></div>'
pfLoadList()
if(p.bannerMediaId)mediaImage(p.bannerMediaId).then(src=>{const el=$('#pfCover');if(src&&el&&el.isConnected){el.style.backgroundImage='url('+JSON.stringify(src)+')';el.classList.add('has')}})
if(p.avatarMediaId)mediaImage(p.avatarMediaId).then(src=>{const el=$('#pfAva');if(src&&el&&el.isConnected)el.innerHTML='<img alt="" src="'+esc(src)+'">'})
}catch(e){
if(ticket!==pfState.ticket)return
$('#content').innerHTML='<div class="meWrap pfPage"><div class="meEmpty">'+icon('alert')+'<span>'+esc(e.status===404?'没有找到这个人':e.message)+'</span>'+btn('sBack','返回','round')+'</div></div>'
}
}
async function pfLoadList(){
const box=$('#pfList');if(!box)return
const tab=pfState.tab,id=pfState.user?.id,t=++pfState.lt
box.innerHTML='<div class="meEmpty">加载中</div>'
let list=[],err=''
try{
if(tab===0)list=asList(await api('fursonas?ownerUserId='+encodeURIComponent(id)))
else{const v=await api('artworks?limit=40');list=asList(v).filter(x=>String(x.authorUserId)===String(id))}
}catch(e){err=e.message}
if(!box.isConnected||t!==pfState.lt||pfState.tab!==tab)return
pfState.list=list
if(err)return box.innerHTML='<div class="meEmpty">'+icon('alert')+'<span>'+esc(err)+'</span></div>'
if(!list.length)return box.innerHTML='<div class="meEmpty">'+icon(['bookmark','image'][tab])+'<span>'+['还没有设子档案','还没有公开作品'][tab]+'</span></div>'
box.innerHTML='<div class="meRows">'+list.map((x,i)=>{const meta=[x.species||x.kind||x.city,x.tagline||x.description||x.title||'',(x.createdAt||'').slice(0,10)].filter(Boolean).join(' · ')
return btn('pf:o'+i,'<i>'+icon(['bookmark','image'][tab])+'</i><span><b>'+esc(title(x))+'</b><small>'+esc(meta)+'</small></span>','meRow')}).join('')+'</div>'
}
function pfOpen(i){
const x=pfState.list[i];if(!x)return
if(pfState.tab===0)return reader('fursonas/'+x.id,title(x))
items=pfState.list
return artworkView(i,x)
}
async function pfFollow(el){
if(!user)return account(0)
const u=pfState.user;if(!u)return
const on=el.dataset.on==='1'
try{
await api('social/follows/'+encodeURIComponent(u.id),on?'delete':'post')
el.dataset.on=on?'':'1'
el.textContent=on?'关注':'已关注'
el.classList.toggle('primary',on)
}catch(e){notice(e.message)}
}
document.addEventListener('click',e=>{
const b=e.target.closest('[data-go^="pf:"]');if(!b)return
const a=b.dataset.go.slice(3)
if(a==='follow')return pfFollow(b)
if(a.startsWith('t')){pfState.tab=+a.slice(1);document.querySelectorAll('.meTabs [data-go^="pf:"]').forEach(x=>x.classList.toggle('on',x.dataset.go==='pf:t'+pfState.tab));return pfLoadList()}
if(a.startsWith('o'))return pfOpen(+a.slice(1))
if(a.startsWith('u:'))return location.assign('/u/'+encodeURIComponent(a.slice(2)))
})