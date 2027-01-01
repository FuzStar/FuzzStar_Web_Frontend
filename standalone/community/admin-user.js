/* 星绒社区 3007 · 管理台用户页（MES 风格：溯源查询 / 处罚管理 / 用户设置 / 审计留痕）
   依赖 admin.js 提供的 admState、admUser、admStatusFor、admCardHTML 等全局能力。 */
const ADM_USER_TABS=[
 {k:'trace',t:'用户溯源',ic:'barcode'},
 {k:'punish',t:'处罚管理',ic:'gavel'},
 {k:'settings',t:'用户设置',ic:'shieldCheck'},
 {k:'audit',t:'审计留痕',ic:'book'}
]
const ADM_ROLE_ZH={ADMIN:'管理员',MODERATOR:'审核员',USER:'普通用户'}
const ADM_USER_STATUS_ZH={ACTIVE:'在线/正常',PENDING_VERIFY:'待验证',SUSPENDED:'已停用',BANNED:'已封禁',DELETED:'已删除',ON_LEAVE:'休假中',TERMINATED:'已离职'}
const ADM_AUDIT_ACTION_ZH={
 LOGIN_PASSWORD:'密码登录',LOGIN_OTP:'验证码登录',LOGIN_REFRESH:'刷新登录',
 PENALTY_CREATE:'下达处罚',PENALTY_LIFT:'解除处罚',PENALTY_APPEAL_SUBMIT:'提交处罚申诉',PENALTY_APPEAL_APPROVE:'处罚申诉通过',PENALTY_APPEAL_REJECT:'处罚申诉驳回',
 REPORT_HANDLE:'处理举报',MODERATION_APPROVE:'审核通过',MODERATION_REJECT:'审核驳回',MODERATION_CLAIM:'领取审核任务',
 FOUR_EYES_SUBMITTED:'发起双人审批',FOUR_EYES_APPROVED:'双人审批通过',FOUR_EYES_REJECTED:'双人审批驳回',FOUR_EYES_EXPIRED:'双人审批过期',
 MEMORIAL_SUBMITTED:'提交纪念账号申请',MEMORIAL_APPROVED:'纪念账号通过',MEMORIAL_REJECTED:'纪念账号驳回',
 TRUST_LEVEL_SET:'调整论坛信任等级',ROLE_ASSIGN:'授予角色',ROLE_REVOKE:'撤销角色',ROLE_CREATE:'创建角色',ROLE_UPDATE:'修改角色',ROLE_DELETE:'删除角色',
 STAFF_ONBOARDED:'办理入职',STAFF_UPDATED:'更新人员资料',STAFF_OFFBOARDED:'办理离职',
 CONFIG_UPDATE:'修改动态配置',MAIL_CONFIG_UPDATE:'修改邮件配置',MAIL_TEST_SEND:'测试发信',WEBHOOK_CREATE:'新建 Webhook'
}
function admUserName(){return admState.me?.nickname||admState.me?.username||'当前账号'}
function admCan(perm){if(!admState.permsLoaded)return admState.role==='ADMIN';return Array.isArray(admState.perms)&&admState.perms.includes(perm)}
function admCanAny(list){return (list||[]).some(p=>admCan(p))}
function admPermDenyBlock(missing,action){return '<div class="admPermDeny">'+icon('lock')+'<b>'+esc(admUserName())+' 没有「'+esc(action)+'」权限</b><small>需要权限：'+esc(missing)+'，请联系管理员分配权限</small></div>'}
function adm403Text(e,action,perm){if(e&&(e.status===403||e.status===401))return admUserName()+' 没有「'+action+'」权限'+(perm?'（'+perm+'）':'')+'，请联系管理员分配权限';return (e&&e.message)||String(e)}
function admRoleZh(r){return ADM_ROLE_ZH[String(r||'USER').toUpperCase()]||String(r||'普通用户')}
function admStatusZh(s){return ADM_USER_STATUS_ZH[String(s||'').toUpperCase()]||String(s||'—')}
function admAuditZh(a){return ADM_AUDIT_ACTION_ZH[String(a||'').toUpperCase()]||admActionZh(a)}
function admUserTabAllowed(k){
 if(k==='trace')return admCanAny(['moderation:review','penalty:manage','audit:read'])
 if(k==='punish')return admCan('penalty:manage')
 if(k==='settings')return admCan('forum:admin')||admCan('role:manage')
 if(k==='audit')return admCan('audit:read')
 return false
}
function admUserShellHTML(){
 const tabs=ADM_USER_TABS.filter(t=>admUserTabAllowed(t.k))
 if(!tabs.length)return '<div class="admUserPage"><div class="admPanel">'+admPermDenyBlock('moderation:review / penalty:manage / audit:read','用户治理')+'</div></div>'
 if(!tabs.some(t=>t.k===admState.userTab))admState.userTab=tabs[0].k
 return '<div class="admHall admUserPage">'
 +'<div class="admSticky admUserSticky"><div class="admUserTabs" id="admUserTabs">'+tabs.map(t=>btn('xadm:ut-'+t.k,icon(t.ic)+'<span>'+esc(t.t)+'</span>','admUserTab'+(t.k===admState.userTab?' on':''))).join('')+'</div></div>'
 +'<div id="admUserBody"></div></div>'
}
function admUserInit(){admSyncHeaderH();admUserRenderTab()}
function admSyncHeaderH(){
 const h=document.querySelector('header');if(!h)return
 const hh=Math.round(h.getBoundingClientRect().height||0)
 if(hh>0)document.documentElement.style.setProperty('--admHeaderH',hh+'px')
}
function admUserRenderTab(){
 const body=$('#admUserBody');if(!body||!body.isConnected)return
 const tabs=ADM_USER_TABS.filter(t=>admUserTabAllowed(t.k))
 if(!tabs.length){body.innerHTML='<div class="admPanel">'+admPermDenyBlock('moderation:review / penalty:manage / audit:read','用户治理')+'</div>';return}
 if(!tabs.some(t=>t.k===admState.userTab))admState.userTab=tabs[0].k
 const tabsEl=$('#admUserTabs')
 if(tabsEl)tabsEl.innerHTML=tabs.map(t=>btn('xadm:ut-'+t.k,icon(t.ic)+'<span>'+esc(t.t)+'</span>','admUserTab'+(t.k===admState.userTab?' on':''))).join('')
 if(admState.userTab==='trace')body.innerHTML=admUserTraceHTML()
 else if(admState.userTab==='punish')body.innerHTML=admUserPunishHTML()
 else if(admState.userTab==='settings')body.innerHTML=admUserSettingsHTML()
 else body.innerHTML=admUserAuditHTML()
 admBindFolds(body)
 if(admState.userTab==='trace'){
  admUserUpdateTrace()
  if(!admState.userIndex)admUserEnsureIndex()
 }else if(admState.userTab==='settings'){
  admUserRenderRoles()
 }else if(admState.userTab==='audit'){
  admUserRenderAudit()
 }
}
/* ---------- 用户溯源：拼音/首字母/ID/工单号本地索引 ---------- */
const admPinyinCache=new Map()
function admNormText(v){return String(v??'').toLowerCase().normalize('NFKC').replace(/[\s@#·_\-]+/g,'')}
function admPyGet(text){
 const raw=String(text??'');if(admPinyinCache.has(raw))return admPinyinCache.get(raw)
 const out={full:'',initials:''}
 try{
  if(window.pinyinPro&&typeof window.pinyinPro.pinyin==='function'){
   const arr=window.pinyinPro.pinyin(raw,{toneType:'none',type:'array'})
   if(Array.isArray(arr)){
    out.full=arr.join('').toLowerCase().replace(/[^a-z]/g,'')
    out.initials=arr.map(x=>{const s=String(x).toLowerCase().replace(/[^a-z].*/,'');return s?s[0]:''}).join('')
   }
  }
 }catch(e){}
 admPinyinCache.set(raw,out);return out
}
function admMatchQuery(q,fields){
 const qn=admNormText(q);if(!qn)return {score:0,reason:''}
 let best={score:0,reason:''}
 for(const f of (fields||[])){
  const raw=String(f.v??'').trim();if(!raw)continue
  const vn=admNormText(raw);let s=0,r=''
  if(vn===qn){s=100;r=f.l+'完全匹配'}
  else if(vn.startsWith(qn)){s=88;r=f.l+'开头匹配'}
  else if(vn.includes(qn)){s=72;r=f.l+'包含匹配'}
  const py=admPyGet(raw)
  if(py.full){
   if(py.full===qn){s=Math.max(s,96);r=f.l+'拼音匹配'}
   else if(py.full.startsWith(qn)){s=Math.max(s,84);r=f.l+'拼音前缀'}
   else if(py.full.includes(qn)){s=Math.max(s,68);r=f.l+'拼音包含'}
  }
  if(py.initials){
   if(py.initials===qn){s=Math.max(s,92);r=f.l+'首字母匹配'}
   else if(py.initials.startsWith(qn)){s=Math.max(s,80);r=f.l+'首字母前缀'}
   else if(qn.length>=2&&py.initials.includes(qn)){s=Math.max(s,62);r=f.l+'首字母匹配'}
  }
  if(s>best.score)best={score:s,reason:r}
 }
 return best
}
function admRecentQueries(){try{const a=JSON.parse(localStorage.getItem('fz_adm_user_recent')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function admRememberQuery(q){
 const v=String(q||'').trim();if(!v)return
 const list=[v,...admRecentQueries().filter(x=>x!==v)].slice(0,6)
 try{localStorage.setItem('fz_adm_user_recent',JSON.stringify(list))}catch(e){}
}
function admUserSearchFields(u){return [{l:'用户ID',v:u.id},{l:'用户名',v:u.username},{l:'昵称',v:u.name}]}
function admOrderSearchFields(o){return [
 {l:'工单号',v:o.id},{l:'工单类型',v:o.kindName},{l:'标题',v:o.title},{l:'内容',v:o.desc},{l:'相关用户',v:o.userText},{l:'原因',v:o.reasonText}
]}
function admUserEnsureIndex(force){
 if(admState.userIndex&&!force)return Promise.resolve(admState.userIndex)
 if(admState.userIndexLoading&&admState._userIndexPromise)return admState._userIndexPromise
 admState.userIndexLoading=true
 const meta=$('#admUserSearchMeta');if(meta)meta.innerHTML=icon('refreshCw')+'正在建立本地索引（审计记录 / 审核工单 / 用户档案）…'
 const work=(async()=>{
  let logs=[]
  try{const r=await api('/api/v1/admin/audit-logs?limit=100');logs=Array.isArray(r)?r:(r?.items||[])}catch(e){}
  admState.userAuditLogs=logs
  let candidates=[]
  try{const r=await api('/api/v1/admin/staff?keyword=&status=ALL&limit=100');candidates=candidates.concat(Array.isArray(r)?r:(r?.items||[]))}catch(e){}
  try{const r=await api('/api/v1/admin/users/search?keyword=&limit=50');const arr=Array.isArray(r)?r:(r?.items||[]);arr.forEach(x=>candidates.push(x))}catch(e){}
  candidates.forEach(c=>{
   if(!c||!c.id)return;const k=String(c.id)
   if(admUserCache.has(k)&&admUserCache.get(k).exists!==false)return
   admUserCache.set(k,{id:k,name:c.nickname||c.username||('用户 #'+admShortId(k)),username:c.username||'',role:c.role||'USER',status:c.status||c.staffStatus||'ACTIVE',emailMasked:c.emailMasked||'',avatar:'',initial:(c.nickname||c.username||'用').slice(0,1),exists:true,raw:null})
  })
  if(!admState.hallLoaded&&!admState.hallLoading){try{await admHallLoad()}catch(e){}}
  const ids=new Set()
  if(admState.me&&admState.me.userId)ids.add(String(admState.me.userId))
  candidates.forEach(c=>c&&c.id&&ids.add(String(c.id)))
  logs.slice(0,70).forEach(l=>{
   if(l.actorId)ids.add(String(l.actorId))
   if(String(l.targetType||'').toUpperCase()==='USER'&&l.targetId)ids.add(String(l.targetId))
  })
  ;(admState.hallItems||[]).forEach(it=>{
   if(it.users)Object.keys(it.users).forEach(k=>ids.add(String(k)))
   if(it.targetUser&&it.targetUser.id)ids.add(String(it.targetUser.id))
  })
  await Promise.all([...ids].filter(Boolean).slice(0,30).map(id=>admUser(id).catch(()=>null)))
  const users=[]
  const seen=new Set()
  const addUser=u=>{
   if(!u||!u.id||u.exists===false)return;const k=String(u.id);if(seen.has(k))return;seen.add(k)
   users.push({id:k,name:u.name||u.username||('用户 #'+admShortId(k)),username:u.username||'',role:u.role||'USER',status:u.status||'ACTIVE',avatar:u.avatar||'',initial:(u.initial||(u.name||u.username||'用')).slice(0,1),emailMasked:u.emailMasked||'',lastLoginAt:u.lastLoginAt||''})
  }
  if(admState.me&&admState.me.userId){
   addUser({id:String(admState.me.userId),name:admState.me.nickname||admState.me.username||'当前管理员',username:admState.me.username||'',role:admState.me.role||admState.role,status:admState.me.accountStatus||'ACTIVE',initial:(admState.me.nickname||admState.me.username||'管').slice(0,1),exists:true})
  }
  ;[...admUserCache.values()].forEach(addUser)
  const orders=(admState.hallItems||[]).map(it=>{
   const meta=admKindMeta(it.kind),st=admStatusFor(it,admState.me||{})
   const names=Object.values(it.users||{}).map(u=>[u.name,u.username,u.id].filter(Boolean).join(' ')).join(' ')
   return {kind:it.kind,id:String(it.id??''),kindName:meta.t,title:it.target?.title||it.target?.desc||meta.t,desc:it.target?.desc||'',userText:names,reasonText:it.kind==='memorial'?((it.requestType==='REVERSAL'?'撤销纪念账号':'设置纪念账号')+' '+(it.reason||'')):admReasonZh(it.reason),status:it.status||'',st,it,createdAt:it.createdAt||''}
  })
  const index={users,orders,builtAt:Date.now(),logCount:logs.length}
  admState.userIndex=index;admState.userIndexLoading=false
  return index
 })()
 admState._userIndexPromise=work.catch(e=>{admState.userIndexLoading=false;throw e}).finally(()=>{admState.userIndexLoading=false;admState._userIndexPromise=null})
 return admState._userIndexPromise
}
function admUserTraceHTML(){
 const q=admState.userQuery||''
 return '<div class="admUserTraceGrid"><div class="admTraceSide"><div class="admPanel admTracePanel">'
 +'<div class="admUserSearchHead"><span class="admTypeIcon admTraceIcon">'+icon('barcode')+'</span><div><b>用户 / 工单溯源</b><small>输入用户ID、用户名、昵称、拼音、首字母或工单号，快速定位用户与审核工单</small></div></div>'
 +'<form id="admUserSearchForm" class="admUserSearchForm" autocomplete="off">'
 +'<span class="admUserSearchIcon">'+icon('search')+'</span>'
 +'<input id="admUserSearchInput" name="q" type="search" value="'+esc(q)+'" aria-label="用户或工单溯源查询">'
 +'<button type="submit" class="admSearchBtn">'+icon('search')+'<span>查询</span></button></form>'
 +'<div class="admUserSearchMeta" id="admUserSearchMeta">正在建立索引…</div>'
 +'<div class="admRecent" id="admUserRecent"></div></div></div>'
 +'<div class="admTraceMain"><div id="admUserSearchResults" class="admUserResults"></div>'
 +'<div id="admUserProfile"></div></div></div>'
}
function admUserUpdateTrace(){
 const index=admState.userIndex
 const meta=$('#admUserSearchMeta')
 if(meta){
  if(admState.userIndexLoading&&!index)meta.innerHTML=icon('refreshCw')+'正在建立本地索引（审计记录 / 审核工单 / 用户档案）…'
  else if(index)meta.innerHTML=icon('database')+'本地索引：'+index.users.length+' 位用户 · '+index.orders.length+' 条工单 · '+index.logCount+' 条审计记录 · 更新于 '+esc(new Date(index.builtAt).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}))
  else meta.innerHTML=''
 }
 const recent=admRecentQueries(),recEl=$('#admUserRecent')
 if(recEl){
  recEl.innerHTML=recent.length?'<span class="admRecentLabel">最近查询</span>'+recent.map(q=>btn('xadm:urecent:'+encodeURIComponent(q),icon('clock')+esc(q),'admRecentChip')).join(''):''
 }
 const resEl=$('#admUserSearchResults');if(resEl)resEl.innerHTML=admUserResultsHTML()
 const pEl=$('#admUserProfile');if(pEl)pEl.innerHTML=admUserProfileHTML()
 admBindFolds($('#admUserBody'))
}
function admUserResultsHTML(){
 const q=admState.userQuery||'';const index=admState.userIndex
 if(!q.trim())return '<div class="admPanel admTraceHint">'+icon('search')+'<b>输入几个字就能查</b><small>支持用户ID、用户名、昵称、拼音全拼、拼音首字母或片段，以及工单号</small></div>'
 if(!index)return '<div class="empty">'+icon('refreshCw')+'正在建立本地索引…</div>'
 const uHits=index.users.map(u=>{const m=admMatchQuery(q,admUserSearchFields(u));return {u,m}}).filter(x=>x.m.score>0).sort((a,b)=>b.m.score-a.m.score).slice(0,8)
 const oHits=index.orders.map(o=>{const m=admMatchQuery(q,admOrderSearchFields(o));return {o,m}}).filter(x=>x.m.score>0).sort((a,b)=>b.m.score-a.m.score).slice(0,8)
 if(!uHits.length&&!oHits.length)return '<div class="admPanel admTraceEmpty">'+icon('info')+'<b>未找到匹配的用户或工单</b><small>请检查输入，或换用户ID / 用户名 / 拼音首字母再试</small></div>'
 let html=''
 if(uHits.length){
  html+='<div class="admSecTitle"><b>用户</b><small>共 '+uHits.length+' 条匹配</small></div><div class="admUserHits">'+uHits.map(({u,m})=>{
   const role=admRoleZh(u.role)
   return '<button type="button" class="admUserHit" data-go="xadm:uopen:'+esc(u.id)+'">'+admAvaHTML(u)
   +'<span class="admUserHitMain"><b>'+esc(u.name)+'</b><small>@'+esc(u.username||'—')+' · ID '+esc(u.id)+'</small><span class="admUserHitTags"><em class="admChip">'+esc(role)+'</em><em class="admChip gray">'+esc(admStatusZh(u.status))+'</em><em class="admChip orange">'+icon('search')+esc(m.reason)+'</em></span></span>'
   +'<span class="admUserHitGo">'+icon('chevronRight')+'</span></button>'
  }).join('')+'</div>'
 }
 if(oHits.length){
  html+='<div class="admSecTitle"><b>审核工单</b><small>共 '+oHits.length+' 条匹配</small></div><div class="admUserOrderHits">'+oHits.map(({o,m})=>{
   const meta=admKindMeta(o.kind),tone=o.st?.tone||'gray',stLabel=o.st?.label||'记录'
   return '<div class="admCard2 '+admToneClass(tone)+' admOrderHit"><div class="admCardHead"><span class="admTypeIcon">'+icon(meta.ic)+'</span><span class="admTypeName"><b>'+esc(o.kindName)+'</b><small>#'+esc(admShortId(o.id))+'</small></span><span class="admToneBadge">'+esc(stLabel)+'</span></div>'
   +'<div class="admOrderHitMain"><b>'+esc(o.title||o.kindName)+'</b>'+(o.desc?'<div class="admFold" data-adm-fold><div class="admFoldBody">'+esc(o.desc)+'</div><button type="button" class="admFoldBtn" data-adm-fold-btn hidden>展开</button></div>':'')+'</div>'
   +'<div class="admMetaRow"><span>'+icon('search')+esc(m.reason)+'</span><span>'+icon('user')+esc(o.userText||'—')+'</span><span>'+icon('clock')+esc(admTime(o.createdAt))+'</span></div>'
   +'<div class="admCardActions">'+btn('xadm:uwo:'+o.kind+':'+o.id,icon('eyeCheck')+'查看工单','admAct gray')+'</div></div>'
  }).join('')+'</div>'
 }
 return html
}
function admUserProfileHTML(){
 const id=admState.userSelected;if(!id)return ''
 const u=admUserCache.get(String(id))
 if(!u||admState.userLoading){
  return '<div class="admPanel admUserProfileCard"><div class="admProfileTop">'+admAvaHTML(u||{initial:'用'})+'<div><h2>'+esc(u?u.name:'用户 #'+admShortId(id))+'</h2><small>正在读取用户 360 档案…</small></div></div><div class="admProfileLoading">'+icon('refreshCw')+'加载中</div></div>'
 }
 if(u.exists===false){
  return '<div class="admPanel admUserProfileCard"><div class="admProfileTop">'+admAvaHTML({initial:'用'})+'<div><h2>未找到用户 #'+esc(admShortId(id))+'</h2><small>'+esc(u.error||'后端没有返回该用户档案')+'</small></div></div>'+btn('xadm:ut-trace',icon('arrowLeft')+'返回用户溯源','admAct gray')+'</div>'
 }
 const role=admRoleZh(u.role),staffStatus=admStatusZh(u.status)
 const raw=u.raw||admState.userSelectedRaw||{}
 const perms=(raw.effectivePermissions||raw.permissions||admState.perms||[]).slice?.(0,8)||[]
 const linked=(admState.hallItems||[]).filter(it=>String(it.targetId||'')===String(id)||(it.users&&Object.keys(it.users).includes(String(id)))).slice(0,6)
 const audits=(admState.userAuditLogs||[]).filter(l=>String(l.actorId||'')===String(id)||String(l.targetId||'')===String(id)).slice(0,6)
 return '<div class="admPanel admUserProfileCard adm-tone-gray">'
 +'<div class="admProfileTop">'+admAvaHTML(u)+'<div class="admProfileName"><h2>'+esc(u.name)+'</h2><small>@'+esc(u.username||'—')+' · 用户 ID '+esc(id)+'</small><span class="admUserHitTags"><em class="admChip orange">'+esc(role)+'</em><em class="admChip '+((String(u.status||'').toUpperCase()==='ACTIVE')?'green':'red')+'">'+esc(staffStatus)+'</em></span></div>'
 +btn('xadm:ut-trace',icon('search')+'换人','admAct gray')+'</div>'
 +'<div class="admProfileGrid">'
 +'<div><small>邮箱</small><b>'+esc(u.emailMasked||'—')+'</b></div>'
 +'<div><small>最近登录</small><b>'+esc(u.lastLoginAt?admTime(u.lastLoginAt):'—')+'</b></div>'
 +'<div><small>注册时间</small><b>'+esc(u.createdAt?admTime(u.createdAt):'—')+'</b></div>'
 +'<div><small>活跃会话</small><b>'+esc(u.activeSessionCount??'—')+'</b></div>'
 +'</div>'
 +'<div class="admProfilePerms"><small>有效权限（'+perms.length+'）</small><div class="admPermChips">'+(perms.length?perms.map(p=>'<span class="admPermChip">'+icon('key')+esc(p)+'</span>').join(''):'<span class="admMuted">暂无权限数据</span>')+'</div></div>'
 +'<div class="admProfileActions">'+btn('xadm:ugo-punish',icon('gavel')+'处罚管理','admAct red')+btn('xadm:ugo-settings',icon('shieldCheck')+'用户设置','admAct green')+btn('xadm:ugo-audit',icon('book')+'审计留痕','admAct gray')+'</div>'
 +(linked.length?'<div class="admProfileSection"><b>关联工单</b>'+linked.map(it=>{const meta=admKindMeta(it.kind),st=admStatusFor(it,admState.me||{});return '<div class="admLinkedRow"><span class="admRowIcon">'+icon(meta.ic)+'</span><span><b>'+esc(meta.t)+' #'+esc(admShortId(it.id))+'</b><small>'+esc(it.target?.title||admTypeZh(it.targetType))+' · '+esc(st.label)+' · '+esc(admTime(it.createdAt))+'</small></span></div>'}).join('')+'</div>':'')
 +(audits.length?'<div class="admProfileSection"><b>最近审计</b>'+audits.map(l=>'<div class="admLinkedRow"><span class="admRowIcon">'+icon('book')+'</span><span><b>'+esc(admAuditZh(l.action))+'</b><small>'+esc(admTime(l.createdAt))+' · 操作人 '+(l.actorId?'用户 #'+esc(admShortId(l.actorId)):'系统')+'</small></span></div>').join('')+'</div>':'')
 +'</div>'
}
/* ---------- 用户打开 / 工单跳转 ---------- */
async function admUserOpen(id,tab){
 const sid=String(id||'');if(!sid)return
 admState.userSelected=sid;admState.userLoading=true;admState.userSelectedRaw=null
 if(tab)admState.userTab=tab
 admUserRenderTab()
 const u=await admUser(sid,true)
 admState.userLoading=false;admState.userSelectedRaw=u.raw||null
 if(!u.exists)notice('未找到用户 #'+sid+'，请检查用户ID')
 if(admState.userTab==='trace'){admUserUpdateTrace();if(admState.userIndex){const idx=admState.userIndex;const exist=idx.users.find(x=>String(x.id)===sid);if(!exist&&u.exists){idx.users.unshift({id:sid,name:u.name,username:u.username,role:u.role,status:u.status,avatar:u.avatar,initial:u.initial,emailMasked:u.emailMasked});admUserUpdateTrace()}}}
 else admUserRenderTab()
}
function admUserJumpOrder(kind,id){
 const map={report:'report',task:'task',appeal:'appeal',approval:'approval',memorial:'memorial',history:'history'}
 const mod=map[kind];if(!mod)return
 const gi=admState.groups.findIndex(g=>g.t==='审核');if(gi<0)return notice('当前账号没有审核模块权限')
 admState.g=gi;admState.hallModule=mod;admState.hallSub='all';admState.cur=null;admConsole()
 if(admState.hallLoaded)admHallRender();else admHallLoad()
 admState.hallJumpId=String(id||'')
 setTimeout(()=>{const el=document.querySelector('.admCard2');if(el)el.scrollIntoView({behavior:'smooth',block:'start'})},350)
}
/* ---------- 处罚管理 ---------- */
function admTargetMiniHTML(includeForm){
 const id=admState.userSelected;const u=id?admUserCache.get(String(id)):null
 if(!id){
  return '<div class="admNoTarget"><span class="admTypeIcon admTraceIcon">'+icon('user')+'</span><div><b>还没有选择用户</b><small>先在用户溯源里查询并选中一个用户，再回来办理处罚</small></div>'
  +(includeForm?'<form id="admPunishUserForm" class="admInlineUserForm"><input name="userId" inputmode="numeric" placeholder="也可以直接输入用户ID" required><button type="submit" class="admSearchBtn">'+icon('userCheck')+'<span>加载用户</span></button></form>':'')
  +'<div class="admCardActions">'+btn('xadm:ut-trace',icon('search')+'去用户溯源查人','admAct gray')+'</div></div>'
 }
 if(!u||!u.exists)return '<div class="admNoTarget"><span class="admTypeIcon admTraceIcon">'+icon('user')+'</span><div><b>'+(admState.userLoading?'正在读取用户 #'+esc(id)+'…':'用户 #'+esc(admShortId(id)))+'</b><small>'+(admState.userLoading?'请稍候':'未找到该用户，请检查用户ID')+'</small></div><div class="admCardActions">'+btn('xadm:ut-trace',icon('search')+'重新查人','admAct gray')+'</div></div>'
 return '<div class="admTargetBar">'+admAvaHTML(u)+'<div class="admTargetMain"><b>'+esc(u.name)+'</b><small>@'+esc(u.username||'—')+' · ID '+esc(u.id)+'</small><span class="admUserHitTags"><em class="admChip orange">'+esc(admRoleZh(u.role))+'</em><em class="admChip gray">'+esc(admStatusZh(u.status))+'</em></span></div>'+btn('xadm:ut-trace',icon('search')+'换人','admAct gray')+'</div>'
}
function admUserPunishHTML(){
 if(!admCan('penalty:manage'))return '<div class="admPanel">'+admPermDenyBlock('penalty:manage','处罚管理')+'</div>'
 const target=admTargetMiniHTML(true)
 return target
 +'<div class="admSecTitle"><b>处罚工单</b><small>所有处罚都会写入后端审计日志</small></div>'
 +'<details class="admOpCard admCard2 adm-tone-red"><summary><span class="admTypeIcon">'+icon('gavel')+'</span><span class="admOpHead"><b>下达处罚</b><small>封禁 / 禁言 / 强制下线 / 功能限制</small></span><badge class="admToneBadge">'+icon('warning')+'高风险</badge><span class="admOpToggle"></span></summary>'
 +'<div class="admOpBody"><form id="admPenaltyForm" class="admForm">'
 +'<label>处罚类型<select name="penaltyType"><option value="MUTE">禁言（MUTE）· 黄</option><option value="BAN">封禁（BAN）· 红</option><option value="FORCE_OFFLINE">强制下线（FORCE_OFFLINE）</option><option value="FEATURE_RESTRICTION">功能限制（FEATURE_RESTRICTION）</option></select></label>'
 +'<label>处罚原因<textarea name="reason" rows="3" maxlength="2000" required placeholder="写明违规事实与依据"></textarea></label>'
 +'<div class="admFormRow"><label>到期时间（选填）<input type="datetime-local" name="expiresAt"></label><label>限制功能（选填，逗号分隔）<input name="restrictedFeatures" placeholder="例如：artwork_upload,forum_post"></label></div>'
 +'<label class="admCheck"><input type="checkbox" name="hideRecentContent"> 封禁时隐藏最近内容</label>'
 +'<div class="admFormActions"><button type="submit" class="admAskPurple">确认下达处罚</button></div></form></div></details>'
 +'<details class="admOpCard admCard2 adm-tone-green"><summary><span class="admTypeIcon">'+icon('unlock')+'</span><span class="admOpHead"><b>解除处罚</b><small>提前解除已生效的处罚（需要处罚ID）</small></span><badge class="admToneBadge">'+icon('checkSmall')+'解除</badge><span class="admOpToggle"></span></summary>'
 +'<div class="admOpBody"><form id="admLiftForm" class="admForm"><label>处罚ID<input name="penaltyId" inputmode="numeric" required placeholder="输入后端返回的处罚记录ID"></label><div class="admFormActions"><button type="submit" class="admAskGreen">确认解除</button></div></form></div></details>'
 +'<details class="admOpCard admCard2 adm-tone-purple"><summary><span class="admTypeIcon">'+icon('scale')+'</span><span class="admOpHead"><b>处罚申诉复核</b><small>复核用户对处罚的申诉：通过或驳回</small></span><badge class="admToneBadge">'+icon('scale')+'复核</badge><span class="admOpToggle"></span></summary>'
 +'<div class="admOpBody"><form id="admAppealReviewForm" class="admForm"><div class="admFormRow"><label>申诉ID<input name="appealId" inputmode="numeric" required placeholder="申诉记录ID"></label><label>复核决定<select name="approve"><option value="true">通过申诉</option><option value="false">驳回申诉</option></select></label></div><label>复核备注<textarea name="note" rows="3" maxlength="2000" placeholder="选填"></textarea></label><div class="admFormActions"><button type="submit" class="admAskPurple">提交复核</button></div></form></div></details>'
}
/* ---------- 用户设置（信任等级 + 角色权限基础版） ---------- */
function admUserSettingsHTML(){
 const canTrust=admCan('forum:admin'),canRole=admCan('role:manage')
 let html=admTargetMiniHTML(true)
 if(!canTrust&&!canRole)return '<div class="admPanel">'+admPermDenyBlock('forum:admin / role:manage','用户设置')+'</div>'
 if(canTrust){
  html+='<div class="admSecTitle"><b>论坛信任等级</b><small>手动覆盖并锁定用户 TL0–TL4</small></div>'
  +'<details class="admOpCard admCard2 adm-tone-green"><summary><span class="admTypeIcon">'+icon('shieldCheck')+'</span><span class="admOpHead"><b>调整 forum 信任等级</b><small>TL0 新用户 → TL4 核心用户</small></span><badge class="admToneBadge">'+icon('shieldCheck')+'等级</badge><span class="admOpToggle"></span></summary>'
  +'<div class="admOpBody"><form id="admTrustForm" class="admForm"><div class="admFormRow"><label>信任等级<select name="level"><option value="0">TL0 · 新用户</option><option value="1">TL1 · 基础用户</option><option value="2">TL2 · 活跃用户</option><option value="3">TL3 · 资深用户</option><option value="4">TL4 · 核心用户</option></select></label><label class="admCheck"><input type="checkbox" name="locked" checked> 锁定等级（不再自动计算）</label></div><div class="admFormActions"><button type="submit" class="admAskGreen">保存信任等级</button></div></form></div></details>'
 }else html+='<div class="admPanel">'+admPermDenyBlock('forum:admin','论坛信任等级')+'</div>'
 if(canRole){
  html+='<div class="admSecTitle"><b>角色与权限</b><small>RBAC 基础版 · 自定义角色 / 按用户授权</small></div><div id="admRoleBox"><div class="empty">'+icon('refreshCw')+'正在读取角色列表…</div></div>'
 }else html+='<div class="admPanel">'+admPermDenyBlock('role:manage','角色与权限')+'</div>'
 return html
}
async function admUserRenderRoles(){
 const box=$('#admRoleBox');if(!box||!box.isConnected)return
 try{
  const roles=await api('/api/v1/admin/roles')
  const list=Array.isArray(roles)?roles:(roles?.items||[])
  admState.rolesCache=list
  let current=null,userRbac=null
  if(admState.userSelected){
   try{userRbac=await api('/api/v1/admin/roles/users/'+encodeURIComponent(admState.userSelected));current=String(admState.userSelected)}catch(e){}
  }
  if(!box.isConnected)return
  const u=current?admUserCache.get(current):null
  let html=''
  if(current&&u){
   const custom=Array.isArray(userRbac?.customRoles)?userRbac.customRoles:[]
   const customRoleKeys=custom.map(c=>typeof c==='string'?c:(c.roleKey||c.key||c.name||''))
   html+='<div class="admPanel admRbacCurrent"><div class="admProfileTop">'+admAvaHTML(u)+'<div><b>'+esc(u.name)+'</b><small>@'+esc(u.username||'—')+' · 主角色 '+esc(admRoleZh(userRbac?.baseRole||u.role))+'</small></div></div>'
    +'<div class="admProfilePerms"><small>自定义角色</small><div class="admRoleChips">'+(customRoleKeys.length?customRoleKeys.map(k=>{const r=list.find(x=>x.roleKey===k);return '<span class="admRoleChip on">'+icon('key')+esc(r?.displayName||k)+'</span>'}).join(''):'<span class="admMuted">该用户暂无自定义角色</span>')+'</div></div>'
    +'<div class="admProfilePerms"><small>有效权限（'+((userRbac?.effectivePermissions||[]).length)+'）</small><div class="admPermChips">'+(userRbac?.effectivePermissions||[]).map(p=>'<span class="admPermChip">'+icon('checkSmall')+esc(p)+'</span>').join('')+'</div></div>'
    +'<form id="admRoleGrantForm" class="admInlineUserForm"><select name="roleId">'+list.filter(r=>r.enabled!==false).map(r=>'<option value="'+esc(r.id)+'">'+esc(r.displayName||r.roleKey)+'（'+esc(r.roleKey)+'）</option>').join('')+'</select><button type="submit" class="admSearchBtn">'+icon('key')+'<span>授予角色</span></button></form>'
    +'<div class="admRoleAssignList">'+customRoleKeys.map(k=>{const r=list.find(x=>x.roleKey===k);if(!r)return '';return '<div class="admRoleAssignRow"><span>'+icon('key')+esc(r.displayName||r.roleKey)+'</span><button type="button" class="admAct purple" data-adm-role-revoke="'+esc(r.id)+'">'+icon('xSmall')+'撤销</button></div>'}).join('')+'</div></div>'
  }else if(current){
   html+='<div class="admMuted admRbacHint">当前目标用户还没有加载档案，请先在用户溯源里选择用户。</div>'
  }else{
   html+='<div class="admRbacHint">'+icon('info')+'选择目标用户后可以在这里授予或撤销自定义角色；下面是系统当前全部角色。</div>'
  }
  html+='<div class="admRoleCards">'+list.map(r=>{
   const perms=Array.isArray(r.permissions)?r.permissions:[]
   const tone=r.roleKey==='ADMIN'?'red':r.roleKey==='MODERATOR'?'yellow':r.enabled===false?'gray':'purple'
   return '<details class="admOpCard admCard2 '+admToneClass(tone)+' admRoleCard"><summary><span class="admTypeIcon">'+icon('key')+'</span><span class="admOpHead"><b>'+esc(r.displayName||r.roleKey)+'</b><small>'+esc(r.roleKey)+' · '+(r.isSystem?'系统内置':'自定义')+' · '+perms.length+' 项权限</small></span><badge class="admToneBadge">'+(r.enabled===false?'已停用':'启用')+'</badge><span class="admOpToggle"></span></summary><div class="admOpBody"><p class="admRoleDesc">'+esc(r.description||'暂无描述')+'</p><div class="admPermChips">'+(perms.length?perms.map(p=>'<span class="admPermChip">'+icon('key')+esc(p)+'</span>').join(''):'<span class="admMuted">该角色没有配置自定义权限</span>')+'</div></div></details>'
  }).join('')+'</div>'
  box.innerHTML=html
  admBindFolds(box)
 }catch(e){
  if(box.isConnected)box.innerHTML='<div class="empty">'+icon('alert')+esc(adm403Text(e,'查看角色权限','role:manage'))+'</div>'
 }
}
/* ---------- 审计留痕 ---------- */
function admUserAuditHTML(){
 if(!admCan('audit:read'))return '<div class="admPanel">'+admPermDenyBlock('audit:read','审计留痕')+'</div>'
 return '<div class="admAuditBar">'+btn('xadm:uauditReload',icon('refreshCw')+'重新校验并刷新日志','admAct gray')+'</div>'
 +'<div id="admAuditVerifyBox"><div class="empty">'+icon('shieldCheck')+'正在校验审计链…</div></div>'
 +'<div class="admSecTitle"><b>审计日志</b><small>谁在什么时候审核了什么，操作人与目标都可以点开查用户</small></div>'
 +'<div id="admAuditLogsBox"><div class="empty">'+icon('refreshCw')+'正在读取审计日志…</div></div>'
}
async function admUserRenderAudit(){
 const vBox=$('#admAuditVerifyBox'),lBox=$('#admAuditLogsBox')
 if(!vBox||!lBox||!vBox.isConnected)return
 const [vr,lr]=await Promise.allSettled([api('/api/v1/admin/audit/verify'),api('/api/v1/admin/audit-logs?limit=100')])
 if(vBox.isConnected){
  if(vr.status==='fulfilled'){
   const v=vr.value||{},ok=v.valid===true
   vBox.innerHTML='<div class="admCard2 '+admToneClass(ok?'green':'red')+' admAuditVerify"><div class="admCardHead"><span class="admTypeIcon">'+icon(ok?'shieldCheck':'alert')+'</span><span class="admTypeName"><b>审计链校验'+(ok?'通过':'失败')+'</b><small>后端哈希链</small></span><span class="admToneBadge">'+icon(ok?'checkSmall':'xSmall')+(ok?'完整':'异常')+'</span></div>'
    +'<div class="admVerifyBig">'+icon(ok?'shieldCheck':'alert')+'<div><b>'+(ok?'哈希链完整':('首个断链记录 #'+esc(v.firstBrokenId??'—')))+'</b><small>已校验 '+esc(v.checked??'—')+' / '+esc(v.total??'—')+' 条 · 最后哈希 '+(v.lastHash?esc(String(v.lastHash).slice(0,16))+'…':'—')+'</small></div></div>'
    +'<div class="admMetaRow"><span>'+icon('clock')+'校验时间 '+esc(new Date().toLocaleString('zh-CN',{hour12:false}))+'</span></div></div>'
  }else{
   vBox.innerHTML='<div class="admCard2 adm-tone-red"><div class="admEmptyCard">'+icon('alert')+adm403Text(vr.reason,'校验审计链','audit:read')+'</div></div>'
  }
 }
 if(lr.status==='fulfilled'){
  let logs=Array.isArray(lr.value)?lr.value:(lr.value?.items||[]);admState.userAuditLogs=logs
  if(!logs.length){lBox.innerHTML='<div class="empty">'+icon('info')+'暂无审计日志</div>';return}
  lBox.innerHTML='<div class="admAuditList">'+logs.slice(0,120).map(l=>{
   const action=String(l.action||'RECORD').toUpperCase()
   const tone=action.includes('REJECT')||action.includes('OFFBOARD')||action.includes('BAN')?'red':action.includes('PENDING')||action.includes('SUBMIT')?'yellow':action.includes('APPROVE')||action.includes('LOGIN')?'green':action.includes('PENALTY')?'purple':'gray'
   const ic=action.includes('LOGIN')?'user':action.includes('PENALTY')&&action.includes('LIFT')?'unlock':action.includes('PENALTY')?'gavel':action.includes('FOUR_EYES')?'eyeCheck':action.includes('REPORT')?'flag':action.includes('MODERATION')?'ticket':action.includes('CONFIG')?'settings':action.includes('MAIL')?'mail':action.includes('ROLE')?'key':action.includes('STAFF')?'userCheck':'book'
   let details='';try{const d=typeof l.details==='string'?JSON.parse(l.details):(l.details||{});const keys=Object.keys(d||{});if(keys.length)details=keys.map(k=>'<span><em>'+esc(k)+'</em> '+esc(typeof d[k]==='object'?JSON.stringify(d[k]):String(d[k]))+'</span>').join('')}catch(e){}
   const actor=String(l.actorId||''),target=String(l.targetId||'')
   const actorU=actor?admUserCache.get(actor):null
   const targetU=target?admUserCache.get(target):null
   return '<article class="admCard2 '+admToneClass(tone)+' admAuditCard"><div class="admCardHead"><span class="admTypeIcon">'+icon(ic)+'</span><span class="admTypeName"><b>'+esc(admAuditZh(l.action))+'</b><small>#'+esc(admShortId(l.id))+'</small></span><span class="admToneBadge">'+esc(admTypeZh(l.targetType||'记录'))+'</span></div>'
    +'<div class="admAuditParties">'
    +(actor?'<button type="button" class="admAuditUser" data-go="xadm:uopen:'+esc(actor)+'">'+admAvaHTML(actorU||{initial:'用'})+'<span><small>操作人</small><b>'+esc(actorU?.name||('用户 #'+admShortId(actor)))+'</b></span></button>':'<span class="admAuditUser">'+icon('settings')+'<span><small>操作人</small><b>系统/任务</b></span></span>')
    +(target?'<button type="button" class="admAuditUser" data-go="xadm:uopen:'+esc(target)+'">'+admAvaHTML(targetU||{initial:'标'})+'<span><small>目标 · '+esc(admTypeZh(l.targetType||'记录'))+'</small><b>'+esc(targetU?.name||('#'+admShortId(target)))+'</b></span></button>':'')
    +'</div>'
    +(details?'<div class="admAuditDetails">'+details+'</div>':'')
    +'<div class="admMetaRow"><span>'+icon('clock')+esc(admTime(l.createdAt))+'</span><span>trace '+esc(admShortId(l.traceId))+'</span></div></article>'
  }).join('')+'</div>'
 }else{
  lBox.innerHTML='<div class="admCard2 adm-tone-red"><div class="admEmptyCard">'+icon('alert')+adm403Text(lr.reason,'查看审计日志','audit:read')+'</div></div>'
 }
}
/* ---------- 点击与表单事件 ---------- */
document.addEventListener('click',e=>{
 const rev=e.target.closest('[data-adm-role-revoke]')
 if(rev){
  const roleId=rev.dataset.admRoleRevoke,uid=admState.userSelected;if(!roleId||!uid)return
  rev.disabled=true
  api('/api/v1/admin/roles/'+encodeURIComponent(roleId)+'/users/'+encodeURIComponent(uid),'delete').then(()=>{notice('已撤销角色',1);admState.userIndex=null;admUserRenderRoles()}).catch(err=>{rev.disabled=false;notice(adm403Text(err,'撤销角色','role:manage'))})
  return
 }
 const b=e.target.closest('[data-go^="xadm:"]');if(!b)return
 const a=b.dataset.go.slice(5)
 if(a.startsWith('ut-')){admState.userTab=a.slice(3);admUserRenderTab();return}
 if(a.startsWith('uopen:')){admUserOpen(a.slice(6));return}
 if(a.startsWith('ugo-')){admState.userTab=a.slice(4);admUserRenderTab();return}
 if(a.startsWith('urecent:')){const q=decodeURIComponent(a.slice(8));admState.userQuery=q;const inp=$('#admUserSearchInput');if(inp)inp.value=q;admRememberQuery(q);admUserRunQuery(q);return}
 if(a.startsWith('uwo:')){const parts=a.slice(4).split(':');admUserJumpOrder(parts[0],parts[1]);return}
 if(a==='uauditReload'){admUserRenderAudit();return}
})
function admUserRunQuery(q,save){
 admState.userQuery=String(q||'').trim();if(save)admRememberQuery(admState.userQuery)
 const run=async()=>{
  try{
   await admUserEnsureIndex()
   const exact=admState.userQuery.replace(/\s+/g,'')
   if(/^\d{6,}$/.test(exact)&&admState.userIndex&&!admState.userIndex.users.some(u=>String(u.id)===exact)){
    const u=await admUser(exact)
    if(u.exists){admState.userIndex.users.unshift({id:exact,name:u.name,username:u.username,role:u.role,status:u.status,avatar:u.avatar,initial:u.initial,emailMasked:u.emailMasked});admState.userIndex.users=[...new Map(admState.userIndex.users.map(x=>[String(x.id),x])).values()]}
   }
  }catch(e){}
  const res=$('#admUserSearchResults');if(res)res.innerHTML=admUserResultsHTML()
  const meta=$('#admUserSearchMeta');if(meta&&admState.userIndex)meta.innerHTML=icon('database')+'本地索引：'+admState.userIndex.users.length+' 位用户 · '+admState.userIndex.orders.length+' 条工单 · '+admState.userIndex.logCount+' 条审计记录 · 更新于 '+esc(new Date(admState.userIndex.builtAt).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}))
  const recent=$('#admUserRecent');if(recent){const list=admRecentQueries();recent.innerHTML=list.length?'<span class="admRecentLabel">最近查询</span>'+list.map(x=>btn('xadm:urecent:'+encodeURIComponent(x),icon('clock')+esc(x),'admRecentChip')).join(''):''}
  admBindFolds($('#admUserSearchResults'))
 }
 run()
}
function admUserFormErr(form,msg){
 let el=form.querySelector('.admFormErr');if(!el){el=document.createElement('div');el.className='admFormErr error';form.appendChild(el)}el.textContent=msg||''
}
document.addEventListener('input',e=>{
 if(e.target&&e.target.id==='admUserSearchInput'){
  clearTimeout(admState.userSearchTimer)
  const v=e.target.value;admState.userQuery=v
  admState.userSearchTimer=setTimeout(()=>admUserRunQuery(v),220)
 }
},true)
document.addEventListener('submit',async e=>{
 const f=e.target;if(!f||!f.id)return
 const ids=['admUserSearchForm','admPunishUserForm','admPenaltyForm','admLiftForm','admAppealReviewForm','admTrustForm','admRoleGrantForm']
 if(!ids.includes(f.id))return
 e.preventDefault();e.stopPropagation()
 try{
  if(f.id==='admUserSearchForm'){
   const q=f.elements.q?.value||'';admUserRunQuery(q,true);return
  }
  if(f.id==='admPunishUserForm'){
   const id=String(f.elements.userId?.value||'').trim();if(!/^\d+$/.test(id)){admUserFormErr(f,'请输入纯数字用户ID');return}
   await admUserOpen(id,'punish');return
  }
  const btnEl=f.querySelector('button[type="submit"]')
  if(f.id==='admPenaltyForm'){
   if(!admState.userSelected){notice('请先选择目标用户');return}
   if(!admCan('penalty:manage')){notice(adm403Text({status:403},'下达处罚','penalty:manage'));return}
   const body={userId:String(admState.userSelected),penaltyType:f.elements.penaltyType.value,reason:f.elements.reason.value.trim()}
   if(!body.reason){admUserFormErr(f,'请填写处罚原因');return}
   const exp=f.elements.expiresAt?.value;if(exp)body.expiresAt=new Date(exp).toISOString()
   const feats=String(f.elements.restrictedFeatures?.value||'').split(/[,，\s]+/).map(s=>s.trim()).filter(Boolean);if(feats.length)body.restrictedFeatures=feats
   if(f.elements.hideRecentContent?.checked)body.hideRecentContent=true
   if(btnEl)btnEl.disabled=true
   try{await api('/api/v1/admin/penalties','post',body);notice('处罚已下达',1);admState.userIndex=null;f.reset()}catch(err){admUserFormErr(f,adm403Text(err,'下达处罚','penalty:manage'))}finally{if(btnEl)btnEl.disabled=false}
   return
  }
  if(f.id==='admLiftForm'){
   const id=String(f.elements.penaltyId?.value||'').trim();if(!/^\d+$/.test(id)){admUserFormErr(f,'请输入纯数字处罚ID');return}
   if(btnEl)btnEl.disabled=true
   try{await api('/api/v1/admin/penalties/'+encodeURIComponent(id)+'/lift','post');notice('处罚已解除',1);f.reset()}catch(err){admUserFormErr(f,adm403Text(err,'解除处罚','penalty:manage'))}finally{if(btnEl)btnEl.disabled=false}
   return
  }
  if(f.id==='admAppealReviewForm'){
   const id=String(f.elements.appealId?.value||'').trim();if(!/^\d+$/.test(id)){admUserFormErr(f,'请输入纯数字申诉ID');return}
   const body={approve:f.elements.approve.value==='true',note:f.elements.note.value.trim()}
   if(btnEl)btnEl.disabled=true
   try{await api('/api/v1/admin/penalties/appeals/'+encodeURIComponent(id)+'/review','post',body);notice('申诉复核已提交',1);f.reset()}catch(err){admUserFormErr(f,adm403Text(err,'复核处罚申诉','penalty:manage'))}finally{if(btnEl)btnEl.disabled=false}
   return
  }
  if(f.id==='admTrustForm'){
   if(!admState.userSelected){notice('请先选择目标用户');return}
   if(!admCan('forum:admin')){notice(adm403Text({status:403},'调整信任等级','forum:admin'));return}
   const level=f.elements.level.value,locked=f.elements.locked.checked
   if(btnEl)btnEl.disabled=true
   try{await api('/api/v1/admin/forum/users/'+encodeURIComponent(admState.userSelected)+'/trust-level?level='+encodeURIComponent(level)+'&locked='+locked,'put');notice('信任等级已保存',1)}catch(err){admUserFormErr(f,adm403Text(err,'调整信任等级','forum:admin'))}finally{if(btnEl)btnEl.disabled=false}
   return
  }
  if(f.id==='admRoleGrantForm'){
   if(!admState.userSelected){notice('请先选择目标用户');return}
   const roleId=f.elements.roleId?.value;if(!roleId)return
   if(!admCan('role:manage')){notice(adm403Text({status:403},'授予角色','role:manage'));return}
   if(btnEl)btnEl.disabled=true
   try{await api('/api/v1/admin/roles/'+encodeURIComponent(roleId)+'/users/'+encodeURIComponent(admState.userSelected),'post');notice('角色已授予',1);admUserRenderRoles()}catch(err){admUserFormErr(f,adm403Text(err,'授予角色','role:manage'))}finally{if(btnEl)btnEl.disabled=false}
   return
  }
 }catch(err){notice(err.message||String(err))}
},true)
if(typeof window!=='undefined'){
 const admHeaderInit=()=>{admSyncHeaderH()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',admHeaderInit,{once:true});else admHeaderInit()
 window.addEventListener('resize',admSyncHeaderH)
}
