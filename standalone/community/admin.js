/* 星绒社区 3007 · 管理台
   只走上游 8080 的 /api/v1/admin/** 接口与当前账号会话（Bearer），不新增端口、不引入本地密钥。
   审核大厅：中文工单卡片 + 红黄绿紫状态 + 双人审批/纪念账号 + SVG + 时间戳。 */
const ADM_ROLE={ADMIN:'最高管理员',MODERATOR:'内容审核员'}
function admPc(){return typeof matchMedia==='function'&&matchMedia('(min-width:1024px)').matches}
const ADM_ICON={概览:'home',审核:'shield',用户:'user',EHR:'userCheck',管理:'userCheck',内容:'book',规则:'book',运维:'settings'}
Object.assign(symbols,{
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 gavel:'<path d="m14 4 6 6M12 6l6 6M4 20l8-8M3 17l4 4 4-4-4-4-4 4Z"/>',
 ban:'<circle cx="12" cy="12" r="9"/><path d="m5.7 5.7 12.6 12.6"/>',
 mute:'<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 5 6M21 9l-5 6"/>',
 unlock:'<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 7.5-2"/>',
 scale:'<path d="M12 3v18M5 7h14M7 7l-3 6a3 3 0 0 0 6 0L7 7ZM17 7l-3 6a3 3 0 0 0 6 0l-3-6ZM7 21h10"/>',
 flower:'<circle cx="12" cy="12" r="2"/><path d="M12 10c-2-4-7-4-7-1s4 4 7 3c2 4 7 4 7 1s-4-4-7-3c-3-2-5-7-2-7s3 4 2 7c3 2 5 7 2 7s-3-4-2-7Z"/>',
 eyeCheck:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><path d="m8.5 12 2.3 2.3 4.4-4.6"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
 send:'<path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/>',
 sms:'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10 18h4M8 7h8M8 11h5"/>',
 webhook:'<path d="M8 12a4 4 0 1 1 4 4M16 12a4 4 0 1 0-4 4M12 16v3"/>',
 database:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6M4 11.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
 megaphone:'<path d="M3 11v3l4 1v4h3v-3l11 4V5L7 10H3Z"/><path d="M7 14v4"/>',
 book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 0 2 2h13"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/>',
 workflow:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><path d="M10 6.5h4a3 3 0 0 1 3 3V14M6.5 10v4a3 3 0 0 0 3 3H14"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 3.8 2.3c-.9.6-1.3 1.1-1.3 2.2M12 17h.01"/>',
 checkSmall:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 xSmall:'<path d="m6 6 12 12M18 6 6 18"/>',
 warning:'<path d="M12 3 2 20h20L12 3Z"/><path d="M12 9v5M12 17.5h.01"/>',
 ticket:'<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7Z"/><path d="M9 5v14"/>',
 userX:'<circle cx="9" cy="8" r="4"/><path d="M2.5 20.5c1.3-3.7 3.7-5.4 6.5-5.4s5.2 1.7 6.5 5.4M17 8l4 4M21 8l-4 4"/>',
 shieldCheck:'<path d="M12 3 4.5 6v5.5c0 4.7 3.2 8 7.5 9.5 4.3-1.5 7.5-4.8 7.5-9.5V6L12 3Z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
 refreshCw:'<path d="M20 6v5h-5M4 18v-5h5"/><path d="M6.1 8.5A7 7 0 0 1 18.5 7l1.5 4M4 13l1.5 4A7 7 0 0 0 18 15.5"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 barcode:'<path d="M4 5v14M8 5v14M11 5v14M15 5v14M18 5v14M21 5v14"/>',
 userCheck:'<circle cx="9" cy="8" r="4"/><path d="M2.5 20.5c1.3-3.7 3.7-5.4 6.5-5.4s5.2 1.7 6.5 5.4M16 11l2 2 4-4"/>',
 clipboard:'<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V2.8h6V4M8.5 10h7M8.5 14h7M8.5 18h4"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2 12h2.2M19.8 12H22M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56"/>',
 moon:'<path d="M20.5 14.2A8.6 8.6 0 1 1 9.8 3.5a7 7 0 0 0 10.7 10.7Z"/>',
 monitor:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
 palette:'<path d="M12 3a9 9 0 1 0 0 18h1.4a2 2 0 0 0 1.3-3.5 1.8 1.8 0 0 1 1.2-3.2H17a4 4 0 0 0 4-4A8.9 8.9 0 0 0 12 3Z"/><circle cx="7.8" cy="10" r="1"/><circle cx="10.5" cy="7.2" r="1"/><circle cx="14.2" cy="7.4" r="1"/>',
 edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4L16.5 3.5Z"/>',
 message:'<path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z"/><path d="M8 12h.01M12 12h.01M16 12h.01"/>',
 camera:'<path d="M4 8h3l1.5-2h7L17 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z"/><circle cx="12" cy="14" r="3.2"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 zoom:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6M11 8v6"/>'
})
const ADM_GROUPS=[
{t:'概览',ic:'home',items:[
{k:'overview',t:'治理概览',ic:'grid',d:'核心数据与待办入口',p:'admin/analytics/overview',m:'get'}]},
{t:'审核',ic:'shield',items:[
{k:'reports',t:'举报队列',ic:'flag',d:'用户举报的内容/用户',p:'admin/reports',m:'get'},
{k:'modTasks',t:'审核任务',ic:'ticket',d:'待领取和待审核工单',p:'admin/moderation/tasks',m:'get'},
{k:'appeals',t:'内容申诉',ic:'scale',d:'用户对内容处理的申诉',p:'admin/appeals/content',m:'get'},
{k:'approvals',t:'四眼双人审批',ic:'eyeCheck',d:'高风险操作双人审批',p:'admin/approvals/pending',m:'get'},
{k:'submitApproval',t:'发起双人审批',ic:'workflow',d:'封号/解封等高风险操作',p:'admin/approvals',m:'post'},
{k:'memorials',t:'纪念账号审批',ic:'flower',d:'纪念账号设置双人审批',p:'admin/memorials/requests',m:'get'},
{k:'auditHistory',t:'审批留痕',ic:'clock',d:'查看后端审批审计日志',p:'admin/audit-logs',m:'get'}]},
{t:'用户',ic:'user',items:[
{k:'user360',t:'用户诊断视图',ic:'user',d:'资料/会话/最近审计',p:'admin/ops/users/{userId}/360',m:'get'},
{k:'penalty',t:'下达处罚',ic:'gavel',d:'警告、禁言、封号等',p:'admin/penalties',m:'post'},
{k:'liftPenalty',t:'解除处罚',ic:'unlock',d:'提前解除生效处罚',p:'admin/penalties/{id}/lift',m:'post'},
{k:'penaltyAppeal',t:'处罚申诉复核',ic:'scale',d:'复核处罚申诉',p:'admin/penalties/appeals/{appealId}/review',m:'post'},
{k:'trustLevel',t:'论坛信任等级',ic:'shieldCheck',d:'调整用户信任等级',p:'admin/forum/users/{userId}/trust-level',m:'put'},
{k:'auditLogs',t:'审计日志',ic:'book',d:'后端哈希链审计记录',p:'admin/audit-logs',m:'get'},
{k:'auditVerify',t:'审计链校验',ic:'checkSmall',d:'校验审计链完整性',p:'admin/audit/verify',m:'get'}]},
{t:'规则',ic:'book',items:[]},
{t:'运维',ic:'settings',items:[
{k:'dead',t:'死信事件',ic:'alert',d:'Outbox 死信队列',p:'admin/outbox/dead',m:'get'},
{k:'retry',t:'重放事件',ic:'refreshCw',d:'重放死信事件',p:'admin/outbox/{id}/retry',m:'post'},
{k:'mailCfg',t:'邮件配置',ic:'mail',d:'查看动态邮件配置',p:'admin/mail/config',m:'get'},
{k:'setMailCfg',t:'修改邮件配置',ic:'mail',d:'更新 SMTP 配置',p:'admin/mail/config',m:'put'},
{k:'templates',t:'邮件模板',ic:'mail',d:'查看邮件模板',p:'admin/mail/templates',m:'get'},
{k:'testMail',t:'测试发信',ic:'send',d:'发送测试邮件',p:'admin/mail/test-send',m:'post'},
{k:'sms',t:'短信通道',ic:'sms',d:'查看短信通道',p:'admin/sms/providers',m:'get'},
{k:'setSms',t:'切换短信通道',ic:'sms',d:'切换生效短信通道',p:'admin/sms/active',m:'put'},
{k:'webhooks',t:'Webhook 列表',ic:'webhook',d:'查看 Webhook',p:'admin/webhooks',m:'get'},
{k:'addHook',t:'新建 Webhook',ic:'webhook',d:'创建 Webhook',p:'admin/webhooks',m:'post'}]},
{t:'EHR',ic:'userCheck',items:[]}
]
const admState={role:'',me:null,groups:[],g:0,openGroups:null,cur:null,deepKey:'',pendingSide:'',hallModule:'todo',hallSub:'all',hallItems:[],hallLoaded:false,hallLoading:false,acts:{},helpOpen:false,perms:null,permsLoaded:false,userTab:'trace',userQuery:'',userResults:null,userSelected:null,userSelectedRaw:null,userIndex:null,userIndexLoading:false,userAuditLogs:[],userAuditVerify:null,userAuditLoading:false,userSearchTimer:0,userTabTick:0,opsModule:'dead',opsSub:'dead',opsData:null,opsRaw:null,tabs:null,activeTab:'home',home:true,themeOpen:false,profileOpen:false,homeLoaded:false}
let admRole=sessionStorage.getItem('admRole')||'',admKey='',admJump=0
function admThemePrefs(){const t=admThemeGet();return {mode:t.mode,primary:t.accent,compact:!!t.compact,tabs:t.tabs!==false}}
/* ---------- 浏览器式多标签页 ---------- */
function admTabsInit(){
 if(Array.isArray(admState.tabs)&&admState.tabs.length)return
 let saved=[];try{saved=JSON.parse(sessionStorage.getItem('admTabs')||'[]')||[]}catch(e){}
 const home={id:'home',title:'首页',icon:'home',fixed:true,g:0,target:'home'}
 admState.tabs=[home,...(Array.isArray(saved)?saved.filter(x=>x&&x.id&&x.id!=='home'&&x.target).map(x=>({...x,fixed:false})):[])]
 admState.activeTab='home';admState.home=true;admState.g=0
}
function admTabsStore(){try{sessionStorage.setItem('admTabs',JSON.stringify((admState.tabs||[]).filter(t=>!t.fixed)))}catch(e){}}
function admTabCur(){return (admState.tabs||[]).find(t=>t.id===admState.activeTab)||(admState.tabs||[])[0]}
function admTabSnap(){return {hallModule:admState.hallModule,hallSub:admState.hallSub,userTab:admState.userTab,userQuery:admState.userQuery,ruleSec:admState.ruleSec,opsModule:admState.opsModule,opsSub:admState.opsSub,mgrSec:admState.mgrSec,cur:admState.cur?{...admState.cur}:null}}
function admTabSave(){const t=admTabCur();if(t&&!t.fixed){t.snap=admTabSnap();admTabsStore()}}
function admTabGo(tab){
 if(!tab)return
 admState.activeTab=tab.id
 if(tab.id==='home'){admState.home=true;admState.g=0;admState.cur=null;return admConsole()}
 admState.home=false;admState.g=tab.g;admSideOpen(tab.g,true)
 if(tab.snap)Object.assign(admState,tab.snap)
 admConsole()
 if(tab.fresh){tab.fresh=false;admTabsStore();setTimeout(()=>{if(admState.activeTab!==tab.id)return;admSideRun(tab.target);admTabSave();admPaintChrome()},30)}
 else setTimeout(()=>{if(admState.activeTab===tab.id)admDock()},20)
}
function admOpenTab(gi,target,title,ic){
 admTabsInit()
 if(!target||target==='home'||target==='ov-overview'){const h=admState.tabs.find(t=>t.id==='home');admTabSave();return admTabGo(h)}
 admTabSave()
 let tab=admState.tabs.find(t=>t.target===target)
 if(!tab){
  const g=admState.groups[gi]
  tab={id:target,title:title||target,g:gi,target,icon:ic||g?.ic||'grid',fresh:true}
  admState.tabs.push(tab);admTabsStore()
 }
 admTabGo(tab)
}
function admCloseTab(id){
 admTabsInit();if(id==='home')return
 const arr=admState.tabs,idx=arr.findIndex(t=>t.id===id);if(idx<0)return
 const was=admState.activeTab===id;arr.splice(idx,1);admTabsStore()
 if(was){const next=arr[Math.min(idx,arr.length-1)]||arr[0];admTabGo(next)}else admTabBarRefresh()
}
function admTabStripHTML(){
 const arr=admState.tabs||[],mode=document.documentElement.dataset.admTheme==='dark'
 return '<div class="admTabStrip" id="admTabStrip">'
  +'<div class="admTabScroll">'+arr.map(t=>'<div class="admTabItem'+(t.id===admState.activeTab?' on':'')+'" data-tab-id="'+esc(t.id)+'"><button type="button" class="admTabBtn" data-go="xadm:tab" data-tab-open="'+esc(t.id)+'">'+icon(t.icon||'grid')+'<span>'+esc(t.title)+'</span></button>'+(!t.fixed?'<button type="button" class="admTabX" data-go="xadm:closetab" data-tab-close="'+esc(t.id)+'" aria-label="关闭 '+esc(t.title)+'">'+icon('xSmall')+'</button>':'')+'</div>').join('')+'</div>'
  +'<div class="admTabTools"><button type="button" class="admTabTool" data-go="xadm:reloadtab" title="刷新当前页" aria-label="刷新当前页">'+icon('refreshCw')+'</button></div></div>'
}
function admTabBarRefresh(){const el=$('#admTabStrip');if(el)el.outerHTML=admTabStripHTML();admPaintChrome();document.documentElement.dataset.admNoTabs=(admThemeGet().tabs===false)?'1':'0'}
function admPaintChrome(){
 const dark=document.documentElement.dataset.admTheme==='dark'
 document.querySelectorAll('.admThemeBtn').forEach(b=>{b.innerHTML=icon(dark?'moon':'sun');b.title=dark?'切换为浅色主题':'切换为深色主题';b.dataset.dark=dark?'1':'0'})
 if(typeof admTopAvatarHydrate==='function')admTopAvatarHydrate()
}
function admRefreshThemePanel(){if(typeof admThemeRender==='function')admThemeRender()}
const admUserCache=new Map(),admMediaCache=new Map(),admTargetCache=new Map()
function admGreet(){const h=new Date().getHours();return h<5?'晚安':h<11?'早上好':h<14?'中午好':h<18?'下午好':'晚上好'}
function admSync(){
 const key=user?String(user.accessToken||'').slice(-16):''
 if(key===admKey)return
 admKey=key
 if(!key){admRole='';sessionStorage.removeItem('admRole');return}
 api('users/me').then(p=>{admRole=p?.role||'USER';sessionStorage.setItem('admRole',admRole);if($('#top')&&admRole!=='USER')bar()}).catch(()=>{})
}
function admRoleBtn(){admSync();return user&&admRole&&admRole!=='USER'?'<button type="button" data-go="xadm:home" class="round" aria-label="管理台">'+icon('shield')+'</button>':''}
function admDenied(h,p,action){return '<div class="admDenied">'+icon('lock')+'<h1>'+esc(h)+'</h1><p>'+esc(p)+'</p>'+(action||'')+'</div>'}
function admShortId(v){const s=String(v??'');return s.length>10?s.slice(-8):s}
function admTime(v){
 if(!v)return '—'
 const d=new Date(v);if(isNaN(d.getTime()))return String(v)
 const diff=(Date.now()-d.getTime())/1000
 const rel=diff<60?'刚刚':diff<3600?Math.floor(diff/60)+' 分钟前':diff<86400?Math.floor(diff/3600)+' 小时前':diff<86400*7?Math.floor(diff/86400)+' 天前':d.toLocaleDateString('zh-CN',{month:'2-digit',day:'2-digit'})
 const full=d.toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})
 return rel+' · '+full
}
function admToneClass(t){return 'adm-tone-'+(t||'gray')}

function adminPage(){
 document.title='管理台 · 星绒社区'
 clearTimeout(admJump)
 const hero=$('#hero');hero.className='nohero';hero.innerHTML=''
 const box=$('#content');box.className='subPage admPage'
 document.body.classList.add('admRoute');bar();window.scrollTo(0,0)
 if(!user){box.innerHTML=admDenied('需要登录','管理台只对已登录的星绒社区管理员开放。',btn('a0','去登录','primary'));return}
 const who=user.nickname||user.username||''
 box.innerHTML='<div class="admStage"><div class="admCard" id="admCard">'
 +'<section class="admFace front"><div class="admRail">'+icon('shield')+'<b>星绒社区</b><span>管理台 · ADMIN</span></div>'
 +'<h1>'+admGreet()+'，'+esc(who)+'</h1><p>正在核验管理员身份，请稍候…</p><div class="admSpin" aria-hidden="true"></div></section>'
 +'<section class="admFace back"><div class="admSeal">'+icon('check')+'</div><h1 id="admName">身份验证成功</h1><span class="admBadge" id="admBadge"></span><p id="admWho" class="admWho"></p><ul class="admPerms" id="admPerms"></ul><div class="admSpin admSpinGo" aria-hidden="true"></div></section>'
 +'</div></div><p class="admFoot" id="admFoot">正在验证你的管理员身份，请稍候…</p>'
 admVerify()
}
async function admVerify(){
 try{
  const p=await api('users/me')
  const role=p?.role||'USER'
  if(role==='ADMIN'||role==='MODERATOR'){
   admState.role=role;admState.me=p
   admRole=role;sessionStorage.setItem('admRole',role)
   try{
    const rb=await api('/api/v1/admin/roles/users/'+encodeURIComponent(p.userId))
    admState.perms=Array.isArray(rb?.effectivePermissions)?rb.effectivePermissions:[]
   }catch(e){
    admState.perms=role==='ADMIN'?['analytics:read','audit:read','config:read','config:write','convention:review','forum:admin','badge:grant','mail:write','memorial:approve','moderation:review','penalty:manage','webhook:manage','role:manage','oidc:manage','sms:write','taxonomy:manage','verification:review']:[]
   }
   admState.permsLoaded=true
   const name=p.nickname||p.username||'管理员'
   $('#admName').textContent='身份验证成功'
   $('#admWho').textContent=admGreet()+'，'+name
   $('#admBadge').textContent=admRoleName(role)
   $('#admBadge').dataset.role=role
   const perms=role==='ADMIN'
    ?['审核大厅 · 举报/任务/申诉/双人审批/纪念账号','用户治理 · 处罚/封禁申请/审计日志','EHR · 人员与权限（角色/权限/账号授权）','规则 · 公告/规范/敏感词/动态配置/版块','运维中心 · 邮件/短信/Webhook']
    :['审核大厅 · 举报/任务/申诉/双人审批','纪念账号审批（只读/按权限）','审核留痕与时间戳查看']
   $('#admPerms').innerHTML=perms.map(x=>'<li>'+icon('check')+'<span>'+esc(x)+'</span></li>').join('')
   $('#admFoot').textContent='验证通过，正在进入管理台…'
   setTimeout(()=>{const c=$('#admCard');if(c)c.classList.add('ok')},260)
   admJump=setTimeout(()=>{if(location.pathname==='/admin'&&dlg&&!dlg.open)admConsole()},1550)
  }else{
   $('#admName').textContent='当前为普通用户'
   $('#admWho').textContent=admGreet()+'，'+(p?.nickname||p?.username||'')
   $('#admBadge').textContent='普通用户';$('#admBadge').dataset.role='USER'
   $('#admPerms').innerHTML='';const sp=$('.admSpinGo');if(sp)sp.remove()
   $('#admFoot').textContent='管理台仅对管理员开放，正在返回个人页面…'
   const c=$('#admCard');if(c)c.classList.add('ok')
   admJump=setTimeout(()=>{if(location.pathname==='/admin')location.assign('/community')},1200)
  }
 }catch(e){$('#content').innerHTML=admDenied('核验失败',e.status===401?'登录状态已过期，请重新登录。':e.message,btn('a0','重新登录','primary'))}
}
function admSideSubs(x){
 const n=x.t
 if(n==='概览')return [{t:'工作台首页',go:'home'}]
 if(n==='审核')return admHallModules().map(m=>({t:m.t,go:'hk-'+m.key,count:m.key}))
 if(n==='用户')return ADM_USER_TABS.filter(t=>{try{return admUserTabAllowed(t.k)}catch(e){return true}}).map(t=>({t:t.t,go:'ut-'+t.k}))
 if(n==='规则')return ADM_RULES.map(m=>({t:m.t,go:'rule-sec-'+m.key}))
 if(n==='运维')return ADM_OPS_MODULES.map(m=>({t:m.t,go:'ops-hk-'+m.key}))
 if(n==='EHR'||n==='管理')return ADM_MGR_SECTIONS.map(m=>({t:m.t,go:'mgr-sec-'+m.key}))
 return []
}
function admSideActive(x){
 const n=x.t
 if(n==='概览')return 'home'
 if(n==='审核')return 'hk-'+admState.hallModule
 if(n==='用户')return 'ut-'+admState.userTab
 if(n==='规则'){try{const c=admRuleResolve();if(c&&c.mod)return 'rule-sec-'+c.mod.key}catch(e){}return 'rule-sec-'+(admState.ruleSec||'policy')}
 if(n==='运维')return 'ops-hk-'+admState.opsModule
 if(n==='EHR'||n==='管理')return 'mgr-sec-'+(admState.mgrSec||'roles')
 return ''
}
function admSideRun(t){
 const b=document.querySelector('#content [data-go="xadm:'+t+'"]')
 if(b){b.click();setTimeout(()=>admDock(),20);return false}
 return false
}
function admSideIsOpen(i){return Array.isArray(admState.openGroups)&&admState.openGroups.includes(i)}
function admSideOpen(i,on){
 if(!Array.isArray(admState.openGroups))admState.openGroups=[]
 const k=admState.openGroups.indexOf(i)
 if(on&&k<0)admState.openGroups.push(i)
 if(!on&&k>=0)admState.openGroups.splice(k,1)
}
function admDock(){
 const dock=$('nav');if(!dock)return
 dock.hidden=false;dock.classList.add('admNav')
 if(!admPc()){
  dock.innerHTML='<i></i>'+admState.groups.map((x,i)=>btn('xadm:grp'+i,icon(x.ic||ADM_ICON[x.t]||'grid')+esc(x.t))).join('')
  dock.style.setProperty('--index',admState.g)
  dock.style.setProperty('--n',admState.groups.length||5)
  dock.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('on',i===admState.g);b.setAttribute('aria-current',i===admState.g?'page':'false')})
  return
 }
 const me=admState.me||{},role=ADM_ROLE[admState.role]||admState.role||''
 if(!Array.isArray(admState.openGroups))admState.openGroups=[admState.g]
 dock.innerHTML='<div class="admSideHead"><span class="admSideLogo">'+(typeof brand!=='undefined'?brand.replace(/starGrad/g,'starGradAdm'):icon('sparkles'))+'</span><div><b>星绒社区</b><small>ADMIN CONSOLE</small></div></div>'
   +admState.groups.map((x,i)=>{
   const subs=admSideSubs(x),active=i===admState.g?admSideActive(x):'',open=admSideIsOpen(i)
   return '<div class="admNavGroup'+(i===admState.g?' current':'')+(open?' open':'')+'" data-adm-group="'+i+'">'
    +'<button type="button" class="admNavL1'+(i===admState.g?' on':'')+'" data-go="xadm:grp'+i+'" aria-expanded="'+(open?'true':'false')+'">'+icon(x.ic||ADM_ICON[x.t]||'grid')+'<span>'+esc(x.t)+'</span>'+(subs.length?icon('chevronDown'):'').replace('<svg','<svg class="admNavChev"')+'</button>'
    +(subs.length?'<div class="admNavSub"'+(!open?' hidden':'')+'>'+subs.map(s=>'<button type="button" class="admNavSubBtn'+(s.go===active?' on':'')+'" data-go="xadm:side" data-side-target="'+esc(s.go)+'"><span>'+esc(s.t)+'</span>'+(s.count?'<b class="admTabCount admSideCount" data-adm-count="'+esc(s.count)+'"></b>':'')+'</button>').join('')+'</div>':'')
    +'</div>'
  }).join('')
  +'<div class="admSideFoot"><div><b>'+esc(me.nickname||me.username||'管理员')+'</b><small>'+esc(role)+'</small></div><button type="button" class="admSideLogout" data-go="logout" aria-label="退出登录" title="退出登录">'+icon('logout')+'</button></div>'
 dock.style.setProperty('--index',admState.g)
 dock.style.setProperty('--n',admState.groups.length||5)
 if(admState.hallLoaded&&typeof admHallModules==='function'&&typeof admHallModuleRows==='function'){
  const me=admState.me||{},mods=admHallModules()
  dock.querySelectorAll('[data-adm-count]').forEach(el=>{
   const k=el.dataset.admCount,m=mods.find(x=>x.key===k)
   if(!m){el.textContent='';el.hidden=true;return}
   const n=admHallModuleRows(m,me).filter(x=>x.st.tone==='red').length
   el.textContent=n?String(n):'';el.hidden=!n
  })
 }
}
function admRoleName(role){if(role==='ADMIN'&&admPc())return '超级管理员';return ADM_ROLE[role]||role||'管理员'}
function admWeekStart(){const d=new Date(),w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);d.setHours(0,0,0,0);return d.getTime()}
function admArr(d){
 if(Array.isArray(d))return d
 if(d&&typeof d==='object')for(const k of ['items','list','content','records','results'])if(Array.isArray(d[k]))return d[k]
 return []
}
function admDateLabel(){const d=new Date();return d.getFullYear()+'年'+(d.getMonth()+1)+'月'+d.getDate()+'日星期'+['日','一','二','三','四','五','六'][d.getDay()]}
function admCountAt(arr,fields,since){if(!Array.isArray(arr))return null;let n=0;for(const x of arr){if(!x)continue;for(const f of fields){if(!x[f])continue;const t=new Date(x[f]).getTime();if(!isNaN(t)&&t>=since){n++;break}}}return n}
function admPendingStatus(s){return !['APPROVED','REJECTED','RESOLVED','CLOSED','CANCELLED','EXPIRED','DONE','COMPLETED'].includes(String(s||'').toUpperCase())}
function admDeepHref(group,side){return '/admin?g='+encodeURIComponent(group)+(side?'&to='+encodeURIComponent(side):'')}
function admApplyDeepLink(){
 if(!location.search||admState.deepKey===location.search)return
 admState.deepKey=location.search
 const p=new URLSearchParams(location.search),m=p.get('m')||p.get('module')
 const map={
  todo:['审核','todo','all'],reports:['审核','todo','report-open'],tasks:['审核','review','task-claim'],
  appeals:['审核','appeal','pending'],approvals:['审核','review','approval-mine'],memorials:['审核','memorial','mine'],
  audit:['审核','review','history-four'],users:['用户',null,null],rules:['规则',null,null],ops:['运维',null,null]
 }
 const hit=m&&map[m]
 if(hit){
  const gi=admState.groups.findIndex(x=>x.t===hit[0]);if(gi<0)return
  admState.g=gi;admState.openGroups=[gi];admState.cur=null
  if(hit[1]){admState.hallModule=hit[1];admState.hallSub=hit[2]||'all';admState.hallLoaded=false}
  if(m==='users')admState.pendingSide='ut-trace'
  if(m==='rules')admState.pendingSide='rule-sec-policy'
  if(m==='ops')admState.pendingSide='ops-hk-dead'
  return
 }
 const grp=p.get('g'),to=p.get('to'),gi=grp?admState.groups.findIndex(x=>x.t===grp):-1
 if(gi>=0){
  admState.g=gi;admState.openGroups=[gi];admState.cur=null
  if(to){admState.pendingSide=to;if(to.startsWith('hk-')){admState.hallModule=to.slice(3);admState.hallLoaded=false}}
  if(p.get('hs')){admState.hallSub=p.get('hs');admState.hallLoaded=false}
 }
}
function admStatsHTML(v){
 if(!v||typeof v!=='object')return ''
 const cards=[['活跃用户',v.totalActiveUsers,'user','gray'],['24 小时新增',v.newUsersLast24h,'plus','green'],['已发布作品',v.totalPublishedArtworks,'image','gray'],['24 小时新作',v.newArtworksLast24h,'sparkles','green'],['待审核任务',v.pendingModerationTasks,'ticket','red'],['未处理举报',v.openReports,'flag','red'],['生效处罚',v.activePenalties,'gavel','purple'],['有效媒体',v.totalActiveMediaCount,'grid','gray']]
 return '<div class="admStats">'+cards.map(([t,n,ic,tone])=>'<div class="admStat '+admToneClass(tone)+'"><span class="admStatIcon">'+icon(ic)+'</span><small>'+esc(t)+'</small><b>'+esc(n??'—')+'</b></div>').join('')+'</div>'
}
/* ---------- 管理台主题 / 顶部账号菜单 ---------- */
const ADM_THEME_KEY='naling_admin_theme'
const ADM_THEME_PRESETS=[['#f06a15','星绒橙（默认）'],['#1677ff','拂晓蓝'],['#f5222d','薄暮红'],['#fa541c','火山橙'],['#faad14','日暮黄'],['#d4b106','柠檬黄'],['#52c41a','极光绿'],['#13c2c2','明青'],['#2f54eb','极客蓝'],['#722ed1','酱紫'],['#eb2f96','法式洋红']]
function admThemeGet(){const t={mode:'light',accent:'#f06a15',compact:false,tabs:true};try{const v=JSON.parse(localStorage.getItem(ADM_THEME_KEY)||'{}');if(['light','dark','system'].includes(v.mode))t.mode=v.mode;if(/^#[0-9a-f]{6}$/i.test(v.accent||''))t.accent=v.accent.toLowerCase();t.compact=!!v.compact;t.tabs=v.tabs!==false}catch(e){}return t}
function admThemeApply(){const t=admThemeGet(),mode=t.mode==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t.mode;const root=document.documentElement;root.dataset.admTheme=mode;root.dataset.admThemeMode=t.mode;root.dataset.admCompact=t.compact?'1':'0';root.dataset.admNoTabs=t.tabs?'0':'1';root.style.setProperty('--adm-accent',t.accent);root.style.setProperty('--adm-primary',t.accent);return {t,mode}}
function admThemeSet(patch){const t=Object.assign(admThemeGet(),patch);try{localStorage.setItem(ADM_THEME_KEY,JSON.stringify(t))}catch(e){}admThemeApply();admThemeRender();if(typeof admPaintChrome==='function')admPaintChrome();if(typeof admTabBarRefresh==='function'&&$('#admTabStrip'))admTabBarRefresh()}
function admThemeClose(){const m=$('#admThemeMask');if(m)m.classList.remove('on')}
function admThemeRender(){
 const m=$('#admThemeMask');if(!m)return
 const {t,mode}=admThemeApply(),modes=[['light','浅色','sun'],['dark','深色','moon'],['system','跟随系统','monitor']]
 m.innerHTML='<div class="admThemeDrawer" role="dialog" aria-label="主题设置" aria-modal="true">'
 +'<div class="admThemeHead"><b>'+icon('palette')+'主题设置</b><button type="button" class="admThemeClose" data-adm-theme-close aria-label="关闭">'+icon('close')+'</button></div>'
 +'<div class="admThemeBody">'
 +'<section><h3>主题模式</h3><div class="admSeg">'+modes.map(([k,v,ic])=>'<button type="button" class="'+(t.mode===k?'on':'')+'" data-adm-mode="'+k+'">'+icon(ic)+'<span>'+v+'</span></button>').join('')+'</div></section>'
 +'<section><h3>主题色</h3><div class="admSwatches">'+ADM_THEME_PRESETS.map(([hex,name])=>'<button type="button" class="admSwatch'+(t.accent===hex.toLowerCase()?' on':'')+'" style="background:'+hex+'" data-adm-accent="'+hex+'" title="'+esc(name)+'" aria-label="'+esc(name)+'">'+(t.accent===hex.toLowerCase()?icon('check'):'')+'</button>').join('')+'</div>'
 +'<label class="admCustomColor"><span>自定义颜色</span><input type="color" id="admAccentCustom" value="'+esc(t.accent)+'"><code>'+esc(String(t.accent).toUpperCase())+'</code></label></section>'
 +'<section><h3>显示</h3><div class="admThemeToggles"><label><span><b>紧凑模式</b><small>缩小控件与间距，同屏显示更多内容</small></span><button type="button" class="admSwitch'+(t.compact?' on':'')+'" data-adm-toggle="compact" aria-pressed="'+(t.compact?'true':'false')+'"><i></i></button></label>'
 +'<label><span><b>显示标签页</b><small>顶部显示浏览器式多页面标签</small></span><button type="button" class="admSwitch'+(t.tabs?' on':'')+'" data-adm-toggle="tabs" aria-pressed="'+(t.tabs?'true':'false')+'"><i></i></button></label></div></section>'
 +'<p class="admThemeTip">当前：'+esc(t.mode==='system'?(mode==='dark'?'跟随系统 · 深色':'跟随系统 · 浅色'):(mode==='dark'?'深色':'浅色'))+'。修改立即生效，自动保存在此浏览器。</p>'
 +'<button type="button" class="admThemeReset" data-adm-theme-reset>恢复默认</button>'
 +'</div></div>'
 m.querySelectorAll('[data-adm-mode]').forEach(b=>b.onclick=()=>admThemeSet({mode:b.dataset.admMode}))
 m.querySelectorAll('[data-adm-accent]').forEach(b=>b.onclick=()=>admThemeSet({accent:b.dataset.admAccent}))
 m.querySelectorAll('[data-adm-toggle]').forEach(b=>b.onclick=()=>admThemeSet({[b.dataset.admToggle]:!(admThemeGet()[b.dataset.admToggle])}))
 const ci=$('#admAccentCustom');if(ci)ci.oninput=()=>admThemeSet({accent:ci.value})
 const rs=m.querySelector('[data-adm-theme-reset]');if(rs)rs.onclick=()=>admThemeSet({mode:'light',accent:'#f06a15',compact:false,tabs:true})
 const cl=m.querySelector('[data-adm-theme-close]');if(cl)cl.onclick=admThemeClose
 m.onclick=e=>{if(e.target===m)admThemeClose()}
}
function admThemeOpen(){let m=$('#admThemeMask');if(!m){m=document.createElement('div');m.id='admThemeMask';m.className='admThemeMask';document.body.appendChild(m)}m.classList.add('on');admThemeRender();setTimeout(()=>{const b=m.querySelector('.admThemeClose');if(b)b.focus()},30)}
try{admThemeApply();const mq=matchMedia('(prefers-color-scheme: dark)');if(mq.addEventListener)mq.addEventListener('change',()=>{if(admThemeGet().mode==='system')admThemeApply()})}catch(e){}
function admCloseUserDrop(){const d=$('#admUserDrop');if(d)d.hidden=true;const b=$('#admUserBtn');if(b)b.setAttribute('aria-expanded','false')}
function admToggleUserDrop(){const d=$('#admUserDrop');if(!d)return;const on=d.hidden;d.hidden=!on;const b=$('#admUserBtn');if(b)b.setAttribute('aria-expanded',on?'true':'false')}
async function admTopAvatarHydrate(){
 const me=admState.me||{};if(!me.avatarMediaId)return
 let src='';try{const u=await admMediaUrl(me.avatarMediaId);src=u&&(u.thumbUrl||u.displayUrl)||''}catch(e){}
 if(!src)return
 document.querySelectorAll('.js-admAva').forEach(el=>{if(el.isConnected)el.innerHTML='<img alt="" src="'+esc(src)+'">'})
}
function admRefreshTopUser(){
 const me=admState.me||{},roleLabel=admRoleName(admState.role),nick=me.nickname||me.username||'管理员',initial=Array.from(nick)[0]||'管'
 const dn=$('#admDropName');if(dn)dn.textContent=nick
 const ds=$('#admDropSub');if(ds)ds.textContent=roleLabel+(me.username?' · '+me.username:'')
 const un=$('#admUserName');if(un)un.innerHTML='<b>'+esc(nick)+'</b><small>'+esc(roleLabel)+'</small>'
 document.querySelectorAll('.admTopAva').forEach(el=>{if(!el.querySelector('img'))el.textContent=initial})
 const sf=$('.admSideFoot b');if(sf)sf.textContent=nick
 admTopAvatarHydrate()
}
async function admProfileOpen(){
 admCloseUserDrop()
 try{const p=await api('users/me');if(p)admState.me=p}catch(e){}
 const me=admState.me||{},nick=me.nickname||'',initial=(nick||admRoleName(admState.role)||'管').slice(0,1)
 dlg.classList.remove('admProfileDlg');modal('个人中心','<form id="admProfileForm" class="admProfileForm">'
 +'<div class="admPfTop"><span class="admPfAva" id="admPfAva">'+esc(initial)+'</span><label class="admPfPick">更换头像<input type="file" name="avatar" accept="image/png,image/jpeg,image/webp"></label></div>'
 +'<label>显示名称<input name="nickname" maxlength="64" required value="'+esc(nick)+'" placeholder="输入你的名字"></label>'
 +'<label>登录账号<input value="'+esc(me.username||'')+'" disabled></label>'
 +'<button class="primary" type="submit">保存修改</button></form>');dlg.classList.add('admProfileDlg')
 if(me.avatarMediaId)admMediaUrl(me.avatarMediaId).then(u=>{const a=$('#admPfAva'),src=u&&(u.thumbUrl||u.displayUrl);if(a&&src&&a.isConnected&&$('#admProfileForm'))a.innerHTML='<img alt="" src="'+esc(src)+'">'}).catch(()=>{})
}
document.addEventListener('change',e=>{
 const inp=e.target.closest&&e.target.closest('#admProfileForm input[name="avatar"]');if(!inp||!inp.files||!inp.files[0])return
 const a=$('#admPfAva');if(a){a.innerHTML='<img alt="" src="'+esc(URL.createObjectURL(inp.files[0]))+'">'}
})
document.addEventListener('submit',async e=>{
 const f=e.target.closest&&e.target.closest('#admProfileForm');if(!f)return
 e.preventDefault();const err=dlg.querySelector('.error'),sb=f.querySelector('button[type="submit"]')
 try{
  if(sb)sb.disabled=true;if(err){err.textContent='';err.dataset.tone=''}
  const nickname=String(f.elements.nickname.value||'').trim();if(!nickname)throw Error('请输入显示名称')
  const body={nickname},file=f.elements.avatar&&f.elements.avatar.files&&f.elements.avatar.files[0]
  if(file){const m=await uploadMedia(file),id=m&&(m.id??m.mediaId??(m.media&&m.media.id));if(id==null)throw Error('头像上传失败，请重试');body.avatarMediaId=String(id)}
  const p=await api('users/me','put',body)
  admState.me=Object.assign({},admState.me,p||{},body)
  if(user){user.nickname=nickname;try{sessionStorage.setItem('session',JSON.stringify(user));localStorage.setItem('session',JSON.stringify(user))}catch(ex){}}
  dlg.close();admRefreshTopUser();notice('个人资料已更新',1)
 }catch(ex){if(err){err.dataset.tone='';err.textContent=ex.message||'保存失败'}else notice(ex.message||'保存失败')}
 finally{if(sb)sb.disabled=false}
})
const ADM_HOME_TABS={todo:['审核','hk-todo','待办','grid'],reports:['审核','hk-todo','待办','flag'],tasks:['审核','hk-review','审核管理','ticket'],appeals:['审核','hk-appeal','申诉管理','scale'],approvals:['审核','hk-review','审核管理','eyeCheck'],memorials:['审核','hk-memorial','纪念账号','flower'],users:['用户','ut-trace','用户溯源','user'],rules:['规则','rule-sec-policy','公告与规范','book'],ops:['运维','ops-hk-dead','死信队列','settings']}
function admTabOpenAttrs(key,fallbackIcon){
 const c=ADM_HOME_TABS[key];if(!c)return ''
 const gi=admState.groups.findIndex(x=>x.t===c[0]);if(gi<0)return ''
 return ' data-go="xadm:tabopen" data-tab-group="'+gi+'" data-tab-target="'+esc(c[1])+'" data-tab-title="'+esc(c[2])+'" data-tab-icon="'+esc(c[3]||fallbackIcon||'grid')+'"'
}
function admHomeMini(key,ic,label,val,sub){
 return '<button type="button" class="admHomeMini"'+admTabOpenAttrs(key,ic)+'><span class="admHomeMiniIcon">'+icon(ic)+'</span><span class="admHomeMiniBody"><small>'+esc(label)+'</small><b>'+esc(val==null?'—':val)+'</b>'+(sub?'<em>'+esc(sub)+'</em>':'')+'</span></button>'
}
async function admOverview(){
 const box=$('#admStats');if(!box)return
 if(!admPc()){
  try{const v=await api('admin/analytics/overview');if(!box.isConnected)return;box.innerHTML='<div class="admSecTitle"><b>数据概览</b></div>'+admStatsHTML(v)}catch(e){if(box.isConnected)box.innerHTML=''}
  return
 }
 box.innerHTML='<div class="admHomeState">'+icon('refreshCw')+'正在加载概览…</div>'
 try{
  const [ov,repOpen,repResolved,repDismissed,taskPending,taskApproved,taskRejected,appPending,appApproved,appRejected,apr,mem,ann]=await Promise.all([
   api('admin/analytics/overview'),
   api('admin/reports?status=OPEN').catch(()=>null),api('admin/reports?status=RESOLVED').catch(()=>null),api('admin/reports?status=DISMISSED').catch(()=>null),
   api('admin/moderation/tasks?status=PENDING').catch(()=>null),api('admin/moderation/tasks?status=APPROVED').catch(()=>null),api('admin/moderation/tasks?status=REJECTED').catch(()=>null),
   api('admin/appeals/content?status=PENDING').catch(()=>null),api('admin/appeals/content?status=APPROVED').catch(()=>null),api('admin/appeals/content?status=REJECTED').catch(()=>null),
   api('admin/approvals/pending').catch(()=>null),api('admin/memorials/requests').catch(()=>null),api('announcements?limit=5').catch(()=>null)
  ])
  if(!box.isConnected)return
  const reports=(repOpen||repResolved||repDismissed)?admArr(repOpen).concat(admArr(repResolved),admArr(repDismissed)):null
  const tasks=(taskPending||taskApproved||taskRejected)?admArr(taskPending).concat(admArr(taskApproved),admArr(taskRejected)):null
  const appeals=(appPending||appApproved||appRejected)?admArr(appPending).concat(admArr(appApproved),admArr(appRejected)):null
  const approvals=apr?admArr(apr):null,memorials=mem?admArr(mem):null
  const since=admWeekStart()
  const weekReports=admCountAt(reports,['handledAt'],since),weekTasks=admCountAt(tasks,['reviewedAt'],since),weekAppeals=appeals?admCountAt(appeals.filter(x=>admPendingStatus(x&&x.status)),['reviewedAt','resolvedAt','updatedAt'],since):null
  const weekTotal=(weekReports==null&&weekTasks==null&&weekAppeals==null)?null:(weekReports||0)+(weekTasks||0)+(weekAppeals||0)
  const openReports=reports?reports.filter(x=>/OPEN|PENDING/i.test(String(x&&x.status||''))).length:(ov&&typeof ov.openReports==='number'?ov.openReports:null)
  const pendingTasks=tasks?tasks.filter(x=>/PENDING|CLAIMED|IN_REVIEW/i.test(String(x&&x.status||''))).length:(ov&&typeof ov.pendingModerationTasks==='number'?ov.pendingModerationTasks:null)
  const pendingAppeals=appeals?appeals.filter(x=>admPendingStatus(x&&x.status)).length:null
  const pendingApprovals=approvals?approvals.length:null
  const pendingMemorials=memorials?memorials.filter(x=>/PENDING|WAITING/i.test(String(x&&x.status||'PENDING'))).length:null
  const roleLabel=admRoleName(admState.role),me=admState.me||{},initial=roleLabel.slice(0,1)
  const hero='<section class="admHomeHero"><div class="admHomeHeroMain"><span class="admTopAva admHomeAva js-admAva" id="admHeroAva">'+esc(initial)+'</span><div><h2>'+admGreet()+'，'+esc(roleLabel)+'</h2><p>'+esc(admDateLabel())+' · '+esc(me.username||me.nickname||'')+'</p></div></div></section>'
  const weekly='<div class="admHomeMiniGrid">'
   +admHomeMini('todo','grid','本周已处理',weekTotal,weekTotal==null?'':'举报、审核、申诉')
   +admHomeMini('reports','flag','本周已处理举报',weekReports,openReports==null?'':'待处理 '+openReports+' 条')
   +admHomeMini('tasks','ticket','本周已审核工单',weekTasks,pendingTasks==null?'':'待审核 '+pendingTasks+' 条')
   +admHomeMini('appeals','scale','本周已复核申诉',weekAppeals,pendingAppeals==null?'':'待复核 '+pendingAppeals+' 条')
   +'</div>'
  const todos=[['待处理举报',openReports,'reports','flag'],['待审核工单',pendingTasks,'tasks','ticket'],['待复核申诉',pendingAppeals,'appeals','scale'],['待我审批',pendingApprovals,'approvals','eyeCheck'],['纪念账号申请',pendingMemorials,'memorials','flower']]
  const todoHTML='<section class="admHomePanel"><div class="admHomePanelHead"><b>待处理事项</b><button type="button" class="admHomeLink"'+admTabOpenAttrs('todo','grid')+'>全部</button></div>'
   +todos.map(([t,n,m,ic])=>'<button type="button" class="admTodoRow"'+admTabOpenAttrs(m,ic)+'><span class="admTodoIcon">'+icon(ic)+'</span><span class="admTodoName">'+esc(t)+'</span><em'+(n===0?' class="zero"':'')+'>'+esc(n==null?'—':n)+'</em>'+icon('chevronRight')+'</button>').join('')+'</section>'
  const annList=admArr(ann),noticeHTML='<section class="admHomePanel"><div class="admHomePanelHead"><b>通知公告</b><button type="button" class="admHomeLink"'+admTabOpenAttrs('rules','book')+'>全部</button></div>'
   +(annList.length?annList.slice(0,4).map(a=>{const title=a.title||a.name||a.subject||'公告';const meta=[a.category,a.publishedAt||a.createdAt].filter(Boolean).map((x,i)=>i===1?admTime(x):x).join(' · ');return '<div class="admNoticeRow"><b>'+esc(title)+'</b>'+(meta?'<small>'+esc(meta)+'</small>':'')+'</div>'}).join(''):'<div class="admHomeEmpty">暂无公告</div>')+'</section>'
  const qi=t=>admState.groups.findIndex(x=>x.t===t)
  const quick=[['审核','shieldCheck','审核待办、工单与申诉','审核','hk-todo'],['用户','user','用户溯源、处罚与审计留痕','用户','ut-trace'],['规则','book','公告、敏感词与系统配置','规则','rule-sec-policy'],['运维','settings','死信、邮件、短信与 Webhook','运维','ops-hk-dead']].filter(x=>qi(x[3])>=0)
  const shortcutTitle={ 'hk-todo':'待办','ut-trace':'用户溯源','rule-sec-policy':'公告与规范','ops-hk-dead':'死信队列' }
  const shortcuts=quick.length?'<div class="admSecTitle"><b>快捷入口</b></div><div class="admShortcutGrid">'+quick.map(([t,ic,d,grp,side])=>'<button type="button" class="admShortcutCard" data-go="xadm:tabopen" data-tab-group="'+qi(grp)+'" data-tab-target="'+esc(side)+'" data-tab-title="'+esc(shortcutTitle[side]||t)+'" data-tab-icon="'+ic+'">'+'<span class="admShortcutIcon">'+icon(ic)+'</span><span class="admShortcutTxt"><b>'+esc(t)+'</b><small>'+esc(d)+'</small></span>'+icon('chevronRight')+'</button>').join('')+'</div>':''
  box.innerHTML=hero+'<div class="admSecTitle"><b>本周处理</b></div>'+weekly+'<div class="admHomeGrid">'+todoHTML+'<div>'+noticeHTML+'</div></div>'+'<div class="admSecTitle"><b>数据概览</b></div>'+admStatsHTML(ov)+shortcuts
 }catch(e){if(box.isConnected)box.innerHTML='<div class="admHomeState admHomeErr">'+icon('alert')+esc(e.message||'概览加载失败')+btn('xadm:reload','重新加载','link')+'</div>'}
}
function admBarHTML(me,role,groupName){
 const roleLabel=admRoleName(role),nick=me.nickname||me.username||'管理员',initial=Array.from(nick)[0]||'管',dark=document.documentElement.dataset.admTheme==='dark'
 return '<div class="admBar"><div class="admBarL">'+btn('xadm:home',icon('arrowLeft'),'round')+'<div><h1>管理台<span class="admCrumb">/ '+esc(groupName||'')+'</span></h1><small>星绒社区 · 运营管理后台</small></div></div>'
 +'<div class="admBarR">'+btn('xadm:help',icon('help'),'round'+(admState.helpOpen?' on':''),'颜色说明与双人审批规则')
 +'<button type="button" class="round admThemeBtn" data-go="xadm:theme" data-dark="'+(dark?'1':'0')+'" aria-label="主题设置" title="主题设置">'+icon(dark?'moon':'sun')+'</button>'
 +'<div class="admUserMenu"><button type="button" class="admUserBtn" id="admUserBtn" data-go="xadm:meMenu" aria-haspopup="menu" aria-expanded="false"><span class="admTopAva js-admAva" id="admTopAva">'+esc(initial)+'</span><span class="admUserName" id="admUserName"><b>'+esc(nick)+'</b><small>'+esc(roleLabel)+'</small></span>'+icon('chevronDown')+'</button>'
 +'<div class="admUserDrop" id="admUserDrop" role="menu" hidden>'
 +'<div class="admDropHead"><span class="admTopAva js-admAva" id="admDropAva">'+esc(initial)+'</span><div><b id="admDropName">'+esc(nick)+'</b><small id="admDropSub">'+esc(roleLabel+(me.username?' · '+me.username:''))+'</small></div></div>'
 +'<button type="button" role="menuitem" data-go="xadm:profile">'+icon('user')+'<span>个人中心</span></button>'
 +'<button type="button" role="menuitem" data-go="xadm:profileAvatar">'+icon('camera')+'<span>修改头像</span></button>'
 +'<button type="button" role="menuitem" data-go="xadm:profileName">'+icon('edit')+'<span>修改名字</span></button>'
 +'<button type="button" role="menuitem" data-go="xadm:theme">'+icon('palette')+'<span>主题设置</span></button>'
 +'<button type="button" role="menuitem" class="danger" data-go="logout">'+icon('logout')+'<span>退出登录</span></button>'
 +'</div></div></div></div>'
 +'<div class="admHelp'+(admState.helpOpen?' on':'')+'" id="admHelp">'
 +'<b>颜色与双人审批说明</b>'
 +'<span><i class="dot red"></i>红色：待审核 / 需要现在处理</span>'
 +'<span><i class="dot yellow"></i>黄色：等待另一位管理员（不能自审）</span>'
 +'<span><i class="dot green"></i>绿色：已通过 / 已生效</span>'
 +'<span><i class="dot purple"></i>紫色：已驳回 / 已拒绝</span>'
 +'<span><i class="dot gray"></i>灰色：已过期 / 已撤回 / 已解除</span>'
 +'<small>双人审批：发起人不能审批自己提交的申请，必须由另一位管理员处理；审核记录会保留后端审计日志时间戳。</small>'
 +'</div>'
}
function admMobileBarHTML(me,role){
 return '<div class="admBar"><div class="admBarL">'+btn('xadm:home',icon('arrowLeft'),'round')+'<div><h1>管理台</h1><small>'+esc(me.nickname||me.username||'')+' · '+esc(ADM_ROLE[role]||role)+'</small></div></div>'
 +'<div class="admBarR">'+btn('xadm:help',icon('help'),'round'+(admState.helpOpen?' on':''),'颜色说明与双人审批规则')+btn('meMenu',icon('settings'),'round')+'</div></div>'
 +'<div class="admHelp'+(admState.helpOpen?' on':'')+'" id="admHelp">'
 +'<b>颜色与双人审批说明</b>'
 +'<span><i class="dot red"></i>红色：待审核 / 需要现在处理</span>'
 +'<span><i class="dot yellow"></i>黄色：等待另一位管理员（不能自审）</span>'
 +'<span><i class="dot green"></i>绿色：已通过 / 已生效</span>'
 +'<span><i class="dot purple"></i>紫色：已驳回 / 已拒绝</span>'
 +'<span><i class="dot gray"></i>灰色：已过期 / 已撤回 / 已解除</span>'
 +'<small>双人审批：发起人不能审批自己提交的申请，必须由另一位管理员处理；审核记录会保留后端审计日志时间戳。</small>'
 +'</div>'
}
function admConsoleMobile(){
 clearTimeout(admJump)
 if(!admState.role){adminPage();return}
 const role=admState.role,me=admState.me||{}
 admState.groups=ADM_GROUPS.filter(g=>(g.roles||(g.t==='审核'?['ADMIN','MODERATOR']:['ADMIN'])).includes(role))
 admApplyDeepLink()
 if(admState.g>=admState.groups.length)admState.g=0
 const g=admState.groups[admState.g]
 admState.home=g.t==='概览'
 document.body.classList.add('admRoute')
 $('#content').className='subPage admPage admConsole'
 let body=''
 if(g.t==='概览')body='<div id="admStats"></div>'
 else if(g.t==='审核')body=admHallShellHTML()
 else if(g.t==='用户')body=admUserShellHTML()
 else if(g.t==='EHR'||g.t==='管理')body=admMgrShellHTML()
 else if(g.t==='规则')body=admRuleShellHTML()
 else if(g.t==='运维')body=admOpsShellHTML()
 else body='<div class="admSecTitle"><b>'+esc(g.t)+'</b><small>'+g.items.length+' 项功能</small></div><div class="admGrid">'+g.items.map((it,i)=>btn('xadm:item'+i,icon(it.ic||'grid')+'<span><b>'+esc(it.t)+'</b><small>'+esc(it.d||(it.m==='get'?'查看列表':'提交操作'))+'</small></span>','admItem')).join('')+'</div><div id="admResult" class="admResult" role="region" aria-live="polite"></div>'
 $('#content').innerHTML=admMobileBarHTML(me,role)+body
 admDock();window.scrollTo(0,0)
 if(g.t==='概览')admOverview()
 if(g.t==='审核')admHallLoad()
 if(g.t==='用户')admUserInit()
 if(g.t==='EHR'||g.t==='管理')admMgrInit()
 if(g.t==='规则')admRuleInit()
 if(g.t==='运维')admOpsInit()
 if(admState.pendingSide){
  const side=admState.pendingSide;admState.pendingSide=''
  if(g.t!=='审核')setTimeout(()=>{if(location.pathname==='/admin'){admSideRun(side);admDock()}},80)
 }
 if(admState.cur&&admState.cur.g===admState.g&&g.t!=='审核'&&g.t!=='用户'&&g.t!=='EHR'&&g.t!=='管理'&&g.t!=='规则'&&g.t!=='运维')admRun(admState.cur.p,admState.cur.t)
}
function admConsole(){
 if(!admPc())return admConsoleMobile()
 clearTimeout(admJump)
 const role=admState.role,me=admState.me||{}
 admTabsInit()
 admState.groups=ADM_GROUPS.filter(g=>(g.roles||(g.t==='审核'?['ADMIN','MODERATOR']:['ADMIN'])).includes(role))
 admApplyDeepLink()
 if(admState.activeTab==='home'&&admState.g===0)admState.home=true
 else if(admState.activeTab==='home')admState.home=false
 if(admState.g>=admState.groups.length)admState.g=0
 const g=admState.groups[admState.g]
 admState.home=g.t==='概览'
 document.body.classList.add('admRoute')
 $('#content').className='subPage admPage admConsole'
 let body=''
 if(g.t==='概览')body='<div id="admStats"></div>'
 else if(g.t==='审核')body=admHallShellHTML()
 else if(g.t==='用户')body=admUserShellHTML()
 else if(g.t==='EHR'||g.t==='管理')body=admMgrShellHTML()
 else if(g.t==='规则')body=admRuleShellHTML()
 else if(g.t==='运维')body=admOpsShellHTML()
 else body='<div class="admSecTitle"><b>'+esc(g.t)+'</b><small>'+g.items.length+' 项功能</small></div><div class="admGrid">'+g.items.map((it,i)=>btn('xadm:item'+i,icon(it.ic||'grid')+'<span><b>'+esc(it.t)+'</b><small>'+esc(it.d||(it.m==='get'?'查看列表':'提交操作'))+'</small></span>','admItem')).join('')+'</div><div id="admResult" class="admResult" role="region" aria-live="polite"></div>'
 $('#content').innerHTML=admTabStripHTML()+admBarHTML(me,role,g.t)+body
 admDock();admTopAvatarHydrate();admPaintChrome();window.scrollTo(0,0)
 if(g.t==='概览')admOverview()
 if(g.t==='审核')admHallLoad()
 if(g.t==='用户')admUserInit()
 if(g.t==='EHR'||g.t==='管理')admMgrInit()
 if(g.t==='规则')admRuleInit()
 if(g.t==='运维')admOpsInit()
 if(admState.pendingSide){
  const side=admState.pendingSide;admState.pendingSide=''
  if(g.t!=='审核')setTimeout(()=>{if(location.pathname==='/admin'){admSideRun(side);admDock()}},80)
 }
 if(admState.cur&&admState.cur.g===admState.g&&g.t!=='审核'&&g.t!=='用户'&&g.t!=='EHR'&&g.t!=='管理'&&g.t!=='规则'&&g.t!=='运维')admRun(admState.cur.p,admState.cur.t)
}
/* ---------- 审核大厅 ---------- */
const ADM_HALL_MODULES=[
 {key:'todo',t:'待办',ic:'grid',adminOnly:false,subs:[['all','全部待办'],['mine','待我处理'],['wait','等待他人'],['report-open','待处理举报'],['report-done','我已处理举报'],['report-rejected','已驳回举报'],['report-all','全部举报']]},
 {key:'review',t:'审核管理',ic:'shieldCheck',adminOnly:false,subs:[['task-claim','待领取任务'],['task-mine','我领取的待审核'],['task-approved','任务已通过'],['task-rejected','任务已驳回'],['approval-mine','四眼待我审批','admin'],['approval-wait','四眼等待他人','admin'],['approval-approved','四眼已通过','admin'],['approval-rejected','四眼已驳回','admin'],['approval-expired','四眼已过期','admin'],['history-four','四眼审批留痕','admin'],['history-memorial','纪念账号留痕','admin'],['all','全部审核记录']]},
 {key:'memorial',t:'纪念账号',ic:'flower',adminOnly:true,subs:[['mine','待我审批'],['wait','等待他人'],['approved','已通过'],['rejected','已驳回'],['closed','已撤回/过期'],['all','全部申请']]},
 {key:'appeal',t:'申诉管理',ic:'scale',adminOnly:false,subs:[['pending','待复核'],['mine','我已复核'],['approved','申诉通过'],['rejected','申诉驳回'],['all','全部申诉']]}
]
const ADM_OPS_MODULES=[
 {key:'dead',t:'死信队列',ic:'alert',subs:[
  {key:'dead',t:'死信事件',d:'查看 Outbox 死信事件队列',p:'admin/outbox/dead',m:'get'},
  {key:'retry',t:'事件重放',d:'选择死信事件重新投递',p:'admin/outbox/{id}/retry',m:'post'}]},
 {key:'mail',t:'邮件中心',ic:'mail',subs:[
  {key:'mailCfg',t:'邮件配置',d:'查看当前动态 SMTP 配置',p:'admin/mail/config',m:'get'},
  {key:'setMailCfg',t:'修改配置',d:'更新 SMTP 配置',p:'admin/mail/config',m:'put'},
  {key:'templates',t:'邮件模板',d:'查看邮件模板列表',p:'admin/mail/templates',m:'get'},
  {key:'testMail',t:'测试发信',d:'选择模板发送测试邮件',p:'admin/mail/test-send',m:'post'}]},
 {key:'sms',t:'短信通道',ic:'sms',subs:[
  {key:'sms',t:'通道状态',d:'查看短信服务商与生效通道',p:'admin/sms/providers',m:'get'},
  {key:'setSms',t:'切换通道',d:'切换生效短信通道与试运行模式',p:'admin/sms/active',m:'put'}]},
 {key:'webhook',t:'Webhook 集成',ic:'webhook',subs:[
  {key:'webhooks',t:'Webhook 列表',d:'查看已配置的 Webhook',p:'admin/webhooks',m:'get'},
  {key:'addHook',t:'新建 Webhook',d:'创建安全告警 Webhook',p:'admin/webhooks',m:'post'}]}
]
function admHallModules(){return ADM_HALL_MODULES.filter(m=>!m.adminOnly||admState.role==='ADMIN')}
function admSubsFor(mod){return (mod&&mod.subs||[]).filter(s=>s[2]!=='admin'||admState.role==='ADMIN')}
function admHallMod(){const mods=admHallModules();return mods.find(m=>m.key===admState.hallModule)||mods[0]||ADM_HALL_MODULES[0]}
function admHallShellHTML(){
 const mods=admHallModules()
 return '<div class="admHall">'
 +'<div class="admSticky" id="admSticky">'
 +'<div class="admTabsBar"><div class="admTabs" id="admHallTabs">'+mods.map(m=>btn('xadm:hk-'+m.key,icon(m.ic)+'<span>'+esc(m.t)+'</span><b class="admTabCount" data-adm-count="'+m.key+'"></b>','admTab')).join('')+'</div>'+btn('xadm:reloadHall',icon('refreshCw'),'round admRefresh','刷新')+'</div>'
 +'<div class="admFiltersWrap" id="admHallSubsWrap" data-adm-more><div class="admFilters" id="admHallSubs"></div><button type="button" class="admFoldBtn admFiltersMore" data-adm-more-btn hidden>展开</button></div>'
 +'</div>'
 +'<div id="admHallStats" class="admHallStats"></div>'
 +'<div id="admHallList" class="admHallList"><div class="empty">'+icon('refreshCw')+'正在加载审核工单…</div></div>'
 +'</div>'
}
function admHallSyncChrome(){
 const mod=admHallMod(),mods=admHallModules()
 const tabs=$('#admHallTabs')
 if(tabs)tabs.innerHTML=mods.map(m=>btn('xadm:hk-'+m.key,icon(m.ic)+'<span>'+esc(m.t)+'</span><b class="admTabCount" data-adm-count="'+m.key+'"></b>','admTab'+(m.key===mod.key?' on':''))).join('')
 const subs=$('#admHallSubs')
 const subList=admSubsFor(mod)
 if(subList.length&&!subList.some(s=>s[0]===admState.hallSub))admState.hallSub=subList[0][0]
 if(subs)subs.innerHTML=subList.map(([k,t])=>btn('xadm:hf-'+k,esc(t),'admFilter'+(k===admState.hallSub?' on':''))).join('')
 if(subs)admBindMore(subs.parentElement)
}
function admSetHallFilter(){admHallSyncChrome()}
function admReasonZh(x){
 const raw=String(x||'').replace(/^REPORT:/,'').trim();if(!raw)return '未填写原因'
 const map={HARASSMENT:'骚扰/辱骂',OTHER:'其他',SPAM:'垃圾广告',NSFW:'不适宜内容',ADULT:'成人内容',VIOLENCE:'暴力内容',SELF_HARM:'自残风险',ILLEGAL:'违法内容',HATE:'仇恨言论',IMPERSONATION:'冒充他人',SPOOF:'虚假信息',COPYRIGHT:'侵权内容',SCAM:'诈骗',DOXXING:'泄露隐私',MISINFORMATION:'虚假信息',ABUSE:'滥用举报',APPEAL:'内容申诉',CONTENT:'内容问题',HATE_SPEECH:'仇恨言论',SEXUAL:'色情内容',DRUGS:'违禁品',TERRORISM:'暴力极端',PRIVACY:'隐私问题'}
 return map[raw.toUpperCase()]||raw
}
function admTypeZh(t){
 const map={ARTWORK:'作品',FORUM_POST:'论坛帖子',FORUM_TOPIC:'论坛话题',TOPIC:'论坛话题',POST:'论坛帖子',COMMENT:'评论',USER:'用户',DM_MESSAGE:'私信',FURSONA:'设子档案',MEDIA:'媒体资源',FEATURE:'功能开关',CONFIG:'系统配置',ANNOUNCEMENT:'公告',GUIDELINE:'社区规范',PENALTY:'处罚',MEMORIAL:'纪念账号'}
 return map[String(t||'').toUpperCase()]||String(t||'审核对象')
}
function admKindMeta(kind){
 return ({report:{t:'用户举报',ic:'flag'},task:{t:'审核任务',ic:'ticket'},appeal:{t:'内容申诉',ic:'scale'},approval:{t:'四眼双人审批',ic:'eyeCheck'},memorial:{t:'纪念账号审批',ic:'flower'},history:{t:'审批留痕',ic:'clock'}})[kind]||{t:'审核工单',ic:'shield'}
}
async function admMediaUrl(id){
 if(!id)return null;if(admMediaCache.has(String(id)))return admMediaCache.get(String(id))
 try{const u=await api('/api/v1/media/'+id+'/urls');admMediaCache.set(String(id),u);return u}catch(e){admMediaCache.set(String(id),null);return null}
}
async function admUser(id,force){
 if(!id)return {id:'',name:'系统/匿名',username:'',initial:'系',avatar:'',role:''}
 const k=String(id);if(admUserCache.has(k)&&!force)return admUserCache.get(k)
 const out={id:k,name:'用户 #'+admShortId(id),username:'',initial:'用',avatar:'',role:'',exists:false,raw:null}
 try{
  const x=await api('/api/v1/admin/ops/users/'+encodeURIComponent(k)+'/360')
  out.exists=true;out.raw=x||null
  out.username=x.username||''
  out.role=x.role||'';out.status=x.status||'';out.emailMasked=x.emailMasked||'';out.lastLoginAt=x.lastLoginAt||'';out.activeSessionCount=x.activeSessionCount??'';out.createdAt=x.createdAt||''
  out.name=x.nickname||x.username||out.name
  if(out.username){
   try{
    const p=await api('/api/v1/users/'+encodeURIComponent(out.username)+'/profile')
    if(p){out.name=p.nickname||p.username||out.name;out.username=p.username||out.username;if(p.avatarMediaId){const u=await admMediaUrl(p.avatarMediaId);if(u)out.avatar=u.thumbUrl||u.displayUrl||''}}
   }catch(e){}
  }
  if(out.username&&out.initial==='用')out.initial=(out.name||out.username||'用').slice(0,1)
 }catch(e){out.error=e.message||String(e)}
 admUserCache.set(k,out);return out
}
function admAvaHTML(u){
 const initial=(u&&(u.initial||(u.name||'').slice(0,1)||(u.username||'').slice(0,1)))||'用'
 return '<span class="admAva">'+(u&&u.avatar?'<img src="'+esc(u.avatar)+'" alt="">':esc(initial))+'</span>'
}
function admUserLine(u){
 if(!u||!u.id)return '<span class="admUserLine"><b>系统/匿名</b></span>'
 return '<span class="admUserLine"><b>'+esc(u.name||'用户')+'</b>'+(u.username?'<small>@'+esc(u.username)+'</small>':'<small>#'+esc(admShortId(u.id))+'</small>')+'</span>'
}
async function admTargetInfo(targetType,targetId){
 const key=String(targetType||'')+':'+String(targetId||'')
 if(admTargetCache.has(key))return admTargetCache.get(key)
 const out={typeZh:admTypeZh(targetType),title:'',desc:'',thumb:'',authorId:'',icon:'ticket'}
 const tt=String(targetType||'').toUpperCase(),id=targetId
 try{
  if(tt==='ARTWORK'&&id){
   out.icon='image'
   const d=await api('/api/v1/artworks/'+id)
   const art=d.artwork||d
   out.title=art.title||'未命名作品';out.desc=art.description||'';out.authorId=art.authorUserId||''
   const mids=d.mediaIds||art.mediaIds||[]
   if(mids&&mids.length){const u=await admMediaUrl(mids[0]);if(u)out.thumb=u.thumbUrl||u.displayUrl||''}
  }else if((tt==='TOPIC'||tt==='FORUM_TOPIC')&&id){
   out.icon='forum'
   const d=await api('/api/v1/forum/topics/'+id)
   const t=d.topic||d
   out.title=t.title||'未命名话题';out.desc=t.content||t.contentMd||'';out.authorId=t.authorId||t.authorUserId||''
  }else if(tt==='USER'&&id){
   out.icon='user';const u=await admUser(id);out.authorId=id;out.title=u.name;out.desc=u.username?'@'+u.username:'用户 #'+admShortId(id)
  }else{
   out.title=out.typeZh+' #'+admShortId(id)
  }
 }catch(e){if(!out.title)out.title=out.typeZh+' #'+admShortId(id)}
 admTargetCache.set(key,out);return out
}
async function admEnrich(kind,x,me){
 const item={kind,raw:x,id:x.id,createdAt:x.createdAt||x.created_time||x.created_time||'',reviewedAt:x.reviewedAt||'',handledAt:x.handledAt||'',updatedAt:x.updatedAt||'',status:x.status||'',reason:x.reason||'',note:x.resolutionNote||x.reviewNote||x.note||'',targetType:x.targetType||x.target_type||'',targetId:x.targetId||x.target_id||'',reporterId:x.reporterId||x.reporter_user_id||'',actorId:x.reviewedBy||x.handledBy||x.reviewerId||x.claimedBy||x.requesterUserId||x.requestedBy||'',reviewerId:x.reviewedBy||x.reviewerId||x.requestedBy||'',requestedBy:x.requestedBy||'',handledBy:x.handledBy||'',claimedBy:x.claimedBy||'',direct:kind==='history'}
 if(kind==='history'){
  const details=(()=>{try{return typeof x.details==='string'?JSON.parse(x.details):(x.details||{})}catch(e){return {}}})()
  item.action=x.action||''
  item.targetType=x.targetType||'';item.targetId=x.targetId||''
  item.status=x.action||'';item.actorId=x.actorId||'';item.createdAt=x.createdAt||''
  item.reason=details.requestId?('审批单 #'+details.requestId):'';item.note=''
  return item
 }
 const target=await admTargetInfo(item.targetType,item.targetId)
 item.target=target
 const userIds=new Set()
 if(item.reporterId)userIds.add(String(item.reporterId))
 if(item.actorId)userIds.add(String(item.actorId))
 if(me&&me.userId)userIds.add(String(me.userId))
 if(target.authorId)userIds.add(String(target.authorId))
 if(kind==='approval'&&x.requestedBy)userIds.add(String(x.requestedBy))
 if(kind==='memorial'){item.requesterUserId=x.requesterUserId||'';item.requesterEmail=x.requesterEmail||'';item.relationship=x.relationship||'';item.requestType=x.requestType||'';item.memorialDate=x.memorialDate||'';item.epitaph=x.epitaph||'';item.approvalRequestId=x.approvalRequestId||'';if(x.requesterUserId)userIds.add(String(x.requesterUserId));if(x.targetUserId)userIds.add(String(x.targetUserId))}
 const users={};await Promise.all([...userIds].map(async id=>{users[String(id)]=await admUser(id)}))
 item.users=users
 if(target.authorId&&users[String(target.authorId)])item.targetUser=users[String(target.authorId)]
 if(kind==='memorial'&&users[String(x.targetUserId)])item.targetUser=users[String(x.targetUserId)]
 if(kind==='approval'&&users[String(x.requestedBy)])item.requester=users[String(x.requestedBy)]
 if(kind==='memorial'&&users[String(x.requesterUserId)])item.requester=users[String(x.requesterUserId)]
 if(item.reporterId&&users[String(item.reporterId)])item.reporter=users[String(item.reporterId)]
 if(item.actorId&&users[String(item.actorId)])item.reviewer=users[String(item.actorId)]
 if(kind==='reports'&&x.reporterId)item.reporter=users[String(x.reporterId)]
 item.myId=String(me?.userId||'')
 return item
}
function admStatusFor(item,me){
 const my=String(me?.userId||''),status=String(item.status||'').toUpperCase()
 const mk=(tone,label,flag)=>Object.assign({tone,label},flag||{})
 if(item.kind==='history'){
  const a=String(item.action||'').toUpperCase()
  if(a.endsWith('REJECTED'))return mk('purple','已驳回',{mineDone:item.actorId&&String(item.actorId)===my})
  if(a.endsWith('APPROVED'))return mk('green','已通过',{mineDone:item.actorId&&String(item.actorId)===my})
  if(a.endsWith('SUBMITTED'))return mk('yellow','已发起',{mineDone:false})
  return mk('gray',item.action||'审计记录',{})
 }
 if(item.kind==='report'){
  if(status==='RESOLVED'||status==='APPROVED'||status==='HANDLED')return mk('green','已处理',{mineDone:item.handledBy&&String(item.handledBy)===my})
  if(status==='REJECTED'||status==='DISMISSED')return mk('purple','已驳回',{mineDone:item.handledBy&&String(item.handledBy)===my})
  if(status==='OPEN'||status==='PENDING'||status==='')return mk('red','待处理',{mineTodo:!(item.handledBy&&String(item.handledBy)===my)})
  return mk('gray',status,{})
 }
 if(item.kind==='task'){
  if(status==='APPROVED'||status==='COMPLETED'||status==='RESOLVED')return mk('green','已通过',{mineDone:item.reviewerId&&String(item.reviewerId)===my})
  if(status==='REJECTED')return mk('purple','已驳回',{mineDone:item.reviewerId&&String(item.reviewerId)===my})
  if(status==='CLAIMED'||status==='IN_REVIEW')return mk('yellow','审核中',{mineDone:item.claimedBy&&String(item.claimedBy)===my})
  return mk('red','待审核',{mineTodo:true})
 }
 if(item.kind==='appeal'){
  if(status==='APPROVED'||status==='ACCEPTED')return mk('green','申诉通过',{mineDone:item.reviewedBy&&String(item.reviewedBy)===my})
  if(status==='REJECTED')return mk('purple','申诉驳回',{mineDone:item.reviewedBy&&String(item.reviewedBy)===my})
  return mk('red','待复核',{mineTodo:true})
 }
 if(item.kind==='approval'){
  if(item.requestedBy&&String(item.requestedBy)===my&&status==='PENDING')return mk('yellow','等待他人审批',{waitOther:true})
  if(status==='APPROVED')return mk('green','已通过',{mineDone:item.reviewedBy&&String(item.reviewedBy)===my})
  if(status==='REJECTED')return mk('purple','已驳回',{mineDone:item.reviewedBy&&String(item.reviewedBy)===my})
  if(status==='EXPIRED')return mk('gray','已过期',{})
  return mk('red','待你审批',{mineTodo:true})
 }
 if(item.kind==='memorial'){
  if(item.requesterUserId&&String(item.requesterUserId)===my&&status==='PENDING')return mk('yellow','等待他人审批',{waitOther:true})
  if(status==='APPROVED'||status==='COMPLETED')return mk('green','已通过',{mineDone:item.reviewedBy&&String(item.reviewedBy)===my})
  if(status==='REJECTED')return mk('purple','已驳回',{mineDone:item.reviewedBy&&String(item.reviewedBy)===my})
  if(status==='EXPIRED'||status==='CANCELLED')return mk('gray',status==='CANCELLED'?'已撤回':'已过期',{})
  return mk('red','待你审批',{mineTodo:true})
 }
 return mk('gray',status||'记录',{})
}
async function admHallLoad(){
 if(admState.hallLoading)return
 admState.hallLoading=true
 admHallSyncChrome()
 const list=$('#admHallList');if(list)list.innerHTML='<div class="empty">'+icon('refreshCw')+'正在加载审核工单…</div>'
 const me=admState.me||{}
 try{
  const reqs=[
   {kind:'reports',path:'admin/reports?status=OPEN'},
   {kind:'reports',path:'admin/reports?status=RESOLVED'},
   {kind:'reports',path:'admin/reports?status=DISMISSED'},
   {kind:'tasks',path:'admin/moderation/tasks?status=PENDING'},
   {kind:'tasks',path:'admin/moderation/tasks?status=APPROVED'},
   {kind:'tasks',path:'admin/moderation/tasks?status=REJECTED'},
   {kind:'appeals',path:'admin/appeals/content?status=PENDING'},
   {kind:'appeals',path:'admin/appeals/content?status=APPROVED'},
   {kind:'appeals',path:'admin/appeals/content?status=REJECTED'},
   {kind:'approvals',path:'admin/approvals/pending'},
   {kind:'memorials',path:'admin/memorials/requests'}
  ]
  if(admState.role==='ADMIN')reqs.push({kind:'history',path:'admin/audit-logs?limit=100'})
  const res=await Promise.allSettled(reqs.map(x=>api(x.path)))
  const rows=[];let failed=0;const seen=new Set()
  for(let i=0;i<res.length;i++){
   const kind=reqs[i].kind,r=res[i]
   if(r.status!=='fulfilled'){failed++;continue}
   const data=r.value
   let arr=Array.isArray(data)?data:(data&&Array.isArray(data.items)?data.items:(data&&Array.isArray(data.list)?data.list:[]))
   if(kind==='history')arr=arr.filter(x=>/FOUR_EYES|MEMORIAL/i.test(String(x.action||'')))
   const type=kind==='tasks'?'task':kind==='reports'?'report':kind==='appeals'?'appeal':kind==='approvals'?'approval':kind==='memorials'?'memorial':'history'
   for(const x of arr.slice(0,80)){
    if(x.id!=null){const key=type+':'+String(x.id);if(seen.has(key))continue;seen.add(key)}
    try{rows.push(await admEnrich(type,x,me))}
    catch(enrichErr){console.error('admEnrich failed',enrichErr);failed++}
   }
  }
  admState.hallItems=rows;admState.hallLoaded=true;admState.hallLoading=false
  admHallRender()
 }catch(e){
  admState.hallLoading=false
  if(list)list.innerHTML='<div class="empty">'+icon('alert')+'审核大厅加载失败：'+esc(e.message||String(e))+'</div>'
 }
}
function admSubMatch(modKey,sub,it,st,my){
 if(modKey==='todo'){
  if(sub&&sub.startsWith('report-')){
   if(it.kind!=='report')return false
   if(sub==='report-open')return st.tone==='red'
   if(sub==='report-done')return !!st.mineDone
   if(sub==='report-rejected')return st.tone==='purple'
   return true
  }
  if(sub==='mine')return !!st.mineTodo
  if(sub==='wait')return !!st.waitOther
  return st.tone==='red'||st.tone==='yellow'
 }
 if(modKey==='review'){
  if(sub&&sub.startsWith('task-')){
   if(it.kind!=='task')return false
   const s=String(it.status||'').toUpperCase(),claimed=String(it.claimedBy||'')
   if(sub==='task-claim')return st.tone==='red'&&!claimed
   if(sub==='task-mine')return claimed===my&&(s==='CLAIMED'||s==='IN_REVIEW'||s==='PENDING'||s==='')
   if(sub==='task-approved')return !!st.mineDone&&st.tone==='green'
   if(sub==='task-rejected')return !!st.mineDone&&st.tone==='purple'
   return true
  }
  if(sub&&sub.startsWith('approval-')){
   if(sub==='approval-mine')return it.kind==='approval'&&!!st.mineTodo
   if(sub==='approval-wait')return it.kind==='approval'&&!!st.waitOther
   if(sub==='approval-approved')return (it.kind==='approval'&&st.tone==='green')||(it.kind==='history'&&/^FOUR_EYES_APPROVED$/i.test(String(it.action||'')))
   if(sub==='approval-rejected')return (it.kind==='approval'&&st.tone==='purple')||(it.kind==='history'&&/^FOUR_EYES_REJECTED$/i.test(String(it.action||'')))
   if(sub==='approval-expired')return it.kind==='approval'&&st.tone==='gray'
   return true
  }
  if(sub&&sub.startsWith('history-')){
   if(it.kind!=='history')return false
   const a=String(it.action||'').toUpperCase()
   if(sub==='history-four')return a.includes('FOUR_EYES')
   if(sub==='history-memorial')return a.includes('MEMORIAL')
   return true
  }
  return true
 }
 if(modKey==='memorial'){
  if(sub==='mine')return !!st.mineTodo
  if(sub==='wait')return !!st.waitOther
  if(sub==='approved')return st.tone==='green'
  if(sub==='rejected')return st.tone==='purple'
  if(sub==='closed')return st.tone==='gray'
  return true
 }
 if(modKey==='appeal'){
  if(sub==='pending')return !!st.mineTodo||st.tone==='red'
  if(sub==='mine')return !!st.mineDone
  if(sub==='approved')return st.tone==='green'
  if(sub==='rejected')return st.tone==='purple'
  return true
 }
 return true
}
function admHallModuleRows(mod,me){
 const out=[]
 for(const it of admState.hallItems){
  const st=admStatusFor(it,me)
  if(mod.key==='todo'){
   if(it.kind==='history')continue
   out.push({it,st})
  }else if(mod.key==='review'){
   if(it.kind==='task'||it.kind==='approval'||it.kind==='history')out.push({it,st})
  }else if(it.kind===mod.key)out.push({it,st})
 }
 return out
}
function admHallFiltered(){
 const me=admState.me||{},my=String(me.userId||''),mod=admHallMod()
 const rows=[]
 for(const {it,st} of admHallModuleRows(mod,me)){
  if(admSubMatch(mod.key,admState.hallSub,it,st,my))rows.push({it,st})
 }
 const order={red:0,yellow:1,purple:2,green:3,gray:4}
 return rows.sort((a,b)=>(order[a.st.tone]??5)-(order[b.st.tone]??5)||new Date(b.it.createdAt||0)-new Date(a.it.createdAt||0)).map(x=>x.it)
}
function admHallRender(){
 const me=admState.me||{},list=$('#admHallList'),statBox=$('#admHallStats');if(!list||!list.isConnected)return
 admHallSyncChrome()
 const mod=admHallMod()
 const moduleRows=admHallModuleRows(mod,me)
 const stCount={red:0,yellow:0,green:0,purple:0,gray:0};let mine=0,reviewed=0
 for(const {it,st} of moduleRows){stCount[st.tone]=(stCount[st.tone]||0)+1;if(st.mineTodo)mine++;if(st.mineDone)reviewed++}
 if(statBox){
  statBox.innerHTML='<span class="admPill red">'+icon('flag')+'待我处理 <b>'+mine+'</b></span><span class="admPill yellow">'+icon('clock')+'等待他人 <b>'+stCount.yellow+'</b></span><span class="admPill green">'+icon('checkSmall')+'已通过 <b>'+stCount.green+'</b></span><span class="admPill purple">'+icon('xSmall')+'已驳回 <b>'+stCount.purple+'</b></span><span class="admPill gray">'+icon('eyeCheck')+'我审过 <b>'+reviewed+'</b></span>'
 }
 const mods=admHallModules()
 document.querySelectorAll('[data-adm-count]').forEach(el=>{
  const k=el.dataset.admCount,m=mods.find(x=>x.key===k)
  if(!m){el.textContent='';el.hidden=true;return}
  const rows=admHallModuleRows(m,me),n=rows.filter(x=>x.st.tone==='red').length
  el.textContent=n?String(n):'';el.hidden=!n
 })
 const rows=admHallFiltered()
 if(!rows.length){list.innerHTML='<div class="empty">'+icon('info')+(moduleRows.length?'当前二级筛选下没有工单，换个分类看看。':'这个模块当前没有审核记录。')+'</div>';return}
 list.innerHTML=rows.map(it=>admCardHTML(it,me)).join('')
 admBindFolds(list)
}
function admCardHTML(it,me){
 const meta=admKindMeta(it.kind),st=admStatusFor(it,me),u=it.targetUser||it.requester||it.reporter||null
 const tone=st.tone
 const target=it.target||{}
 const title=it.kind==='memorial'?(u?u.name+(u.username?' @'+u.username:''):'纪念账号申请 #'+admShortId(it.id)):(u?u.name:'用户 #'+admShortId(it.reporterId||it.actorId||it.id))
 const uname=u&&u.username?'@'+u.username:''
 let body=''
 if(it.kind==='history'){
  body='<div class="admCardSub">'+esc(admActionZh(it.action))+' · 对象 '+esc(admTypeZh(it.targetType))+' #'+esc(admShortId(it.targetId))+'</div>'
 }else{
  const thumb=target.thumb?'<span class="admThumb"><img src="'+esc(target.thumb)+'" alt=""></span>':'<span class="admThumb admThumbEmpty">'+icon(target.icon||'ticket')+'</span>'
  body='<div class="admCardMain">'+admAvaHTML({initial:(title||'用').slice(0,1),avatar:u&&u.avatar})+'<div class="admCardWho"><b>'+esc(title)+'</b>'+(uname?'<small>'+esc(uname)+'</small>':'')+'<span class="admTargetLine">'+icon(target.icon||'ticket')+esc(target.typeZh||admTypeZh(it.targetType||it.targetType))+(it.targetId?' #'+esc(admShortId(it.targetId)):'')+'</span></div>'+thumb+'</div>'
  if(target.title||target.desc)body+='<div class="admPreview">'+(target.title?'<b class="admWrap">'+esc(target.title)+'</b>':'')+(target.desc?'<div class="admFold" data-adm-fold><div class="admFoldBody">'+esc(String(target.desc))+'</div><button type="button" class="admFoldBtn" data-adm-fold-btn hidden>展开</button></div>':'')+'</div>'
 }
 const reason=it.kind==='memorial'?(it.requestType==='REVERSAL'?'撤销纪念账号':'设置纪念账号')+' · '+(it.relationship||'家属'):admReasonZh(it.reason)
 const reporter=it.reporter?('举报人 '+it.reporter.name):''
 const extra=[]
 if(it.kind==='report')extra.push(reporter)
 if(it.kind==='approval'||it.kind==='memorial'){if(it.requester)extra.push('发起人 '+it.requester.name);if(it.approvalRequestId)extra.push('关联审批 #'+admShortId(it.approvalRequestId))}
 if(it.kind==='task'){if(it.claimedBy)extra.push('领取人 '+(it.users?.[String(it.claimedBy)]?.name||'用户 #'+admShortId(it.claimedBy)))}
 if(it.kind==='memorial'&&it.reason)extra.push('理由：'+String(it.reason))
 const reviewer=it.reviewer?('审核人 '+it.reviewer.name):''
 const time=admTime(it.createdAt)
 const reviewedAt=it.reviewedAt||it.handledAt||it.updatedAt
 const notes=[]
 if(it.kind==='history')notes.push('来自后端审计日志，操作人 '+(it.users?.[String(it.actorId)]?.name||'用户 #'+admShortId(it.actorId))+' · '+admTime(it.createdAt))
 else{
  notes.push('<span>'+icon('clock')+esc(time)+'</span>')
  if(reviewer&&st.mineDone)notes.push('<span class="admMineTag">'+icon('checkSmall')+'我已审核：'+esc(it.reviewer.name)+'</span>')
  else if(reviewer)notes.push('<span>'+icon('eyeCheck')+esc(reviewer)+'</span>')
  else if(it.kind==='report'||it.kind==='task'||it.kind==='appeal')notes.push('<span class="admMineTag">'+icon('clock')+'我还没有审核</span>')
  if(reviewedAt)notes.push('<span>'+icon('clock')+'处理于 '+esc(admTime(reviewedAt))+'</span>')
 }
 const noteText=it.note||it.reviewNote||it.resolutionNote||''
 const extraBlock=extra.length?'<div class="admReasonRow">'+icon('user')+'<div class="admFold" data-adm-fold><div class="admFoldBody">'+esc(extra.join(' · '))+'</div><button type="button" class="admFoldBtn" data-adm-fold-btn hidden>展开</button></div></div>':''
 const reasonLine=it.kind==='history'?'':'<div class="admReason"><span>'+icon('flag')+'<b>'+esc(reason)+'</b></span>'+extraBlock+'</div>'
 const raw=it.raw&&typeof it.raw==='object'?'<details class="admRaw"><summary>查看原始数据</summary>'+format(it.raw)+'</details>':''
 const actions=admCardActions(it,st,me)
 return '<article class="admCard2 '+admToneClass(tone)+'">'
 +'<div class="admCardHead"><span class="admTypeIcon">'+icon(meta.ic)+'</span><span class="admTypeName"><b>'+esc(meta.t)+'</b><small>#'+esc(admShortId(it.id))+'</small></span><span class="admToneBadge">'+icon(st.tone==='green'?'checkSmall':st.tone==='purple'?'xSmall':st.tone==='yellow'?'clock':st.tone==='red'?'clock':'info')+esc(st.label)+'</span></div>'
 +body
 +(it.kind==='history'?'':reasonLine)
 +'<div class="admMetaRow">'+notes.join('')+'</div>'
 +(noteText?'<div class="admNote">'+icon('comment')+'<div class="admFold" data-adm-fold><div class="admFoldBody">'+esc(noteText)+'</div><button type="button" class="admFoldBtn" data-adm-fold-btn hidden>展开</button></div></div>':'')
 +actions+raw
 +'</article>'
}
const admFoldRO=typeof ResizeObserver!=='undefined'?new ResizeObserver(entries=>{for(const en of entries){const fn=en.target.__admFoldMeasure;if(fn)fn()}}):null
function admBindFolds(root){
 if(!root)return
 root.querySelectorAll('[data-adm-fold]').forEach(el=>{
  const body=el.querySelector('.admFoldBody'),btn=el.querySelector('[data-adm-fold-btn]');if(!body||!btn)return
  if(el.dataset.admFoldBound==='1'){if(el.__admFoldMeasure)el.__admFoldMeasure();return}
  el.dataset.admFoldBound='1'
  let expanded=false,lastW=0
  const measure=(fromResize)=>{
   const w=el.clientWidth
   if(fromResize&&Math.abs(w-lastW)>1&&expanded){expanded=false;el.classList.remove('is-open')}
   lastW=w
   if(expanded){el.classList.remove('is-collapsed');el.classList.add('is-open');btn.hidden=false;btn.textContent='收起';return}
   el.classList.remove('is-collapsed','is-open');btn.hidden=true
   const lh=parseFloat(getComputedStyle(body).lineHeight)||19
   const maxH=lh*3+2
   if(body.scrollHeight>maxH){el.classList.add('is-collapsed');btn.hidden=false;btn.textContent='展开'}
  }
  btn.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation()
   expanded=!expanded
   el.classList.toggle('is-open',expanded)
   if(expanded){el.classList.remove('is-collapsed');btn.hidden=false;btn.textContent='收起'}
   else{el.classList.remove('is-open');measure(false)}
  })
  el.__admFoldMeasure=()=>measure(true)
  if(admFoldRO)admFoldRO.observe(el)
  requestAnimationFrame(()=>measure(false))
 })
}
const admMoreRO=typeof ResizeObserver!=='undefined'?new ResizeObserver(entries=>{for(const en of entries){const fn=en.target.__admMoreMeasure;if(fn)fn()}}):null
function admBindMore(root){
 if(!root)return
 const list=root.matches&&root.matches('[data-adm-more]')?[root]:Array.from(root.querySelectorAll('[data-adm-more]'))
 list.forEach(el=>{
  const bar=el.querySelector('.admFilters'),btn=el.querySelector('[data-adm-more-btn]');if(!bar||!btn)return
  if(el.dataset.admMoreBound==='1'){if(el.__admMoreMeasure)el.__admMoreMeasure();return}
  el.dataset.admMoreBound='1'
  let expanded=false,lastW=0
  const measure=fromResize=>{
   const w=el.clientWidth
   if(fromResize&&Math.abs(w-lastW)>1&&expanded){expanded=false;el.classList.remove('is-open');bar.classList.remove('is-open')}
   lastW=w
   el.classList.remove('is-collapsed');bar.classList.remove('is-open');bar.style.maxHeight=''
   if(expanded){el.classList.add('is-open');bar.classList.add('is-open');bar.style.maxHeight='none';btn.hidden=false;btn.textContent='收起';return}
   const first=bar.firstElementChild
   const ch=first?first.getBoundingClientRect().height:32
   const cs=getComputedStyle(bar)
   const gap=parseFloat(cs.rowGap)||6
   const pad=(parseFloat(cs.paddingTop)||0)+(parseFloat(cs.paddingBottom)||0)
   const maxH=ch*2+gap+pad+1
   if(bar.scrollHeight>maxH+2){el.classList.add('is-collapsed');bar.style.maxHeight=maxH+'px';btn.hidden=false;btn.textContent='展开'}
   else btn.hidden=true
  }
  btn.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation()
   expanded=!expanded
   el.classList.toggle('is-open',expanded)
   bar.classList.toggle('is-open',expanded)
   if(expanded){el.classList.remove('is-collapsed');bar.style.maxHeight='none';btn.hidden=false;btn.textContent='收起'}
   else{measure(false)}
  })
  el.__admMoreMeasure=()=>measure(true)
  if(admMoreRO)admMoreRO.observe(el)
  requestAnimationFrame(()=>measure(false))
 })
}
function admActionZh(a){ const map={FOUR_EYES_SUBMITTED:'发起双人审批',FOUR_EYES_APPROVED:'双人审批通过',FOUR_EYES_REJECTED:'双人审批驳回',FOUR_EYES_SUBMIT:'发起双人审批',MEMORIAL_APPROVED:'纪念账号通过',MEMORIAL_REJECTED:'纪念账号驳回',MEMORIAL_SUBMITTED:'提交纪念账号申请',LOGIN_PASSWORD:'密码登录',LOGIN_OTP:'验证码登录',PENALTY_CREATE:'下达处罚',PENALTY_LIFT:'解除处罚',REPORT_HANDLE:'处理举报',MODERATION_APPROVE:'审核通过',MODERATION_REJECT:'审核驳回'}
 return map[String(a||'').toUpperCase()]||String(a||'审计记录')
}
function admCardActions(it,st,me){
 if(it.kind==='history')return '<div class="admCardActions"><span class="admActionHint">'+icon('clock')+'审计日志由后端哈希链记录，留存与追溯以服务端为准</span></div>'
 if(st.waitOther)return '<div class="admCardActions"><span class="admActionHint yellow">'+icon('clock')+'你已发起，不能自审；请等待另一位管理员处理</span></div>'
 if(st.tone==='green'||st.tone==='purple'||st.tone==='gray')return '<div class="admCardActions"><span class="admActionHint">'+icon('checkSmall')+'这条已处理，状态会保留在审核大厅</span></div>'
 if(it.kind==='report'){
  const id=it.id;const k1='report-ok-'+id,k2='report-no-'+id
  admState.acts[k1]={kind:'report',id,resolve:true,title:'确认处理举报',desc:'确认举报成立并标记已处理？可在备注里写明处理说明。',confirm:'确认处理',tone:'green'}
  admState.acts[k2]={kind:'report',id,resolve:false,title:'驳回举报',desc:'认为举报不成立，驳回这条举报？',confirm:'驳回举报',tone:'purple'}
  return '<div class="admCardActions">'+btn('xadm:act-'+k1,icon('checkSmall')+'确认处理','admAct green')+btn('xadm:act-'+k2,icon('xSmall')+'驳回举报','admAct purple')+'</div>'
 }
 if(it.kind==='task'){
  const id=it.id;const k1='task-ok-'+id,k2='task-no-'+id
  if(!it.claimedBy||(it.claimedBy&&String(it.claimedBy)!==String(me.userId))){
   const kc='task-claim-'+id;admState.acts[kc]={kind:'claim',id,title:'领取审核任务',desc:'领取后由你处理这条审核任务。',confirm:'领取任务',tone:'yellow'}
  }
  admState.acts[k1]={kind:'task',id,approve:true,title:'审核通过',desc:'确认这条内容合规，审核通过？',confirm:'通过',tone:'green'}
  admState.acts[k2]={kind:'task',id,approve:false,title:'审核驳回',desc:'确认内容违规，审核驳回？',confirm:'驳回',tone:'purple'}
  const claimBtn=it.claimedBy?'':btn('xadm:act-task-claim-'+id,icon('ticket')+'领取','admAct yellow')
  return '<div class="admCardActions">'+claimBtn+btn('xadm:act-'+k1,icon('checkSmall')+'通过','admAct green')+btn('xadm:act-'+k2,icon('xSmall')+'驳回','admAct purple')+'</div>'
 }
 if(it.kind==='appeal'){
  const id=it.id;admState.acts['appeal-ok-'+id]={kind:'appeal',id,approve:true,title:'通过内容申诉',desc:'接受用户申诉并恢复/调整内容处理？',confirm:'通过申诉',tone:'green'}
  admState.acts['appeal-no-'+id]={kind:'appeal',id,approve:false,title:'驳回内容申诉',desc:'维持原处理，驳回这条申诉？',confirm:'驳回申诉',tone:'purple'}
  return '<div class="admCardActions">'+btn('xadm:act-appeal-ok-'+id,icon('checkSmall')+'通过申诉','admAct green')+btn('xadm:act-appeal-no-'+id,icon('xSmall')+'驳回申诉','admAct purple')+'</div>'
 }
 if(it.kind==='approval'||it.kind==='memorial'){
  const id=it.id;const label=it.kind==='memorial'?'纪念账号审批':'四眼审批'
  admState.acts[it.kind+'-ok-'+id]={kind:it.kind,id,approve:true,title:label+'通过',desc:'确认通过这条双人审批？另一位管理员会看到你的审核记录。',confirm:'通过',tone:'green'}
  admState.acts[it.kind+'-no-'+id]={kind:it.kind,id,approve:false,title:label+'驳回',desc:'确认驳回这条申请？',confirm:'驳回',tone:'purple'}
  let extra=''
  if(it.kind==='approval'&&st.mineTodo)extra=btn('xadm:penal-'+it.id,icon('gavel')+'去处罚用户','admAct purple')
  return '<div class="admCardActions">'+btn('xadm:act-'+it.kind+'-ok-'+id,icon('checkSmall')+'通过','admAct green')+btn('xadm:act-'+it.kind+'-no-'+id,icon('xSmall')+'驳回','admAct purple')+extra+'</div>'
 }
 return ''
}
function admAsk(title,desc,noteLabel,cb,tone,presets){
 const list=Array.isArray(presets)?presets.filter(Boolean):[]
 const hasPresets=list.length>0
 const ph=hasPresets?'可自行填写备注，或从下方快速选择常用驳回理由':'选填'
 const html='<div class="admAskDesc">'+esc(desc)+'</div>'+(noteLabel?'<label class="admAskLabel">'+esc(noteLabel)+'<textarea id="admAskNote" rows="3" maxlength="500" placeholder="'+ph+'"></textarea></label>':'')
 +(hasPresets?'<label class="admAskPresetLabel">快速选择常用驳回理由<select id="admAskPreset"><option value="">自定义 / 不选择（可在上方直接填写）</option>'+list.map((p,i)=>'<option value="'+i+'">'+esc(p)+'</option>').join('')+'</select><span class="admAskPresetHint">选择后会自动填入上方备注框，仍可继续修改。</span></label>':'')
 +'<div class="admAskErr error" role="alert"></div><div class="admAskBtns"><button type="button" data-adm-ask="cancel" class="admAskCancel">取消</button><button type="button" data-adm-ask="ok" class="'+(tone==='purple'?'admAskPurple':'admAskGreen')+'">确认</button></div>'
 modal(title,html);dlg.classList.add('admAskDlg')
 if(hasPresets){
  const sel=dlg.querySelector('#admAskPreset'),ta=dlg.querySelector('#admAskNote')
  if(sel&&ta){
   let last=''
   sel.addEventListener('change',()=>{
    const p=list[Number(sel.value)]
    if(sel.value===''||p===undefined){if(ta.value===last){ta.value='';last=''}return}
    ta.value=p;last=p;ta.focus();try{ta.setSelectionRange(ta.value.length,ta.value.length)}catch(e){}
   })
  }
 }
 let busy=false
 const cleanup=()=>{dlg.removeEventListener('click',handler);dlg.classList.remove('admAskDlg')}
 const done=()=>{cleanup();if(dlg.open)dlg.close()}
 const handler=async e=>{
  const b=e.target.closest('[data-adm-ask]');if(!b||!dlg.classList.contains('admAskDlg'))return
  if(b.dataset.admAsk==='cancel'){cleanup();if(dlg.open)dlg.close();return}
  if(busy)return;busy=true;b.disabled=true
  const note=dlg.querySelector('#admAskNote')?.value?.trim()||''
  const err=dlg.querySelector('.admAskErr');if(err)err.textContent=''
  try{await cb(note);done()}catch(ex){if(err)err.textContent=ex.message||'操作失败';busy=false;b.disabled=false}
 }
 dlg.addEventListener('click',handler)
 dlg.addEventListener('close',cleanup,{once:true})
}
async function admDoAction(act,note){
 const me=admState.me||{}
 if(act.kind==='report')return api('/api/v1/admin/reports/'+act.id+'/handle','post',{resolve:!!act.resolve,note})
 if(act.kind==='claim')return api('/api/v1/admin/moderation/tasks/'+act.id+'/claim','post')
 if(act.kind==='task')return api('/api/v1/admin/moderation/tasks/'+act.id+'/review','post',{approve:!!act.approve,note})
 if(act.kind==='appeal')return api('/api/v1/admin/appeals/content/'+act.id+'/review','post',{approve:!!act.approve,note})
 if(act.kind==='approval')return api('/api/v1/admin/approvals/'+act.id+(act.approve?'/approve':'/reject'),'post',{note})
 if(act.kind==='memorial')return api('/api/v1/admin/memorials/requests/'+act.id+(act.approve?'/approve':'/reject'),'post',{note})
 throw Error('未知操作')
}
function admRejectPresets(act){
 if(!act)return []
 if(act.kind==='report'&&act.resolve===false)return [
  '举报内容不成立，现有证据不足以认定违规。',
  '举报事项属于一般观点分歧，未违反社区规范。',
  '被举报内容已无法定位或已被删除，无需进一步处理。',
  '举报人未提供有效证据或关键信息不完整。',
  '重复举报，相关情况已由其他工单处理。'
 ]
 if(act.kind==='task'&&act.approve===false)return [
  '内容违反社区规范，审核不予通过。',
  '含不当或违规内容，予以驳回。',
  '疑似侵权或未经授权内容，需补充授权证明。',
  '含广告引流、站外交易或违规联系方式。',
  '内容信息不完整或质量不达标，请修改后重新提交。'
 ]
 if(act.kind==='appeal'&&act.approve===false)return [
  '申诉理由不充分，维持原处理。',
  '违规事实清楚，原处理适当。',
  '未提供新的有效证据，维持原决定。',
  '申诉内容与原始记录不符，维持原处理。',
  '重复申诉，已有明确处理结论。'
 ]
 if(act.kind==='memorial'&&act.approve===false)return [
  '纪念账号申请材料不足，暂不通过。',
  '现有材料不足以证明符合纪念账号申请条件。',
  '相关信息仍需进一步核实，暂不通过。',
  '申请存在争议，暂不通过。'
 ]
 if(act.kind==='approval'&&act.approve===false)return [
  '审批材料不完整，暂不通过。',
  '依据或风险说明不足，暂不通过。',
  '申请事项不符合当前规定，暂不通过。',
  '需补充说明后重新提交。'
 ]
 return []
}
function admRunAction(actKey){
 const act=admState.acts[actKey];if(!act)return
 if(act.kind==='claim')return admDoAction(act,'').then(()=>{notice('已领取审核任务',1);admHallLoad()}).catch(e=>notice(e.message))
 const labels={report:'处理备注（选填）',task:'审核备注（选填）',appeal:'申诉处理备注（选填）',approval:'双人审批备注（选填）',memorial:'纪念账号审批备注（选填）'}
 admAsk(act.title,act.desc,labels[act.kind]||'备注（选填）',async note=>{await admDoAction(act,note);await admHallLoad();setTimeout(()=>notice('操作成功',1),0)},act.tone,admRejectPresets(act))
}
/* ---------- 运维中心（MES 两级菜单） ---------- */
let admOpsSeq=0
const ADM_OPS_SMS_NAMES={ALIYUN_SMS:'阿里云短信',ALIYUN_DYPNS:'阿里云号码认证',SMSBAO:'短信宝',TENCENT_SMS:'腾讯云短信',DISABLED:'短信未启用',NONE:'未配置通道'}
function admOpsSubs(m){return (m&&m.subs||[]).filter(s=>!s.pcOnly||admPc())}
function admOpsMod(){return ADM_OPS_MODULES.find(m=>m.key===admState.opsModule)||ADM_OPS_MODULES[0]}
function admOpsSub(){const m=admOpsMod(),subs=admOpsSubs(m);return subs.find(s=>s.key===admState.opsSub)||subs[0]}
function admOpsShellHTML(){
 const mod=admOpsMod(),sub=admOpsSub()
 return '<div class="admOps">'
 +'<div class="admSticky" id="admOpsSticky">'
 +'<div class="admTabsBar"><div class="admTabs" id="admOpsTabs">'+ADM_OPS_MODULES.map(m=>btn('xadm:ops-hk-'+m.key,icon(m.ic)+'<span>'+esc(m.t)+'</span>','admTab'+(m.key===mod.key?' on':''))).join('')+'</div>'+btn('xadm:opsReload',icon('refreshCw'),'round admRefresh','刷新')+'</div>'
 +'<div class="admFiltersWrap" data-adm-more><div class="admFilters" id="admOpsSubs">'+admOpsSubs(mod).map(s=>btn('xadm:ops-hs-'+s.key,esc(s.t),'admFilter'+(s.key===sub.key?' on':''))).join('')+'</div><button type="button" class="admFoldBtn admFiltersMore" data-adm-more-btn hidden>展开</button></div>'
 +'</div>'
 +'<div id="admOpsResult" class="admOpsBody" role="region" aria-live="polite"></div>'
 +'</div>'
}
function admOpsSyncChrome(){
 const mod=admOpsMod(),sub=admOpsSub()
 const tabs=$('#admOpsTabs');if(tabs)tabs.innerHTML=ADM_OPS_MODULES.map(m=>btn('xadm:ops-hk-'+m.key,icon(m.ic)+'<span>'+esc(m.t)+'</span>','admTab'+(m.key===mod.key?' on':''))).join('')
 const subs=$('#admOpsSubs');if(subs){subs.innerHTML=admOpsSubs(mod).map(s=>btn('xadm:ops-hs-'+s.key,esc(s.t),'admFilter'+(s.key===sub.key?' on':''))).join('');admBindMore(subs.parentElement)}
}
function admOpsInit(){
 if(!ADM_OPS_MODULES.some(m=>m.key===admState.opsModule))admState.opsModule='dead'
 const mod=admOpsMod(),subs=admOpsSubs(mod)
 if(!subs.some(s=>s.key===admState.opsSub))admState.opsSub=subs[0].key
 admOpsSyncChrome();admOpsLoad()
}
function admOpsBox(){return $('#admOpsResult')}
function admOpsPaint(html){const box=admOpsBox();if(!box)return;box.innerHTML=html;admBindFolds(box)}
function admOpsEmptyHTML(ic,t,s){return '<div class="admOpsEmpty">'+icon(ic||'info')+'<b>'+esc(t||'暂无数据')+'</b>'+(s?'<small>'+esc(s)+'</small>':'')+'</div>'}
function admOpsHeadHTML(sub,extra){return '<div class="admResHead"><div class="admOpsTitle"><h2>'+esc(sub.t)+'</h2><small>'+esc(sub.d||'')+'</small></div>'+(extra||'')+'</div>'}
function admOpsFoldBlock(label,text,mono){
 const s=String(text??'').trim();if(!s)return ''
 return '<div class="admOpsBlock"><small>'+esc(label)+'</small><div class="admFold" data-adm-fold><div class="admFoldBody'+(mono?' admOpsPre':'')+'">'+esc(s)+'</div><button type="button" class="admFoldBtn" data-adm-fold-btn hidden>展开</button></div></div>'
}
function admOpsRaw(data){return data&&typeof data==='object'?'<details class="admRaw"><summary>查看原始数据</summary>'+format(data)+'</details>':''}
function admOpsField(label,name,type,val,ph,req){
 return '<label><span>'+esc(label)+(req?' <em>*</em>':'')+'</span><input name="'+esc(name)+'" type="'+esc(type||'text')+'" value="'+esc(val??'')+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+' autocomplete="off"></label>'
}
function admOpsCheck(name,label,on){return '<label class="admCheck"><input type="checkbox" name="'+esc(name)+'"'+(on?' checked':'')+'><span>'+esc(label)+'</span></label>'}
function admOpsListHTML(list,cell){
 if(!Array.isArray(list)||!list.length)return admOpsEmptyHTML('info','暂无记录','当前接口没有返回数据。')
 return '<div class="admOpsList">'+list.map(cell).join('')+'</div>'
}
async function admOpsLoad(){
 const box=admOpsBox();if(!box)return
 const my=++admOpsSeq,mod=admOpsMod(),sub=admOpsSub()
 admState.opsData=null;admState.opsRaw=null
 box.innerHTML='<div class="admOpsEmpty">'+icon('refreshCw')+'<b>正在加载「'+esc(sub.t)+'」…</b></div>'
 try{
  let data
  if(mod.key==='dead')data=await api('admin/outbox/dead')
  else if(sub.key==='mailCfg'||sub.key==='setMailCfg')data=await api('admin/mail/config')
  else if(sub.key==='templates'||sub.key==='testMail')data=await api('admin/mail/templates')
  else if(sub.key==='sms'||sub.key==='setSms')data=await api('admin/sms/providers')
  else if(sub.key==='webhooks')data=await api('admin/webhooks')
  if(my!==admOpsSeq||!box.isConnected)return
  admState.opsData=data;admState.opsRaw=data
  admOpsRender(data,sub)
 }catch(e){
  if(my!==admOpsSeq||!box.isConnected)return
  box.innerHTML=admOpsHeadHTML(sub)+'<div class="admOpsEmpty">'+icon('alert')+'<b>'+esc(e.status===403?'当前账号没有这项权限（403）':(e.message||'加载失败'))+'</b><small>可以点右上角刷新重试。</small></div>'
 }
}
function admOpsRender(data,sub){
 const k=sub.key
 let html=''
 if(k==='dead'||k==='retry')html=admOpsDeadHTML(data,sub)
 else if(k==='mailCfg')html=admOpsMailCfgHTML(data,sub)
 else if(k==='setMailCfg')html=admOpsMailCfgFormHTML(data,sub)
 else if(k==='templates')html=admOpsTemplatesHTML(data,sub)
 else if(k==='testMail')html=admOpsTestMailHTML(data,sub)
 else if(k==='sms')html=admOpsSmsHTML(data,sub)
 else if(k==='setSms')html=admOpsSmsFormHTML(data,sub)
 else if(k==='webhooks')html=admOpsWebhooksHTML(data,sub)
 else if(k==='addHook')html=admOpsAddHookHTML(sub)
 else html=admOpsHeadHTML(sub)+admOpsEmptyHTML('info','暂无页面','这个二级菜单还没有可展示的内容。')
 admOpsPaint(html)
}
/* 死信队列 */
function admOpsDeadMeta(s){
 const u=String(s||'').toUpperCase()
 if(u==='DEAD'||u==='FAILED')return['red','待重放']
 if(u==='PENDING'||u==='PROCESSING'||u==='RETRYING')return['yellow','处理中']
 if(u==='SENT'||u==='DONE')return['green','已投递']
 return['gray',s||'未知']
}
function admOpsDeadHTML(data,sub){
 const list=Array.isArray(data)?data:[]
 const pills='<div class="admHallStats"><span class="admPill red">'+icon('alert')+'死信总数 <b>'+list.length+'</b></span><span class="admPill yellow">'+icon('refreshCw')+'可重放 <b>'+list.length+'</b></span></div>'
 const extra=sub.key==='dead'?btn('xadm:ops-hs-retry',icon('refreshCw')+'去重放','admAct admOpsHeadBtn'):btn('xadm:ops-hs-dead',icon('list')+'返回死信列表','admAct admOpsHeadBtn')
 let html=admOpsHeadHTML(sub,extra)+pills
 if(!list.length){html+=admOpsEmptyHTML('checkSmall','队列正常，没有死信事件','当前 Outbox 没有待处理的死信事件。');return html}
 html+='<div class="admOpsList">'+list.map(x=>{
  const [tone,label]=admOpsDeadMeta(x.status)
  const id=esc(x.id)
  const subline=x.eventType||x.topic||'死信事件'
  const kv='<div class="admOpsKV">'
   +'<div><small>事件类型</small><b>'+esc(x.eventType||'—')+'</b></div>'
   +'<div><small>主题</small><b>'+esc(x.topic||'—')+'</b></div>'
   +'<div><small>路由键</small><b>'+esc(x.routingKey||'—')+'</b></div>'
   +'<div><small>重试次数</small><b>'+esc(x.retryCount??0)+'</b></div>'
   +'<div><small>进入队列</small><b>'+esc(admTime(x.createdAt))+'</b></div>'
   +'<div><small>下次重试</small><b>'+esc(x.nextRetryAt?admTime(x.nextRetryAt):'—')+'</b></div>'
   +'</div>'
  return '<article class="admCard2 '+admToneClass(tone)+'">'
   +'<div class="admCardHead"><span class="admTypeIcon">'+icon('alert')+'</span><span class="admTypeName"><b>'+esc(subline)+'</b><small>#'+esc(admShortId(x.id))+'</small></span><span class="admToneBadge">'+icon('clock')+esc(label)+'</span></div>'
   +kv
   +admOpsFoldBlock('最后错误',x.lastError||'—',true)
   +admOpsFoldBlock('事件载荷 JSON',x.payloadJson||'—',true)
   +'<div class="admCardActions">'+btn('xadm:ops-replay-'+id,icon('refreshCw')+'重放事件','admAct green')+'<span class="admActionHint">'+icon('info')+'重放会把事件重新投递到消息队列</span></div>'
   +admOpsRaw(x)
   +'</article>'
 }).join('')+'</div>'
 return html
}
async function admOpsReplay(id){
 let label='事件 #'+admShortId(id)
 if(Array.isArray(admState.opsData)){
  const x=admState.opsData.find(v=>String(v.id)===String(id))
  if(x)label=x.eventType||x.topic||label
 }
 admAsk('重放死信事件','确认把「'+label+'」重新投递到消息队列？','',async()=>{
  await api('admin/outbox/'+encodeURIComponent(id)+'/retry','post')
  await admOpsLoad();setTimeout(()=>notice('已提交重放',1),0)
 },'green')
}
/* 邮件中心 */
function admOpsMailCfgHTML(d,sub){
 d=d&&typeof d==='object'?d:{}
 const on=!!d.dynamicEnabled
 const tone=on?'green':'gray'
 const pills='<div class="admHallStats">'
  +'<span class="admPill '+(on?'green':'gray')+'">'+icon('mail')+'动态配置 <b>'+(on?'已启用':'未启用')+'</b></span>'
  +'<span class="admPill '+(d.passwordConfigured?'green':'yellow')+'">'+icon('lock')+'SMTP 密码 <b>'+(d.passwordConfigured?'已配置':'未配置')+'</b></span>'
  +'<span class="admPill '+(d.host?'green':'gray')+'">'+icon('settings')+'SMTP 主机 <b>'+(d.host?'已填写':'未填写')+'</b></span>'
  +'</div>'
 let html=admOpsHeadHTML(sub,btn('xadm:ops-hs-setMailCfg',icon('edit')+'修改配置','admAct admOpsHeadBtn'))+pills
 const sec=[]
 if(d.auth)sec.push('账号认证')
 if(d.starttls)sec.push('STARTTLS')
 if(d.ssl)sec.push('SSL')
 html+='<article class="admCard2 '+admToneClass(tone)+'">'
  +'<div class="admCardHead"><span class="admTypeIcon">'+icon('mail')+'</span><span class="admTypeName"><b>动态 SMTP 配置</b><small>mail/config</small></span><span class="admToneBadge">'+icon(on?'checkSmall':'clock')+esc(on?'动态配置启用':'动态配置关闭')+'</span></div>'
  +'<div class="admOpsKV">'
  +'<div><small>SMTP 主机</small><b>'+esc(d.host||'—')+(d.port?':'+esc(d.port):'')+'</b></div>'
  +'<div><small>用户名</small><b>'+esc(d.username||'—')+'</b></div>'
  +'<div><small>发件地址</small><b>'+esc(d.fromAddress||'—')+'</b></div>'
  +'<div><small>发件人名称</small><b>'+esc(d.fromName||'—')+'</b></div>'
  +'<div><small>品牌名称</small><b>'+esc(d.brandName||'—')+'</b></div>'
  +'<div><small>安全方式</small><b>'+esc(sec.length?sec.join(' · '):'未开启')+'</b></div>'
  +'<div><small>SMTP 密码</small><b>'+esc(d.passwordConfigured?'已配置（不回显）':'未配置')+'</b></div>'
  +'</div>'
  +'<div class="admCardActions">'+btn('xadm:ops-hs-setMailCfg',icon('edit')+'修改邮件配置','admAct green')+'</div>'
  +admOpsRaw(d)
  +'</article>'
 return html
}
function admOpsMailCfgFormHTML(d,sub){
 d=d&&typeof d==='object'?d:{}
 return admOpsHeadHTML(sub)
  +'<form class="admForm admOpsForm" data-ops-form="setMailCfg" novalidate>'
  +'<article class="admCard2 admOpsFormCard adm-tone-green">'
  +'<div class="admCardHead"><span class="admTypeIcon">'+icon('mail')+'</span><span class="admTypeName"><b>修改 SMTP 配置</b><small>admin/mail/config</small></span><span class="admToneBadge">需要管理员权限</span></div>'
  +'<div class="admFormRow">'
  +admOpsField('SMTP 主机','host','text',d.host||'','smtp.example.com',true)
  +admOpsField('端口','port','number',d.port||465,'465',true)
  +admOpsField('用户名','username','text',d.username||'','发信账号')
  +admOpsField('密码','password','password','','留空表示不修改')
  +admOpsField('发件地址','fromAddress','email',d.fromAddress||'','noreply@example.com')
  +admOpsField('发件人名称','fromName','text',d.fromName||'','星绒社区')
  +admOpsField('品牌名称','brandName','text',d.brandName||'','FuzzStar')
  +'</div>'
  +'<div class="admOpsChecks">'+admOpsCheck('dynamicEnabled','启用动态邮件配置',!!d.dynamicEnabled)+admOpsCheck('auth','SMTP 认证',!!d.auth)+admOpsCheck('starttls','STARTTLS',!!d.starttls)+admOpsCheck('ssl','SSL',!!d.ssl)+'</div>'
  +'<p class="admOpsFormHint">'+icon('info')+'<span>密码不会明文回显，留空会保持原密码不变；修改配置可能需要二次验证。</span></p>'
  +'<div class="admOpsFormErr error" role="alert"></div>'
  +'<div class="admOpsFormActs"><button type="button" data-go="xadm:ops-hs-mailCfg">取消</button><button type="submit">'+icon('checkSmall')+'保存配置</button></div>'
  +'</article></form>'
}
function admOpsTemplatesHTML(data,sub){
 const list=Array.isArray(data)?data:[]
 let on=0;for(const x of list)if(x&&x.enabled)on++
 const pills='<div class="admHallStats"><span class="admPill gray">'+icon('mail')+'模板总数 <b>'+list.length+'</b></span><span class="admPill green">'+icon('checkSmall')+'已启用 <b>'+on+'</b></span><span class="admPill gray">'+icon('clock')+'已停用 <b>'+(list.length-on)+'</b></span></div>'
 let html=admOpsHeadHTML(sub)+pills
 if(!list.length)return html+admOpsEmptyHTML('mail','暂无邮件模板','后端没有返回邮件模板。')
 html+='<div class="admOpsList">'+list.map(x=>{
  const code=x.templateCode||x.code||''
  const enabled=!!x.enabled
  const tone=enabled?'green':'gray'
  const body=(x.htmlTemplate||x.textTemplate||'')
  return '<article class="admCard2 '+admToneClass(tone)+'">'
   +'<div class="admCardHead"><span class="admTypeIcon">'+icon('mail')+'</span><span class="admTypeName"><b>'+esc(x.name||code||'未命名模板')+'</b><small>'+esc(code||'—')+'</small></span><span class="admToneBadge">'+icon(enabled?'checkSmall':'clock')+esc(enabled?'已启用':'已停用')+'</span></div>'
   +'<div class="admOpsKV">'
   +'<div><small>模板代码</small><b>'+esc(code||'—')+'</b></div>'
   +'<div><small>邮件主题</small><b>'+esc(x.subjectTemplate||'—')+'</b></div>'
   +'<div><small>变量说明</small><b>'+esc(x.variablesHint||'—')+'</b></div>'
   +'<div><small>更新时间</small><b>'+esc(x.updatedAt?admTime(x.updatedAt):'—')+'</b></div>'
   +'</div>'
   +admOpsFoldBlock('HTML 模板',x.htmlTemplate||'—',true)
   +admOpsFoldBlock('纯文本模板',x.textTemplate||'—',true)
   +(body?'':admOpsEmptyHTML('info','模板正文为空'))
   +admOpsRaw(x)
   +'</article>'
 }).join('')+'</div>'
 return html
}
function admOpsTestMailHTML(templates,sub){
 const list=Array.isArray(templates)?templates:[]
 const opts=list.map(x=>{const c=x.templateCode||x.code||'';return '<option value="'+esc(c)+'">'+esc(c)+(x.name?' · '+esc(x.name):'')+'</option>'}).join('')
 const tplField=list.length
  ?'<label><span>邮件模板 <em>*</em></span><select name="templateCode" required>'+opts+'</select></label>'
  :admOpsField('模板代码','templateCode','text','','例如 VERIFY_CODE',true)
 return admOpsHeadHTML(sub)
  +'<form class="admForm admOpsForm" data-ops-form="testMail" novalidate>'
  +'<article class="admCard2 admOpsFormCard adm-tone-green">'
  +'<div class="admCardHead"><span class="admTypeIcon">'+icon('send')+'</span><span class="admTypeName"><b>发送测试邮件</b><small>admin/mail/test-send</small></span><span class="admToneBadge">真实发信</span></div>'
  +'<div class="admFormRow">'
  +admOpsField('收件邮箱','to','email','','name@example.com',true)
  +tplField
  +'</div>'
  +'<label style="margin-top:9px"><span>模板变量 JSON（选填）</span><textarea name="variables" rows="4" placeholder=\'{"code":"123456","name":"测试"}\'></textarea></label>'
  +'<p class="admOpsFormHint">'+icon('info')+'<span>会用所选邮件模板真实发送一封测试邮件，请确认收件邮箱无误；变量需要是 JSON 对象。</span></p>'
  +'<div class="admOpsFormErr error" role="alert"></div>'
  +'<div class="admOpsFormActs"><button type="button" data-go="xadm:ops-hs-templates">查看邮件模板</button><button type="submit">'+icon('send')+'发送测试邮件</button></div>'
  +'</article></form>'
}
/* 短信通道 */
function admOpsSmsHTML(data,sub){
 data=data&&typeof data==='object'?data:{}
 const list=Array.isArray(data.providers)?data.providers:[]
 const active=String(data.activeProvider|| '')
 const activeName=ADM_OPS_SMS_NAMES[active]||active||'未设置'
 const pills='<div class="admHallStats">'
  +'<span class="admPill green">'+icon('sms')+'当前通道 <b>'+esc(activeName)+'</b></span>'
  +'<span class="admPill gray">'+icon('list')+'通道数量 <b>'+list.length+'</b></span>'
  +'<span class="admPill '+(data.dryRunEnabled?'yellow':'gray')+'">'+icon('alert')+'试运行模式 <b>'+(data.dryRunEnabled?'开启':'关闭')+'</b></span>'
  +'</div>'
 let html=admOpsHeadHTML(sub,btn('xadm:ops-hs-setSms',icon('refreshCw')+'切换通道','admAct admOpsHeadBtn'))+pills
 if(!list.length)return html+admOpsEmptyHTML('sms','暂无短信通道','后端没有返回短信服务商列表。')
 html+='<div class="admOpsList">'+list.map(p=>{
  const name=p.provider||''
  const zh=ADM_OPS_SMS_NAMES[name]||name
  const isActive=String(name)===active
  const configured=!!p.configured
  const tone=isActive?(configured?'green':'yellow'):(configured?'gray':'yellow')
  const badge=isActive?'当前生效':(configured?'待用通道':'未配置')
  const settings=p.settings&&typeof p.settings==='object'?Object.entries(p.settings).map(([k,v])=>k+' = '+(String(v)==='***CONFIGURED***'?'已配置（已脱敏）':(v||'（空）'))).join('\n'):'—'
  return '<article class="admCard2 '+admToneClass(tone)+'">'
   +'<div class="admCardHead"><span class="admTypeIcon">'+icon('sms')+'</span><span class="admTypeName"><b>'+esc(zh)+'</b><small>'+esc(name||'—')+'</small></span><span class="admToneBadge">'+icon(configured?'checkSmall':'clock')+esc(badge)+'</span></div>'
   +'<div class="admOpsKV">'
   +'<div><small>服务商代码</small><b>'+esc(name||'—')+'</b></div>'
   +'<div><small>配置状态</small><b>'+esc(configured?'已配置':'未配置')+'</b></div>'
   +'<div><small>外部校验</small><b>'+esc(p.supportsExternalVerify?'支持':'不支持')+'</b></div>'
   +'</div>'
   +admOpsFoldBlock('通道参数',settings,true)
   +'<div class="admCardActions">'+(isActive?'<span class="admActionHint green">'+icon('checkSmall')+'当前生效通道</span>':btn('xadm:ops-switch-'+encodeURIComponent(name),icon('refreshCw')+'切换到此通道','admAct yellow'))+'</div>'
   +admOpsRaw(p)
   +'</article>'
 }).join('')+'</div>'
 return html
}
function admOpsSmsFormHTML(data,sub){
 data=data&&typeof data==='object'?data:{}
 const list=Array.isArray(data.providers)?data.providers:[]
 const active=String(data.activeProvider||'')
 const opts=list.map(p=>{const n=p.provider||'';return '<option value="'+esc(n)+'"'+(String(n)===active?' selected':'')+'>'+esc(ADM_OPS_SMS_NAMES[n]||n)+'（'+esc(n)+'）'+(p.configured?' · 已配置':' · 未配置')+'</option>'}).join('')
 return admOpsHeadHTML(sub)
  +'<form class="admForm admOpsForm" data-ops-form="setSms" novalidate>'
  +'<article class="admCard2 admOpsFormCard adm-tone-yellow">'
  +'<div class="admCardHead"><span class="admTypeIcon">'+icon('sms')+'</span><span class="admTypeName"><b>切换生效短信通道</b><small>admin/sms/active</small></span><span class="admToneBadge">切换后立即生效</span></div>'
  +'<div class="admFormRow">'
  +'<label><span>生效通道 <em>*</em></span><select name="provider" required>'+(opts||'<option value="">暂无可用通道</option>')+'</select></label>'
  +'</div>'
  +'<div class="admOpsChecks">'+admOpsCheck('dryRunEnabled','开启试运行模式（Dry-run）',!!data.dryRunEnabled)+'</div>'
  +'<p class="admOpsFormHint">'+icon('info')+'<span>切换后验证码会通过所选通道发送；如果该通道未配置，请先在“通道状态”检查参数。</span></p>'
  +'<div class="admOpsFormErr error" role="alert"></div>'
  +'<div class="admOpsFormActs"><button type="button" data-go="xadm:ops-hs-sms">取消</button><button type="submit">'+icon('checkSmall')+'确认切换</button></div>'
  +'</article></form>'
}
function admOpsSwitchAsk(provider){
 const zh=ADM_OPS_SMS_NAMES[provider]||provider
 const dry=!!(admState.opsData&&admState.opsData.dryRunEnabled)
 admAsk('切换短信通道','确认把生效短信通道切换为「'+zh+'」？','',async()=>{
  await api('admin/sms/active','put',{provider,dryRunEnabled:dry})
  await admOpsLoad();setTimeout(()=>notice('已切换短信通道',1),0)
 },'yellow')
}
/* Webhook 集成 */
function admOpsWebhooksHTML(data,sub){
 const list=Array.isArray(data)?data:[]
 let on=0;for(const x of list)if(x&&x.enabled)on++
 const pills='<div class="admHallStats"><span class="admPill gray">'+icon('webhook')+'Webhook 总数 <b>'+list.length+'</b></span><span class="admPill green">'+icon('checkSmall')+'已启用 <b>'+on+'</b></span><span class="admPill gray">'+icon('clock')+'已停用 <b>'+(list.length-on)+'</b></span></div>'
 let html=admOpsHeadHTML(sub,btn('xadm:ops-hs-addHook',icon('plus')+'新建 Webhook','admAct admOpsHeadBtn'))+pills
 if(!list.length)return html+admOpsEmptyHTML('webhook','还没有 Webhook','点击右上角“新建 Webhook”创建第一条安全告警 Webhook。')
 html+='<div class="admOpsList">'+list.map(x=>{
  const enabled=!!x.enabled
  const tone=enabled?'green':'gray'
  const events=Array.isArray(x.eventTypes)&&x.eventTypes.length?x.eventTypes.join(' · '):'全部事件'
  return '<article class="admCard2 '+admToneClass(tone)+'">'
   +'<div class="admCardHead"><span class="admTypeIcon">'+icon('webhook')+'</span><span class="admTypeName"><b>'+esc(x.name||'Webhook')+'</b><small>#'+esc(admShortId(x.id))+'</small></span><span class="admToneBadge">'+icon(enabled?'checkSmall':'clock')+esc(enabled?'已启用':'已停用')+'</span></div>'
   +'<div class="admOpsKV">'
   +'<div><small>事件类型</small><b>'+esc(events)+'</b></div>'
   +'<div><small>签名密钥</small><b>'+esc(x.secretKey?'已配置':'未配置')+'</b></div>'
   +'<div><small>创建时间</small><b>'+esc(x.createdAt?admTime(x.createdAt):'—')+'</b></div>'
   +'<div><small>更新时间</small><b>'+esc(x.updatedAt?admTime(x.updatedAt):'—')+'</b></div>'
   +'</div>'
   +admOpsFoldBlock('目标地址',x.targetUrl||'—',true)
   +admOpsRaw(x)
   +'</article>'
 }).join('')+'</div>'
 return html
}
function admOpsAddHookHTML(sub){
 return admOpsHeadHTML(sub)
  +'<form class="admForm admOpsForm" data-ops-form="addHook" novalidate>'
  +'<article class="admCard2 admOpsFormCard adm-tone-green">'
  +'<div class="admCardHead"><span class="admTypeIcon">'+icon('webhook')+'</span><span class="admTypeName"><b>新建 Webhook</b><small>admin/webhooks</small></span><span className="admToneBadge">安全告警推送</span></div>'
  +'<div class="admFormRow">'
  +admOpsField('名称','name','text','','例如：安全告警群',true)
  +admOpsField('目标地址','targetUrl','url','','https://example.com/webhook',true)
  +admOpsField('签名密钥','secretKey','text','','选填，用于请求签名')
  +admOpsField('事件类型','eventTypes','text','','例如 REPORT_HANDLED, USER_BANNED')
  +'</div>'
  +'<div class="admOpsChecks">'+admOpsCheck('enabled','创建后立即启用',true)+'</div>'
  +'<p class="admOpsFormHint">'+icon('info')+'<span>事件类型用逗号或空格分隔；留空表示订阅全部事件。目标地址必须是完整的 http:// 或 https:// 地址。</span></p>'
  +'<div class="admOpsFormErr error" role="alert"></div>'
  +'<div class="admOpsFormActs"><button type="button" data-go="xadm:ops-hs-webhooks">取消</button><button type="submit">'+icon('checkSmall')+'创建 Webhook</button></div>'
  +'</article></form>'
}
async function admOpsSubmit(f){
 const kind=f.dataset.opsForm
 const err=f.querySelector('.admOpsFormErr'),sb=f.querySelector('button[type="submit"]')
 const fail=m=>{if(err){err.style.color='';err.textContent=m||'操作失败'}}
 const fd=Object.fromEntries(new FormData(f).entries())
 const ck=n=>!!f.querySelector('[name="'+n+'"]')?.checked
 if(err){err.style.color='';err.textContent=''}
 if(sb)sb.disabled=true
 try{
  if(kind==='setMailCfg'){
   const portRaw=String(fd.port||'').trim(),port=portRaw?Number(portRaw):null
   if(!String(fd.host||'').trim())throw Error('请填写 SMTP 主机')
   if(!Number.isInteger(port)||port<=0||port>65535)throw Error('端口需要是 1–65535 的整数')
   const body={dynamicEnabled:ck('dynamicEnabled'),host:String(fd.host).trim(),port,username:String(fd.username||'').trim(),auth:ck('auth'),starttls:ck('starttls'),ssl:ck('ssl'),fromAddress:String(fd.fromAddress||'').trim(),fromName:String(fd.fromName||'').trim(),brandName:String(fd.brandName||'').trim()}
   if(fd.password)body.password=fd.password
   await api('admin/mail/config','put',body)
   notice('邮件配置已更新',1);admState.opsSub='mailCfg';admOpsSyncChrome();await admOpsLoad();return
  }
  if(kind==='testMail'){
   const to=String(fd.to||'').trim(),code=String(fd.templateCode||'').trim()
   if(!to)throw Error('请填写收件邮箱')
   if(!code)throw Error('请选择或填写邮件模板')
   let variables={}
   const raw=String(fd.variables||'').trim()
   if(raw){
    try{const o=JSON.parse(raw);if(!o||typeof o!=='object'||Array.isArray(o))throw Error('');variables=o}
    catch(e){throw Error('模板变量必须是 JSON 对象，例如 {"code":"123456"}')}
   }
   await api('admin/mail/test-send','post',{to,templateCode:code,variables})
   notice('测试邮件已发送',1)
   if(err){err.style.color='#15803d';err.textContent='测试邮件已发送，请检查收件箱。'}
   return
  }
  if(kind==='setSms'){
   const provider=String(fd.provider||'').trim()
   if(!provider)throw Error('请选择短信通道')
   await api('admin/sms/active','put',{provider,dryRunEnabled:ck('dryRunEnabled')})
   notice('短信通道已切换',1);admState.opsSub='sms';admOpsSyncChrome();await admOpsLoad();return
  }
  if(kind==='addHook'){
   const name=String(fd.name||'').trim(),url=String(fd.targetUrl||'').trim()
   if(!name)throw Error('请填写 Webhook 名称')
   if(!url)throw Error('请填写目标地址')
   try{const u=new URL(url);if(u.protocol!=='http:'&&u.protocol!=='https:')throw Error('')}
   catch(e){throw Error('目标地址必须是 http:// 或 https:// 开头的完整地址')}
   const eventTypes=String(fd.eventTypes||'').split(/[\s,，;；]+/).map(x=>x.trim()).filter(Boolean)
   await api('admin/webhooks','post',{name,targetUrl:url,secretKey:String(fd.secretKey||'').trim(),eventTypes,enabled:ck('enabled')})
   notice('Webhook 已创建',1);admState.opsSub='webhooks';admOpsSyncChrome();await admOpsLoad();return
  }
 }catch(ex){fail(ex.message||'操作失败')}
 finally{if(sb)sb.disabled=false}
}
document.addEventListener('submit',async e=>{
 const f=e.target.closest('form[data-ops-form]');if(!f)return
 e.preventDefault();await admOpsSubmit(f)
})
/* ---------- 通用列表：按类型 SVG + 时间戳，不铺原始 JSON ---------- */
function admRowsHTML(data){
 const list=Array.isArray(data)?data:(data&&typeof data==='object'?Object.values(data).find(v=>Array.isArray(v))||null:null)
 if(list&&list.length)return '<div class="admRows">'+list.slice(0,120).map(x=>{
  if(!x||typeof x!=='object')return '<div class="admRow"><div class="admRowMain"><b>'+esc(String(x))+'</b></div></div>'
  const action=String(x.action||x.type||x.targetType||x.status||'记录').toUpperCase()
  const ic=action.includes('LOGIN')?'user':action.includes('FOUR_EYES')?'eyeCheck':action.includes('PENALT')?'gavel':action.includes('REPORT')?'flag':action.includes('MODERATION')?'ticket':action.includes('CONFIG')?'settings':action.includes('MAIL')?'mail':action.includes('WEBHOOK')?'webhook':action.includes('SENSITIVE')?'list':'ticket'
  const title=x.title||x.name||x.word||x.code||x.key||x.username||x.topicTitle||x.action||x.reason||('记录 #'+(x.id??''))
  const sub=[x.status||x.state,x.role||x.targetType||x.type,x.createdAt||x.createdTime||x.at].filter(Boolean).join(' · ')
  const time=x.createdAt||x.createdTime||x.at||x.updatedAt||''
  return '<details class="admRow"><summary><span class="admRowIcon">'+icon(ic)+'</span><span class="admRowMain"><b>'+esc(title)+'</b><small>'+esc(sub)+'</small></span>'+(time?'<span class="admRowTime">'+icon('clock')+esc(admTime(time))+'</span>':'')+'</summary>'+format(x)+'</details>'
 }).join('')+'</div>'
 if(list&&!list.length)return '<div class="empty">'+icon('info')+'暂无记录</div>'
 if(data&&typeof data==='object')return '<div class="admRows"><div class="admRow"><div class="admRowMain"><b>'+esc('返回结果')+'</b><small>'+esc(Object.keys(data).join(' · '))+'</small></div></div></div><details class="admRaw"><summary>查看原始数据</summary>'+format(data)+'</details>'
 return format(data??'无返回数据')
}
async function admRun(p,t){
 admState.cur={g:admState.g,p,t}
 const box=$('#admResult');if(!box)return
 box.innerHTML='<div class="empty">'+icon('refreshCw')+'加载中</div>'
 try{
  const data=await api(p)
  if(!box.isConnected)return
  box.innerHTML='<div class="admResHead"><h2>'+esc(t)+'</h2>'+btn('xadm:reload',icon('refreshCw')+'刷新','link')+'</div>'+admRowsHTML(data)
 }catch(e){
  if(!box.isConnected)return
  box.innerHTML='<div class="admResHead"><h2>'+esc(t)+'</h2></div><div class="empty">'+icon('alert')+esc(e.status===403?'当前账号没有这项权限（403）':e.message)+'</div>'
 }
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-go^="xadm:"]');if(!b)return
 const a=b.dataset.go.slice(5)
 try{
  if(a==='home'){
   if(location.pathname!=='/admin'||!admState.role||!admState.me){location.assign('/admin');return}
   if(!admPc()){admState.g=0;admState.cur=null;admState.home=true;return admConsoleMobile()}
   admTabsInit();admOpenTab(0,'home','首页','home');return
  }
  if(a==='help'){admState.helpOpen=!admState.helpOpen;const h=$('#admHelp');if(h)h.classList.toggle('on',admState.helpOpen);b.classList.toggle('on',admState.helpOpen);return}
  if(a==='meMenu'){if(admPc()){admToggleUserDrop();return}return}
  if(a==='theme'){admCloseUserDrop();admThemeOpen();return}
  if(a==='profile'||a==='profileAvatar'||a==='profileName'){admCloseUserDrop();admProfileOpen();setTimeout(()=>{const f=$('#admProfileForm');if(!f)return;if(a==='profileAvatar'){const inp=f.querySelector('input[name="avatar"]');if(inp)inp.click()}else if(a==='profileName'){const inp=f.querySelector('input[name="nickname"]');if(inp){inp.focus();inp.select()}}},120);return}
  if(a==='themeClose'){admThemeClose();return}
  if(a==='tab'){const id=b.dataset.tabOpen;if(!id)return;if(id!==admState.activeTab)admTabSave();const t=(admState.tabs||[]).find(x=>x.id===id);return admTabGo(t)}
  if(a==='closetab'){admCloseTab(b.dataset.tabClose||'');return}
  if(a==='reloadtab'){
   if(admState.activeTab==='home'){admOverview();return}
   const t=admTabCur();if(!t)return;if(t.snap)Object.assign(admState,t.snap);admState.tabs=admState.tabs.map(x=>x.id===t.id?{...x,fresh:true}:x);admTabGo(admState.tabs.find(x=>x.id===t.id));return
  }
  if(a==='tabopen'){const gi=+(b.dataset.tabGroup??0);return admOpenTab(gi,b.dataset.tabTarget||'',b.dataset.tabTitle||'',b.dataset.tabIcon||'')}
  if(a==='enter')return admConsole()
  if(a==='reload'){if(admState.cur)admRun(admState.cur.p,admState.cur.t);return}
  if(a==='reloadHall'){admState.hallLoaded=false;return admHallLoad()}
  if(a.startsWith('jump')){
   const gi=+a.slice(4),subs=(admState.groups[gi]&&admSideSubs(admState.groups[gi]))||[],f=subs[0]
   admSideOpen(gi,true);if(f&&f.go!=='home'&&f.go!=='ov-overview'){admState.cur=null;return admOpenTab(gi,f.go,f.t)}admState.g=gi;admState.cur=null;return admConsole()
  }
  if(a.startsWith('grp')){
   const gi=+a.slice(3)
   if(matchMedia('(min-width:1024px)').matches){
    /* PC：腾讯云式多分组展开，点一级只展开/收起，不跳页 */
    admSideOpen(gi,!admSideIsOpen(gi));admDock();return
   }
   admState.g=gi;admState.openGroups=[gi];admState.cur=null;return admConsole()
  }
  if(a==='side'){
   const gi=+(b.closest('.admNavGroup')?.dataset.admGroup??admState.g),t=b.dataset.sideTarget||''
   const title=(b.querySelector('span')?.textContent||'').trim()
   admSideOpen(gi,true)
   if(t==='home'||t==='ov-overview')return admOpenTab(gi,'home','首页','home')
   admState.cur=null;admState.pendingSide=''
   return admOpenTab(gi,t,title)
  }
  if(a.startsWith('hk-')){admState.hallModule=a.slice(3);const m=admHallMod(),subs=admSubsFor(m);admState.hallSub=subs.length?subs[0][0]:'all';admHallRender();return}
  if(a.startsWith('hf-')){admState.hallSub=a.slice(3);admHallRender();return}
  if(a.startsWith('act-')){return admRunAction(a.slice(4))}
  if(a==='opsReload'){return admOpsLoad()}
  if(a.startsWith('ops-hk-')){admState.opsModule=a.slice(7);const m=admOpsMod();admState.opsSub=m.subs[0].key;admOpsSyncChrome();return admOpsLoad()}
  if(a.startsWith('ops-hs-')){admState.opsSub=a.slice(7);admOpsSyncChrome();return admOpsLoad()}
  if(a.startsWith('ops-replay-')){return admOpsReplay(a.slice(11))}
  if(a.startsWith('ops-switch-')){return admOpsSwitchAsk(decodeURIComponent(a.slice(11)))}
  if(a.startsWith('item')){
   const it=admState.groups[admState.g]?.items[+a.slice(4)];if(!it)return
   if(it.m==='get')return admRun('/api/v1/'+it.p,it.t)
   await ready
   return openOp(it.p,it.m,{},it.t)
  }
 }catch(err){notice(err.message)}
})
document.addEventListener('click',e=>{
 if(!e.target.closest('.admUserMenu'))admCloseUserDrop()
 if(e.target.closest('[data-go="logout"]'))admCloseUserDrop()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dlg.open){admCloseUserDrop();admThemeClose()}
})
/* 星绒社区 3007 · 管理台
   只走上游 8080 的 /api/v1/admin/** 接口与当前账号会话（Bearer），不新增端口、不引入本地密钥。
   审核大厅：中文工单卡片 + 红黄绿紫状态 + 双人审批/纪念账号 + SVG + 时间戳。 */
const ADM_ROLE={ADMIN:'最高管理员',MODERATOR:'内容审核员'}
function admPc(){return typeof matchMedia==='function'&&matchMedia('(min-width:1024px)').matches}
const ADM_ICON={概览:'home',审核:'shield',用户:'user',EHR:'userCheck',管理:'userCheck',内容:'book',规则:'book',运维:'settings'}
Object.assign(symbols,{
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 gavel:'<path d="m14 4 6 6M12 6l6 6M4 20l8-8M3 17l4 4 4-4-4-4-4 4Z"/>',
 ban:'<circle cx="12" cy="12" r="9"/><path d="m5.7 5.7 12.6 12.6"/>',
 mute:'<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 5 6M21 9l-5 6"/>',
 unlock:'<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 7.5-2"/>',
 scale:'<path d="M12 3v18M5 7h14M7 7l-3 6a3 3 0 0 0 6 0L7 7ZM17 7l-3 6a3 3 0 0 0 6 0l-3-6ZM7 21h10"/>',
 flower:'<circle cx="12" cy="12" r="2"/><path d="M12 10c-2-4-7-4-7-1s4 4 7 3c2 4 7 4 7 1s-4-4-7-3c-3-2-5-7-2-7s3 4 2 7c3 2 5 7 2 7s-3-4-2-7Z"/>',
 eyeCheck:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><path d="m8.5 12 2.3 2.3 4.4-4.6"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
 send:'<path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/>',
 sms:'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10 18h4M8 7h8M8 11h5"/>',
 webhook:'<path d="M8 12a4 4 0 1 1 4 4M16 12a4 4 0 1 0-4 4M12 16v3"/>',
 database:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6M4 11.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
 megaphone:'<path d="M3 11v3l4 1v4h3v-3l11 4V5L7 10H3Z"/><path d="M7 14v4"/>',
 book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 0 2 2h13"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/>',
 workflow:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><path d="M10 6.5h4a3 3 0 0 1 3 3V14M6.5 10v4a3 3 0 0 0 3 3H14"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 3.8 2.3c-.9.6-1.3 1.1-1.3 2.2M12 17h.01"/>',
 checkSmall:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 xSmall:'<path d="m6 6 12 12M18 6 6 18"/>',
 warning:'<path d="M12 3 2 20h20L12 3Z"/><path d="M12 9v5M12 17.5h.01"/>',
 ticket:'<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7Z"/><path d="M9 5v14"/>',
 userX:'<circle cx="9" cy="8" r="4"/><path d="M2.5 20.5c1.3-3.7 3.7-5.4 6.5-5.4s5.2 1.7 6.5 5.4M17 8l4 4M21 8l-4 4"/>',
 shieldCheck:'<path d="M12 3 4.5 6v5.5c0 4.7 3.2 8 7.5 9.5 4.3-1.5 7.5-4.8 7.5-9.5V6L12 3Z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
 refreshCw:'<path d="M20 6v5h-5M4 18v-5h5"/><path d="M6.1 8.5A7 7 0 0 1 18.5 7l1.5 4M4 13l1.5 4A7 7 0 0 0 18 15.5"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 barcode:'<path d="M4 5v14M8 5v14M11 5v14M15 5v14M18 5v14M21 5v14"/>',
 userCheck:'<circle cx="9" cy="8" r="4"/><path d="M2.5 20.5c1.3-3.7 3.7-5.4 6.5-5.4s5.2 1.7 6.5 5.4M16 11l2 2 4-4"/>',
 clipboard:'<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V2.8h6V4M8.5 10h7M8.5 14h7M8.5 18h4"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2 12h2.2M19.8 12H22M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56"/>',
 moon:'<path d="M20.5 14.2A8.6 8.6 0 1 1 9.8 3.5a7 7 0 0 0 10.7 10.7Z"/>',
 monitor:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
 palette:'<path d="M12 3a9 9 0 1 0 0 18h1.4a2 2 0 0 0 1.3-3.5 1.8 1.8 0 0 1 1.2-3.2H17a4 4 0 0 0 4-4A8.9 8.9 0 0 0 12 3Z"/><circle cx="7.8" cy="10" r="1"/><circle cx="10.5" cy="7.2" r="1"/><circle cx="14.2" cy="7.4" r="1"/>',
 edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4L16.5 3.5Z"/>',
 message:'<path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z"/><path d="M8 12h.01M12 12h.01M16 12h.01"/>',
 camera:'<path d="M4 8h3l1.5-2h7L17 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z"/><circle cx="12" cy="14" r="3.2"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 zoom:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6M11 8v6"/>'
})
const ADM_GROUPS=[
{t:'概览',ic:'home',items:[
{k:'overview',t:'治理概览',ic:'grid',d:'核心数据与待办入口',p:'admin/analytics/overview',m:'get'}]},
{t:'审核',ic:'shield',items:[
{k:'reports',t:'举报队列',ic:'flag',d:'用户举报的内容/用户',p:'admin/reports',m:'get'},
{k:'modTasks',t:'审核任务',ic:'ticket',d:'待领取和待审核工单',p:'admin/moderation/tasks',m:'get'},
{k:'appeals',t:'内容申诉',ic:'scale',d:'用户对内容处理的申诉',p:'admin/appeals/content',m:'get'},
{k:'approvals',t:'四眼双人审批',ic:'eyeCheck',d:'高风险操作双人审批',p:'admin/approvals/pending',m:'get'},
{k:'submitApproval',t:'发起双人审批',ic:'workflow',d:'封号/解封等高风险操作',p:'admin/approvals',m:'post'},
{k:'memorials',t:'纪念账号审批',ic:'flower',d:'纪念账号设置双人审批',p:'admin/memorials/requests',m:'get'},
{k:'auditHistory',t:'审批留痕',ic:'clock',d:'查看后端审批审计日志',p:'admin/audit-logs',m:'get'}]},
{t:'用户',ic:'user',items:[
{k:'user360',t:'用户诊断视图',ic:'user',d:'资料/会话/最近审计',p:'admin/ops/users/{userId}/360',m:'get'},
{k:'penalty',t:'下达处罚',ic:'gavel',d:'警告、禁言、封号等',p:'admin/penalties',m:'post'},
{k:'liftPenalty',t:'解除处罚',ic:'unlock',d:'提前解除生效处罚',p:'admin/penalties/{id}/lift',m:'post'},
{k:'penaltyAppeal',t:'处罚申诉复核',ic:'scale',d:'复核处罚申诉',p:'admin/penalties/appeals/{appealId}/review',m:'post'},
{k:'trustLevel',t:'论坛信任等级',ic:'shieldCheck',d:'调整用户信任等级',p:'admin/forum/users/{userId}/trust-level',m:'put'},
{k:'auditLogs',t:'审计日志',ic:'book',d:'后端哈希链审计记录',p:'admin/audit-logs',m:'get'},
{k:'auditVerify',t:'审计链校验',ic:'checkSmall',d:'校验审计链完整性',p:'admin/audit/verify',m:'get'}]},
{t:'规则',ic:'book',items:[]},
{t:'运维',ic:'settings',items:[
{k:'dead',t:'死信事件',ic:'alert',d:'Outbox 死信队列',p:'admin/outbox/dead',m:'get'},
{k:'retry',t:'重放事件',ic:'refreshCw',d:'重放死信事件',p:'admin/outbox/{id}/retry',m:'post'},
{k:'mailCfg',t:'邮件配置',ic:'mail',d:'查看动态邮件配置',p:'admin/mail/config',m:'get'},
{k:'setMailCfg',t:'修改邮件配置',ic:'mail',d:'更新 SMTP 配置',p:'admin/mail/config',m:'put'},
{k:'templates',t:'邮件模板',ic:'mail',d:'查看邮件模板',p:'admin/mail/templates',m:'get'},
{k:'testMail',t:'测试发信',ic:'send',d:'发送测试邮件',p:'admin/mail/test-send',m:'post'},
{k:'sms',t:'短信通道',ic:'sms',d:'查看短信通道',p:'admin/sms/providers',m:'get'},
{k:'setSms',t:'切换短信通道',ic:'sms',d:'切换生效短信通道',p:'admin/sms/active',m:'put'},
{k:'webhooks',t:'Webhook 列表',ic:'webhook',d:'查看 Webhook',p:'admin/webhooks',m:'get'},
{k:'addHook',t:'新建 Webhook',ic:'webhook',d:'创建 Webhook',p:'admin/webhooks',m:'post'}]},
{t:'EHR',ic:'userCheck',items:[]}
]
const admState={role:'',me:null,groups:[],g:0,openGroups:null,cur:null,deepKey:'',pendingSide:'',hallModule:'todo',hallSub:'all',hallItems:[],hallLoaded:false,hallLoading:false,acts:{},helpOpen:false,perms:null,permsLoaded:false,userTab:'trace',userQuery:'',userResults:null,userSelected:null,userSelectedRaw:null,userIndex:null,userIndexLoading:false,userAuditLogs:[],userAuditVerify:null,userAuditLoading:false,userSearchTimer:0,userTabTick:0,opsModule:'dead',opsSub:'dead',opsData:null,opsRaw:null,tabs:null,activeTab:'home',home:true,themeOpen:false,profileOpen:false,homeLoaded:false}
let admRole=sessionStorage.getItem('admRole')||'',admKey='',admJump=0
function admThemePrefs(){const t=admThemeGet();return {mode:t.mode,primary:t.accent,compact:!!t.compact,tabs:t.tabs!==false}}
/* ---------- 浏览器式多标签页 ---------- */
function admTabsInit(){
 if(Array.isArray(admState.tabs)&&admState.tabs.length)return
 let saved=[];try{saved=JSON.parse(sessionStorage.getItem('admTabs')||'[]')||[]}catch(e){}
 const home={id:'home',title:'首页',icon:'home',fixed:true,g:0,target:'home'}
 admState.tabs=[home,...(Array.isArray(saved)?saved.filter(x=>x&&x.id&&x.id!=='home'&&x.target).map(x=>({...x,fixed:false})):[])]
 admState.activeTab='home';admState.home=true;admState.g=0
}
function admTabsStore(){try{sessionStorage.setItem('admTabs',JSON.stringify((admState.tabs||[]).filter(t=>!t.fixed)))}catch(e){}}
function admTabCur(){return (admState.tabs||[]).find(t=>t.id===admState.activeTab)||(admState.tabs||[])[0]}
function admTabSnap(){return {hallModule:admState.hallModule,hallSub:admState.hallSub,userTab:admState.userTab,userQuery:admState.userQuery,ruleSec:admState.ruleSec,opsModule:admState.opsModule,opsSub:admState.opsSub,mgrSec:admState.mgrSec,cur:admState.cur?{...admState.cur}:null}}
function admTabSave(){const t=admTabCur();if(t&&!t.fixed){t.snap=admTabSnap();admTabsStore()}}
function admTabGo(tab){
 if(!tab)return
 admState.activeTab=tab.id
 if(tab.id==='home'){admState.home=true;admState.g=0;admState.cur=null;return admConsole()}
 admState.home=false;admState.g=tab.g;admSideOpen(tab.g,true)
 if(tab.snap)Object.assign(admState,tab.snap)
 admConsole()
 if(tab.fresh){tab.fresh=false;admTabsStore();setTimeout(()=>{if(admState.activeTab!==tab.id)return;admSideRun(tab.target);admTabSave();admPaintChrome()},30)}
 else setTimeout(()=>{if(admState.activeTab===tab.id)admDock()},20)
}
function admOpenTab(gi,target,title,ic){
 admTabsInit()
 if(!target||target==='home'||target==='ov-overview'){const h=admState.tabs.find(t=>t.id==='home');admTabSave();return admTabGo(h)}
 admTabSave()
 let tab=admState.tabs.find(t=>t.target===target)
 if(!tab){
  const g=admState.groups[gi]
  tab={id:target,title:title||target,g:gi,target,icon:ic||g?.ic||'grid',fresh:true}
  admState.tabs.push(tab);admTabsStore()
 }
 admTabGo(tab)
}
function admCloseTab(id){
 admTabsInit();if(id==='home')return
 const arr=admState.tabs,idx=arr.findIndex(t=>t.id===id);if(idx<0)return
 const was=admState.activeTab===id;arr.splice(idx,1);admTabsStore()
 if(was){const next=arr[Math.min(idx,arr.length-1)]||arr[0];admTabGo(next)}else admTabBarRefresh()
}
function admTabStripHTML(){
 const arr=admState.tabs||[],mode=document.documentElement.dataset.admTheme==='dark'
 return '<div class="admTabStrip" id="admTabStrip">'
  +'<div class="admTabScroll">'+arr.map(t=>'<div class="admTabItem'+(t.id===admState.activeTab?' on':'')+'" data-tab-id="'+esc(t.id)+'"><button type="button" class="admTabBtn" data-go="xadm:tab" data-tab-open="'+esc(t.id)+'">'+icon(t.icon||'grid')+'<span>'+esc(t.title)+'</span></button>'+(!t.fixed?'<button type="button" class="admTabX" data-go="xadm:closetab" data-tab-close="'+esc(t.id)+'" aria-label="关闭 '+esc(t.title)+'">'+icon('xSmall')+'</button>':'')+'</div>').join('')+'</div>'
  +'<div class="admTabTools"><button type="button" class="admTabTool" data-go="xadm:reloadtab" title="刷新当前页" aria-label="刷新当前页">'+icon('refreshCw')+'</button></div></div>'
}
function admTabBarRefresh(){const el=$('#admTabStrip');if(el)el.outerHTML=admTabStripHTML();admPaintChrome();document.documentElement.dataset.admNoTabs=(admThemeGet().tabs===false)?'1':'0'}
function admPaintChrome(){
 const dark=document.documentElement.dataset.admTheme==='dark'
 document.querySelectorAll('.admThemeBtn').forEach(b=>{b.innerHTML=icon(dark?'moon':'sun');b.title=dark?'切换为浅色主题':'切换为深色主题';b.dataset.dark=dark?'1':'0'})
 if(typeof admTopAvatarHydrate==='function')admTopAvatarHydrate()
}
function admRefreshThemePanel(){if(typeof admThemeRender==='function')admThemeRender()}
const admUserCache=new Map(),admMediaCache=new Map(),admTargetCache=new Map()
function admGreet(){const h=new Date().getHours();return h<5?'晚安':h<11?'早上好':h<14?'中午好':h<18?'下午好':'晚上好'}
function admSync(){
 const key=user?String(user.accessToken||'').slice(-16):''
 if(key===admKey)return
 admKey=key
 if(!key){admRole='';sessionStorage.removeItem('admRole');return}
 api('users/me').then(p=>{admRole=p?.role||'USER';sessionStorage.setItem('admRole',admRole);if($('#top')&&admRole!=='USER')bar()}).catch(()=>{})
}
function admRoleBtn(){admSync();return user&&admRole&&admRole!=='USER'?'<button type="button" data-go="xadm:home" class="round" aria-label="管理台">'+icon('shield')+'</button>':''}
function admDenied(h,p,action){return '<div class="admDenied">'+icon('lock')+'<h1>'+esc(h)+'</h1><p>'+esc(p)+'</p>'+(action||'')+'</div>'}
function admShortId(v){const s=String(v??'');return s.length>10?s.slice(-8):s}
function admTime(v){
 if(!v)return '—'
 const d=new Date(v);if(isNaN(d.getTime()))return String(v)
 const diff=(Date.now()-d.getTime())/1000
 const rel=diff<60?'刚刚':diff<3600?Math.floor(diff/60)+' 分钟前':diff<86400?Math.floor(diff/3600)+' 小时前':diff<86400*7?Math.floor(diff/86400)+' 天前':d.toLocaleDateString('zh-CN',{month:'2-digit',day:'2-digit'})
 const full=d.toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})
 return rel+' · '+full
}
function admToneClass(t){return 'adm-tone-'+(t||'gray')}

function adminPage(){
 document.title='管理台 · 星绒社区'
 clearTimeout(admJump)
 const hero=$('#hero');hero.className='nohero';hero.innerHTML=''
 const box=$('#content');box.className='subPage admPage'
 document.body.classList.add('admRoute');bar();window.scrollTo(0,0)
 if(!user){box.innerHTML=admDenied('需要登录','管理台只对已登录的星绒社区管理员开放。',btn('a0','去登录','primary'));return}
 const who=user.nickname||user.username||''
 box.innerHTML='<div class="admStage"><div class="admCard" id="admCard">'
 +'<section class="admFace front"><div class="admRail">'+icon('shield')+'<b>星绒社区</b><span>管理台 · ADMIN</span></div>'
 +'<h1>'+admGreet()+'，'+esc(who)+'</h1><p>正在核验管理员身份，请稍候…</p><div class="admSpin" aria-hidden="true"></div></section>'
 +'<section class="admFace back"><div class="admSeal">'+icon('check')+'</div><h1 id="admName">身份验证成功</h1><span class="admBadge" id="admBadge"></span><p id="admWho" class="admWho"></p><ul class="admPerms" id="admPerms"></ul><div class="admSpin admSpinGo" aria-hidden="true"></div></section>'
 +'</div></div><p class="admFoot" id="admFoot">正在验证你的管理员身份，请稍候…</p>'
 admVerify()
}
async function admVerify(){
 try{
  const p=await api('users/me')
  const role=p?.role||'USER'
  if(role==='ADMIN'||role==='MODERATOR'){
   admState.role=role;admState.me=p
   admRole=role;sessionStorage.setItem('admRole',role)
   try{
    const rb=await api('/api/v1/admin/roles/users/'+encodeURIComponent(p.userId))
    admState.perms=Array.isArray(rb?.effectivePermissions)?rb.effectivePermissions:[]
   }catch(e){
    admState.perms=role==='ADMIN'?['analytics:read','audit:read','config:read','config:write','convention:review','forum:admin','badge:grant','mail:write','memorial:approve','moderation:review','penalty:manage','webhook:manage','role:manage','oidc:manage','sms:write','taxonomy:manage','verification:review']:[]
   }
   admState.permsLoaded=true
   const name=p.nickname||p.username||'管理员'
   $('#admName').textContent='身份验证成功'
   $('#admWho').textContent=admGreet()+'，'+name
   $('#admBadge').textContent=admRoleName(role)
   $('#admBadge').dataset.role=role
   const perms=role==='ADMIN'
    ?['审核大厅 · 举报/任务/申诉/双人审批/纪念账号','用户治理 · 处罚/封禁申请/审计日志','EHR · 人员与权限（角色/权限/账号授权）','规则 · 公告/规范/敏感词/动态配置/版块','运维中心 · 邮件/短信/Webhook']
    :['审核大厅 · 举报/任务/申诉/双人审批','纪念账号审批（只读/按权限）','审核留痕与时间戳查看']
   $('#admPerms').innerHTML=perms.map(x=>'<li>'+icon('check')+'<span>'+esc(x)+'</span></li>').join('')
   $('#admFoot').textContent='验证通过，正在进入管理台…'
   setTimeout(()=>{const c=$('#admCard');if(c)c.classList.add('ok')},260)
   admJump=setTimeout(()=>{if(location.pathname==='/admin'&&dlg&&!dlg.open)admConsole()},1550)
  }else{
   $('#admName').textContent='当前为普通用户'
   $('#admWho').textContent=admGreet()+'，'+(p?.nickname||p?.username||'')
   $('#admBadge').textContent='普通用户';$('#admBadge').dataset.role='USER'
   $('#admPerms').innerHTML='';const sp=$('.admSpinGo');if(sp)sp.remove()
   $('#admFoot').textContent='管理台仅对管理员开放，正在返回个人页面…'
   const c=$('#admCard');if(c)c.classList.add('ok')
   admJump=setTimeout(()=>{if(location.pathname==='/admin')location.assign('/community')},1200)
  }
 }catch(e){$('#content').innerHTML=admDenied('核验失败',e.status===401?'登录状态已过期，请重新登录。':e.message,btn('a0','重新登录','primary'))}
}
function admSideSubs(x){
 const n=x.t
 if(n==='概览')return [{t:'工作台首页',go:'home'}]
 if(n==='审核')return admHallModules().map(m=>({t:m.t,go:'hk-'+m.key,count:m.key}))
 if(n==='用户')return ADM_USER_TABS.filter(t=>{try{return admUserTabAllowed(t.k)}catch(e){return true}}).map(t=>({t:t.t,go:'ut-'+t.k}))
 if(n==='规则')return ADM_RULES.map(m=>({t:m.t,go:'rule-sec-'+m.key}))
 if(n==='运维')return ADM_OPS_MODULES.map(m=>({t:m.t,go:'ops-hk-'+m.key}))
 if(n==='EHR'||n==='管理')return ADM_MGR_SECTIONS.map(m=>({t:m.t,go:'mgr-sec-'+m.key}))
 return []
}
function admSideActive(x){
 const n=x.t
 if(n==='概览')return 'home'
 if(n==='审核')return 'hk-'+admState.hallModule
 if(n==='用户')return 'ut-'+admState.userTab
 if(n==='规则'){try{const c=admRuleResolve();if(c&&c.mod)return 'rule-sec-'+c.mod.key}catch(e){}return 'rule-sec-'+(admState.ruleSec||'policy')}
 if(n==='运维')return 'ops-hk-'+admState.opsModule
 if(n==='EHR'||n==='管理')return 'mgr-sec-'+(admState.mgrSec||'roles')
 return ''
}
function admSideRun(t){
 const b=document.querySelector('#content [data-go="xadm:'+t+'"]')
 if(b){b.click();setTimeout(()=>admDock(),20);return false}
 return false
}
function admSideIsOpen(i){return Array.isArray(admState.openGroups)&&admState.openGroups.includes(i)}
function admSideOpen(i,on){
 if(!Array.isArray(admState.openGroups))admState.openGroups=[]
 const k=admState.openGroups.indexOf(i)
 if(on&&k<0)admState.openGroups.push(i)
 if(!on&&k>=0)admState.openGroups.splice(k,1)
}
function admDock(){
 const dock=$('nav');if(!dock)return
 dock.hidden=false;dock.classList.add('admNav')
 if(!admPc()){
  dock.innerHTML='<i></i>'+admState.groups.map((x,i)=>btn('xadm:grp'+i,icon(x.ic||ADM_ICON[x.t]||'grid')+esc(x.t))).join('')
  dock.style.setProperty('--index',admState.g)
  dock.style.setProperty('--n',admState.groups.length||5)
  dock.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('on',i===admState.g);b.setAttribute('aria-current',i===admState.g?'page':'false')})
  return
 }
 const me=admState.me||{},role=ADM_ROLE[admState.role]||admState.role||''
 if(!Array.isArray(admState.openGroups))admState.openGroups=[admState.g]
 dock.innerHTML='<div class="admSideHead"><span class="admSideLogo">'+(typeof brand!=='undefined'?brand.replace(/starGrad/g,'starGradAdm'):icon('sparkles'))+'</span><div><b>星绒社区</b><small>ADMIN CONSOLE</small></div></div>'
   +admState.groups.map((x,i)=>{
   const subs=admSideSubs(x),active=i===admState.g?admSideActive(x):'',open=admSideIsOpen(i)
   return '<div class="admNavGroup'+(i===admState.g?' current':'')+(open?' open':'')+'" data-adm-group="'+i+'">'
    +'<button type="button" class="admNavL1'+(i===admState.g?' on':'')+'" data-go="xadm:grp'+i+'" aria-expanded="'+(open?'true':'false')+'">'+icon(x.ic||ADM_ICON[x.t]||'grid')+'<span>'+esc(x.t)+'</span>'+(subs.length?icon('chevronDown'):'').replace('<svg','<svg class="admNavChev"')+'</button>'
    +(subs.length?'<div class="admNavSub"'+(!open?' hidden':'')+'>'+subs.map(s=>'<button type="button" class="admNavSubBtn'+(s.go===active?' on':'')+'" data-go="xadm:side" data-side-target="'+esc(s.go)+'"><span>'+esc(s.t)+'</span>'+(s.count?'<b class="admTabCount admSideCount" data-adm-count="'+esc(s.count)+'"></b>':'')+'</button>').join('')+'</div>':'')
    +'</div>'
  }).join('')
  +'<div class="admSideFoot"><div><b>'+esc(me.nickname||me.username||'管理员')+'</b><small>'+esc(role)+'</small></div><button type="button" class="admSideLogout" data-go="logout" aria-label="退出登录" title="退出登录">'+icon('logout')+'</button></div>'
 dock.style.setProperty('--index',admState.g)
 dock.style.setProperty('--n',admState.groups.length||5)
 if(admState.hallLoaded&&typeof admHallModules==='function'&&typeof admHallModuleRows==='function'){
  const me=admState.me||{},mods=admHallModules()
  dock.querySelectorAll('[data-adm-count]').forEach(el=>{
   const k=el.dataset.admCount,m=mods.find(x=>x.key===k)
   if(!m){el.textContent='';el.hidden=true;return}
   const n=admHallModuleRows(m,me).filter(x=>x.st.tone==='red').length
   el.textContent=n?String(n):'';el.hidden=!n
  })
 }
}
function admRoleName(role){if(role==='ADMIN'&&admPc())return '超级管理员';return ADM_ROLE[role]||role||'管理员'}
function admWeekStart(){const d=new Date(),w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);d.setHours(0,0,0,0);return d.getTime()}
function admArr(d){
 if(Array.isArray(d))return d
 if(d&&typeof d==='object')for(const k of ['items','list','content','records','results'])if(Array.isArray(d[k]))return d[k]
 return []
}
function admDateLabel(){const d=new Date();return d.getFullYear()+'年'+(d.getMonth()+1)+'月'+d.getDate()+'日星期'+['日','一','二','三','四','五','六'][d.getDay()]}
function admCountAt(arr,fields,since){if(!Array.isArray(arr))return null;let n=0;for(const x of arr){if(!x)continue;for(const f of fields){if(!x[f])continue;const t=new Date(x[f]).getTime();if(!isNaN(t)&&t>=since){n++;break}}}return n}
function admPendingStatus(s){return !['APPROVED','REJECTED','RESOLVED','CLOSED','CANCELLED','EXPIRED','DONE','COMPLETED'].includes(String(s||'').toUpperCase())}
function admDeepHref(group,side){return '/admin?g='+encodeURIComponent(group)+(side?'&to='+encodeURIComponent(side):'')}
function admApplyDeepLink(){
 if(!location.search||admState.deepKey===location.search)return
 admState.deepKey=location.search
 const p=new URLSearchParams(location.search),m=p.get('m')||p.get('module')
 const map={
  todo:['审核','todo','all'],reports:['审核','todo','report-open'],tasks:['审核','review','task-claim'],
  appeals:['审核','appeal','pending'],approvals:['审核','review','approval-mine'],memorials:['审核','memorial','mine'],
  audit:['审核','review','history-four'],users:['用户',null,null],rules:['规则',null,null],ops:['运维',null,null]
 }
 const hit=m&&map[m]
 if(hit){
  const gi=admState.groups.findIndex(x=>x.t===hit[0]);if(gi<0)return
  admState.g=gi;admState.openGroups=[gi];admState.cur=null
  if(hit[1]){admState.hallModule=hit[1];admState.hallSub=hit[2]||'all';admState.hallLoaded=false}
  if(m==='users')admState.pendingSide='ut-trace'
  if(m==='rules')admState.pendingSide='rule-sec-policy'
  if(m==='ops')admState.pendingSide='ops-hk-dead'
  return
 }
 const grp=p.get('g'),to=p.get('to'),gi=grp?admState.groups.findIndex(x=>x.t===grp):-1
 if(gi>=0){
  admState.g=gi;admState.openGroups=[gi];admState.cur=null
  if(to){admState.pendingSide=to;if(to.startsWith('hk-')){admState.hallModule=to.slice(3);admState.hallLoaded=false}}
  if(p.get('hs')){admState.hallSub=p.get('hs');admState.hallLoaded=false}
 }
}
function admStatsHTML(v){
 if(!v||typeof v!=='object')return ''
 const cards=[['活跃用户',v.totalActiveUsers,'user','gray'],['24 小时新增',v.newUsersLast24h,'plus','green'],['已发布作品',v.totalPublishedArtworks,'image','gray'],['24 小时新作',v.newArtworksLast24h,'sparkles','green'],['待审核任务',v.pendingModerationTasks,'ticket','red'],['未处理举报',v.openReports,'flag','red'],['生效处罚',v.activePenalties,'gavel','purple'],['有效媒体',v.totalActiveMediaCount,'grid','gray']]
 return '<div class="admStats">'+cards.map(([t,n,ic,tone])=>'<div class="admStat '+admToneClass(tone)+'"><span class="admStatIcon">'+icon(ic)+'</span><small>'+esc(t)+'</small><b>'+esc(n??'—')+'</b></div>').join('')+'</div>'
}
/* ---------- 管理台主题 / 顶部账号菜单 ---------- */
const ADM_THEME_KEY='naling_admin_theme'
const ADM_THEME_PRESETS=[['#f06a15','星绒橙（默认）'],['#1677ff','拂晓蓝'],['#f5222d','薄暮红'],['#fa541c','火山橙'],['#faad14','日暮黄'],['#d4b106','柠檬黄'],['#52c41a','极光绿'],['#13c2c2','明青'],['#2f54eb','极客蓝'],['#722ed1','酱紫'],['#eb2f96','法式洋红']]
function admThemeGet(){const t={mode:'light',accent:'#f06a15',compact:false,tabs:true};try{const v=JSON.parse(localStorage.getItem(ADM_THEME_KEY)||'{}');if(['light','dark','system'].includes(v.mode))t.mode=v.mode;if(/^#[0-9a-f]{6}$/i.test(v.accent||''))t.accent=v.accent.toLowerCase();t.compact=!!v.compact;t.tabs=v.tabs!==false}catch(e){}return t}
function admThemeApply(){const t=admThemeGet(),mode=t.mode==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t.mode;const root=document.documentElement;root.dataset.admTheme=mode;root.dataset.admThemeMode=t.mode;root.dataset.admCompact=t.compact?'1':'0';root.dataset.admNoTabs=t.tabs?'0':'1';root.style.setProperty('--adm-accent',t.accent);root.style.setProperty('--adm-primary',t.accent);return {t,mode}}
function admThemeSet(patch){const t=Object.assign(admThemeGet(),patch);try{localStorage.setItem(ADM_THEME_KEY,JSON.stringify(t))}catch(e){}admThemeApply();admThemeRender();if(typeof admPaintChrome==='function')admPaintChrome();if(typeof admTabBarRefresh==='function'&&$('#admTabStrip'))admTabBarRefresh()}
function admThemeClose(){const m=$('#admThemeMask');if(m)m.classList.remove('on')}
function admThemeRender(){
 const m=$('#admThemeMask');if(!m)return
 const {t,mode}=admThemeApply(),modes=[['light','浅色','sun'],['dark','深色','moon'],['system','跟随系统','monitor']]
 m.innerHTML='<div class="admThemeDrawer" role="dialog" aria-label="主题设置" aria-modal="true">'
 +'<div class="admThemeHead"><b>'+icon('palette')+'主题设置</b><button type="button" class="admThemeClose" data-adm-theme-close aria-label="关闭">'+icon('close')+'</button></div>'
 +'<div class="admThemeBody">'
 +'<section><h3>主题模式</h3><div class="admSeg">'+modes.map(([k,v,ic])=>'<button type="button" class="'+(t.mode===k?'on':'')+'" data-adm-mode="'+k+'">'+icon(ic)+'<span>'+v+'</span></button>').join('')+'</div></section>'
 +'<section><h3>主题色</h3><div class="admSwatches">'+ADM_THEME_PRESETS.map(([hex,name])=>'<button type="button" class="admSwatch'+(t.accent===hex.toLowerCase()?' on':'')+'" style="background:'+hex+'" data-adm-accent="'+hex+'" title="'+esc(name)+'" aria-label="'+esc(name)+'">'+(t.accent===hex.toLowerCase()?icon('check'):'')+'</button>').join('')+'</div>'
 +'<label class="admCustomColor"><span>自定义颜色</span><input type="color" id="admAccentCustom" value="'+esc(t.accent)+'"><code>'+esc(String(t.accent).toUpperCase())+'</code></label></section>'
 +'<section><h3>显示</h3><div class="admThemeToggles"><label><span><b>紧凑模式</b><small>缩小控件与间距，同屏显示更多内容</small></span><button type="button" class="admSwitch'+(t.compact?' on':'')+'" data-adm-toggle="compact" aria-pressed="'+(t.compact?'true':'false')+'"><i></i></button></label>'
 +'<label><span><b>显示标签页</b><small>顶部显示浏览器式多页面标签</small></span><button type="button" class="admSwitch'+(t.tabs?' on':'')+'" data-adm-toggle="tabs" aria-pressed="'+(t.tabs?'true':'false')+'"><i></i></button></label></div></section>'
 +'<p class="admThemeTip">当前：'+esc(t.mode==='system'?(mode==='dark'?'跟随系统 · 深色':'跟随系统 · 浅色'):(mode==='dark'?'深色':'浅色'))+'。修改立即生效，自动保存在此浏览器。</p>'
 +'<button type="button" class="admThemeReset" data-adm-theme-reset>恢复默认</button>'
 +'</div></div>'
 m.querySelectorAll('[data-adm-mode]').forEach(b=>b.onclick=()=>admThemeSet({mode:b.dataset.admMode}))
 m.querySelectorAll('[data-adm-accent]').forEach(b=>b.onclick=()=>admThemeSet({accent:b.dataset.admAccent}))
 m.querySelectorAll('[data-adm-toggle]').forEach(b=>b.onclick=()=>admThemeSet({[b.dataset.admToggle]:!(admThemeGet()[b.dataset.admToggle])}))
 const ci=$('#admAccentCustom');if(ci)ci.oninput=()=>admThemeSet({accent:ci.value})
 const rs=m.querySelector('[data-adm-theme-reset]');if(rs)rs.onclick=()=>admThemeSet({mode:'light',accent:'#f06a15',compact:false,tabs:true})
 const cl=m.querySelector('[data-adm-theme-close]');if(cl)cl.onclick=admThemeClose
 m.onclick=e=>{if(e.target===m)admThemeClose()}
}
function admThemeOpen(){let m=$('#admThemeMask');if(!m){m=document.createElement('div');m.id='admThemeMask';m.className='admThemeMask';document.body.appendChild(m)}m.classList.add('on');admThemeRender();setTimeout(()=>{const b=m.querySelector('.admThemeClose');if(b)b.focus()},30)}
try{admThemeApply();const mq=matchMedia('(prefers-color-scheme: dark)');if(mq.addEventListener)mq.addEventListener('change',()=>{if(admThemeGet().mode==='system')admThemeApply()})}catch(e){}
function admCloseUserDrop(){const d=$('#admUserDrop');if(d)d.hidden=true;const b=$('#admUserBtn');if(b)b.setAttribute('aria-expanded','false')}
function admToggleUserDrop(){const d=$('#admUserDrop');if(!d)return;const on=d.hidden;d.hidden=!on;const b=$('#admUserBtn');if(b)b.setAttribute('aria-expanded',on?'true':'false')}
async function admTopAvatarHydrate(){
 const me=admState.me||{};if(!me.avatarMediaId)return
 let src='';try{const u=await admMediaUrl(me.avatarMediaId);src=u&&(u.thumbUrl||u.displayUrl)||''}catch(e){}
 if(!src)return
 document.querySelectorAll('.js-admAva').forEach(el=>{if(el.isConnected)el.innerHTML='<img alt="" src="'+esc(src)+'">'})
}
function admRefreshTopUser(){
 const me=admState.me||{},roleLabel=admRoleName(admState.role),nick=me.nickname||me.username||'管理员',initial=Array.from(nick)[0]||'管'
 const dn=$('#admDropName');if(dn)dn.textContent=nick
 const ds=$('#admDropSub');if(ds)ds.textContent=roleLabel+(me.username?' · '+me.username:'')
 const un=$('#admUserName');if(un)un.innerHTML='<b>'+esc(nick)+'</b><small>'+esc(roleLabel)+'</small>'
 document.querySelectorAll('.admTopAva').forEach(el=>{if(!el.querySelector('img'))el.textContent=initial})
 const sf=$('.admSideFoot b');if(sf)sf.textContent=nick
 admTopAvatarHydrate()
}
async function admProfileOpen(){
 admCloseUserDrop()
 try{const p=await api('users/me');if(p)admState.me=p}catch(e){}
 const me=admState.me||{},nick=me.nickname||'',initial=(nick||admRoleName(admState.role)||'管').slice(0,1)
 dlg.classList.remove('admProfileDlg');modal('个人中心','<form id="admProfileForm" class="admProfileForm">'
 +'<div class="admPfTop"><span class="admPfAva" id="admPfAva">'+esc(initial)+'</span><label class="admPfPick">更换头像<input type="file" name="avatar" accept="image/png,image/jpeg,image/webp"></label></div>'
 +'<label>显示名称<input name="nickname" maxlength="64" required value="'+esc(nick)+'" placeholder="输入你的名字"></label>'
 +'<label>登录账号<input value="'+esc(me.username||'')+'" disabled></label>'
 +'<button class="primary" type="submit">保存修改</button></form>');dlg.classList.add('admProfileDlg')
 if(me.avatarMediaId)admMediaUrl(me.avatarMediaId).then(u=>{const a=$('#admPfAva'),src=u&&(u.thumbUrl||u.displayUrl);if(a&&src&&a.isConnected&&$('#admProfileForm'))a.innerHTML='<img alt="" src="'+esc(src)+'">'}).catch(()=>{})
}
document.addEventListener('change',e=>{
 const inp=e.target.closest&&e.target.closest('#admProfileForm input[name="avatar"]');if(!inp||!inp.files||!inp.files[0])return
 const a=$('#admPfAva');if(a){a.innerHTML='<img alt="" src="'+esc(URL.createObjectURL(inp.files[0]))+'">'}
})
document.addEventListener('submit',async e=>{
 const f=e.target.closest&&e.target.closest('#admProfileForm');if(!f)return
 e.preventDefault();const err=dlg.querySelector('.error'),sb=f.querySelector('button[type="submit"]')
 try{
  if(sb)sb.disabled=true;if(err){err.textContent='';err.dataset.tone=''}
  const nickname=String(f.elements.nickname.value||'').trim();if(!nickname)throw Error('请输入显示名称')
  const body={nickname},file=f.elements.avatar&&f.elements.avatar.files&&f.elements.avatar.files[0]
  if(file){const m=await uploadMedia(file),id=m&&(m.id??m.mediaId??(m.media&&m.media.id));if(id==null)throw Error('头像上传失败，请重试');body.avatarMediaId=String(id)}
  const p=await api('users/me','put',body)
  admState.me=Object.assign({},admState.me,p||{},body)
  if(user){user.nickname=nickname;try{sessionStorage.setItem('session',JSON.stringify(user));localStorage.setItem('session',JSON.stringify(user))}catch(ex){}}
  dlg.close();admRefreshTopUser();notice('个人资料已更新',1)
 }catch(ex){if(err){err.dataset.tone='';err.textContent=ex.message||'保存失败'}else notice(ex.message||'保存失败')}
 finally{if(sb)sb.disabled=false}
})
function admNotifZh(n){
 const type=String(n&&n.type||'').toUpperCase(),map={SECURITY_ALERT:'账号安全提醒',SYSTEM:'系统通知',ANNOUNCEMENT:'社区公告',COMMENT:'评论提醒',LIKE:'点赞提醒',FOLLOW:'新关注',MENTION:'提及提醒',MODERATION:'审核结果',APPEAL:'申诉进度',BADGE:'徽章通知',DM:'新私信',MESSAGE:'消息通知'}
 let p={};try{p=JSON.parse(n&&n.payload||'{}')}catch(e){}
 const ev=String(p&&p.event||'').toUpperCase(),evMap={REFRESH_TOKEN_REPLAY:'检测到会话凭证异常，请确认是否本人操作',NEW_DEVICE_LOGIN:'检测到新设备登录，请确认是否本人操作',PASSWORD_CHANGED:'账号密码已修改'}
 return {t:map[type]||'消息通知',d:evMap[ev]||p.title||p.message||(n&&n.content)||''}
}
const ADM_HOME_TABS={todo:['审核','hk-todo','待办','grid'],reports:['审核','hk-todo','待办','flag'],tasks:['审核','hk-review','审核管理','ticket'],appeals:['审核','hk-appeal','申诉管理','scale'],approvals:['审核','hk-review','审核管理','eyeCheck'],memorials:['审核','hk-memorial','纪念账号','flower'],users:['用户','ut-trace','用户溯源','user'],rules:['规则','rule-sec-policy','公告与规范','book'],ops:['运维','ops-hk-dead','死信队列','settings']}
function admTabOpenAttrs(key,fallbackIcon){
 const c=ADM_HOME_TABS[key];if(!c)return ''
 const gi=admState.groups.findIndex(x=>x.t===c[0]);if(gi<0)return ''
 return ' data-go="xadm:tabopen" data-tab-group="'+gi+'" data-tab-target="'+esc(c[1])+'" data-tab-title="'+esc(c[2])+'" data-tab-icon="'+esc(c[3]||fallbackIcon||'grid')+'"'
}
function admHomeMini(key,ic,label,val,sub){
 return '<button type="button" class="admHomeMini"'+admTabOpenAttrs(key,ic)+'><span class="admHomeMiniIcon">'+icon(ic)+'</span><span class="admHomeMiniBody"><small>'+esc(label)+'</small><b>'+esc(val==null?'—':val)+'</b>'+(sub?'<em>'+esc(sub)+'</em>':'')+'</span></button>'
}
async function admOverview(){
 const box=$('#admStats');if(!box)return
 if(!admPc()){
  try{const v=await api('admin/analytics/overview');if(!box.isConnected)return;box.innerHTML='<div class="admSecTitle"><b>数据概览</b></div>'+admStatsHTML(v)}catch(e){if(box.isConnected)box.innerHTML=''}
  return
 }
 box.innerHTML='<div class="admHomeState">'+icon('refreshCw')+'正在加载概览…</div>'
 try{
  const [ov,rep,task,app,apr,mem,ann,ntf,unread]=await Promise.all([
   api('admin/analytics/overview'),
   api('admin/reports').catch(()=>null),api('admin/moderation/tasks').catch(()=>null),api('admin/appeals/content').catch(()=>null),
   api('admin/approvals/pending').catch(()=>null),api('admin/memorials/requests').catch(()=>null),api('announcements?limit=5').catch(()=>null),
   api('notifications?limit=5').catch(()=>null),api('notifications/unread-count').catch(()=>null)
  ])
  if(!box.isConnected)return
  const reports=rep?admArr(rep):null,tasks=task?admArr(task):null,appeals=app?admArr(app):null,approvals=apr?admArr(apr):null,memorials=mem?admArr(mem):null
  const since=admWeekStart()
  const weekReports=admCountAt(reports,['handledAt'],since),weekTasks=admCountAt(tasks,['reviewedAt'],since),weekAppeals=appeals?admCountAt(appeals.filter(x=>admPendingStatus(x&&x.status)),['reviewedAt','resolvedAt','updatedAt'],since):null
  const weekTotal=(weekReports==null&&weekTasks==null&&weekAppeals==null)?null:(weekReports||0)+(weekTasks||0)+(weekAppeals||0)
  const openReports=reports?reports.filter(x=>/OPEN|PENDING/i.test(String(x&&x.status||''))).length:(ov&&typeof ov.openReports==='number'?ov.openReports:null)
  const pendingTasks=tasks?tasks.filter(x=>/PENDING|CLAIMED|IN_REVIEW/i.test(String(x&&x.status||''))).length:(ov&&typeof ov.pendingModerationTasks==='number'?ov.pendingModerationTasks:null)
  const pendingAppeals=appeals?appeals.filter(x=>admPendingStatus(x&&x.status)).length:null
  const pendingApprovals=approvals?approvals.length:null
  const pendingMemorials=memorials?memorials.filter(x=>/PENDING|WAITING/i.test(String(x&&x.status||'PENDING'))).length:null
  const roleLabel=admRoleName(admState.role),me=admState.me||{},initial=roleLabel.slice(0,1)
  const hero='<section class="admHomeHero"><div class="admHomeHeroMain"><span class="admTopAva admHomeAva js-admAva" id="admHeroAva">'+esc(initial)+'</span><div><h2>'+admGreet()+'，'+esc(roleLabel)+'</h2><p>'+esc(admDateLabel())+' · '+esc(me.username||me.nickname||'')+'</p></div></div></section>'
  const weekly='<div class="admHomeMiniGrid">'
   +admHomeMini('todo','grid','本周已处理',weekTotal,weekTotal==null?'':'举报、审核、申诉')
   +admHomeMini('reports','flag','本周已处理举报',weekReports,openReports==null?'':'待处理 '+openReports+' 条')
   +admHomeMini('tasks','ticket','本周已审核工单',weekTasks,pendingTasks==null?'':'待审核 '+pendingTasks+' 条')
   +admHomeMini('appeals','scale','本周已复核申诉',weekAppeals,pendingAppeals==null?'':'待复核 '+pendingAppeals+' 条')
   +'</div>'
  const todos=[['待处理举报',openReports,'reports','flag'],['待审核工单',pendingTasks,'tasks','ticket'],['待复核申诉',pendingAppeals,'appeals','scale'],['待我审批',pendingApprovals,'approvals','eyeCheck'],['纪念账号申请',pendingMemorials,'memorials','flower']]
  const todoHTML='<section class="admHomePanel"><div class="admHomePanelHead"><b>待处理事项</b><button type="button" class="admHomeLink"'+admTabOpenAttrs('todo','grid')+'>全部</button></div>'
   +todos.map(([t,n,m,ic])=>'<button type="button" class="admTodoRow"'+admTabOpenAttrs(m,ic)+'><span class="admTodoIcon">'+icon(ic)+'</span><span class="admTodoName">'+esc(t)+'</span><em'+(n===0?' class="zero"':'')+'>'+esc(n==null?'—':n)+'</em>'+icon('chevronRight')+'</button>').join('')+'</section>'
  const annList=admArr(ann),noticeHTML='<section class="admHomePanel"><div class="admHomePanelHead"><b>通知公告</b><button type="button" class="admHomeLink"'+admTabOpenAttrs('rules','book')+'>全部</button></div>'
   +(annList.length?annList.slice(0,4).map(a=>{const title=a.title||a.name||a.subject||'公告';const meta=[a.category,a.publishedAt||a.createdAt].filter(Boolean).map((x,i)=>i===1?admTime(x):x).join(' · ');return '<div class="admNoticeRow"><b>'+esc(title)+'</b>'+(meta?'<small>'+esc(meta)+'</small>':'')+'</div>'}).join(''):'<div class="admHomeEmpty">暂无公告</div>')+'</section>'
  const ntfList=admArr(ntf),unreadN=unread&&typeof unread.unreadCount==='number'?unread.unreadCount:null
  const msgHTML='<section class="admHomePanel"><div class="admHomePanelHead"><b>消息通知'+(unreadN?' <small>'+unreadN+' 条未读</small>':'')+'</b><a href="/messages" target="_blank" rel="noopener">全部</a></div>'
   +(ntfList.length?ntfList.slice(0,4).map(n=>{const z=admNotifZh(n);return '<a class="admNoticeRow" href="/messages" target="_blank" rel="noopener"><b>'+(n.isRead?'':'<i class="admUnreadDot"></i>')+esc(z.t)+'</b><small>'+esc((z.d?z.d+' · ':'')+admTime(n.createdAt))+'</small></a>'}).join(''):'<div class="admHomeEmpty">暂无消息</div>')+'</section>'
  const qi=t=>admState.groups.findIndex(x=>x.t===t)
  const quick=[['审核','shieldCheck','审核待办、工单与申诉','审核','hk-todo'],['用户','user','用户溯源、处罚与审计留痕','用户','ut-trace'],['规则','book','公告、敏感词与系统配置','规则','rule-sec-policy'],['运维','settings','死信、邮件、短信与 Webhook','运维','ops-hk-dead']].filter(x=>qi(x[3])>=0)
  const shortcutTitle={ 'hk-todo':'待办','ut-trace':'用户溯源','rule-sec-policy':'公告与规范','ops-hk-dead':'死信队列' }
  const shortcuts=quick.length?'<div class="admSecTitle"><b>快捷入口</b></div><div class="admShortcutGrid">'+quick.map(([t,ic,d,grp,side])=>'<button type="button" class="admShortcutCard" data-go="xadm:tabopen" data-tab-group="'+qi(grp)+'" data-tab-target="'+esc(side)+'" data-tab-title="'+esc(shortcutTitle[side]||t)+'" data-tab-icon="'+ic+'">'+'<span class="admShortcutIcon">'+icon(ic)+'</span><span class="admShortcutTxt"><b>'+esc(t)+'</b><small>'+esc(d)+'</small></span>'+icon('chevronRight')+'</button>').join('')+'</div>':''
  box.innerHTML=hero+'<div class="admSecTitle"><b>本周处理</b></div>'+weekly+'<div class="admHomeGrid">'+todoHTML+'<div>'+noticeHTML+msgHTML+'</div></div>'+'<div class="admSecTitle"><b>数据概览</b></div>'+admStatsHTML(ov)+shortcuts
 }catch(e){if(box.isConnected)box.innerHTML='<div class="admHomeState admHomeErr">'+icon('alert')+esc(e.message||'概览加载失败')+btn('xadm:reload','重新加载','link')+'</div>'}
}
function admBarHTML(me,role,groupName){
 const roleLabel=admRoleName(role),nick=me.nickname||me.username||'管理员',initial=Array.from(nick)[0]||'管',dark=document.documentElement.dataset.admTheme==='dark'
 return '<div class="admBar"><div class="admBarL">'+btn('xadm:home',icon('arrowLeft'),'round')+'<div><h1>管理台<span class="admCrumb">/ '+esc(groupName||'')+'</span></h1><small>星绒社区 · 运营管理后台</small></div></div>'
 +'<div class="admBarR">'+btn('xadm:help',icon('help'),'round'+(admState.helpOpen?' on':''),'颜色说明与双人审批规则')
 +'<button type="button" class="round admThemeBtn" data-go="xadm:theme" data-dark="'+(dark?'1':'0')+'" aria-label="主题设置" title="主题设置">'+icon(dark?'moon':'sun')+'</button>'
 +'<div class="admUserMenu"><button type="button" class="admUserBtn" id="admUserBtn" data-go="xadm:meMenu" aria-haspopup="menu" aria-expanded="false"><span class="admTopAva js-admAva" id="admTopAva">'+esc(initial)+'</span><span class="admUserName" id="admUserName"><b>'+esc(nick)+'</b><small>'+esc(roleLabel)+'</small></span>'+icon('chevronDown')+'</button>'
 +'<div class="admUserDrop" id="admUserDrop" role="menu" hidden>'
 +'<div class="admDropHead"><span class="admTopAva js-admAva" id="admDropAva">'+esc(initial)+'</span><div><b id="admDropName">'+esc(nick)+'</b><small id="admDropSub">'+esc(roleLabel+(me.username?' · '+me.username:''))+'</small></div></div>'
 +'<button type="button" role="menuitem" data-go="xadm:profile">'+icon('user')+'<span>个人中心</span></button>'
 +'<button type="button" role="menuitem" data-go="xadm:profileAvatar">'+icon('camera')+'<span>修改头像</span></button>'
 +'<button type="button" role="menuitem" data-go="xadm:profileName">'+icon('edit')+'<span>修改名字</span></button>'
 +'<a role="menuitem" href="/messages" target="_blank" rel="noopener">'+icon('comment')+'<span>我的消息</span></a>'
 +'<button type="button" role="menuitem" data-go="xadm:theme">'+icon('palette')+'<span>主题设置</span></button>'
 +'<button type="button" role="menuitem" class="danger" data-go="logout">'+icon('logout')+'<span>退出登录</span></button>'
 +'</div></div></div></div>'
 +'<div class="admHelp'+(admState.helpOpen?' on':'')+'" id="admHelp">'
 +'<b>颜色与双人审批说明</b>'
 +'<span><i class="dot red"></i>红色：待审核 / 需要现在处理</span>'
 +'<span><i class="dot yellow"></i>黄色：等待另一位管理员（不能自审）</span>'
 +'<span><i class="dot green"></i>绿色：已通过 / 已生效</span>'
 +'<span><i class="dot purple"></i>紫色：已驳回 / 已拒绝</span>'
 +'<span><i class="dot gray"></i>灰色：已过期 / 已撤回 / 已解除</span>'
 +'<small>双人审批：发起人不能审批自己提交的申请，必须由另一位管理员处理；审核记录会保留后端审计日志时间戳。</small>'
 +'</div>'
}
function admMobileBarHTML(me,role){
 return '<div class="admBar"><div class="admBarL">'+btn('xadm:home',icon('arrowLeft'),'round')+'<div><h1>管理台</h1><small>'+esc(me.nickname||me.username||'')+' · '+esc(ADM_ROLE[role]||role)+'</small></div></div>'
 +'<div class="admBarR">'+btn('xadm:help',icon('help'),'round'+(admState.helpOpen?' on':''),'颜色说明与双人审批规则')+btn('meMenu',icon('settings'),'round')+'</div></div>'
 +'<div class="admHelp'+(admState.helpOpen?' on':'')+'" id="admHelp">'
 +'<b>颜色与双人审批说明</b>'
 +'<span><i class="dot red"></i>红色：待审核 / 需要现在处理</span>'
 +'<span><i class="dot yellow"></i>黄色：等待另一位管理员（不能自审）</span>'
 +'<span><i class="dot green"></i>绿色：已通过 / 已生效</span>'
 +'<span><i class="dot purple"></i>紫色：已驳回 / 已拒绝</span>'
 +'<span><i class="dot gray"></i>灰色：已过期 / 已撤回 / 已解除</span>'
 +'<small>双人审批：发起人不能审批自己提交的申请，必须由另一位管理员处理；审核记录会保留后端审计日志时间戳。</small>'
 +'</div>'
}
function admConsoleMobile(){
 clearTimeout(admJump)
 if(!admState.role){adminPage();return}
 const role=admState.role,me=admState.me||{}
 admState.groups=ADM_GROUPS.filter(g=>(g.roles||(g.t==='审核'?['ADMIN','MODERATOR']:['ADMIN'])).includes(role))
 admApplyDeepLink()
 if(admState.g>=admState.groups.length)admState.g=0
 const g=admState.groups[admState.g]
 admState.home=g.t==='概览'
 document.body.classList.add('admRoute')
 $('#content').className='subPage admPage admConsole'
 let body=''
 if(g.t==='概览')body='<div id="admStats"></div>'
 else if(g.t==='审核')body=admHallShellHTML()
 else if(g.t==='用户')body=admUserShellHTML()
 else if(g.t==='EHR'||g.t==='管理')body=admMgrShellHTML()
 else if(g.t==='规则')body=admRuleShellHTML()
 else if(g.t==='运维')body=admOpsShellHTML()
 else body='<div class="admSecTitle"><b>'+esc(g.t)+'</b><small>'+g.items.length+' 项功能</small></div><div class="admGrid">'+g.items.map((it,i)=>btn('xadm:item'+i,icon(it.ic||'grid')+'<span><b>'+esc(it.t)+'</b><small>'+esc(it.d||(it.m==='get'?'查看列表':'提交操作'))+'</small></span>','admItem')).join('')+'</div><div id="admResult" class="admResult" role="region" aria-live="polite"></div>'
 $('#content').innerHTML=admMobileBarHTML(me,role)+body
 admDock();window.scrollTo(0,0)
 if(g.t==='概览')admOverview()
 if(g.t==='审核')admHallLoad()
 if(g.t==='用户')admUserInit()
 if(g.t==='EHR'||g.t==='管理')admMgrInit()
 if(g.t==='规则')admRuleInit()
 if(g.t==='运维')admOpsInit()
 if(admState.pendingSide){
  const side=admState.pendingSide;admState.pendingSide=''
  if(g.t!=='审核')setTimeout(()=>{if(location.pathname==='/admin'){admSideRun(side);admDock()}},80)
 }
 if(admState.cur&&admState.cur.g===admState.g&&g.t!=='审核'&&g.t!=='用户'&&g.t!=='EHR'&&g.t!=='管理'&&g.t!=='规则'&&g.t!=='运维')admRun(admState.cur.p,admState.cur.t)
}
function admConsole(){
 if(!admPc())return admConsoleMobile()
 clearTimeout(admJump)
 const role=admState.role,me=admState.me||{}
 admTabsInit()
 admState.groups=ADM_GROUPS.filter(g=>(g.roles||(g.t==='审核'?['ADMIN','MODERATOR']:['ADMIN'])).includes(role))
 admApplyDeepLink()
 if(admState.activeTab==='home'&&admState.g===0)admState.home=true
 else if(admState.activeTab==='home')admState.home=false
 if(admState.g>=admState.groups.length)admState.g=0
 const g=admState.groups[admState.g]
 admState.home=g.t==='概览'
 document.body.classList.add('admRoute')
 $('#content').className='subPage admPage admConsole'
 let body=''
 if(g.t==='概览')body='<div id="admStats"></div>'
 else if(g.t==='审核')body=admHallShellHTML()
 else if(g.t==='用户')body=admUserShellHTML()
 else if(g.t==='EHR'||g.t==='管理')body=admMgrShellHTML()
 else if(g.t==='规则')body=admRuleShellHTML()
 else if(g.t==='运维')body=admOpsShellHTML()
 else body='<div class="admSecTitle"><b>'+esc(g.t)+'</b><small>'+g.items.length+' 项功能</small></div><div class="admGrid">'+g.items.map((it,i)=>btn('xadm:item'+i,icon(it.ic||'grid')+'<span><b>'+esc(it.t)+'</b><small>'+esc(it.d||(it.m==='get'?'查看列表':'提交操作'))+'</small></span>','admItem')).join('')+'</div><div id="admResult" class="admResult" role="region" aria-live="polite"></div>'
 $('#content').innerHTML=admTabStripHTML()+admBarHTML(me,role,g.t)+body
 admDock();admTopAvatarHydrate();admPaintChrome();window.scrollTo(0,0)
 if(g.t==='概览')admOverview()
 if(g.t==='审核')admHallLoad()
 if(g.t==='用户')admUserInit()
 if(g.t==='EHR'||g.t==='管理')admMgrInit()
 if(g.t==='规则')admRuleInit()
 if(g.t==='运维')admOpsInit()
 if(admState.pendingSide){
  const side=admState.pendingSide;admState.pendingSide=''
  if(g.t!=='审核')setTimeout(()=>{if(location.pathname==='/admin'){admSideRun(side);admDock()}},80)
 }
 if(admState.cur&&admState.cur.g===admState.g&&g.t!=='审核'&&g.t!=='用户'&&g.t!=='EHR'&&g.t!=='管理'&&g.t!=='规则'&&g.t!=='运维')admRun(admState.cur.p,admState.cur.t)
}
/* ---------- 审核大厅 ---------- */
const ADM_HALL_MODULES=[
 {key:'todo',t:'待办',ic:'grid',adminOnly:false,subs:[['all','全部待办'],['mine','待我处理'],['wait','等待他人'],['report-open','待处理举报'],['report-done','我已处理举报'],['report-rejected','已驳回举报'],['report-all','全部举报']]},
 {key:'review',t:'审核管理',ic:'shieldCheck',adminOnly:false,subs:[['task-claim','待领取任务'],['task-mine','我领取的待审核'],['task-approved','任务已通过'],['task-rejected','任务已驳回'],['approval-mine','四眼待我审批','admin'],['approval-wait','四眼等待他人','admin'],['approval-approved','四眼已通过','admin'],['approval-rejected','四眼已驳回','admin'],['approval-expired','四眼已过期','admin'],['history-four','四眼审批留痕','admin'],['history-memorial','纪念账号留痕','admin'],['all','全部审核记录']]},
 {key:'memorial',t:'纪念账号',ic:'flower',adminOnly:true,subs:[['mine','待我审批'],['wait','等待他人'],['approved','已通过'],['rejected','已驳回'],['closed','已撤回/过期'],['all','全部申请']]},
 {key:'appeal',t:'申诉管理',ic:'scale',adminOnly:false,subs:[['pending','待复核'],['mine','我已复核'],['approved','申诉通过'],['rejected','申诉驳回'],['all','全部申诉']]}
]
const ADM_OPS_MODULES=[
 {key:'dead',t:'死信队列',ic:'alert',subs:[
  {key:'dead',t:'死信事件',d:'查看 Outbox 死信事件队列',p:'admin/outbox/dead',m:'get'},
  {key:'retry',t:'事件重放',d:'选择死信事件重新投递',p:'admin/outbox/{id}/retry',m:'post'}]},
 {key:'mail',t:'邮件中心',ic:'mail',subs:[
  {key:'mailCfg',t:'邮件配置',d:'查看当前动态 SMTP 配置',p:'admin/mail/config',m:'get'},
  {key:'setMailCfg',t:'修改配置',d:'更新 SMTP 配置',p:'admin/mail/config',m:'put'},
  {key:'templates',t:'邮件模板',d:'查看邮件模板列表',p:'admin/mail/templates',m:'get'},
  {key:'testMail',t:'测试发信',d:'选择模板发送测试邮件',p:'admin/mail/test-send',m:'post'}]},
 {key:'sms',t:'短信通道',ic:'sms',subs:[
  {key:'sms',t:'通道状态',d:'查看短信服务商与生效通道',p:'admin/sms/providers',m:'get'},
  {key:'setSms',t:'切换通道',d:'切换生效短信通道与试运行模式',p:'admin/sms/active',m:'put'}]},
 {key:'webhook',t:'Webhook 集成',ic:'webhook',subs:[
  {key:'webhooks',t:'Webhook 列表',d:'查看已配置的 Webhook',p:'admin/webhooks',m:'get'},
  {key:'addHook',t:'新建 Webhook',d:'创建安全告警 Webhook',p:'admin/webhooks',m:'post'}]}
]
function admHallModules(){return ADM_HALL_MODULES.filter(m=>!m.adminOnly||admState.role==='ADMIN')}
function admSubsFor(mod){return (mod&&mod.subs||[]).filter(s=>s[2]!=='admin'||admState.role==='ADMIN')}
function admHallMod(){const mods=admHallModules();return mods.find(m=>m.key===admState.hallModule)||mods[0]||ADM_HALL_MODULES[0]}
function admHallShellHTML(){
 const mods=admHallModules()
 return '<div class="admHall">'
 +'<div class="admSticky" id="admSticky">'
 +'<div class="admTabsBar"><div class="admTabs" id="admHallTabs">'+mods.map(m=>btn('xadm:hk-'+m.key,icon(m.ic)+'<span>'+esc(m.t)+'</span><b class="admTabCount" data-adm-count="'+m.key+'"></b>','admTab')).join('')+'</div>'+btn('xadm:reloadHall',icon('refreshCw'),'round admRefresh','刷新')+'</div>'
 +'<div class="admFiltersWrap" id="admHallSubsWrap" data-adm-more><div class="admFilters" id="admHallSubs"></div><button type="button" class="admFoldBtn admFiltersMore" data-adm-more-btn hidden>展开</button></div>'
 +'</div>'
 +'<div id="admHallStats" class="admHallStats"></div>'
 +'<div id="admHallList" class="admHallList"><div class="empty">'+icon('refreshCw')+'正在加载审核工单…</div></div>'
 +'</div>'
}
function admHallSyncChrome(){
 const mod=admHallMod(),mods=admHallModules()
 const tabs=$('#admHallTabs')
 if(tabs)tabs.innerHTML=mods.map(m=>btn('xadm:hk-'+m.key,icon(m.ic)+'<span>'+esc(m.t)+'</span><b class="admTabCount" data-adm-count="'+m.key+'"></b>','admTab'+(m.key===mod.key?' on':''))).join('')
 const subs=$('#admHallSubs')
 const subList=admSubsFor(mod)
 if(subList.length&&!subList.some(s=>s[0]===admState.hallSub))admState.hallSub=subList[0][0]
 if(subs)subs.innerHTML=subList.map(([k,t])=>btn('xadm:hf-'+k,esc(t),'admFilter'+(k===admState.hallSub?' on':''))).join('')
 if(subs)admBindMore(subs.parentElement)
}
function admSetHallFilter(){admHallSyncChrome()}
function admReasonZh(x){
 const raw=String(x||'').replace(/^REPORT:/,'').trim();if(!raw)return '未填写原因'
 const map={HARASSMENT:'骚扰/辱骂',OTHER:'其他',SPAM:'垃圾广告',NSFW:'不适宜内容',ADULT:'成人内容',VIOLENCE:'暴力内容',SELF_HARM:'自残风险',ILLEGAL:'违法内容',HATE:'仇恨言论',IMPERSONATION:'冒充他人',SPOOF:'虚假信息',COPYRIGHT:'侵权内容',SCAM:'诈骗',DOXXING:'泄露隐私',MISINFORMATION:'虚假信息',ABUSE:'滥用举报',APPEAL:'内容申诉',CONTENT:'内容问题',HATE_SPEECH:'仇恨言论',SEXUAL:'色情内容',DRUGS:'违禁品',TERRORISM:'暴力极端',PRIVACY:'隐私问题'}
 return map[raw.toUpperCase()]||raw
}
function admTypeZh(t){
 const map={ARTWORK:'作品',FORUM_POST:'论坛帖子',FORUM_TOPIC:'论坛话题',TOPIC:'论坛话题',POST:'论坛帖子',COMMENT:'评论',USER:'用户',DM_MESSAGE:'私信',FURSONA:'设子档案',MEDIA:'媒体资源',FEATURE:'功能开关',CONFIG:'系统配置',ANNOUNCEMENT:'公告',GUIDELINE:'社区规范',PENALTY:'处罚',MEMORIAL:'纪念账号'}
 return map[String(t||'').toUpperCase()]||String(t||'审核对象')
}
function admKindMeta(kind){
 return ({report:{t:'用户举报',ic:'flag'},task:{t:'审核任务',ic:'ticket'},appeal:{t:'内容申诉',ic:'scale'},approval:{t:'四眼双人审批',ic:'eyeCheck'},memorial:{t:'纪念账号审批',ic:'flower'},history:{t:'审批留痕',ic:'clock'}})[kind]||{t:'审核工单',ic:'shield'}
}
async function admMediaUrl(id){
 if(!id)return null;if(admMediaCache.has(String(id)))return admMediaCache.get(String(id))
 try{const u=await api('/api/v1/media/'+id+'/urls');admMediaCache.set(String(id),u);return u}catch(e){admMediaCache.set(String(id),null);return null}
}
async function admUser(id,force){
 if(!id)return {id:'',name:'系统/匿名',username:'',initial:'系',avatar:'',role:''}
 const k=String(id);if(admUserCache.has(k)&&!force)return admUserCache.get(k)
 const out={id:k,name:'用户 #'+admShortId(id),username:'',initial:'用',avatar:'',role:'',exists:false,raw:null}
 try{
  const x=await api('/api/v1/admin/ops/users/'+encodeURIComponent(k)+'/360')
  out.exists=true;out.raw=x||null
  out.username=x.username||''
  out.role=x.role||'';out.status=x.status||'';out.emailMasked=x.emailMasked||'';out.lastLoginAt=x.lastLoginAt||'';out.activeSessionCount=x.activeSessionCount??'';out.createdAt=x.createdAt||''
  out.name=x.nickname||x.username||out.name
  if(out.username){
   try{
    const p=await api('/api/v1/users/'+encodeURIComponent(out.username)+'/profile')
    if(p){out.name=p.nickname||p.username||out.name;out.username=p.username||out.username;if(p.avatarMediaId){const u=await admMediaUrl(p.avatarMediaId);if(u)out.avatar=u.thumbUrl||u.displayUrl||''}}
   }catch(e){}
  }
  if(out.username&&out.initial==='用')out.initial=(out.name||out.username||'用').slice(0,1)
 }catch(e){out.error=e.message||String(e)}
 admUserCache.set(k,out);return out
}
function admAvaHTML(u){
 const initial=(u&&(u.initial||(u.name||'').slice(0,1)||(u.username||'').slice(0,1)))||'用'
 return '<span class="admAva">'+(u&&u.avatar?'<img src="'+esc(u.avatar)+'" alt="">':esc(initial))+'</span>'
}
function admUserLine(u){
 if(!u||!u.id)return '<span class="admUserLine"><b>系统/匿名</b></span>'
 return '<span class="admUserLine"><b>'+esc(u.name||'用户')+'</b>'+(u.username?'<small>@'+esc(u.username)+'</small>':'<small>#'+esc(admShortId(u.id))+'</small>')+'</span>'
}
async function admTargetInfo(targetType,targetId){
 const key=String(targetType||'')+':'+String(targetId||'')
 if(admTargetCache.has(key))return admTargetCache.get(key)
 const out={typeZh:admTypeZh(targetType),title:'',desc:'',thumb:'',authorId:'',icon:'ticket'}
 const tt=String(targetType||'').toUpperCase(),id=targetId
 try{
  if(tt==='ARTWORK'&&id){
   out.icon='image'
   const d=await api('/api/v1/artworks/'+id)
   const art=d.artwork||d
   out.title=art.title||'未命名作品';out.desc=art.description||'';out.authorId=art.authorUserId||''
   const mids=d.mediaIds||art.mediaIds||[]
   if(mids&&mids.length){const u=await admMediaUrl(mids[0]);if(u)out.thumb=u.thumbUrl||u.displayUrl||''}
  }else if((tt==='TOPIC'||tt==='FORUM_TOPIC')&&id){
   out.icon='forum'
   const d=await api('/api/v1/forum/topics/'+id)
   const t=d.topic||d
   out.title=t.title||'未命名话题';out.desc=t.content||t.contentMd||'';out.authorId=t.authorId||t.authorUserId||''
  }else if(tt==='USER'&&id){
   out.icon='user';const u=await admUser(id);out.authorId=id;out.title=u.name;out.desc=u.username?'@'+u.username:'用户 #'+admShortId(id)
  }else{
   out.title=out.typeZh+' #'+admShortId(id)
  }
 }catch(e){if(!out.title)out.title=out.typeZh+' #'+admShortId(id)}
 admTargetCache.set(key,out);return out
}
async function admEnrich(kind,x,me){
 const item={kind,raw:x,id:x.id,createdAt:x.createdAt||x.created_time||x.created_time||'',status:x.status||'',reason:x.reason||'',note:x.resolutionNote||x.reviewNote||x.note||'',targetType:x.targetType||x.target_type||'',targetId:x.targetId||x.target_id||'',reporterId:x.reporterId||x.reporter_user_id||'',actorId:x.reviewedBy||x.handledBy||x.reviewerId||x.claimedBy||x.requesterUserId||x.requestedBy||'',reviewerId:x.reviewedBy||x.reviewerId||x.requestedBy||'',requestedBy:x.requestedBy||'',handledBy:x.handledBy||'',claimedBy:x.claimedBy||'',direct:kind==='history'}
 if(kind==='history'){
  const details=(()=>{try{return typeof x.details==='string'?JSON.parse(x.details):(x.details||{})}catch(e){return {}}})()
  item.action=x.action||''
  item.targetType=x.targetType||'';item.targetId=x.targetId||''
  item.status=x.action||'';item.actorId=x.actorId||'';item.createdAt=x.createdAt||''
  item.reason=details.requestId?('审批单 #'+details.requestId):'';item.note=''
  return item
 }
 const target=await admTargetInfo(item.targetType,item.targetId)
 item.target=target
 const userIds=new Set()
 if(item.reporterId)userIds.add(String(item.reporterId))
 if(item.actorId)userIds.add(String(item.actorId))
 if(me&&me.userId)userIds.add(String(me.userId))
 if(target.authorId)userIds.add(String(target.authorId))
 if(kind==='approval'&&x.requestedBy)userIds.add(String(x.requestedBy))
 if(kind==='memorial'){item.requesterUserId=x.requesterUserId||'';item.requesterEmail=x.requesterEmail||'';item.relationship=x.relationship||'';item.requestType=x.requestType||'';item.memorialDate=x.memorialDate||'';item.epitaph=x.epitaph||'';item.approvalRequestId=x.approvalRequestId||'';if(x.requesterUserId)userIds.add(String(x.requesterUserId));if(x.targetUserId)userIds.add(String(x.targetUserId))}
 const users={};await Promise.all([...userIds].map(async id=>{users[String(id)]=await admUser(id)}))
 item.users=users
 if(target.authorId&&users[String(target.authorId)])item.targetUser=users[String(target.authorId)]
 if(kind==='memorial'&&users[String(x.targetUserId)])item.targetUser=users[String(x.targetUserId)]
 if(kind==='approval'&&users[String(x.requestedBy)])item.requester=users[String(x.requestedBy)]
 if(kind==='memorial'&&users[String(x.requesterUserId)])item.requester=users[String(x.requesterUserId)]
 if(item.reporterId&&users[String(item.reporterId)])item.reporter=users[String(item.reporterId)]
 if(item.actorId&&users[String(item.actorId)])item.reviewer=users[String(item.actorId)]
 if(kind==='reports'&&x.reporterId)item.reporter=users[String(x.reporterId)]
 item.myId=String(me?.userId||'')
 return item
}
function admStatusFor(item,me){
 const my=String(me?.userId||''),status=String(item.status||'').toUpperCase()
 const mk=(tone,label,flag)=>Object.assign({tone,label},flag||{})
 if(item.kind==='history'){
  const a=String(item.action||'').toUpperCase()
  if(a.endsWith('REJECTED'))return mk('purple','已驳回',{mineDone:item.actorId&&String(item.actorId)===my})
  if(a.endsWith('APPROVED'))return mk('green','已通过',{mineDone:item.actorId&&String(item.actorId)===my})
  if(a.endsWith('SUBMITTED'))return mk('yellow','已发起',{mineDone:false})
  return mk('gray',item.action||'审计记录',{})
 }
 if(item.kind==='report'){
  if(status==='RESOLVED'||status==='APPROVED'||status==='HANDLED')return mk('green','已处理',{mineDone:item.handledBy&&String(item.handledBy)===my})
  if(status==='REJECTED'||status==='DISMISSED')return mk('purple','已驳回',{mineDone:item.handledBy&&String(item.handledBy)===my})
  if(status==='OPEN'||status==='PENDING'||status==='')return mk('red','待处理',{mineTodo:!(item.handledBy&&String(item.handledBy)===my)})
  return mk('gray',status,{})
 }
 if(item.kind==='task'){
  if(status==='APPROVED'||status==='COMPLETED'||status==='RESOLVED')return mk('green','已通过',{mineDone:item.reviewerId&&String(item.reviewerId)===my})
  if(status==='REJECTED')return mk('purple','已驳回',{mineDone:item.reviewerId&&String(item.reviewerId)===my})
  if(status==='CLAIMED'||status==='IN_REVIEW')return mk('yellow','审核中',{mineDone:item.claimedBy&&String(item.claimedBy)===my})
  return mk('red','待审核',{mineTodo:true})
 }
 if(item.kind==='appeal'){
  if(status==='APPROVED'||status==='ACCEPTED')return mk('green','申诉通过',{mineDone:item.reviewedBy&&String(item.reviewedBy)===my})
  if(status==='REJECTED')return mk('purple','申诉驳回',{mineDone:item.reviewedBy&&String(item.reviewedBy)===my})
  return mk('red','待复核',{mineTodo:true})
 }
 if(item.kind==='approval'){
  if(item.requestedBy&&String(item.requestedBy)===my&&status==='PENDING')return mk('yellow','等待他人审批',{waitOther:true})
  if(status==='APPROVED')return mk('green','已通过',{mineDone:item.reviewedBy&&String(item.reviewedBy)===my})
  if(status==='REJECTED')return mk('purple','已驳回',{mineDone:item.reviewedBy&&String(item.reviewedBy)===my})
  if(status==='EXPIRED')return mk('gray','已过期',{})
  return mk('red','待你审批',{mineTodo:true})
 }
 if(item.kind==='memorial'){
  if(item.requesterUserId&&String(item.requesterUserId)===my&&status==='PENDING')return mk('yellow','等待他人审批',{waitOther:true})
  if(status==='APPROVED'||status==='COMPLETED')return mk('green','已通过',{mineDone:item.reviewedBy&&String(item.reviewedBy)===my})
  if(status==='REJECTED')return mk('purple','已驳回',{mineDone:item.reviewedBy&&String(item.reviewedBy)===my})
  if(status==='EXPIRED'||status==='CANCELLED')return mk('gray',status==='CANCELLED'?'已撤回':'已过期',{})
  return mk('red','待你审批',{mineTodo:true})
 }
 return mk('gray',status||'记录',{})
}
async function admHallLoad(){
 if(admState.hallLoading)return
 admState.hallLoading=true
 admHallSyncChrome()
 const list=$('#admHallList');if(list)list.innerHTML='<div class="empty">'+icon('refreshCw')+'正在加载审核工单…</div>'
 const me=admState.me||{}
 try{
  const reqs=[
   ['reports',api('admin/reports')],
   ['tasks',api('admin/moderation/tasks')],
   ['appeals',api('admin/appeals/content')],
   ['approvals',api('admin/approvals/pending')],
   ['memorials',api('admin/memorials/requests')]
  ]
  if(admState.role==='ADMIN')reqs.push(['history',api('admin/audit-logs?limit=100')])
  const res=await Promise.allSettled(reqs.map(x=>x[1]))
  const rows=[];let failed=0
  for(let i=0;i<res.length;i++){
   const [kind]=reqs[i],r=res[i]
   if(r.status!=='fulfilled'){failed++;continue}
   const data=r.value
   let arr=Array.isArray(data)?data:(data&&Array.isArray(data.items)?data.items:(data&&Array.isArray(data.list)?data.list:[]))
   if(kind==='history')arr=arr.filter(x=>/FOUR_EYES|MEMORIAL/i.test(String(x.action||'')))
   for(const x of arr.slice(0,80)){
    try{rows.push(await admEnrich(kind==='tasks'?'task':kind==='reports'?'report':kind==='appeals'?'appeal':kind==='approvals'?'approval':kind==='memorials'?'memorial':'history',x,me))}
    catch(enrichErr){console.error('admEnrich failed',enrichErr);failed++}
   }
  }
  admState.hallItems=rows;admState.hallLoaded=true;admState.hallLoading=false
  admHallRender()
 }catch(e){
  admState.hallLoading=false
  if(list)list.innerHTML='<div class="empty">'+icon('alert')+'审核大厅加载失败：'+esc(e.message||String(e))+'</div>'
 }
}
function admSubMatch(modKey,sub,it,st,my){
 if(modKey==='todo'){
  if(sub&&sub.startsWith('report-')){
   if(it.kind!=='report')return false
   if(sub==='report-open')return st.tone==='red'
   if(sub==='report-done')return !!st.mineDone
   if(sub==='report-rejected')return st.tone==='purple'
   return true
  }
  if(sub==='mine')return !!st.mineTodo
  if(sub==='wait')return !!st.waitOther
  return st.tone==='red'||st.tone==='yellow'
 }
 if(modKey==='review'){
  if(sub&&sub.startsWith('task-')){
   if(it.kind!=='task')return false
   const s=String(it.status||'').toUpperCase(),claimed=String(it.claimedBy||'')
   if(sub==='task-claim')return st.tone==='red'&&!claimed
   if(sub==='task-mine')return claimed===my&&(s==='CLAIMED'||s==='IN_REVIEW'||s==='PENDING'||s==='')
   if(sub==='task-approved')return !!st.mineDone&&st.tone==='green'
   if(sub==='task-rejected')return !!st.mineDone&&st.tone==='purple'
   return true
  }
  if(sub&&sub.startsWith('approval-')){
   if(it.kind!=='approval')return false
   if(sub==='approval-mine')return !!st.mineTodo
   if(sub==='approval-wait')return !!st.waitOther
   if(sub==='approval-approved')return st.tone==='green'
   if(sub==='approval-rejected')return st.tone==='purple'
   if(sub==='approval-expired')return st.tone==='gray'
   return true
  }
  if(sub&&sub.startsWith('history-')){
   if(it.kind!=='history')return false
   const a=String(it.action||'').toUpperCase()
   if(sub==='history-four')return a.includes('FOUR_EYES')
   if(sub==='history-memorial')return a.includes('MEMORIAL')
   return true
  }
  return true
 }
 if(modKey==='memorial'){
  if(sub==='mine')return !!st.mineTodo
  if(sub==='wait')return !!st.waitOther
  if(sub==='approved')return st.tone==='green'
  if(sub==='rejected')return st.tone==='purple'
  if(sub==='closed')return st.tone==='gray'
  return true
 }
 if(modKey==='appeal'){
  if(sub==='pending')return !!st.mineTodo||st.tone==='red'
  if(sub==='mine')return !!st.mineDone
  if(sub==='approved')return st.tone==='green'
  if(sub==='rejected')return st.tone==='purple'
  return true
 }
 return true
}
function admHallModuleRows(mod,me){
 const out=[]
 for(const it of admState.hallItems){
  const st=admStatusFor(it,me)
  if(mod.key==='todo'){
   if(it.kind==='history')continue
   out.push({it,st})
  }else if(mod.key==='review'){
   if(it.kind==='task'||it.kind==='approval'||it.kind==='history')out.push({it,st})
  }else if(it.kind===mod.key)out.push({it,st})
 }
 return out
}
function admHallFiltered(){
 const me=admState.me||{},my=String(me.userId||''),mod=admHallMod()
 const rows=[]
 for(const {it,st} of admHallModuleRows(mod,me)){
  if(admSubMatch(mod.key,admState.hallSub,it,st,my))rows.push({it,st})
 }
 const order={red:0,yellow:1,purple:2,green:3,gray:4}
 return rows.sort((a,b)=>(order[a.st.tone]??5)-(order[b.st.tone]??5)||new Date(b.it.createdAt||0)-new Date(a.it.createdAt||0)).map(x=>x.it)
}
function admHallRender(){
 const me=admState.me||{},list=$('#admHallList'),statBox=$('#admHallStats');if(!list||!list.isConnected)return
 admHallSyncChrome()
 const mod=admHallMod()
 const moduleRows=admHallModuleRows(mod,me)
 const stCount={red:0,yellow:0,green:0,purple:0,gray:0};let mine=0,reviewed=0
 for(const {it,st} of moduleRows){stCount[st.tone]=(stCount[st.tone]||0)+1;if(st.mineTodo)mine++;if(st.mineDone)reviewed++}
 if(statBox){
  statBox.innerHTML='<span class="admPill red">'+icon('flag')+'待我处理 <b>'+mine+'</b></span><span class="admPill yellow">'+icon('clock')+'等待他人 <b>'+stCount.yellow+'</b></span><span class="admPill green">'+icon('checkSmall')+'已通过 <b>'+stCount.green+'</b></span><span class="admPill purple">'+icon('xSmall')+'已驳回 <b>'+stCount.purple+'</b></span><span class="admPill gray">'+icon('eyeCheck')+'我审过 <b>'+reviewed+'</b></span>'
 }
 const mods=admHallModules()
 document.querySelectorAll('[data-adm-count]').forEach(el=>{
  const k=el.dataset.admCount,m=mods.find(x=>x.key===k)
  if(!m){el.textContent='';el.hidden=true;return}
  const rows=admHallModuleRows(m,me),n=rows.filter(x=>x.st.tone==='red').length
  el.textContent=n?String(n):'';el.hidden=!n
 })
 const rows=admHallFiltered()
 if(!rows.length){list.innerHTML='<div class="empty">'+icon('info')+(moduleRows.length?'当前二级筛选下没有工单，换个分类看看。':'这个模块当前没有审核记录。')+'</div>';return}
 list.innerHTML=rows.map(it=>admCardHTML(it,me)).join('')
 admBindFolds(list)
}
function admCardHTML(it,me){
 const meta=admKindMeta(it.kind),st=admStatusFor(it,me),u=it.targetUser||it.requester||it.reporter||null
 const tone=st.tone
 const target=it.target||{}
 const title=it.kind==='memorial'?(u?u.name+(u.username?' @'+u.username:''):'纪念账号申请 #'+admShortId(it.id)):(u?u.name:'用户 #'+admShortId(it.reporterId||it.actorId||it.id))
 const uname=u&&u.username?'@'+u.username:''
 let body=''
 if(it.kind==='history'){
  body='<div class="admCardSub">'+esc(admActionZh(it.action))+' · 对象 '+esc(admTypeZh(it.targetType))+' #'+esc(admShortId(it.targetId))+'</div>'
 }else{
  const thumb=target.thumb?'<span class="admThumb"><img src="'+esc(target.thumb)+'" alt=""></span>':'<span class="admThumb admThumbEmpty">'+icon(target.icon||'ticket')+'</span>'
  body='<div class="admCardMain">'+admAvaHTML({initial:(title||'用').slice(0,1),avatar:u&&u.avatar})+'<div class="admCardWho"><b>'+esc(title)+'</b>'+(uname?'<small>'+esc(uname)+'</small>':'')+'<span class="admTargetLine">'+icon(target.icon||'ticket')+esc(target.typeZh||admTypeZh(it.targetType||it.targetType))+(it.targetId?' #'+esc(admShortId(it.targetId)):'')+'</span></div>'+thumb+'</div>'
  if(target.title||target.desc)body+='<div class="admPreview">'+(target.title?'<b class="admWrap">'+esc(target.title)+'</b>':'')+(target.desc?'<div class="admFold" data-adm-fold><div class="admFoldBody">'+esc(String(target.desc))+'</div><button type="button" class="admFoldBtn" data-adm-fold-btn hidden>展开</button></div>':'')+'</div>'
 }
 const reason=it.kind==='memorial'?(it.requestType==='REVERSAL'?'撤销纪念账号':'设置纪念账号')+' · '+(it.relationship||'家属'):admReasonZh(it.reason)
 const reporter=it.reporter?('举报人 '+it.reporter.name):''
 const extra=[]
 if(it.kind==='report')extra.push(reporter)
 if(it.kind==='approval'||it.kind==='memorial'){if(it.requester)extra.push('发起人 '+it.requester.name);if(it.approvalRequestId)extra.push('关联审批 #'+admShortId(it.approvalRequestId))}
 if(it.kind==='task'){if(it.claimedBy)extra.push('领取人 '+(it.users?.[String(it.claimedBy)]?.name||'用户 #'+admShortId(it.claimedBy)))}
 if(it.kind==='memorial'&&it.reason)extra.push('理由：'+String(it.reason))
 const reviewer=it.reviewer?('审核人 '+it.reviewer.name):''
 const time=admTime(it.createdAt)
 const reviewedAt=it.reviewedAt||it.handledAt||it.updatedAt
 const notes=[]
 if(it.kind==='history')notes.push('来自后端审计日志，操作人 '+(it.users?.[String(it.actorId)]?.name||'用户 #'+admShortId(it.actorId))+' · '+admTime(it.createdAt))
 else{
  notes.push('<span>'+icon('clock')+esc(time)+'</span>')
  if(reviewer&&st.mineDone)notes.push('<span class="admMineTag">'+icon('checkSmall')+'我已审核：'+esc(it.reviewer.name)+'</span>')
  else if(reviewer)notes.push('<span>'+icon('eyeCheck')+esc(reviewer)+'</span>')
  else if(it.kind==='report'||it.kind==='task'||it.kind==='appeal')notes.push('<span class="admMineTag">'+icon('clock')+'我还没有审核</span>')
  if(reviewedAt)notes.push('<span>'+icon('clock')+'处理于 '+esc(admTime(reviewedAt))+'</span>')
 }
 const noteText=it.note||it.reviewNote||it.resolutionNote||''
 const extraBlock=extra.length?'<div class="admReasonRow">'+icon('user')+'<div class="admFold" data-adm-fold><div class="admFoldBody">'+esc(extra.join(' · '))+'</div><button type="button" class="admFoldBtn" data-adm-fold-btn hidden>展开</button></div></div>':''
 const reasonLine=it.kind==='history'?'':'<div class="admReason"><span>'+icon('flag')+'<b>'+esc(reason)+'</b></span>'+extraBlock+'</div>'
 const raw=it.raw&&typeof it.raw==='object'?'<details class="admRaw"><summary>查看原始数据</summary>'+format(it.raw)+'</details>':''
 const actions=admCardActions(it,st,me)
 return '<article class="admCard2 '+admToneClass(tone)+'">'
 +'<div class="admCardHead"><span class="admTypeIcon">'+icon(meta.ic)+'</span><span class="admTypeName"><b>'+esc(meta.t)+'</b><small>#'+esc(admShortId(it.id))+'</small></span><span class="admToneBadge">'+icon(st.tone==='green'?'checkSmall':st.tone==='purple'?'xSmall':st.tone==='yellow'?'clock':st.tone==='red'?'clock':'info')+esc(st.label)+'</span></div>'
 +body
 +(it.kind==='history'?'':reasonLine)
 +'<div class="admMetaRow">'+notes.join('')+'</div>'
 +(noteText?'<div class="admNote">'+icon('comment')+'<div class="admFold" data-adm-fold><div class="admFoldBody">'+esc(noteText)+'</div><button type="button" class="admFoldBtn" data-adm-fold-btn hidden>展开</button></div></div>':'')
 +actions+raw
 +'</article>'
}
const admFoldRO=typeof ResizeObserver!=='undefined'?new ResizeObserver(entries=>{for(const en of entries){const fn=en.target.__admFoldMeasure;if(fn)fn()}}):null
function admBindFolds(root){
 if(!root)return
 root.querySelectorAll('[data-adm-fold]').forEach(el=>{
  const body=el.querySelector('.admFoldBody'),btn=el.querySelector('[data-adm-fold-btn]');if(!body||!btn)return
  if(el.dataset.admFoldBound==='1'){if(el.__admFoldMeasure)el.__admFoldMeasure();return}
  el.dataset.admFoldBound='1'
  let expanded=false,lastW=0
  const measure=(fromResize)=>{
   const w=el.clientWidth
   if(fromResize&&Math.abs(w-lastW)>1&&expanded){expanded=false;el.classList.remove('is-open')}
   lastW=w
   if(expanded){el.classList.remove('is-collapsed');el.classList.add('is-open');btn.hidden=false;btn.textContent='收起';return}
   el.classList.remove('is-collapsed','is-open');btn.hidden=true
   const lh=parseFloat(getComputedStyle(body).lineHeight)||19
   const maxH=lh*3+2
   if(body.scrollHeight>maxH){el.classList.add('is-collapsed');btn.hidden=false;btn.textContent='展开'}
  }
  btn.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation()
   expanded=!expanded
   el.classList.toggle('is-open',expanded)
   if(expanded){el.classList.remove('is-collapsed');btn.hidden=false;btn.textContent='收起'}
   else{el.classList.remove('is-open');measure(false)}
  })
  el.__admFoldMeasure=()=>measure(true)
  if(admFoldRO)admFoldRO.observe(el)
  requestAnimationFrame(()=>measure(false))
 })
}
const admMoreRO=typeof ResizeObserver!=='undefined'?new ResizeObserver(entries=>{for(const en of entries){const fn=en.target.__admMoreMeasure;if(fn)fn()}}):null
function admBindMore(root){
 if(!root)return
 const list=root.matches&&root.matches('[data-adm-more]')?[root]:Array.from(root.querySelectorAll('[data-adm-more]'))
 list.forEach(el=>{
  const bar=el.querySelector('.admFilters'),btn=el.querySelector('[data-adm-more-btn]');if(!bar||!btn)return
  if(el.dataset.admMoreBound==='1'){if(el.__admMoreMeasure)el.__admMoreMeasure();return}
  el.dataset.admMoreBound='1'
  let expanded=false,lastW=0
  const measure=fromResize=>{
   const w=el.clientWidth
   if(fromResize&&Math.abs(w-lastW)>1&&expanded){expanded=false;el.classList.remove('is-open');bar.classList.remove('is-open')}
   lastW=w
   el.classList.remove('is-collapsed');bar.classList.remove('is-open');bar.style.maxHeight=''
   if(expanded){el.classList.add('is-open');bar.classList.add('is-open');bar.style.maxHeight='none';btn.hidden=false;btn.textContent='收起';return}
   const first=bar.firstElementChild
   const ch=first?first.getBoundingClientRect().height:32
   const cs=getComputedStyle(bar)
   const gap=parseFloat(cs.rowGap)||6
   const pad=(parseFloat(cs.paddingTop)||0)+(parseFloat(cs.paddingBottom)||0)
   const maxH=ch*2+gap+pad+1
   if(bar.scrollHeight>maxH+2){el.classList.add('is-collapsed');bar.style.maxHeight=maxH+'px';btn.hidden=false;btn.textContent='展开'}
   else btn.hidden=true
  }
  btn.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation()
   expanded=!expanded
   el.classList.toggle('is-open',expanded)
   bar.classList.toggle('is-open',expanded)
   if(expanded){el.classList.remove('is-collapsed');bar.style.maxHeight='none';btn.hidden=false;btn.textContent='收起'}
   else{measure(false)}
  })
  el.__admMoreMeasure=()=>measure(true)
  if(admMoreRO)admMoreRO.observe(el)
  requestAnimationFrame(()=>measure(false))
 })
}
function admActionZh(a){ const map={FOUR_EYES_SUBMITTED:'发起双人审批',FOUR_EYES_APPROVED:'双人审批通过',FOUR_EYES_REJECTED:'双人审批驳回',FOUR_EYES_SUBMIT:'发起双人审批',MEMORIAL_APPROVED:'纪念账号通过',MEMORIAL_REJECTED:'纪念账号驳回',MEMORIAL_SUBMITTED:'提交纪念账号申请',LOGIN_PASSWORD:'密码登录',LOGIN_OTP:'验证码登录',PENALTY_CREATE:'下达处罚',PENALTY_LIFT:'解除处罚',REPORT_HANDLE:'处理举报',MODERATION_APPROVE:'审核通过',MODERATION_REJECT:'审核驳回'}
 return map[String(a||'').toUpperCase()]||String(a||'审计记录')
}
function admCardActions(it,st,me){
 if(it.kind==='history')return '<div class="admCardActions"><span class="admActionHint">'+icon('clock')+'审计日志由后端哈希链记录，留存与追溯以服务端为准</span></div>'
 if(st.waitOther)return '<div class="admCardActions"><span class="admActionHint yellow">'+icon('clock')+'你已发起，不能自审；请等待另一位管理员处理</span></div>'
 if(st.tone==='green'||st.tone==='purple'||st.tone==='gray')return '<div class="admCardActions"><span class="admActionHint">'+icon('checkSmall')+'这条已处理，状态会保留在审核大厅</span></div>'
 if(it.kind==='report'){
  const id=it.id;const k1='report-ok-'+id,k2='report-no-'+id
  admState.acts[k1]={kind:'report',id,resolve:true,title:'确认处理举报',desc:'确认举报成立并标记已处理？可在备注里写明处理说明。',confirm:'确认处理',tone:'green'}
  admState.acts[k2]={kind:'report',id,resolve:false,title:'驳回举报',desc:'认为举报不成立，驳回这条举报？',confirm:'驳回举报',tone:'purple'}
  return '<div class="admCardActions">'+btn('xadm:act-'+k1,icon('checkSmall')+'确认处理','admAct green')+btn('xadm:act-'+k2,icon('xSmall')+'驳回举报','admAct purple')+'</div>'
 }
 if(it.kind==='task'){
  const id=it.id;const k1='task-ok-'+id,k2='task-no-'+id
  if(!it.claimedBy||(it.claimedBy&&String(it.claimedBy)!==String(me.userId))){
   const kc='task-claim-'+id;admState.acts[kc]={kind:'claim',id,title:'领取审核任务',desc:'领取后由你处理这条审核任务。',confirm:'领取任务',tone:'yellow'}
  }
  admState.acts[k1]={kind:'task',id,approve:true,title:'审核通过',desc:'确认这条内容合规，审核通过？',confirm:'通过',tone:'green'}
  admState.acts[k2]={kind:'task',id,approve:false,title:'审核驳回',desc:'确认内容违规，审核驳回？',confirm:'驳回',tone:'purple'}
  const claimBtn=it.claimedBy?'':btn('xadm:act-task-claim-'+id,icon('ticket')+'领取','admAct yellow')
  return '<div class="admCardActions">'+claimBtn+btn('xadm:act-'+k1,icon('checkSmall')+'通过','admAct green')+btn('xadm:act-'+k2,icon('xSmall')+'驳回','admAct purple')+'</div>'
 }
 if(it.kind==='appeal'){
  const id=it.id;admState.acts['appeal-ok-'+id]={kind:'appeal',id,approve:true,title:'通过内容申诉',desc:'接受用户申诉并恢复/调整内容处理？',confirm:'通过申诉',tone:'green'}
  admState.acts['appeal-no-'+id]={kind:'appeal',id,approve:false,title:'驳回内容申诉',desc:'维持原处理，驳回这条申诉？',confirm:'驳回申诉',tone:'purple'}
  return '<div class="admCardActions">'+btn('xadm:act-appeal-ok-'+id,icon('checkSmall')+'通过申诉','admAct green')+btn('xadm:act-appeal-no-'+id,icon('xSmall')+'驳回申诉','admAct purple')+'</div>'
 }
 if(it.kind==='approval'||it.kind==='memorial'){
  const id=it.id;const label=it.kind==='memorial'?'纪念账号审批':'四眼审批'
  admState.acts[it.kind+'-ok-'+id]={kind:it.kind,id,approve:true,title:label+'通过',desc:'确认通过这条双人审批？另一位管理员会看到你的审核记录。',confirm:'通过',tone:'green'}
  admState.acts[it.kind+'-no-'+id]={kind:it.kind,id,approve:false,title:label+'驳回',desc:'确认驳回这条申请？',confirm:'驳回',tone:'purple'}
  let extra=''
  if(it.kind==='approval'&&st.mineTodo)extra=btn('xadm:penal-'+it.id,icon('gavel')+'去处罚用户','admAct purple')
  return '<div class="admCardActions">'+btn('xadm:act-'+it.kind+'-ok-'+id,icon('checkSmall')+'通过','admAct green')+btn('xadm:act-'+it.kind+'-no-'+id,icon('xSmall')+'驳回','admAct purple')+extra+'</div>'
 }
 return ''
}
function admAsk(title,desc,noteLabel,cb,tone){
 const html='<div class="admAskDesc">'+esc(desc)+'</div>'+(noteLabel?'<label class="admAskLabel">'+esc(noteLabel)+'<textarea id="admAskNote" rows="3" maxlength="500" placeholder="选填"></textarea></label>':'')+'<div class="admAskErr error" role="alert"></div><div class="admAskBtns"><button type="button" data-adm-ask="cancel" class="admAskCancel">取消</button><button type="button" data-adm-ask="ok" class="'+(tone==='purple'?'admAskPurple':'admAskGreen')+'">确认</button></div>'
 modal(title,html);dlg.classList.add('admAskDlg')
 let busy=false
 const done=ok=>{if(dlg.open)dlg.close();dlg.classList.remove('admAskDlg');if(ok&&typeof cb==='function')cb()}
 const handler=async e=>{
  const b=e.target.closest('[data-adm-ask]');if(!b||!dlg.classList.contains('admAskDlg'))return
  if(b.dataset.admAsk==='cancel'){dlg.removeEventListener('click',handler);dlg.close();dlg.classList.remove('admAskDlg');return}
  if(busy)return;busy=true;b.disabled=true
  const note=dlg.querySelector('#admAskNote')?.value?.trim()||''
  const err=dlg.querySelector('.admAskErr');if(err)err.textContent=''
  try{await cb(note);dlg.removeEventListener('click',handler);done(true)}catch(ex){if(err)err.textContent=ex.message||'操作失败';busy=false;b.disabled=false}
 }
 dlg.addEventListener('click',handler)
}
async function admDoAction(act,note){
 const me=admState.me||{}
 if(act.kind==='report')return api('/api/v1/admin/reports/'+act.id+'/handle','post',{resolve:!!act.resolve,note})
 if(act.kind==='claim')return api('/api/v1/admin/moderation/tasks/'+act.id+'/claim','post')
 if(act.kind==='task')return api('/api/v1/admin/moderation/tasks/'+act.id+'/review','post',{approve:!!act.approve,note})
 if(act.kind==='appeal')return api('/api/v1/admin/appeals/content/'+act.id+'/review','post',{approve:!!act.approve,note})
 if(act.kind==='approval')return api('/api/v1/admin/approvals/'+act.id+(act.approve?'/approve':'/reject'),'post',{note})
 if(act.kind==='memorial')return api('/api/v1/admin/memorials/requests/'+act.id+(act.approve?'/approve':'/reject'),'post',{note})
 throw Error('未知操作')
}
function admRunAction(actKey){
 const act=admState.acts[actKey];if(!act)return
 if(act.kind==='claim')return admDoAction(act,'').then(()=>{notice('已领取审核任务',1);admHallLoad()}).catch(e=>notice(e.message))
 const labels={report:'处理备注（选填）',task:'审核备注（选填）',appeal:'申诉处理备注（选填）',approval:'双人审批备注（选填）',memorial:'纪念账号审批备注（选填）'}
 admAsk(act.title,act.desc,labels[act.kind]||'备注（选填）',async note=>{await admDoAction(act,note);notice('操作成功',1);await admHallLoad()},act.tone)
}
/* ---------- 运维中心（MES 两级菜单） ---------- */
let admOpsSeq=0
const ADM_OPS_SMS_NAMES={ALIYUN_SMS:'阿里云短信',ALIYUN_DYPNS:'阿里云号码认证',SMSBAO:'短信宝',TENCENT_SMS:'腾讯云短信',DISABLED:'短信未启用',NONE:'未配置通道'}
function admOpsMod(){return ADM_OPS_MODULES.find(m=>m.key===admState.opsModule)||ADM_OPS_MODULES[0]}
function admOpsSub(){const m=admOpsMod();return m.subs.find(s=>s.key===admState.opsSub)||m.subs[0]}
function admOpsShellHTML(){
 const mod=admOpsMod(),sub=admOpsSub()
 return '<div class="admOps">'
 +'<div class="admSticky" id="admOpsSticky">'
 +'<div class="admTabsBar"><div class="admTabs" id="admOpsTabs">'+ADM_OPS_MODULES.map(m=>btn('xadm:ops-hk-'+m.key,icon(m.ic)+'<span>'+esc(m.t)+'</span>','admTab'+(m.key===mod.key?' on':''))).join('')+'</div>'+btn('xadm:opsReload',icon('refreshCw'),'round admRefresh','刷新')+'</div>'
 +'<div class="admFiltersWrap" data-adm-more><div class="admFilters" id="admOpsSubs">'+mod.subs.map(s=>btn('xadm:ops-hs-'+s.key,esc(s.t),'admFilter'+(s.key===sub.key?' on':''))).join('')+'</div><button type="button" class="admFoldBtn admFiltersMore" data-adm-more-btn hidden>展开</button></div>'
 +'</div>'
 +'<div id="admOpsResult" class="admOpsBody" role="region" aria-live="polite"></div>'
 +'</div>'
}
function admOpsSyncChrome(){
 const mod=admOpsMod(),sub=admOpsSub()
 const tabs=$('#admOpsTabs');if(tabs)tabs.innerHTML=ADM_OPS_MODULES.map(m=>btn('xadm:ops-hk-'+m.key,icon(m.ic)+'<span>'+esc(m.t)+'</span>','admTab'+(m.key===mod.key?' on':''))).join('')
 const subs=$('#admOpsSubs');if(subs){subs.innerHTML=mod.subs.map(s=>btn('xadm:ops-hs-'+s.key,esc(s.t),'admFilter'+(s.key===sub.key?' on':''))).join('');admBindMore(subs.parentElement)}
}
function admOpsInit(){
 if(!ADM_OPS_MODULES.some(m=>m.key===admState.opsModule))admState.opsModule='dead'
 const mod=admOpsMod()
 if(!mod.subs.some(s=>s.key===admState.opsSub))admState.opsSub=mod.subs[0].key
 admOpsSyncChrome();admOpsLoad()
}
function admOpsBox(){return $('#admOpsResult')}
function admOpsPaint(html){const box=admOpsBox();if(!box)return;box.innerHTML=html;admBindFolds(box)}
function admOpsEmptyHTML(ic,t,s){return '<div class="admOpsEmpty">'+icon(ic||'info')+'<b>'+esc(t||'暂无数据')+'</b>'+(s?'<small>'+esc(s)+'</small>':'')+'</div>'}
function admOpsHeadHTML(sub,extra){return '<div class="admResHead"><div class="admOpsTitle"><h2>'+esc(sub.t)+'</h2><small>'+esc(sub.d||'')+'</small></div>'+(extra||'')+'</div>'}
function admOpsFoldBlock(label,text,mono){
 const s=String(text??'').trim();if(!s)return ''
 return '<div class="admOpsBlock"><small>'+esc(label)+'</small><div class="admFold" data-adm-fold><div class="admFoldBody'+(mono?' admOpsPre':'')+'">'+esc(s)+'</div><button type="button" class="admFoldBtn" data-adm-fold-btn hidden>展开</button></div></div>'
}
function admOpsRaw(data){return data&&typeof data==='object'?'<details class="admRaw"><summary>查看原始数据</summary>'+format(data)+'</details>':''}
function admOpsField(label,name,type,val,ph,req){
 return '<label><span>'+esc(label)+(req?' <em>*</em>':'')+'</span><input name="'+esc(name)+'" type="'+esc(type||'text')+'" value="'+esc(val??'')+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+' autocomplete="off"></label>'
}
function admOpsCheck(name,label,on){return '<label class="admCheck"><input type="checkbox" name="'+esc(name)+'"'+(on?' checked':'')+'><span>'+esc(label)+'</span></label>'}
function admOpsListHTML(list,cell){
 if(!Array.isArray(list)||!list.length)return admOpsEmptyHTML('info','暂无记录','当前接口没有返回数据。')
 return '<div class="admOpsList">'+list.map(cell).join('')+'</div>'
}
async function admOpsLoad(){
 const box=admOpsBox();if(!box)return
 const my=++admOpsSeq,mod=admOpsMod(),sub=admOpsSub()
 admState.opsData=null;admState.opsRaw=null
 box.innerHTML='<div class="admOpsEmpty">'+icon('refreshCw')+'<b>正在加载「'+esc(sub.t)+'」…</b></div>'
 try{
  let data
  if(mod.key==='dead')data=await api('admin/outbox/dead')
  else if(sub.key==='mailCfg'||sub.key==='setMailCfg')data=await api('admin/mail/config')
  else if(sub.key==='templates'||sub.key==='testMail')data=await api('admin/mail/templates')
  else if(sub.key==='sms'||sub.key==='setSms')data=await api('admin/sms/providers')
  else if(sub.key==='webhooks')data=await api('admin/webhooks')
  if(my!==admOpsSeq||!box.isConnected)return
  admState.opsData=data;admState.opsRaw=data
  admOpsRender(data,sub)
 }catch(e){
  if(my!==admOpsSeq||!box.isConnected)return
  box.innerHTML=admOpsHeadHTML(sub)+'<div class="admOpsEmpty">'+icon('alert')+'<b>'+esc(e.status===403?'当前账号没有这项权限（403）':(e.message||'加载失败'))+'</b><small>可以点右上角刷新重试。</small></div>'
 }
}
function admOpsRender(data,sub){
 const k=sub.key
 let html=''
 if(k==='dead'||k==='retry')html=admOpsDeadHTML(data,sub)
 else if(k==='mailCfg')html=admOpsMailCfgHTML(data,sub)
 else if(k==='setMailCfg')html=admOpsMailCfgFormHTML(data,sub)
 else if(k==='templates')html=admOpsTemplatesHTML(data,sub)
 else if(k==='testMail')html=admOpsTestMailHTML(data,sub)
 else if(k==='sms')html=admOpsSmsHTML(data,sub)
 else if(k==='setSms')html=admOpsSmsFormHTML(data,sub)
 else if(k==='webhooks')html=admOpsWebhooksHTML(data,sub)
 else if(k==='addHook')html=admOpsAddHookHTML(sub)
 else html=admOpsHeadHTML(sub)+admOpsEmptyHTML('info','暂无页面','这个二级菜单还没有可展示的内容。')
 admOpsPaint(html)
}
/* 死信队列 */
function admOpsDeadMeta(s){
 const u=String(s||'').toUpperCase()
 if(u==='DEAD'||u==='FAILED')return['red','待重放']
 if(u==='PENDING'||u==='PROCESSING'||u==='RETRYING')return['yellow','处理中']
 if(u==='SENT'||u==='DONE')return['green','已投递']
 return['gray',s||'未知']
}
function admOpsDeadHTML(data,sub){
 const list=Array.isArray(data)?data:[]
 const pills='<div class="admHallStats"><span class="admPill red">'+icon('alert')+'死信总数 <b>'+list.length+'</b></span><span class="admPill yellow">'+icon('refreshCw')+'可重放 <b>'+list.length+'</b></span></div>'
 const extra=sub.key==='dead'?btn('xadm:ops-hs-retry',icon('refreshCw')+'去重放','admAct admOpsHeadBtn'):btn('xadm:ops-hs-dead',icon('list')+'返回死信列表','admAct admOpsHeadBtn')
 let html=admOpsHeadHTML(sub,extra)+pills
 if(!list.length){html+=admOpsEmptyHTML('checkSmall','队列正常，没有死信事件','当前 Outbox 没有待处理的死信事件。');return html}
 html+='<div class="admOpsList">'+list.map(x=>{
  const [tone,label]=admOpsDeadMeta(x.status)
  const id=esc(x.id)
  const subline=x.eventType||x.topic||'死信事件'
  const kv='<div class="admOpsKV">'
   +'<div><small>事件类型</small><b>'+esc(x.eventType||'—')+'</b></div>'
   +'<div><small>主题</small><b>'+esc(x.topic||'—')+'</b></div>'
   +'<div><small>路由键</small><b>'+esc(x.routingKey||'—')+'</b></div>'
   +'<div><small>重试次数</small><b>'+esc(x.retryCount??0)+'</b></div>'
   +'<div><small>进入队列</small><b>'+esc(admTime(x.createdAt))+'</b></div>'
   +'<div><small>下次重试</small><b>'+esc(x.nextRetryAt?admTime(x.nextRetryAt):'—')+'</b></div>'
   +'</div>'
  return '<article class="admCard2 '+admToneClass(tone)+'">'
   +'<div class="admCardHead"><span class="admTypeIcon">'+icon('alert')+'</span><span class="admTypeName"><b>'+esc(subline)+'</b><small>#'+esc(admShortId(x.id))+'</small></span><span class="admToneBadge">'+icon('clock')+esc(label)+'</span></div>'
   +kv
   +admOpsFoldBlock('最后错误',x.lastError||'—',true)
   +admOpsFoldBlock('事件载荷 JSON',x.payloadJson||'—',true)
   +'<div class="admCardActions">'+btn('xadm:ops-replay-'+id,icon('refreshCw')+'重放事件','admAct green')+'<span class="admActionHint">'+icon('info')+'重放会把事件重新投递到消息队列</span></div>'
   +admOpsRaw(x)
   +'</article>'
 }).join('')+'</div>'
 return html
}
async function admOpsReplay(id){
 let label='事件 #'+admShortId(id)
 if(Array.isArray(admState.opsData)){
  const x=admState.opsData.find(v=>String(v.id)===String(id))
  if(x)label=x.eventType||x.topic||label
 }
 admAsk('重放死信事件','确认把「'+label+'」重新投递到消息队列？','',async()=>{
  await api('admin/outbox/'+encodeURIComponent(id)+'/retry','post')
  notice('已提交重放',1);await admOpsLoad()
 },'green')
}
/* 邮件中心 */
function admOpsMailCfgHTML(d,sub){
 d=d&&typeof d==='object'?d:{}
 const on=!!d.dynamicEnabled
 const tone=on?'green':'gray'
 const pills='<div class="admHallStats">'
  +'<span class="admPill '+(on?'green':'gray')+'">'+icon('mail')+'动态配置 <b>'+(on?'已启用':'未启用')+'</b></span>'
  +'<span class="admPill '+(d.passwordConfigured?'green':'yellow')+'">'+icon('lock')+'SMTP 密码 <b>'+(d.passwordConfigured?'已配置':'未配置')+'</b></span>'
  +'<span class="admPill '+(d.host?'green':'gray')+'">'+icon('settings')+'SMTP 主机 <b>'+(d.host?'已填写':'未填写')+'</b></span>'
  +'</div>'
 let html=admOpsHeadHTML(sub,btn('xadm:ops-hs-setMailCfg',icon('edit')+'修改配置','admAct admOpsHeadBtn'))+pills
 const sec=[]
 if(d.auth)sec.push('账号认证')
 if(d.starttls)sec.push('STARTTLS')
 if(d.ssl)sec.push('SSL')
 html+='<article class="admCard2 '+admToneClass(tone)+'">'
  +'<div class="admCardHead"><span class="admTypeIcon">'+icon('mail')+'</span><span class="admTypeName"><b>动态 SMTP 配置</b><small>mail/config</small></span><span class="admToneBadge">'+icon(on?'checkSmall':'clock')+esc(on?'动态配置启用':'动态配置关闭')+'</span></div>'
  +'<div class="admOpsKV">'
  +'<div><small>SMTP 主机</small><b>'+esc(d.host||'—')+(d.port?':'+esc(d.port):'')+'</b></div>'
  +'<div><small>用户名</small><b>'+esc(d.username||'—')+'</b></div>'
  +'<div><small>发件地址</small><b>'+esc(d.fromAddress||'—')+'</b></div>'
  +'<div><small>发件人名称</small><b>'+esc(d.fromName||'—')+'</b></div>'
  +'<div><small>品牌名称</small><b>'+esc(d.brandName||'—')+'</b></div>'
  +'<div><small>安全方式</small><b>'+esc(sec.length?sec.join(' · '):'未开启')+'</b></div>'
  +'<div><small>SMTP 密码</small><b>'+esc(d.passwordConfigured?'已配置（不回显）':'未配置')+'</b></div>'
  +'</div>'
  +'<div class="admCardActions">'+btn('xadm:ops-hs-setMailCfg',icon('edit')+'修改邮件配置','admAct green')+'</div>'
  +admOpsRaw(d)
  +'</article>'
 return html
}
function admOpsMailCfgFormHTML(d,sub){
 d=d&&typeof d==='object'?d:{}
 return admOpsHeadHTML(sub)
  +'<form class="admForm admOpsForm" data-ops-form="setMailCfg" novalidate>'
  +'<article class="admCard2 admOpsFormCard adm-tone-green">'
  +'<div class="admCardHead"><span class="admTypeIcon">'+icon('mail')+'</span><span class="admTypeName"><b>修改 SMTP 配置</b><small>admin/mail/config</small></span><span class="admToneBadge">需要管理员权限</span></div>'
  +'<div class="admFormRow">'
  +admOpsField('SMTP 主机','host','text',d.host||'','smtp.example.com',true)
  +admOpsField('端口','port','number',d.port||465,'465',true)
  +admOpsField('用户名','username','text',d.username||'','发信账号')
  +admOpsField('密码','password','password','','留空表示不修改')
  +admOpsField('发件地址','fromAddress','email',d.fromAddress||'','noreply@example.com')
  +admOpsField('发件人名称','fromName','text',d.fromName||'','星绒社区')
  +admOpsField('品牌名称','brandName','text',d.brandName||'','FuzzStar')
  +'</div>'
  +'<div class="admOpsChecks">'+admOpsCheck('dynamicEnabled','启用动态邮件配置',!!d.dynamicEnabled)+admOpsCheck('auth','SMTP 认证',!!d.auth)+admOpsCheck('starttls','STARTTLS',!!d.starttls)+admOpsCheck('ssl','SSL',!!d.ssl)+'</div>'
  +'<p class="admOpsFormHint">'+icon('info')+'<span>密码不会明文回显，留空会保持原密码不变；修改配置可能需要二次验证。</span></p>'
  +'<div class="admOpsFormErr error" role="alert"></div>'
  +'<div class="admOpsFormActs"><button type="button" data-go="xadm:ops-hs-mailCfg">取消</button><button type="submit">'+icon('checkSmall')+'保存配置</button></div>'
  +'</article></form>'
}
function admOpsTemplatesHTML(data,sub){
 const list=Array.isArray(data)?data:[]
 let on=0;for(const x of list)if(x&&x.enabled)on++
 const pills='<div class="admHallStats"><span class="admPill gray">'+icon('mail')+'模板总数 <b>'+list.length+'</b></span><span class="admPill green">'+icon('checkSmall')+'已启用 <b>'+on+'</b></span><span class="admPill gray">'+icon('clock')+'已停用 <b>'+(list.length-on)+'</b></span></div>'
 let html=admOpsHeadHTML(sub)+pills
 if(!list.length)return html+admOpsEmptyHTML('mail','暂无邮件模板','后端没有返回邮件模板。')
 html+='<div class="admOpsList">'+list.map(x=>{
  const code=x.templateCode||x.code||''
  const enabled=!!x.enabled
  const tone=enabled?'green':'gray'
  const body=(x.htmlTemplate||x.textTemplate||'')
  return '<article class="admCard2 '+admToneClass(tone)+'">'
   +'<div class="admCardHead"><span class="admTypeIcon">'+icon('mail')+'</span><span class="admTypeName"><b>'+esc(x.name||code||'未命名模板')+'</b><small>'+esc(code||'—')+'</small></span><span class="admToneBadge">'+icon(enabled?'checkSmall':'clock')+esc(enabled?'已启用':'已停用')+'</span></div>'
   +'<div class="admOpsKV">'
   +'<div><small>模板代码</small><b>'+esc(code||'—')+'</b></div>'
   +'<div><small>邮件主题</small><b>'+esc(x.subjectTemplate||'—')+'</b></div>'
   +'<div><small>变量说明</small><b>'+esc(x.variablesHint||'—')+'</b></div>'
   +'<div><small>更新时间</small><b>'+esc(x.updatedAt?admTime(x.updatedAt):'—')+'</b></div>'
   +'</div>'
   +admOpsFoldBlock('HTML 模板',x.htmlTemplate||'—',true)
   +admOpsFoldBlock('纯文本模板',x.textTemplate||'—',true)
   +(body?'':admOpsEmptyHTML('info','模板正文为空'))
   +admOpsRaw(x)
   +'</article>'
 }).join('')+'</div>'
 return html
}
function admOpsTestMailHTML(templates,sub){
 const list=Array.isArray(templates)?templates:[]
 const opts=list.map(x=>{const c=x.templateCode||x.code||'';return '<option value="'+esc(c)+'">'+esc(c)+(x.name?' · '+esc(x.name):'')+'</option>'}).join('')
 const tplField=list.length
  ?'<label><span>邮件模板 <em>*</em></span><select name="templateCode" required>'+opts+'</select></label>'
  :admOpsField('模板代码','templateCode','text','','例如 VERIFY_CODE',true)
 return admOpsHeadHTML(sub)
  +'<form class="admForm admOpsForm" data-ops-form="testMail" novalidate>'
  +'<article class="admCard2 admOpsFormCard adm-tone-green">'
  +'<div class="admCardHead"><span class="admTypeIcon">'+icon('send')+'</span><span class="admTypeName"><b>发送测试邮件</b><small>admin/mail/test-send</small></span><span class="admToneBadge">真实发信</span></div>'
  +'<div class="admFormRow">'
  +admOpsField('收件邮箱','to','email','','name@example.com',true)
  +tplField
  +'</div>'
  +'<label style="margin-top:9px"><span>模板变量 JSON（选填）</span><textarea name="variables" rows="4" placeholder=\'{"code":"123456","name":"测试"}\'></textarea></label>'
  +'<p class="admOpsFormHint">'+icon('info')+'<span>会用所选邮件模板真实发送一封测试邮件，请确认收件邮箱无误；变量需要是 JSON 对象。</span></p>'
  +'<div class="admOpsFormErr error" role="alert"></div>'
  +'<div class="admOpsFormActs"><button type="button" data-go="xadm:ops-hs-templates">查看邮件模板</button><button type="submit">'+icon('send')+'发送测试邮件</button></div>'
  +'</article></form>'
}
/* 短信通道 */
function admOpsSmsHTML(data,sub){
 data=data&&typeof data==='object'?data:{}
 const list=Array.isArray(data.providers)?data.providers:[]
 const active=String(data.activeProvider|| '')
 const activeName=ADM_OPS_SMS_NAMES[active]||active||'未设置'
 const pills='<div class="admHallStats">'
  +'<span class="admPill green">'+icon('sms')+'当前通道 <b>'+esc(activeName)+'</b></span>'
  +'<span class="admPill gray">'+icon('list')+'通道数量 <b>'+list.length+'</b></span>'
  +'<span class="admPill '+(data.dryRunEnabled?'yellow':'gray')+'">'+icon('alert')+'试运行模式 <b>'+(data.dryRunEnabled?'开启':'关闭')+'</b></span>'
  +'</div>'
 let html=admOpsHeadHTML(sub,btn('xadm:ops-hs-setSms',icon('refreshCw')+'切换通道','admAct admOpsHeadBtn'))+pills
 if(!list.length)return html+admOpsEmptyHTML('sms','暂无短信通道','后端没有返回短信服务商列表。')
 html+='<div class="admOpsList">'+list.map(p=>{
  const name=p.provider||''
  const zh=ADM_OPS_SMS_NAMES[name]||name
  const isActive=String(name)===active
  const configured=!!p.configured
  const tone=isActive?(configured?'green':'yellow'):(configured?'gray':'yellow')
  const badge=isActive?'当前生效':(configured?'待用通道':'未配置')
  const settings=p.settings&&typeof p.settings==='object'?Object.entries(p.settings).map(([k,v])=>k+' = '+(String(v)==='***CONFIGURED***'?'已配置（已脱敏）':(v||'（空）'))).join('\n'):'—'
  return '<article class="admCard2 '+admToneClass(tone)+'">'
   +'<div class="admCardHead"><span class="admTypeIcon">'+icon('sms')+'</span><span class="admTypeName"><b>'+esc(zh)+'</b><small>'+esc(name||'—')+'</small></span><span class="admToneBadge">'+icon(configured?'checkSmall':'clock')+esc(badge)+'</span></div>'
   +'<div class="admOpsKV">'
   +'<div><small>服务商代码</small><b>'+esc(name||'—')+'</b></div>'
   +'<div><small>配置状态</small><b>'+esc(configured?'已配置':'未配置')+'</b></div>'
   +'<div><small>外部校验</small><b>'+esc(p.supportsExternalVerify?'支持':'不支持')+'</b></div>'
   +'</div>'
   +admOpsFoldBlock('通道参数',settings,true)
   +'<div class="admCardActions">'+(isActive?'<span class="admActionHint green">'+icon('checkSmall')+'当前生效通道</span>':btn('xadm:ops-switch-'+encodeURIComponent(name),icon('refreshCw')+'切换到此通道','admAct yellow'))+'</div>'
   +admOpsRaw(p)
   +'</article>'
 }).join('')+'</div>'
 return html
}
function admOpsSmsFormHTML(data,sub){
 data=data&&typeof data==='object'?data:{}
 const list=Array.isArray(data.providers)?data.providers:[]
 const active=String(data.activeProvider||'')
 const opts=list.map(p=>{const n=p.provider||'';return '<option value="'+esc(n)+'"'+(String(n)===active?' selected':'')+'>'+esc(ADM_OPS_SMS_NAMES[n]||n)+'（'+esc(n)+'）'+(p.configured?' · 已配置':' · 未配置')+'</option>'}).join('')
 return admOpsHeadHTML(sub)
  +'<form class="admForm admOpsForm" data-ops-form="setSms" novalidate>'
  +'<article class="admCard2 admOpsFormCard adm-tone-yellow">'
  +'<div class="admCardHead"><span class="admTypeIcon">'+icon('sms')+'</span><span class="admTypeName"><b>切换生效短信通道</b><small>admin/sms/active</small></span><span class="admToneBadge">切换后立即生效</span></div>'
  +'<div class="admFormRow">'
  +'<label><span>生效通道 <em>*</em></span><select name="provider" required>'+(opts||'<option value="">暂无可用通道</option>')+'</select></label>'
  +'</div>'
  +'<div class="admOpsChecks">'+admOpsCheck('dryRunEnabled','开启试运行模式（Dry-run）',!!data.dryRunEnabled)+'</div>'
  +'<p class="admOpsFormHint">'+icon('info')+'<span>切换后验证码会通过所选通道发送；如果该通道未配置，请先在“通道状态”检查参数。</span></p>'
  +'<div class="admOpsFormErr error" role="alert"></div>'
  +'<div class="admOpsFormActs"><button type="button" data-go="xadm:ops-hs-sms">取消</button><button type="submit">'+icon('checkSmall')+'确认切换</button></div>'
  +'</article></form>'
}
function admOpsSwitchAsk(provider){
 const zh=ADM_OPS_SMS_NAMES[provider]||provider
 const dry=!!(admState.opsData&&admState.opsData.dryRunEnabled)
 admAsk('切换短信通道','确认把生效短信通道切换为「'+zh+'」？','',async()=>{
  await api('admin/sms/active','put',{provider,dryRunEnabled:dry})
  notice('已切换短信通道',1);await admOpsLoad()
 },'yellow')
}
/* Webhook 集成 */
function admOpsWebhooksHTML(data,sub){
 const list=Array.isArray(data)?data:[]
 let on=0;for(const x of list)if(x&&x.enabled)on++
 const pills='<div class="admHallStats"><span class="admPill gray">'+icon('webhook')+'Webhook 总数 <b>'+list.length+'</b></span><span class="admPill green">'+icon('checkSmall')+'已启用 <b>'+on+'</b></span><span class="admPill gray">'+icon('clock')+'已停用 <b>'+(list.length-on)+'</b></span></div>'
 let html=admOpsHeadHTML(sub,btn('xadm:ops-hs-addHook',icon('plus')+'新建 Webhook','admAct admOpsHeadBtn'))+pills
 if(!list.length)return html+admOpsEmptyHTML('webhook','还没有 Webhook','点击右上角“新建 Webhook”创建第一条安全告警 Webhook。')
 html+='<div class="admOpsList">'+list.map(x=>{
  const enabled=!!x.enabled
  const tone=enabled?'green':'gray'
  const events=Array.isArray(x.eventTypes)&&x.eventTypes.length?x.eventTypes.join(' · '):'全部事件'
  return '<article class="admCard2 '+admToneClass(tone)+'">'
   +'<div class="admCardHead"><span class="admTypeIcon">'+icon('webhook')+'</span><span class="admTypeName"><b>'+esc(x.name||'Webhook')+'</b><small>#'+esc(admShortId(x.id))+'</small></span><span class="admToneBadge">'+icon(enabled?'checkSmall':'clock')+esc(enabled?'已启用':'已停用')+'</span></div>'
   +'<div class="admOpsKV">'
   +'<div><small>事件类型</small><b>'+esc(events)+'</b></div>'
   +'<div><small>签名密钥</small><b>'+esc(x.secretKey?'已配置':'未配置')+'</b></div>'
   +'<div><small>创建时间</small><b>'+esc(x.createdAt?admTime(x.createdAt):'—')+'</b></div>'
   +'<div><small>更新时间</small><b>'+esc(x.updatedAt?admTime(x.updatedAt):'—')+'</b></div>'
   +'</div>'
   +admOpsFoldBlock('目标地址',x.targetUrl||'—',true)
   +admOpsRaw(x)
   +'</article>'
 }).join('')+'</div>'
 return html
}
function admOpsAddHookHTML(sub){
 return admOpsHeadHTML(sub)
  +'<form class="admForm admOpsForm" data-ops-form="addHook" novalidate>'
  +'<article class="admCard2 admOpsFormCard adm-tone-green">'
  +'<div class="admCardHead"><span class="admTypeIcon">'+icon('webhook')+'</span><span class="admTypeName"><b>新建 Webhook</b><small>admin/webhooks</small></span><span className="admToneBadge">安全告警推送</span></div>'
  +'<div class="admFormRow">'
  +admOpsField('名称','name','text','','例如：安全告警群',true)
  +admOpsField('目标地址','targetUrl','url','','https://example.com/webhook',true)
  +admOpsField('签名密钥','secretKey','text','','选填，用于请求签名')
  +admOpsField('事件类型','eventTypes','text','','例如 REPORT_HANDLED, USER_BANNED')
  +'</div>'
  +'<div class="admOpsChecks">'+admOpsCheck('enabled','创建后立即启用',true)+'</div>'
  +'<p class="admOpsFormHint">'+icon('info')+'<span>事件类型用逗号或空格分隔；留空表示订阅全部事件。目标地址必须是完整的 http:// 或 https:// 地址。</span></p>'
  +'<div class="admOpsFormErr error" role="alert"></div>'
  +'<div class="admOpsFormActs"><button type="button" data-go="xadm:ops-hs-webhooks">取消</button><button type="submit">'+icon('checkSmall')+'创建 Webhook</button></div>'
  +'</article></form>'
}
async function admOpsSubmit(f){
 const kind=f.dataset.opsForm
 const err=f.querySelector('.admOpsFormErr'),sb=f.querySelector('button[type="submit"]')
 const fail=m=>{if(err){err.style.color='';err.textContent=m||'操作失败'}}
 const fd=Object.fromEntries(new FormData(f).entries())
 const ck=n=>!!f.querySelector('[name="'+n+'"]')?.checked
 if(err){err.style.color='';err.textContent=''}
 if(sb)sb.disabled=true
 try{
  if(kind==='setMailCfg'){
   const portRaw=String(fd.port||'').trim(),port=portRaw?Number(portRaw):null
   if(!String(fd.host||'').trim())throw Error('请填写 SMTP 主机')
   if(!Number.isInteger(port)||port<=0||port>65535)throw Error('端口需要是 1–65535 的整数')
   const body={dynamicEnabled:ck('dynamicEnabled'),host:String(fd.host).trim(),port,username:String(fd.username||'').trim(),auth:ck('auth'),starttls:ck('starttls'),ssl:ck('ssl'),fromAddress:String(fd.fromAddress||'').trim(),fromName:String(fd.fromName||'').trim(),brandName:String(fd.brandName||'').trim()}
   if(fd.password)body.password=fd.password
   await api('admin/mail/config','put',body)
   notice('邮件配置已更新',1);admState.opsSub='mailCfg';admOpsSyncChrome();await admOpsLoad();return
  }
  if(kind==='testMail'){
   const to=String(fd.to||'').trim(),code=String(fd.templateCode||'').trim()
   if(!to)throw Error('请填写收件邮箱')
   if(!code)throw Error('请选择或填写邮件模板')
   let variables={}
   const raw=String(fd.variables||'').trim()
   if(raw){
    try{const o=JSON.parse(raw);if(!o||typeof o!=='object'||Array.isArray(o))throw Error('');variables=o}
    catch(e){throw Error('模板变量必须是 JSON 对象，例如 {"code":"123456"}')}
   }
   await api('admin/mail/test-send','post',{to,templateCode:code,variables})
   notice('测试邮件已发送',1)
   if(err){err.style.color='#15803d';err.textContent='测试邮件已发送，请检查收件箱。'}
   return
  }
  if(kind==='setSms'){
   const provider=String(fd.provider||'').trim()
   if(!provider)throw Error('请选择短信通道')
   await api('admin/sms/active','put',{provider,dryRunEnabled:ck('dryRunEnabled')})
   notice('短信通道已切换',1);admState.opsSub='sms';admOpsSyncChrome();await admOpsLoad();return
  }
  if(kind==='addHook'){
   const name=String(fd.name||'').trim(),url=String(fd.targetUrl||'').trim()
   if(!name)throw Error('请填写 Webhook 名称')
   if(!url)throw Error('请填写目标地址')
   try{const u=new URL(url);if(u.protocol!=='http:'&&u.protocol!=='https:')throw Error('')}
   catch(e){throw Error('目标地址必须是 http:// 或 https:// 开头的完整地址')}
   const eventTypes=String(fd.eventTypes||'').split(/[\s,，;；]+/).map(x=>x.trim()).filter(Boolean)
   await api('admin/webhooks','post',{name,targetUrl:url,secretKey:String(fd.secretKey||'').trim(),eventTypes,enabled:ck('enabled')})
   notice('Webhook 已创建',1);admState.opsSub='webhooks';admOpsSyncChrome();await admOpsLoad();return
  }
 }catch(ex){fail(ex.message||'操作失败')}
 finally{if(sb)sb.disabled=false}
}
document.addEventListener('submit',async e=>{
 const f=e.target.closest('form[data-ops-form]');if(!f)return
 e.preventDefault();await admOpsSubmit(f)
})
/* ---------- 通用列表：按类型 SVG + 时间戳，不铺原始 JSON ---------- */
function admRowsHTML(data){
 const list=Array.isArray(data)?data:(data&&typeof data==='object'?Object.values(data).find(v=>Array.isArray(v))||null:null)
 if(list&&list.length)return '<div class="admRows">'+list.slice(0,120).map(x=>{
  if(!x||typeof x!=='object')return '<div class="admRow"><div class="admRowMain"><b>'+esc(String(x))+'</b></div></div>'
  const action=String(x.action||x.type||x.targetType||x.status||'记录').toUpperCase()
  const ic=action.includes('LOGIN')?'user':action.includes('FOUR_EYES')?'eyeCheck':action.includes('PENALT')?'gavel':action.includes('REPORT')?'flag':action.includes('MODERATION')?'ticket':action.includes('CONFIG')?'settings':action.includes('MAIL')?'mail':action.includes('WEBHOOK')?'webhook':action.includes('SENSITIVE')?'list':'ticket'
  const title=x.title||x.name||x.word||x.code||x.key||x.username||x.topicTitle||x.action||x.reason||('记录 #'+(x.id??''))
  const sub=[x.status||x.state,x.role||x.targetType||x.type,x.createdAt||x.createdTime||x.at].filter(Boolean).join(' · ')
  const time=x.createdAt||x.createdTime||x.at||x.updatedAt||''
  return '<details class="admRow"><summary><span class="admRowIcon">'+icon(ic)+'</span><span class="admRowMain"><b>'+esc(title)+'</b><small>'+esc(sub)+'</small></span>'+(time?'<span class="admRowTime">'+icon('clock')+esc(admTime(time))+'</span>':'')+'</summary>'+format(x)+'</details>'
 }).join('')+'</div>'
 if(list&&!list.length)return '<div class="empty">'+icon('info')+'暂无记录</div>'
 if(data&&typeof data==='object')return '<div class="admRows"><div class="admRow"><div class="admRowMain"><b>'+esc('返回结果')+'</b><small>'+esc(Object.keys(data).join(' · '))+'</small></div></div></div><details class="admRaw"><summary>查看原始数据</summary>'+format(data)+'</details>'
 return format(data??'无返回数据')
}
async function admRun(p,t){
 admState.cur={g:admState.g,p,t}
 const box=$('#admResult');if(!box)return
 box.innerHTML='<div class="empty">'+icon('refreshCw')+'加载中</div>'
 try{
  const data=await api(p)
  if(!box.isConnected)return
  box.innerHTML='<div class="admResHead"><h2>'+esc(t)+'</h2>'+btn('xadm:reload',icon('refreshCw')+'刷新','link')+'</div>'+admRowsHTML(data)
 }catch(e){
  if(!box.isConnected)return
  box.innerHTML='<div class="admResHead"><h2>'+esc(t)+'</h2></div><div class="empty">'+icon('alert')+esc(e.status===403?'当前账号没有这项权限（403）':e.message)+'</div>'
 }
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-go^="xadm:"]');if(!b)return
 const a=b.dataset.go.slice(5)
 try{
  if(a==='home'){
   if(location.pathname!=='/admin'||!admState.role||!admState.me){location.assign('/admin');return}
   if(!admPc()){admState.g=0;admState.cur=null;admState.home=true;return admConsoleMobile()}
   admTabsInit();admOpenTab(0,'home','首页','home');return
  }
  if(a==='help'){admState.helpOpen=!admState.helpOpen;const h=$('#admHelp');if(h)h.classList.toggle('on',admState.helpOpen);b.classList.toggle('on',admState.helpOpen);return}
  if(a==='meMenu'){if(admPc()){admToggleUserDrop();return}return}
  if(a==='theme'){admCloseUserDrop();admThemeOpen();return}
  if(a==='profile'||a==='profileAvatar'||a==='profileName'){admCloseUserDrop();admProfileOpen();setTimeout(()=>{const f=$('#admProfileForm');if(!f)return;if(a==='profileAvatar'){const inp=f.querySelector('input[name="avatar"]');if(inp)inp.click()}else if(a==='profileName'){const inp=f.querySelector('input[name="nickname"]');if(inp){inp.focus();inp.select()}}},120);return}
  if(a==='themeClose'){admThemeClose();return}
  if(a==='tab'){const id=b.dataset.tabOpen;if(!id)return;if(id!==admState.activeTab)admTabSave();const t=(admState.tabs||[]).find(x=>x.id===id);return admTabGo(t)}
  if(a==='closetab'){admCloseTab(b.dataset.tabClose||'');return}
  if(a==='reloadtab'){
   if(admState.activeTab==='home'){admOverview();return}
   const t=admTabCur();if(!t)return;if(t.snap)Object.assign(admState,t.snap);admState.tabs=admState.tabs.map(x=>x.id===t.id?{...x,fresh:true}:x);admTabGo(admState.tabs.find(x=>x.id===t.id));return
  }
  if(a==='tabopen'){const gi=+(b.dataset.tabGroup??0);return admOpenTab(gi,b.dataset.tabTarget||'',b.dataset.tabTitle||'',b.dataset.tabIcon||'')}
  if(a==='enter')return admConsole()
  if(a==='reload'){if(admState.cur)admRun(admState.cur.p,admState.cur.t);return}
  if(a==='reloadHall'){admState.hallLoaded=false;return admHallLoad()}
  if(a.startsWith('jump')){
   const gi=+a.slice(4),subs=(admState.groups[gi]&&admSideSubs(admState.groups[gi]))||[],f=subs[0]
   admSideOpen(gi,true);if(f&&f.go!=='home'&&f.go!=='ov-overview'){admState.cur=null;return admOpenTab(gi,f.go,f.t)}admState.g=gi;admState.cur=null;return admConsole()
  }
  if(a.startsWith('grp')){
   const gi=+a.slice(3)
   if(matchMedia('(min-width:1024px)').matches){
    /* PC：腾讯云式多分组展开，点一级只展开/收起，不跳页 */
    admSideOpen(gi,!admSideIsOpen(gi));admDock();return
   }
   admState.g=gi;admState.openGroups=[gi];admState.cur=null;return admConsole()
  }
  if(a==='side'){
   const gi=+(b.closest('.admNavGroup')?.dataset.admGroup??admState.g),t=b.dataset.sideTarget||''
   const title=(b.querySelector('span')?.textContent||'').trim()
   admSideOpen(gi,true)
   if(t==='home'||t==='ov-overview')return admOpenTab(gi,'home','首页','home')
   admState.cur=null;admState.pendingSide=''
   return admOpenTab(gi,t,title)
  }
  if(a.startsWith('hk-')){admState.hallModule=a.slice(3);const m=admHallMod(),subs=admSubsFor(m);admState.hallSub=subs.length?subs[0][0]:'all';admHallRender();return}
  if(a.startsWith('hf-')){admState.hallSub=a.slice(3);admHallRender();return}
  if(a.startsWith('act-')){return admRunAction(a.slice(4))}
  if(a==='opsReload'){return admOpsLoad()}
  if(a.startsWith('ops-hk-')){admState.opsModule=a.slice(7);const m=admOpsMod();admState.opsSub=m.subs[0].key;admOpsSyncChrome();return admOpsLoad()}
  if(a.startsWith('ops-hs-')){admState.opsSub=a.slice(7);admOpsSyncChrome();return admOpsLoad()}
  if(a.startsWith('ops-replay-')){return admOpsReplay(a.slice(11))}
  if(a.startsWith('ops-switch-')){return admOpsSwitchAsk(decodeURIComponent(a.slice(11)))}
  if(a.startsWith('item')){
   const it=admState.groups[admState.g]?.items[+a.slice(4)];if(!it)return
   if(it.m==='get')return admRun('/api/v1/'+it.p,it.t)
   await ready
   return openOp(it.p,it.m,{},it.t)
  }
 }catch(err){notice(err.message)}
})
document.addEventListener('click',e=>{
 if(!e.target.closest('.admUserMenu'))admCloseUserDrop()
 if(e.target.closest('[data-go="logout"]'))admCloseUserDrop()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dlg.open){admCloseUserDrop();admThemeClose()}
})
