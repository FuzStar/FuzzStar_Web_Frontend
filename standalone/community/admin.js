/* 星绒社区 3007 · 管理台
   只走上游 8080 的 /api/v1/admin/** 接口与当前账号会话（Bearer），不新增端口、不引入本地密钥。
   审核大厅：中文工单卡片 + 红黄绿紫状态 + 双人审批/纪念账号 + SVG + 时间戳。 */
const ADM_ROLE={ADMIN:'最高管理员',MODERATOR:'内容审核员'}
const ADM_ICON={概览:'home',审核:'shield',用户:'user',内容:'book',规则:'book',运维:'settings'}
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
 clipboard:'<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V2.8h6V4M8.5 10h7M8.5 14h7M8.5 18h4"/>'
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
{k:'addHook',t:'新建 Webhook',ic:'webhook',d:'创建 Webhook',p:'admin/webhooks',m:'post'}]}
]
const admState={role:'',me:null,groups:[],g:0,cur:null,hallModule:'todo',hallSub:'all',hallItems:[],hallLoaded:false,hallLoading:false,acts:{},helpOpen:false,perms:null,permsLoaded:false,userTab:'trace',userQuery:'',userResults:null,userSelected:null,userSelectedRaw:null,userIndex:null,userIndexLoading:false,userAuditLogs:[],userAuditVerify:null,userAuditLoading:false,userSearchTimer:0,userTabTick:0,opsModule:'dead',opsSub:'dead',opsData:null,opsRaw:null}
let admRole=sessionStorage.getItem('admRole')||'',admKey='',admJump=0
const admUserCache=new Map(),admMediaCache=new Map(),admTargetCache=new Map()
function admGreet(){const h=new Date().getHours();return h<5?'晚安':h<11?'早上好':h<13?'中午好':h<18?'下午好':'晚上好'}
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
   $('#admBadge').textContent=ADM_ROLE[role]
   $('#admBadge').dataset.role=role
   const perms=role==='ADMIN'
    ?['审核大厅 · 举报/任务/申诉/双人审批/纪念账号','用户治理 · 处罚/封禁申请/审计日志','规则中心 · 公告/规范/敏感词/动态配置/版块','运维中心 · 邮件/短信/Webhook']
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
function admDock(){
 const dock=$('nav');if(!dock)return
 dock.hidden=false;dock.classList.add('admNav')
 dock.innerHTML='<i></i>'+admState.groups.map((x,i)=>btn('xadm:grp'+i,icon(x.ic||ADM_ICON[x.t]||'grid')+esc(x.t))).join('')
 dock.style.setProperty('--index',admState.g)
 dock.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('on',i===admState.g);b.setAttribute('aria-current',i===admState.g?'page':'false')})
}
function admStatsHTML(v){
 if(!v||typeof v!=='object')return ''
 const cards=[['活跃用户',v.totalActiveUsers,'user','gray'],['24 小时新增',v.newUsersLast24h,'plus','green'],['已发布作品',v.totalPublishedArtworks,'image','gray'],['24 小时新作',v.newArtworksLast24h,'sparkles','green'],['待审核任务',v.pendingModerationTasks,'ticket','red'],['未处理举报',v.openReports,'flag','red'],['生效处罚',v.activePenalties,'gavel','purple'],['有效媒体',v.totalActiveMediaCount,'grid','gray']]
 return '<div class="admStats">'+cards.map(([t,n,ic,tone])=>'<div class="admStat '+admToneClass(tone)+'"><span class="admStatIcon">'+icon(ic)+'</span><small>'+esc(t)+'</small><b>'+esc(n??'—')+'</b></div>').join('')+'</div>'
}
async function admOverview(){
 const box=$('#admStats');if(!box)return
 try{const v=await api('admin/analytics/overview');if(!box.isConnected)return;box.innerHTML='<div class="admSecTitle"><b>数据概览</b><small>'+icon('clock')+'刚刚更新</small></div>'+admStatsHTML(v)}catch(e){if(box.isConnected)box.innerHTML=''}
}
function admBarHTML(me,role){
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
function admConsole(){
 clearTimeout(admJump)
 const role=admState.role,me=admState.me||{}
 admState.groups=ADM_GROUPS.filter(g=>(g.roles||(g.t==='审核'?['ADMIN','MODERATOR']:['ADMIN'])).includes(role))
 if(admState.g>=admState.groups.length)admState.g=0
 const g=admState.groups[admState.g]
 document.body.classList.add('admRoute')
 $('#content').className='subPage admPage admConsole'
 let body=''
 if(g.t==='概览')body='<div id="admStats"></div>'
 else if(g.t==='审核')body=admHallShellHTML()
 else if(g.t==='用户')body=admUserShellHTML()
 else if(g.t==='规则')body=admRuleShellHTML()
 else if(g.t==='运维')body=admOpsShellHTML()
 else body='<div class="admSecTitle"><b>'+esc(g.t)+'</b><small>'+g.items.length+' 项功能</small></div><div class="admGrid">'+g.items.map((it,i)=>btn('xadm:item'+i,icon(it.ic||'grid')+'<span><b>'+esc(it.t)+'</b><small>'+esc(it.d||(it.m==='get'?'查看列表':'提交操作'))+'</small></span>','admItem')).join('')+'</div><div id="admResult" class="admResult" role="region" aria-live="polite"></div>'
 $('#content').innerHTML=admBarHTML(me,role)+body
 admDock();window.scrollTo(0,0)
 if(g.t==='概览')admOverview()
 if(g.t==='审核')admHallLoad()
 if(g.t==='用户')admUserInit()
 if(g.t==='规则')admRuleInit()
 if(g.t==='运维')admOpsInit()
 if(admState.cur&&admState.cur.g===admState.g&&g.t!=='审核'&&g.t!=='用户'&&g.t!=='规则'&&g.t!=='运维')admRun(admState.cur.p,admState.cur.t)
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
 +'<div class="admFilters" id="admHallSubs"></div>'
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
 +'<div class="admFilters" id="admOpsSubs">'+mod.subs.map(s=>btn('xadm:ops-hs-'+s.key,esc(s.t),'admFilter'+(s.key===sub.key?' on':''))).join('')+'</div>'
 +'</div>'
 +'<div id="admOpsResult" class="admOpsBody" role="region" aria-live="polite"></div>'
 +'</div>'
}
function admOpsSyncChrome(){
 const mod=admOpsMod(),sub=admOpsSub()
 const tabs=$('#admOpsTabs');if(tabs)tabs.innerHTML=ADM_OPS_MODULES.map(m=>btn('xadm:ops-hk-'+m.key,icon(m.ic)+'<span>'+esc(m.t)+'</span>','admTab'+(m.key===mod.key?' on':''))).join('')
 const subs=$('#admOpsSubs');if(subs)subs.innerHTML=mod.subs.map(s=>btn('xadm:ops-hs-'+s.key,esc(s.t),'admFilter'+(s.key===sub.key?' on':''))).join('')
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
  if(a==='home'){if(location.pathname==='/admin')return adminPage();location.assign('/admin');return}
  if(a==='help'){admState.helpOpen=!admState.helpOpen;const h=$('#admHelp');if(h)h.classList.toggle('on',admState.helpOpen);b.classList.toggle('on',admState.helpOpen);return}
  if(a==='enter')return admConsole()
  if(a==='reload'){if(admState.cur)admRun(admState.cur.p,admState.cur.t);return}
  if(a==='reloadHall'){admState.hallLoaded=false;return admHallLoad()}
  if(a.startsWith('grp')){admState.g=+a.slice(3);admState.cur=null;return admConsole()}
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
