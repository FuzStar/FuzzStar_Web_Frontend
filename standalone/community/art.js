const brand="<svg\r\n    width=\"44\"\r\n    height=\"44\"\r\n    viewBox=\"0 0 48 48\"\r\n    fill=\"none\"\r\n    xmlns=\"http://www.w3.org/2000/svg\"\r\n    \r\n  >\r\n    <path d=\"M24 3.5 28.6 16.1 42 17.2 31.7 26 35 39.1 24 31.8 13 39.1 16.3 26 6 17.2 19.4 16.1 24 3.5Z\"\r\n      stroke=\"url(#starGrad)\" stroke-width=\"1.6\" stroke-linejoin=\"round\" />\r\n    <circle cx=\"24\" cy=\"23.5\" r=\"3.1\" fill=\"#ffb86b\" />\r\n    <circle cx=\"16.5\" cy=\"29.7\" r=\"2.2\" fill=\"#9b8cff\" />\r\n    <circle cx=\"31.4\" cy=\"29.7\" r=\"2.2\" fill=\"#62e6c6\" />\r\n    <circle cx=\"19.6\" cy=\"18\" r=\"1.6\" fill=\"#ff7b9c\" />\r\n    <circle cx=\"28.4\" cy=\"18\" r=\"1.6\" fill=\"#ff7b9c\" />\r\n    <defs>\r\n      <linearGradient id=\"starGrad\" x1=\"6\" y1=\"4\" x2=\"42\" y2=\"40\" gradientUnits=\"userSpaceOnUse\">\r\n        <stop stop-color=\"#ffb86b\" />\r\n        <stop offset=\"0.5\" stop-color=\"#9b8cff\" />\r\n        <stop offset=\"1\" stop-color=\"#62e6c6\" />\r\n      </linearGradient>\r\n    </defs>\r\n  </svg>",symbols={"home":"<path d=\"M3 10.5 12 3l9 7.5\"/><path d=\"M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5\"/>","homeFill":"<path fill=\"currentColor\" stroke=\"none\" d=\"M12 2.6 2.8 10.2a.8.8 0 0 0 .5 1.4H5v8.4A2 2 0 0 0 7 22h3v-6h4v6h3a2 2 0 0 0 2-2v-8.4h1.7a.8.8 0 0 0 .5-1.4L12 2.6Z\"/>","compass":"<circle cx=\"12\" cy=\"12\" r=\"9.2\"/><path d=\"m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1 5.1-2.1Z\"/>","compassFill":"<path fill=\"currentColor\" stroke=\"none\" d=\"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.6 6.1-2.3 5.4-5.4 2.3 2.3-5.4 5.4-2.3Z\"/>","forum":"<path d=\"M20 12a8 8 0 0 1-11.7 7.1L3.5 20.5l1.4-4.8A8 8 0 1 1 20 12Z\"/><path d=\"M8.5 11h7M8.5 14h4.5\"/>","forumFill":"<path fill=\"currentColor\" stroke=\"none\" d=\"M12 3C6.8 3 2.5 6.8 2.5 11.5c0 2.5 1.2 4.7 3.1 6.2L4.5 22l4.6-1.7c.9.2 1.9.2 2.9.2 5.2 0 9.5-3.8 9.5-8.5S17.2 3 12 3Z\"/>","bell":"<path d=\"M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z\"/><path d=\"M10 21a2.2 2.2 0 0 0 4 0\"/>","bellFill":"<path fill=\"currentColor\" stroke=\"none\" d=\"M12 2a6.5 6.5 0 0 0-6.5 6.5c0 6-2.5 6.7-2.5 8.5h18c0-1.8-2.5-2.5-2.5-8.5A6.5 6.5 0 0 0 12 2Zm-2.4 17a2.5 2.5 0 0 0 4.8 0h-4.8Z\"/>","user":"<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4.5 20.5c1.4-3.8 4.2-5.5 7.5-5.5s6.1 1.7 7.5 5.5\"/>","userFill":"<path fill=\"currentColor\" stroke=\"none\" d=\"M12 11.5a4.8 4.8 0 1 0 0-9.6 4.8 4.8 0 0 0 0 9.6ZM4 21c0-4.2 3.6-7 8-7s8 2.8 8 7H4Z\"/>","search":"<circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-4-4\"/>","plus":"<path d=\"M12 5v14M5 12h14\"/>","close":"<path d=\"m6 6 12 12M18 6 6 18\"/>","heart":"<path d=\"M12 20.5s-7.8-4.7-9.2-9.3C1.7 7.4 4.1 4 7.7 4c2.2 0 3.6 1.2 4.3 2.3C12.7 5.2 14.1 4 16.3 4c3.6 0 6 3.4 4.9 7.2-1.4 4.6-9.2 9.3-9.2 9.3Z\"/>","heartFill":"<path fill=\"currentColor\" stroke=\"none\" d=\"M12 21.1s-8.6-5.2-10.1-10.1C.5 6.3 3.3 2.4 7.4 2.4c2.3 0 3.8 1.2 4.6 2.4.8-1.2 2.3-2.4 4.6-2.4 4.1 0 6.9 3.9 5.5 8.6-1.5 4.9-10.1 10.1-10.1 10.1Z\"/>","comment":"<path d=\"M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1L3 20l1-5.3A8.5 8.5 0 1 1 21 11.5Z\"/>","share":"<path d=\"M12 3v12m0-12L8 7m4-4 4 4\"/><path d=\"M6 10H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-1\"/>","bookmark":"<path d=\"M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1Z\"/>","bookmarkFill":"<path fill=\"currentColor\" stroke=\"none\" d=\"M6 3h12a1.5 1.5 0 0 1 1.5 1.5V22L12 18l-7.5 4V4.5A1.5 1.5 0 0 1 6 3Z\"/>","image":"<rect x=\"3\" y=\"3.5\" width=\"18\" height=\"17\" rx=\"3\"/><circle cx=\"8.5\" cy=\"8.5\" r=\"1.5\"/><path d=\"m21 15-5-5L5 20.5\"/>","camera":"<path d=\"M4 7h3l2-2.5h6L17 7h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z\"/><circle cx=\"12\" cy=\"13\" r=\"4\"/>","video":"<rect x=\"2.5\" y=\"5\" width=\"14\" height=\"14\" rx=\"3\"/><path d=\"m16.5 10 5-3v10l-5-3\"/>","poll":"<path d=\"M5 20v-7M12 20V4M19 20v-11\"/>","flame":"<path d=\"M12 2.8c.8 3.2-2 4.6-2.6 6.8-.5 1.8.5 3.1 1.8 3.2-.3-1.8 1.4-2.7 2.4-3.9 2.3 1.8 3.6 4.3 3.6 6.4a5.2 5.2 0 0 1-10.4 0c0-4.8 3.8-7.7 5.2-12.5Z\"/>","sparkles":"<path d=\"M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z\"/><path d=\"M19 15v4M17 17h4\"/>","check":"<path d=\"m5 12.5 4.5 4.5L19 7.5\"/>","checkCircle":"<circle cx=\"12\" cy=\"12\" r=\"9.2\"/><path d=\"m8 12.3 2.7 2.7L16 9.5\"/>","arrowLeft":"<path d=\"M19 12H5M11 6l-6 6 6 6\"/>","arrowRight":"<path d=\"M5 12h14M13 6l6 6-6 6\"/>","chevronRight":"<path d=\"m9 5 7 7-7 7\"/>","chevronDown":"<path d=\"m5 9 7 7 7-7\"/>","more":"<circle cx=\"5\" cy=\"12\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"12\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"19\" cy=\"12\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/>","sun":"<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8\"/>","moon":"<path d=\"M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z\"/>","eye":"<path d=\"M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","eyeOff":"<path d=\"m3 3 18 18M10.6 5.8A9.8 9.8 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17.6 17.6 0 0 1-3 3.7M6.5 6.8A17.2 17.2 0 0 0 2.5 12S6 18.5 12 18.5c1.8 0 3.4-.4 4.8-1\"/>","pin":"<path d=\"M9 4h6l-1 6 3.5 2.5H6.5L10 10 9 4Z\"/><path d=\"M12 12.5V20\"/>","lock":"<rect x=\"4.5\" y=\"10.5\" width=\"15\" height=\"10.5\" rx=\"2.5\"/><path d=\"M8 10.5V7a4 4 0 0 1 8 0v3.5\"/>","shield":"<path d=\"M12 3 4.5 6v5.5c0 4.7 3.2 8 7.5 9.5 4.3-1.5 7.5-4.8 7.5-9.5V6L12 3Z\"/><path d=\"m8.8 12 2.2 2.2 4.2-4.4\"/>","trophy":"<path d=\"M8 4h8v5a4 4 0 0 1-8 0V4Z\"/><path d=\"M8 5H4.5v2A3.5 3.5 0 0 0 8 10.5M16 5h3.5v2A3.5 3.5 0 0 1 16 10.5M12 13v4M8.5 20h7M10 17h4v3h-4z\"/>","gift":"<rect x=\"3\" y=\"8\" width=\"18\" height=\"4\" rx=\"1\"/><path d=\"M5 12h14v8H5zM12 8v12\"/>","zap":"<path d=\"M13 2 4.5 13.5H11L10 22l8.5-11.5H13L13 2Z\"/>","globe":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z\"/>","hash":"<path d=\"M9.5 3 7.5 21M16.5 3l-2 18M4 8h16M4 16h16\"/>","logout":"<path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\"/><path d=\"m16 17 5-5-5-5M21 12H9\"/>","settings":"<circle cx=\"12\" cy=\"12\" r=\"3.2\"/><path d=\"M12 2.8v2.5M12 18.7v2.5M2.8 12h2.5M18.7 12h2.5M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8\"/>","edit":"<path d=\"M12 20h9\"/><path d=\"M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z\"/>","coffee":"<path d=\"M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z\"/><path d=\"M16 9h1.5a2.5 2.5 0 0 1 0 5H16M7 4v1.5M11 3v2.5\"/>","scissors":"<circle cx=\"6\" cy=\"6\" r=\"2.5\"/><circle cx=\"6\" cy=\"18\" r=\"2.5\"/><path d=\"M8.2 7.3 20 19M8.2 16.7 20 5\"/>","palette":"<path d=\"M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 0-4H12a1.5 1.5 0 0 1 0-3h6a3 3 0 0 0 3-3c0-4.5-4-8-9-8Z\"/><circle cx=\"7.5\" cy=\"10.5\" r=\"1\"/><circle cx=\"9.5\" cy=\"7\" r=\"1\"/><circle cx=\"14\" cy=\"6.5\" r=\"1\"/>","calendar":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2.5\"/><path d=\"M8 3v4M16 3v4M3 10h18\"/>","play":"<path fill=\"currentColor\" stroke=\"none\" d=\"M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5Z\"/>","wifi":"<path d=\"M2 8.5a16 16 0 0 1 20 0M5.5 12.5a10.5 10.5 0 0 1 13 0M9 16.5a5 5 0 0 1 6 0\"/><circle cx=\"12\" cy=\"20\" r=\"1\" fill=\"currentColor\"/>","info":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v5M12 8h.01\"/>","alert":"<path d=\"M12 3 2 20h20L12 3Z\"/><path d=\"M12 9v5M12 17.5h.01\"/>","refresh":"<path d=\"M20 6v5h-5M4 18v-5h5\"/><path d=\"M6.1 8.5A7 7 0 0 1 18.5 7l1.5 4M4 13l1.5 4A7 7 0 0 0 18 15.5\"/>","grid":"<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"2\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"2\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"2\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"2\"/>","list":"<path d=\"M4 6h16M4 12h16M4 18h16\"/>"};
function icon(n){return '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85">'+symbols[n]+'</svg>'}
let boards=[],board=null
symbols.explore='<path d="M2.5 5.5 9 3l6 2.5L21.5 3v15.5L15 21l-6-2.5L2.5 21zM9 3v15.5M15 5.5V21"/>'
const dockItems=[[5,'发现','compass'],[0,'广场','image'],[2,'探索','explore'],[4,'我的','user']]
function bar(){
const isAdm=location.pathname==='/admin'
if(isAdm){
$('#top').innerHTML=logo()+btn(user?'me':'a0',user?icon('user'):'登录','push round')
const dock=$('nav')
if(typeof admState!=='undefined'&&admState.groups&&admState.groups.length)return admDock()
dock.hidden=true;dock.classList.remove('admNav');dock.innerHTML='';return
}
$('#top').innerHTML=logo()+btn(user?'me':'a0',user?icon('user'):'登录','push round')+btn('notifications',icon('bell'),'round notif'+(typeof unreadCount==='number'&&unreadCount>0?' dot':''))+btn('search',icon('search')+'<span>搜索</span>','primary searchTopBtn')
let dock=$('nav');dock.hidden=false;dock.classList.remove('admNav')
if(!dock.children.length)dock.innerHTML='<i></i><div class="dockBrand">'+brand.replace(/starGrad/g,'starGradNav')+'<span>星绒社区<small>XINGRONG COMMUNITY</small></span></div><div class="dockLabel">浏览</div>'+dockItems.map(([p,t,ic])=>btn('p'+p,icon(ic)+t,'dockItem')).join('')+btn('create',icon('plus')+'<span>发布作品</span>','dockCreate')
let active=Math.max(0,dockItems.findIndex(([p])=>p===page||(p===0&&page===3)));dock.style.setProperty('--index',active)
dock.querySelectorAll('.dockItem').forEach((b,i)=>{b.classList.toggle('on',i===active);b.setAttribute('aria-current',i===active?'page':'false')})
}
let eventMode='calendar',month=new Date(),selectedDay='',eventData=[],eventLoaded=false
function render(){
const content=$('#content')
$('#hero').className='nohero';$('#hero').innerHTML=''
content.className=page===5?'portals':page===2?'stream eventStream':'stream'
if(page===4)return
if(page===5){welcome();return}
if(page===2){
content.innerHTML='<div class="tools eventTabs"><div class="tabs">'+btn('calendar','展会日历',eventMode==='calendar'?'on':'')+btn('species','物种目录',eventMode==='species'?'on':'')+btn('makers','装师名录',eventMode==='makers'?'on':'')+'</div></div><div id="eventBody"></div>'
return
}
let tabs=btn('t0','最新',page===0&&tab===0?'on':'')+btn('t3','关注',page===0&&tab===3?'on':'')+btn('p3','论坛',page===3?'on':'')
content.innerHTML='<div class="tools feedTop"><span></span><div class="tabs">'+tabs+'</div><div class="feedActions">'+btn('create',icon('plus'),'primary compose')+'</div></div>'+(board?btn('p3',icon('arrowLeft')+esc(board.name),'link'):page===3?shortcut():'')+'<div id="results"></div><div id="boards"></div>'
if(page===3)forumHeader()
}
function dateKey(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function displayMonth(){
const box=$('#eventBody')
if(!box||eventMode!=='calendar')return
const y=month.getFullYear(),m=month.getMonth(),prefix=dateKey(new Date(y,m,1)).slice(0,7),today=dateKey(new Date())
const start=(new Date(y,m,1).getDay()+6)%7,days=new Date(y,m+1,0).getDate()
const range=(e,d)=>String(e.startDate||'').slice(0,10)<=d&&String(e.endDate||e.startDate||'').slice(0,10)>=d
const shown=eventData.map((e,i)=>[e,i]).filter(([e])=>selectedDay?range(e,selectedDay):String(e.startDate||'').slice(0,7)<=prefix&&String(e.endDate||e.startDate||'').slice(0,7)>=prefix)
const dates=Array.from({length:days},(_,i)=>{
const k=dateKey(new Date(y,m,i+1))
return btn('day-'+k,String(i+1),[today===k?'today':'',eventData.some(e=>range(e,k))?'marked':'',k===selectedDay?'selected':''].join(' '))
}).join('')
box.innerHTML='<section class="month"><div class="row">'+btn('prevMonth',icon('arrowLeft'))+'<b>'+y+' 年 '+(m+1)+' 月</b>'+btn('nextMonth',icon('arrowRight'))+btn('today','今天','link push')+'</div><div class="week">'+Array.from('一二三四五六日',k=>'<span>'+k+'</span>').join('')+'<i></i>'.repeat(start)+dates+'</div></section><div class="row agenda"><b>'+esc(selectedDay?selectedDay.slice(5).replace('-',' 月 ')+' 日':'本月展会')+'</b>'+btn('hub-conventions/schedules/my-bookmarks',icon('bookmark')+'我的日程','push link')+'</div>'+(shown.length?shown.map(([e,i])=>btn('detail'+i,'<span>'+esc(e.name||e.title)+'<small>'+esc([e.city,e.venue,e.startDate,e.endDate].filter(Boolean).join(' · '))+'</small></span>'+icon('chevronRight'),'eventRow')).join(''):'<div class="meEmpty">'+icon('calendar')+'暂无展会安排'+(selectedDay?btn('allMonth','查看整月','link'):'')+'</div>')
}
async function eventsView(id){
const box=$('#eventBody')
box.innerHTML='<div class="meEmpty">加载中…</div>'
try{
if(eventMode==='calendar'){
const v=await readOnce('conventions')
if(id!==seq)return
eventData=items=asList(v);eventLoaded=true;displayMonth();return
}
if(eventMode==='makers')return makers(box)
const raw=asList(await readOnce('taxonomy/species'))
if(id!==seq)return
const publicProfiles=asList(await readOnce('fursonas'))
if(id!==seq)return
const names=new Map()
for(const x of raw)if(x.enabled!==false&&x.name)names.set(x.name,x)
for(const x of publicProfiles)if(x.species&&!names.has(x.species))names.set(x.species,{name:x.species})
box.innerHTML='<input id="speciesQuery" type="search" placeholder="查找物种或别名" aria-label="查找物种"><small>'+(raw.length?'物种与公开档案':'来自公开设子档案')+'</small><div class="speciesGrid"></div><p id="noSpecies" hidden>暂无匹配物种</p>'
const input=$('#speciesQuery'),grid=$('.speciesGrid')
for(const [name,node] of names){
const entry=document.createElement('button')
entry.type='button'
entry.className='speciesEntry'
entry.dataset.search=[name,node.slug,node.aliases].join(' ').toLowerCase()
entry.innerHTML=esc(name)+icon('chevronRight')
entry.onclick=async()=>{
modal(name,'<div class="directoryBody">'+(node.description?'<p>'+esc(node.description)+'</p>':'')+'<div class="matches">正在查找公开档案…</div></div>')
profileSheet()
const matches=dlg.querySelector('.matches')
try{
const found=asList(await readOnce('fursonas?species='+encodeURIComponent(name)))
const profiles=new Map()
for(const x of [...publicProfiles.filter(x=>x.species===name),...found])profiles.set(x.id??x.name,x)
matches.innerHTML=Array.from(profiles.values(),x=>'<details class="toolItem"><summary>'+esc(x.name)+'</summary><p>'+esc([x.subSpecies,x.tagline,x.loreMarkdown].filter(Boolean).join(' · ')||x.species)+'</p></details>').join('')||'暂无公开档案'
}catch(e){matches.textContent='档案暂时无法加载，请稍后重试'}
}
grid.append(entry)
}
input.oninput=()=>{
const term=input.value.trim().toLowerCase()
for(const row of grid.children)row.hidden=!row.dataset.search.includes(term)
$('#noSpecies').hidden=!!grid.querySelector('.speciesEntry:not([hidden])')
}
input.oninput()
}catch(e){box.innerHTML='<div class="meEmpty">'+esc(e.message)+btn('retry','重试','link')+'</div>'}
}
async function makers(root){
root.innerHTML='<div id="makerBox">加载中…</div>'
const box=root.firstElementChild
try{const list=asList(await readOnce('engagement/culture/makers'))
if(!list.length){box.innerHTML='<div class="meEmpty">'+icon('scissors')+'暂无公开装师资料</div>';return}
box.className='speciesGrid'
for(const x of list){
const name=x.studioName||x.displayName||x.name||x.nickname||'装师'
const b=document.createElement('button')
b.type='button';b.className='speciesEntry'
b.innerHTML=esc(name)+icon('chevronRight')
b.onclick=()=>{
modal(name,'<div class="directoryBody"><p>'+esc(x.bio||x.description||'暂未填写简介')+'</p><small>'+esc([x.styleTags,x.region].filter(Boolean).join(' · '))+'</small></div>')
profileSheet()
}
box.append(b)
}
}catch(e){box.textContent=e.message}
}


const portal=location.pathname==='/'
const platforms={ios:'iOS',android:'Android',windows:'Windows',linux:'Linux'}
symbols.windows='<path stroke="none" fill="currentColor" d="M2 3.9l8.3-1.1V11H2zm10-1.3L22 1.2V11h-10zM2 13h8.3v8.2L2 20zm10 0h10v9.8l-10-1.4z"/>'
symbols.linux='<svg viewBox="0 0 192.756 192.756" width="22" height="22"><path fill="currentColor" d="M87.787 138.574c4.676-.482 5.293-5.43 3.09-7.592-1.814-1.779-11.825-9.211-14.437-12.133-1.212-1.355-2.856-2.021-3.552-3.545-1.601-3.506-2.723-8.51-.692-12.102.368-.65.604-.359.323.994-1.595 7.666 3.397 13.93 4.496 10.717.759-2.219.056-6.188.461-9.34.718-5.578 5.796-16.29 8.026-16.902-3.439-6.372 4.034-11.359 3.943-16.951-.061-3.637 3.193 4.471 6.464 6.19 3.652 1.919 7.666-3.618 13.365-6.428 1.611-.795 3.68-1.708 3.541-2.386-.67-3.27-7.484 4.034-13.572 4.28-2.778.111-3.809-.546-4.882-1.582-3.244-3.136.331-.519 5.153-1.391 2.145-.388 2.865-.746 5.139-1.665 2.275-.919 4.875-2.28 7.449-2.979 1.791-.487 1.643-1.833.945-2.238-.402-.233-.996-.21-1.467.604-1.105 1.91-6.299 3.014-7.918 3.509-2.082.636-4.385 1.231-7.442 1.107-4.646-.188-3.563-2.318-6.887-4.224-.975-.559-.711-2.026.583-3.321.678-.679 2.538-1.062 3.46-2.606.129-.217 1.317-1.459 2.249-2.103.322-.223.35-5.896-2.561-6.013-2.473-.1-3.176 1.817-3.072 3.728.103 1.909 1.115 3.484 1.789 3.477 1.298-.014.083 1.42-.628 1.651-1.08.352-2.56-4.251-2.39-6.461.178-2.302 1.376-6.378 4.29-6.299 2.624.071 4.525 3.36 4.429 9.034-.018.962 4.254-.459 5.68 1.047 1.018 1.077-3.492-10.052 6.553-10.818 2.646.506 5.188 1.387 6.244 7.471-.391.633.658 4.877-.975 5.381-1.994.615-3.225-.089-2.072-1.987.789-1.907.018-6.757-4.016-6.466-4.035.291-3.5 7.45-2.395 7.592 1.107.141 3.893 2.118 5.838 2.497 6.381 1.242 1.693 4.901 2.521 9.33.936 5.002 4.23 3.681 7.191 16.927.619.807 3.07 1.57 5.461 11.747 2.15 9.154-.895 15.812 4.275 15.266 1.164-.123 2.865-.449 3.605-3.043 1.936-6.779-.969-14.86-3.9-20.312-1.707-3.179-3.316-5.343-4.164-6.087 3.359 1.986 7.654 8.328 8.645 13.038 1.303 6.186 2.23 8.803.262 15.344 1.137.568 3.965 1.77 3.965 3.119-2.945-2.422-11.965-2.852-12.197 2.939-1.539.031-2.701.156-3.691 1.332-3.627 4.303-.26 12.945-.627 17.578-.324 4.078-1.455 8.119-2.094 12.215-2.158-.082-1.947-1.662-1.254-3.879.611-1.955 1.596-4.406 1.66-6.756.059-2.127-.174-3.455-.709-3.785-.537-.33-1.377.338-2.537 2.207-2.477 3.988-7.842 5.742-12.852 6.371-5.01.627-9.667.129-12.133-2.633-.843-.945-2.241.258-2.407.508-.223.336.816.988 1.599 2.426 1.144 2.098 2.231 5.281-.478 6.734.035-7.386-2.303-7.819-4.693-12.333zm-1.79-.195c1.795 2.826 8.121 14.725-2.968 16.27-3.709.516-9.68-2.158-15.466-3.574-5.198-1.271-10.477-2.023-13.432-2.855-1.779-.498-2.522-1.137-2.677-1.883-.41-1.975 2.16-4.744 2.29-7.082s-.853-3.555-1.658-5.461c-.807-1.914-1.016-3.346-.371-4.166.502-.637 1.522-.904 3.182-.742 2.104.209 4.644-.223 6.009-1.055 2.299-1.404 3.38-4.277 2.346-7.74 0 3.389-1.111 4.672-3.896 6.221-2.625 1.461-6.677.279-8.539 1.896-2.241 1.943.8 6.965.551 10.648-.191 2.832-3.146 6.021-1.828 8.861 1.326 2.857 7.508 3.17 13.953 4.516 9.162 1.918 14.503 5.254 18.736 5.41 6.175.23 7.121-6.109 16.817-6.195 2.828-.148 5.594-.236 8.357-.271 3.131-.039 6.258-.014 9.469.064 6.453.156 4.234 3.523 8.42 5.674 3.533 1.814 9.883 1.098 11.402-.352 2.057-1.961 7.576-6.678 11.805-8.809 5.271-2.656 17.65-7.229 8.664-12.805-2.094-1.301-7.047-2.674-7.463-12.18-1.875 1.666-1.658 10.523 3.574 12.281 5.844 1.963 9.496 5.25-1.369 8.967-7.195 2.459-8.416 3.217-14.111 7.957-5.764 4.797-14.314 2.893-12.822-7.207.779-5.262 1.227-9.609-.082-14.184-.641-2.232-.959-5.1-.521-7.109.85-3.908 2.965-5.084 5.039-1.332 1.301 2.355 1.758 5.107 6.418 5.332 7.32.35 8.77-7.074 11.109-7.412 1.561-.225 3.121-4.643 1.932-11.787-1.273-7.648-5.773-19.727-11.545-25.852-4.797-5.09-7.82-9.554-9.723-15.924-1.598-5.352-2.488-10.561-2.16-15.541.426-6.453-3.152-15.433-8.85-19.657-3.566-2.645-9.158-4.062-14.219-4.006-2.84.031-5.511.445-7.565 1.56-8.449 4.587-9.629 11.139-9.502 18.617.119 7.024.358 15.04 1.156 22.666-.945 3.501-5.864 10.139-9.014 14.178-4.235 4.184-6.374 12.269-9.114 19.333-1.462 3.766-3.924 5.467-4.131 10.309-.058 1.355-.011 4.857 1.283 3.855 4.952-3.831 11.151 5.828 20.514 20.566zm25.708-101.252c-.266.798-1.365 1.463-.668 2.022.697.559 1.098-.781 2.502-1.283.363-.13 2.051.054 2.361-.748.135-.35-.871-.749-1.469-1.322-.6-.572-1.188-1.081-1.75-1.045-1.454.093-.74 1.669-.976 2.376zm8.607 29.128c.523-.549.793.948 2.199 1.835 1.115.704 2.199.182 2.48 1.607.201 1.022-.436 2.13-1.293 1.986-1.489-.251-4.93-3.804-3.386-5.428zm-23.23-8.989c-2.317-.173-2.476 1.502-1.709 1.474.783-.028.302-1.325 1.709-1.474zm-3.974-4.278c.274-.06.663.407.542 1.061-.168.908-.095 1.477.534 1.479.104 0 .216-.02.255-.255.302-1.809-.638-3.137-1.022-3.235-.885-.226-.778 1.05-.309.95zm16.863-.765c.588.175 1.154 1.192 1.277 2.291.012.103.768-.158.773-.398.049-1.769-1.463-2.601-1.857-2.565-.91.082-.652.534-.193.672zm-8.645 5.259c2.107-.977 2.844.536 2.117.779-.742.249-.748-1.135-2.117-.779zM75.884 93.374c-.996-.121.29-.869.835-1.81.599-1.036.483-2.329 1.113-2.138.629.191.279.915-.152 2.102-.368 1.011-1.429 1.89-1.796 1.846z"/></svg>'
symbols.ios='<path fill="currentColor" stroke="none" d="M17.8 12c0-2 1.2-3.4 2.6-4.2-1-1.5-2.7-2.3-4.5-2.3-1.9 0-2.9 1-4 1-1 0-2.5-1-4-1C5 5.5 2.7 8.1 2.7 12c0 2.6 1 5.4 2 7 1.2 1.9 2.3 3.6 4 3.6 1.5 0 2.2-1 4-1s2.4 1 4 1c1.7 0 2.7-1.6 3.8-3.5.6-1 1-2 1.2-2.8-2.4-.9-3.9-2.5-3.9-4.3zM16.8 1c-2.7.2-4.8 2.4-4.7 4.6 2.6.2 4.9-2.3 4.7-4.6Z"/>'
symbols.android='<path d="M7 8 4.8 4M17 8l2.2-4"/><path fill="currentColor" stroke="none" d="M1 18a11 11 0 0 1 22 0H1Z"/><path stroke="white" stroke-width="2.5" d="M7 13h.01M17 13h.01"/>'
symbols.download='<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>'
const logo=()=>btn('site',brand+'<span>星绒社区<small>XINGRONG COMMUNITY</small></span>','logo')
function stores(){
return '<div class="stores">'+Object.keys(platforms).map(k=>btn('store-'+k,icon(k)+'<span>'+platforms[k]+' 版<small data-platform="'+k+'">查询版本</small></span>')).join('')+'</div>'
}
function turnPass(){
const shell=$('.showcase'),face=$('.pass'),stage=document.createElement('div')
stage.className='turntable'
stage.tabIndex=0
stage.setAttribute('role','link')
stage.setAttribute('aria-label','星绒通行证，点击进入社区')
shell.append(stage)
stage.append(face)

let drag=null,moved=false
const enter=()=>location.assign('/community')
stage.onpointerdown=e=>{
if(drag||e.button!==0||!e.isPrimary)return
moved=false
drag={id:e.pointerId,x:e.clientX,y:e.clientY}
stage.setPointerCapture(e.pointerId)
}
stage.onpointermove=e=>{
if(!drag||drag.id!==e.pointerId)return
const x=e.clientX-drag.x,y=e.clientY-drag.y,d=Math.hypot(x,y)
if(d<7&&!moved)return
moved=true
stage.classList.add('moving')
// One axis and one angle cap diagonal drags as well as horizontal drags.
const angle=Math.min(40,d*120/stage.offsetWidth)
face.style.transform=d?'rotate3d('+(-y/d)+','+(x/d)+',0,'+angle+'deg)':'none'
stage.style.setProperty('--gloss',Math.min(98,Math.max(2,50+x*100/stage.offsetWidth))+'%')
}
function end(e){
if(!drag||drag.id!==e.pointerId)return
if(e.type!=='pointerup'||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>=7)moved=true
drag=null
stage.classList.remove('moving')
face.style.removeProperty('transform')
stage.style.removeProperty('--gloss')
}
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=end
stage.onclick=e=>{if(!moved||e.detail===0)enter();moved=false}
stage.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();enter()}}
}

async function releases(){
try{let r=await fetch('/app/releases',{cache:'no-store'});if(!r.ok)throw Error();let v=await r.json()
document.querySelectorAll('[data-platform]').forEach(el=>{let k=el.dataset.platform;el.textContent=v[k]?'立即下载':'暂未发布';el.closest('button').dataset.available=v[k]?'yes':'no'})
}catch{document.querySelectorAll('[data-platform]').forEach(el=>el.textContent='暂不可用')}
}
function frontPage(){
document.body.classList.add('outside')
document.title='星绒社区 · 欢迎'
$('nav').hidden=true
$('#top').innerHTML=logo()
$('#hero').className='frontHero'
$('#hero').innerHTML='<div class="copyblock"><h1>在星绒，遇见同好。</h1><p>为你的角色建一份档案，分享创作与日常，<br>和新朋友约在下一场兽展见面。</p>'+btn('enter','进入社区'+icon('arrowRight'),'primary big')+stores()+'</div><div class="showcase"><div class="pass"><div class="head">'+icon('sparkles')+' XINGRONG <span>星绒社区</span></div><div class="watermark">'+brand.replaceAll('starGrad','passGrad')+'</div><div class="member">星绒通行证<small>COMMUNITY PASS</small></div><div class="passfoot">FuzzStar <span></span></div></div></div>'
$('.passfoot span').innerHTML=icon('star' in symbols?'star':'sparkles')
turnPass()
startGyro()
$('#content').innerHTML='<div class="features">'+[['bookmark','设子档案','记录名字、物种与角色故事。'],['image','原创广场','分享手绘作品和兽装返图。'],['calendar','展会日历','浏览近期展会，收藏感兴趣的日程。']].map(([ic,t,s],i)=>btn('open-'+[1,0,2][i],icon(ic)+'<span><b>'+t+'</b><small>'+s+'</small></span>'+icon('chevronRight'))).join('')+'</div>'
releases()
}
function welcome(){
const root=$('#hero')
root.className='nohero';root.innerHTML=''
$('#content').innerHTML='<div class="row discoverTitle"><h2>话题版块</h2>'+btn('p3','进入论坛'+icon('chevronRight'),'push link')+'</div><div id="rooms" class="directory"></div><div class="row discoverTitle"><h2>认识同好</h2>'+btn('morePeople','更多档案'+icon('chevronRight'),'push link')+'</div><div id="people"></div>'
let el=$('#people'),rooms=$('#rooms')
readOnce('fursonas').then(v=>{
if(!el.isConnected)return
items=Array.isArray(v)?v:v.items||[]
if(items.length<=6)$('[data-go=morePeople]').hidden=true;el.innerHTML=items.length?'<div class="people">'+items.slice(0,6).map((x,i)=>btn('detail'+i,'<i>'+esc(Array.from(x.name||'星')[0])+'</i><b>'+esc(x.name)+'</b><small>'+esc(x.species)+'</small><p>'+esc(x.tagline||'查看角色档案')+'</p>')).join('')+'</div>':'<div class="invite"><div><b>让大家认识你的设子</b><small>暂无公开档案。写下角色的名字和故事，发布你的第一张名片。</small></div>'+btn('new1',icon('plus')+'创建档案','primary')+'</div>'
}).catch(()=>{el.innerHTML=btn('retry','档案暂时不可用，点击重试')})
function drawRooms(v){rooms.innerHTML=v.map((x,i)=>btn('board'+i,'<i>'+icon(['coffee','scissors','pin','info'][i%4])+'</i><span>'+esc(x.name)+'<small>'+esc(x.description)+'</small></span>'+icon('chevronRight'),'entry')).join('')||'<small>暂无公开版块</small>'}
if(boards.length)drawRooms(boards);else readOnce('forum/boards').then(v=>drawRooms(boards=v.filter(x=>!x.isArchived))).catch(()=>rooms.innerHTML=btn('retry','版块暂时不可用，点击重试'))
}

function showBoards(){
if(board||page!==3||!boards.length)return
$('#boards').innerHTML='<div class="row"><h2>社区版块</h2>'+btn('p3','全部论坛'+icon('chevronRight'),'push link')+'</div><div class="directory">'+boards.map((x,i)=>btn('board'+i,'<i>'+icon(['coffee','scissors','pin','info'][i%4])+'</i><span>'+esc(x.name)+'<small>'+esc(x.description)+'</small></span>'+icon('chevronRight'),'entry')).join('')+'</div>'
}
function cards(){
render()
if(page===0&&items.length){drawFeed();return}
$('#results').innerHTML=items.length?'<div class="grid '+(gallery?'photos':'stories')+'">'+items.map((x,i)=>!gallery?story(x,i):btn('detail'+i,'<div class="cover">'+icon(['image','bookmark','calendar','forum','user'][page])+'</div><h3>'+esc(title(x))+'</h3><small>'+esc(x.tagline||x.startDate||x.createdAt?.slice(0,10)||nav[page])+'</small>','card')).join('')+'</div>':'<div class="empty">'+icon(['image','bookmark','calendar','forum','user'][page])+'<span>'+['暂时没有作品','暂时没有公开档案','暂时没有展会安排','暂时没有话题','暂时没有创作者'][page]+'</span>'+([0,1,3].includes(page)?btn('new'+[2,1,0,3][page],['发布作品','新建设子','','发起讨论'][page],'link'):'')+'</div>'
showBoards()
if(!page&&tab!==3&&gallery)images(seq)
if(!page&&tab!==3){
const seen=new Set(),hidden=[]
document.querySelectorAll(gallery?'.card':'.story').forEach((el,i)=>{
const x=items[i],key=JSON.stringify([x.authorUserId,x.title,x.description,x.tags,x.kind])
if(seen.has(key)&&x.authorUserId&&x.title){el.hidden=true;hidden.push(el)}
seen.add(key)
})
if(hidden.length){
const toggle=document.createElement('button')
toggle.className='link duplicates'
toggle.textContent='展开同名作品'
toggle.onclick=()=>{const show=hidden[0].hidden;hidden.forEach(el=>el.hidden=!show);toggle.textContent=show?'收起同名作品':'展开同名作品'}
$('#results').append(toggle)
}
}
}
let pending=new Map()
function readOnce(path){
if(!pending.has(path))pending.set(path,api(path).finally(()=>pending.delete(path)))
return pending.get(path)
}
async function load(){
let id=++seq;items=[];bar();render();if(user)refreshUnread();if(page===4)return mePage();if(page===5)return;if(page===2)return eventsView(id)
$('#results').innerHTML='<div class="empty">'+icon('refresh')+'加载中</div>'
if(page===3&&!boards.length)readOnce('forum/boards').then(v=>{boards=v.filter(x=>!x.isArchived);showBoards()}).catch(()=>{})
else showBoards()
try{
let data=await readOnce(board?'forum/topics?boardId='+encodeURIComponent(board.id):page?urls[page]:tab===3?'feed/following':'artworks?limit=20'+(tab?'&kind='+['','ARTWORK','FURSUIT_PHOTO'][tab]:''))
if(id!==seq)return
items=Array.isArray(data)?data:data?.items||data?.records||[];if(!page)items=items.map(x=>x.artwork||x)
let box=$('#query'),query=box?box.value:'',focus=box&&document.activeElement===box
cards();if(box){box.value=query;if(focus)box.focus()}
if(user)refreshUnread()
}catch(e){if(id===seq)$('#results').innerHTML='<div class="empty">'+esc(e.message)+btn('retry','重试','link')+'</div>'}
}
document.addEventListener('pointerdown',e=>{
let b=e.target.closest('button');if(!b||matchMedia('(prefers-reduced-motion:reduce)').matches)return
let heavy=b.matches('nav button,.primary,.entry')
b.animate([{transform:'scale(1)'},{transform:'scale('+(heavy?.89:.95)+')'},{transform:'scale('+(heavy?1.055:1.02)+')'},{transform:'scale(1)'}],{duration:heavy?430:260,easing:'cubic-bezier(.22,.75,.32,1)'})
})

let tagsCache
const services=[['prompts','创作命题','palette'],['worlds','世界观','globe'],['ecosystem/clubs','社团','user'],['engagement/culture/makers','装师名录','scissors'],['albums','相册','image'],['forum/hot','论坛热议','flame'],['forum/essence','精华话题','sparkles'],['growth/leaderboard','成长排行','trophy'],['badges','社区徽章','gift'],['announcements','社区公告','bell'],['taxonomy/species','物种目录','bookmark'],['conventions/schedules/my-bookmarks','我的日程','calendar'],['forum/bookmarks','收藏话题','bookmark'],['dm/conversations','私信','forum'],['notifications','通知','bell']]
function shortcut(){return '<div class="quick">'+[[0],[1,10],[11],[5,6,12],[3,2,0]][page].map(i=>btn('hub-'+services[i][0],icon(services[i][2])+services[i][1])).join('')+'</div>'}
function rowCard(x,i){
return btn('detail'+i,'<span class="copy"><strong>'+esc(title(x))+'</strong><small>'+esc([x.authorNickname||x.species||x.city,x.createdAt?.slice(0,10)].filter(Boolean).join(' · '))+'</small></span>'+icon('chevronRight'),'card')
}
async function hub(key){
const from=page===4?'creators':page===5?'discover':page===3?'forum':'square'
location.assign('/library?key='+encodeURIComponent(key)+'&from='+from)
}

async function discussion(i){
let x=items[i],topic=page===3
if(!topic&&!user)return account(0)
modal(title(x),'<div id="comments">加载中…</div>'+btn('reply'+i,topic?'回复话题':'发表评论','primary'))
let el=$('#comments')
try{let v=await readOnce(topic?'forum/topics/'+x.id+'/posts':'social/artworks/'+x.id+'/comments')
el.innerHTML=(Array.isArray(v)?v:v.items||[]).map((p,j)=>'<article><b>'+esc(p.authorNickname||p.anonymousAlias||p.nickname||'第 '+(j+1)+' 楼')+'</b><small>'+esc(p.createdAt?.slice(0,10))+'</small><p>'+esc(p.contentMd||p.content||p.body)+'</p></article>').join('')||'<p>还没有评论</p>';if(topic&&el.isConnected)forumExtras(el,x,asList(v))}catch(e){el.textContent=e.message}
}

function story(x,i){
let topic=page===3
let by=topic?(x.boardName||x.prefix||x.authorNickname||'论坛'):(x.authorNickname||x.nickname||x.species||x.city||x.prefix||nav[page])
let text=x.description||x.tagline||x.summary||x.loreMarkdown||''
let tags=Array.isArray(x.tags)?x.tags.slice(0,3):[]
let tail=topic?'<span>'+(x.replyCount||0)+' 回复 · '+(x.viewCount||0)+' 浏览</span>':tags.map(t=>'<span># '+esc(t)+'</span>').join('')
return btn('detail'+i,'<span class="by">'+icon(['image','bookmark','calendar','forum','user'][page])+' '+esc(by)+'<span class="push">'+esc(x.createdAt?.slice(0,10)||x.city||'')+'</span></span><h3>'+esc(title(x))+'</h3>'+(text?'<p>'+esc(text)+'</p>':'')+'<span class="tail">'+tail+icon('arrowRight')+'</span>','card story')
}


