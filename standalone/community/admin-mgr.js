/* 星绒社区 3007 · 管理台「管理」页（人员与权限，基于后端现有 RBAC）
   只调用真实存在的接口：/api/v1/admin/roles、/roles/permissions、/roles/{id}、/roles/{id}/permissions、/roles/{id}/users/{userId}
   不伪造人员花名册、入职、离职或昵称搜索。 */
const ADM_MGR_ROLE_LABEL={ADMIN:'最高管理员',MODERATOR:'内容审核员',USER:'普通用户'}
const ADM_MGR_ROLE_DESC={ADMIN:'内置最高管理员角色，默认拥有全部权限。',MODERATOR:'内置内容审核员角色，负责内容审核与相关运营权限。',USER:'内置普通用户角色，不默认分配后台权限。'}
const ADM_MGR_MODULE_LABEL={ADMIN:'管理台',AUDIT:'审计',CONFIG:'系统配置',CONVENTION:'兽展认证',FORUM:'论坛',GROWTH:'成长与徽章',MAIL:'邮件',MEMORIAL:'纪念账号',MODERATION:'内容审核',OPS:'运维',RBAC:'角色权限',SECURITY:'安全',SMS:'短信',TAXONOMY:'分类与规范',VERIFICATION:'创作者认证'}
const ADM_MGR_PERM_LABEL={
 'analytics:read':'查看数据概览','audit:read':'查看审计日志','config:read':'查看动态配置','config:write':'修改动态配置',
 'convention:review':'审核兽展认证','forum:admin':'管理论坛版块','badge:grant':'管理社区徽章','mail:write':'管理邮件配置与模板',
 'memorial:approve':'审批纪念账号','moderation:review':'审核内容、举报与申诉','penalty:manage':'下达与解除处罚','webhook:manage':'管理 Webhook',
 'role:manage':'创建、修改角色并分配权限','oidc:manage':'管理 OIDC 客户端','sms:write':'管理短信通道','taxonomy:manage':'管理分类与规范',
 'verification:review':'审核创作者认证'
}
const ADM_MGR_SECTIONS=[
 {key:'roles',t:'角色管理',ic:'shield',tone:'purple',subs:[
  {key:'roleList',t:'角色列表',ic:'list',tone:'gray',kind:'roles',action:'查看角色列表'},
  {key:'roleNew',t:'新建角色',ic:'plus',tone:'green',kind:'form',op:'roleNew',action:'新建角色'},
  {key:'roleEdit',t:'编辑角色',ic:'edit',tone:'purple',kind:'form',op:'roleEdit',action:'编辑角色'},
  {key:'roleDel',t:'删除角色',ic:'xSmall',tone:'red',kind:'form',op:'roleDel',action:'删除角色'}
 ]},
 {key:'perms',t:'权限清单',ic:'book',tone:'yellow',subs:[
  {key:'permList',t:'全部权限',ic:'list',tone:'gray',kind:'perms',action:'查看权限清单'}
 ]},
 {key:'grant',t:'账号授权',ic:'key',tone:'green',subs:[
  {key:'userLookup',t:'查询授权',ic:'search',tone:'gray',kind:'form',op:'userLookup',action:'查询账号授权'},
  {key:'grantRole',t:'授予角色',ic:'userCheck',tone:'green',kind:'form',op:'grantRole',action:'授予角色'},
  {key:'revokeRole',t:'撤销角色',ic:'userX',tone:'red',kind:'form',op:'revokeRole',action:'撤销角色'}
 ]}
]
const ADM_MGR_PERM='role:manage'
Object.assign(admState,{mgrSec:'',mgrSub:'',mgrRoles:null,mgrPerms:null,mgrEditRoleId:'',mgrLastUserId:'',mgrRevokeView:null,mgrRevokeUserId:''})

function admMgrUserName(){return admState.me?.nickname||admState.me?.username||'当前账号'}
function admMgrCan(){
 if(Array.isArray(admState.perms)&&admState.perms.length)return admState.perms.includes(ADM_MGR_PERM)
 return admState.role==='ADMIN'
}
function admMgrDenyHTML(action,perm){
 const p=perm||ADM_MGR_PERM,a=action||'人员与权限'
 return '<div class="admPermDeny">'+icon('lock')+'<b>'+esc(admMgrUserName())+' 没有「'+esc(a)+'」权限</b><small>需要权限：'+esc(p)+'，请联系管理员分配权限</small></div>'
}
function admMgrErrText(e,action){
 if(e&&(e.status===403||e.status===401))return admMgrUserName()+' 没有「'+action+'」权限（'+ADM_MGR_PERM+'），请联系管理员分配权限'
 return (e&&e.message)||String(e)
}
function admMgrResolve(){
 if(!admMgrCan())return {mod:null,sub:null}
 if(!ADM_MGR_SECTIONS.some(m=>m.key===admState.mgrSec))admState.mgrSec=ADM_MGR_SECTIONS[0].key
 const mod=ADM_MGR_SECTIONS.find(m=>m.key===admState.mgrSec)||ADM_MGR_SECTIONS[0]
 if(!mod.subs.some(s=>s.key===admState.mgrSub))admState.mgrSub=mod.subs[0].key
 return {mod,sub:mod.subs.find(s=>s.key===admState.mgrSub)||mod.subs[0]}
}
function admMgrShellHTML(){
 const {mod,sub}=admMgrResolve()
 if(!mod)return '<div class="admMgrPage"><div class="admPanel admMgrPanel">'+admMgrDenyHTML('查看人员与权限')+'</div></div>'
 return '<div class="admMgrPage">'
 +'<div class="admMgrTitle"><span class="admMgrTitleIcon">'+icon('userCheck')+'</span><div><b>EHR · 人员与权限</b><small>管理角色、权限项和账号授权 · 当前后端基于 RBAC，仅支持按用户 ID 授权</small></div></div>'
 +'<div class="admSticky admMgrSticky">'
 +'<div class="admMgrL1" id="admMgrL1">'+admMgrL1HTML(mod)+'</div>'
 +'<div class="admMgrL2" id="admMgrL2">'+admMgrL2HTML(mod,sub)+'</div>'
 +'</div><div id="admMgrBody" class="admMgrBody"></div></div>'
}
function admMgrL1HTML(mod){
 return ADM_MGR_SECTIONS.map(m=>btn('xadm:mgr-sec-'+m.key,icon(m.ic)+'<span>'+esc(m.t)+'</span>','admMgrL1Btn '+admToneClass(m.tone)+(m.key===mod.key?' on':''))).join('')
}
function admMgrL2HTML(mod,sub){
 return mod.subs.map(s=>btn('xadm:mgr-sub-'+s.key,icon(s.ic)+'<span>'+esc(s.t)+'</span>','admMgrL2Btn '+admToneClass(s.tone)+(s.key===sub.key?' on':''))).join('')
}
function admMgrInit(){admMgrRenderChrome();admMgrRenderBody()}
function admMgrRenderChrome(){
 const {mod,sub}=admMgrResolve();if(!mod)return
 const l1=$('#admMgrL1'),l2=$('#admMgrL2')
 if(l1)l1.innerHTML=admMgrL1HTML(mod)
 if(l2)l2.innerHTML=admMgrL2HTML(mod,sub)
}
async function admMgrRenderBody(){
 const box=$('#admMgrBody');if(!box)return
 const {sub}=admMgrResolve()
 if(!sub){box.innerHTML='<div class="admPanel admMgrPanel">'+admMgrDenyHTML('查看人员与权限')+'</div>';return}
 box.innerHTML='<div class="admPanel admMgrPanel '+admToneClass(sub.tone)+'">'+admMgrLoadingHTML('正在读取「'+sub.t+'」…')+'</div>'
 try{
  if(sub.kind==='roles')return admMgrRenderRoleList(sub,box)
  if(sub.kind==='perms')return admMgrRenderPermList(sub,box)
  if(sub.kind==='form')return admMgrRenderForm(sub,box)
  box.innerHTML='<div class="admPanel admMgrPanel">'+admMgrEmptyHTML('info','暂无页面','这个子菜单还没有可展示的内容。')+'</div>'
 }catch(e){
  if(box.isConnected)box.innerHTML='<div class="admPanel admMgrPanel '+admToneClass(sub.tone)+'">'+admMgrPanelHead(sub)+admMgrEmptyHTML('alert',admMgrErrText(e,sub.action))+'</div>'
 }
}
function admMgrLoadingHTML(text){return '<div class="admMgrSkeleton">'+icon('refreshCw')+esc(text||'加载中…')+'</div>'}
function admMgrEmptyHTML(ic,t,s){return '<div class="admMgrEmpty">'+icon(ic||'info')+'<b>'+esc(t||'暂无数据')+'</b>'+(s?'<small>'+esc(s)+'</small>':'')+'</div>'}
function admMgrPanelHead(sub,extra){
 return '<div class="admMgrPanelHead"><span class="admTypeIcon">'+icon(sub.ic)+'</span><div class="admMgrPanelTitle"><b>'+esc(sub.t)+'</b><small>'+esc(sub.desc||admMgrSubDesc(sub))+'</small></div>'+(extra||'')+'<span class="admMgrPermBadge">'+icon('lock')+ADM_MGR_PERM+'</span></div>'
}
function admMgrSubDesc(sub){
 const map={
  roleList:'查看内置角色和自定义角色、各自已分配的权限与状态。',
  roleNew:'创建自定义角色，创建时可直接勾选初始权限。',
  roleEdit:'修改角色名称、说明、启用状态，并替换勾选的权限项。',
  roleDel:'删除自定义角色；内置角色不可删除。',
  permList:'查看后端注册的全部权限项，按模块分组。',
  userLookup:'按用户 ID 查询基础角色、额外角色和最终有效权限。',
  grantRole:'给指定用户 ID 授予可用的角色，提交后立即清理权限缓存。',
  revokeRole:'先查询用户当前通过 RBAC 获得的角色，再撤销指定角色。'
 }
 return map[sub.key]||''
}
function admMgrRoleTitle(role){
 const key=String(role?.roleKey||'')
 return role?.isSystem&&ADM_MGR_ROLE_LABEL[key]?ADM_MGR_ROLE_LABEL[key]:(role?.displayName||key||('角色 #'+role?.id))
}
function admMgrRoleDesc(role){
 const key=String(role?.roleKey||'')
 return role?.isSystem&&ADM_MGR_ROLE_DESC[key]?ADM_MGR_ROLE_DESC[key]:(role?.description||'')
}
function admMgrRoleName(role){return admMgrRoleTitle(role)+(role.roleKey?'（'+role.roleKey+'）':'')}
function admMgrPermZh(key){return ADM_MGR_PERM_LABEL[key]||key}
async function admMgrFetchRoles(force){
 if(!force&&Array.isArray(admState.mgrRoles))return admState.mgrRoles
 const data=await api('/api/v1/admin/roles')
 admState.mgrRoles=Array.isArray(data)?data:[]
 return admState.mgrRoles
}
async function admMgrFetchPerms(force){
 if(!force&&Array.isArray(admState.mgrPerms))return admState.mgrPerms
 const data=await api('/api/v1/admin/roles/permissions')
 admState.mgrPerms=Array.isArray(data)?data:[]
 return admState.mgrPerms
}
function admMgrToneCycle(i){return ['green','purple','yellow','gray','red'][i%5]}
function admMgrPermGroups(perms){
 const order=[],map={}
 for(const p of (perms||[])){
  const mod=String(p.module||'OTHER').toUpperCase()
  if(!map[mod]){map[mod]=[];order.push(mod)}
  map[mod].push(p)
 }
 return order.map(mod=>({module:mod,label:ADM_MGR_MODULE_LABEL[mod]||mod,items:map[mod]}))
}
function admMgrPermChecksHTML(perms,name,checked,disabled){
 const set=new Set(checked||[]),groups=admMgrPermGroups(perms)
 if(!groups.length)return admMgrEmptyHTML('book','暂无权限项','后端权限注册表为空。')
 return '<div class="admMgrPermGroups">'+groups.map((g,gi)=>{
  const tone=admMgrToneCycle(gi)
  return '<details class="admMgrPermGroup '+admToneClass(tone)+'" open><summary><span class="admMgrPermGroupIc">'+icon('book')+'</span><span><b>'+esc(g.label)+'</b><small>'+esc(g.module)+' · '+g.items.length+' 项</small></span></summary><div class="admMgrPermChecks">'
   +g.items.map(p=>'<label class="admCheck admMgrPermCheck"><input type="checkbox" name="'+esc(name)+'" value="'+esc(p.permKey)+'"'+(set.has(p.permKey)?' checked':'')+(disabled?' disabled':'')+'><span><b>'+esc(admMgrPermZh(p.permKey))+'</b><small>'+esc(p.permKey)+'</small></span></label>').join('')
   +'</div></details>'
 }).join('')+'</div>'
}
function admMgrFormHTML(sub,inner,submitText,tone){
 return '<div class="admPanel admMgrPanel '+admToneClass(tone||sub.tone)+'">'+admMgrPanelHead(sub)
  +'<form class="admForm admMgrForm" data-op="'+esc(sub.op)+'" data-action="'+esc(sub.action)+'" novalidate>'+inner
  +'<div class="admFormErr admMgrFormErr" role="alert"></div>'
  +'<div class="admFormActions"><button type="submit" class="primary">'+icon(sub.ic)+'<span>'+esc(submitText||sub.t)+'</span></button></div>'
  +'</form><div id="admMgrResult"></div></div>'
}
/* ---------- 角色列表 ---------- */
function admMgrRoleListHTML(sub,roles){
 const list=Array.isArray(roles)?roles:[]
 const custom=list.filter(r=>!r.isSystem).length,disabled=list.filter(r=>!r.enabled).length
 const pills='<div class="admMgrStats">'
  +'<span class="admMgrPill '+admToneClass('gray')+'">'+icon('shield')+'角色总数 <b>'+list.length+'</b></span>'
  +'<span class="admMgrPill '+admToneClass('green')+'">'+icon('plus')+'自定义角色 <b>'+custom+'</b></span>'
  +'<span class="admMgrPill '+admToneClass('purple')+'">'+icon('lock')+'内置角色 <b>'+(list.length-custom)+'</b></span>'
  +'<span class="admMgrPill '+admToneClass(disabled?'red':'gray')+'">'+icon('clock')+'已停用 <b>'+disabled+'</b></span>'
  +'</div>'
 let html='<div class="admPanel admMgrPanel '+admToneClass(sub.tone)+'">'+admMgrPanelHead(sub,btn('xadm:mgr-refresh',icon('refreshCw')+'刷新','admMgrRefresh'))+pills
 if(!list.length)return html+admMgrEmptyHTML('shield','暂无角色','后端没有返回任何角色。')+'</div>'
 html+='<div class="admMgrList">'+list.map(r=>{
  const key=String(r.roleKey||'')
  const isAdmin=key==='ADMIN'
  const enabled=!!r.enabled
  const tone=!enabled?'gray':(r.isSystem?'purple':'green')
  const perms=Array.isArray(r.permissions)?r.permissions:[]
  const permTotal=isAdmin?'全部':perms.length
  const chips=isAdmin
   ?'<span class="admMgrChip '+admToneClass('purple')+'">'+icon('shieldCheck')+'最高管理员默认拥有全部权限</span>'
   :(perms.length?perms.slice(0,6).map(k=>'<span class="admMgrChip '+admToneClass('gray')+'">'+icon('key')+esc(admMgrPermZh(k))+'</span>').join('')+(perms.length>6?'<span class="admMgrChip '+admToneClass('gray')+'">+'+(perms.length-6)+' 项</span>':''):'<span class="admMgrChip '+admToneClass('yellow')+'">'+icon('warning')+'未分配权限</span>')
  return '<article class="admMgrCard '+admToneClass(tone)+'">'
   +'<div class="admMgrCardHead"><span class="admMgrCardIcon">'+icon(r.isSystem?'shield':'shieldCheck')+'</span><div class="admMgrCardName"><b>'+esc(admMgrRoleTitle(r))+'</b><small>'+esc(key||'—')+' · #'+esc(r.id)+'</small></div><span class="admMgrBadge">'+icon(r.isSystem?'lock':'edit')+esc(r.isSystem?'内置角色':'自定义角色')+'</span><span class="admMgrBadge '+admToneClass(enabled?'green':'gray')+'">'+icon(enabled?'checkSmall':'clock')+esc(enabled?'已启用':'已停用')+'</span></div>'
   +(admMgrRoleDesc(r)?'<p class="admMgrDesc">'+esc(admMgrRoleDesc(r))+'</p>':'')
   +'<div class="admMgrChips">'+chips+'</div>'
   +'<div class="admMgrMeta"><span>'+icon('key')+'权限 <b>'+esc(permTotal)+'</b>'+(isAdmin?'':' 项')+'</span><span>'+icon('clock')+'更新 '+esc(admTime(r.updatedAt||r.createdAt))+'</span></div>'
   +'<div class="admMgrCardActions">'+btn('xadm:mgr-sub-roleEdit-'+r.id,icon('edit')+'编辑角色','admMgrAct '+admToneClass('purple'))+'</div>'
   +'</article>'
 }).join('')+'</div></div>'
 return html
}
async function admMgrRenderRoleList(sub,box){
 const roles=await admMgrFetchRoles(true)
 if(!box.isConnected)return
 box.innerHTML=admMgrRoleListHTML(sub,roles)
 admBindFolds(box)
}
/* ---------- 权限清单 ---------- */
function admMgrPermListHTML(sub,perms){
 const list=Array.isArray(perms)?perms:[]
 const groups=admMgrPermGroups(list)
 const pills='<div class="admMgrStats"><span class="admMgrPill '+admToneClass('gray')+'">'+icon('key')+'权限总数 <b>'+list.length+'</b></span><span class="admMgrPill '+admToneClass('purple')+'">'+icon('book')+'权限模块 <b>'+groups.length+'</b></span></div>'
 let html='<div class="admPanel admMgrPanel '+admToneClass(sub.tone)+'">'+admMgrPanelHead(sub,btn('xadm:mgr-refresh',icon('refreshCw')+'刷新','admMgrRefresh'))+pills
 if(!list.length)return html+admMgrEmptyHTML('book','暂无权限项','后端权限注册表为空。')+'</div>'
 html+='<div class="admMgrFilter"><span class="admMgrFilterIc">'+icon('search')+'</span><input id="admMgrPermFilter" type="search" placeholder="筛选权限名称、权限键或模块，例如 role / 角色 / FORUM" aria-label="筛选权限项"></div>'
 html+='<div class="admMgrModList">'+groups.map((g,gi)=>{
  const tone=admMgrToneCycle(gi)
  return '<section class="admMgrModCard '+admToneClass(tone)+'" data-module="'+esc(g.label+' '+g.module)+'"><header><span class="admMgrModIcon">'+icon('book')+'</span><div><b>'+esc(g.label)+'</b><small>'+esc(g.module)+' · '+g.items.length+' 项权限</small></div></header><div class="admMgrPermItems">'
   +g.items.map(p=>{
    const zh=admMgrPermZh(p.permKey),desc=p.description&&p.description!==p.permKey?String(p.description):''
    const text=(zh+' '+p.permKey+' '+g.label+' '+g.module+' '+desc).toLowerCase()
    return '<article class="admMgrPermItem" data-perm-text="'+esc(text)+'"><span class="admMgrPermIc">'+icon('key')+'</span><div><b>'+esc(zh)+'</b><small>'+esc(p.permKey||'')+'</small></div><span class="admMgrPermCheckDot">'+icon('checkSmall')+'权限项</span></article>'
   }).join('')+'</div></section>'
 }).join('')+'</div>'
 +'<div class="admMgrEmpty" id="admMgrPermNoResult" hidden>'+icon('search')+'<b>没有匹配的权限项</b><small>换一个关键词试试。</small></div></div>'
 return html
}
function admMgrBindPermFilter(total){
 const input=$('#admMgrPermFilter');if(!input)return
 const apply=()=>{
  const q=input.value.trim().toLowerCase();let shown=0
  document.querySelectorAll('#admMgrBody .admMgrPermItem').forEach(el=>{const ok=!q||(el.dataset.permText||'').includes(q);el.hidden=!ok;if(ok)shown++})
  document.querySelectorAll('#admMgrBody .admMgrModCard').forEach(card=>{const any=[...card.querySelectorAll('.admMgrPermItem')].some(el=>!el.hidden);card.hidden=!any})
  const no=$('#admMgrPermNoResult');if(no)no.hidden=shown>0
 }
 input.addEventListener('input',apply)
}
async function admMgrRenderPermList(sub,box){
 const perms=await admMgrFetchPerms(true)
 if(!box.isConnected)return
 box.innerHTML=admMgrPermListHTML(sub,perms)
 admMgrBindPermFilter(perms.length)
}
/* ---------- 表单 ---------- */
async function admMgrRenderForm(sub,box){
 if(sub.op==='roleNew'){
  const perms=await admMgrFetchPerms(true)
  if(!box.isConnected)return
  const inner='<div class="admFormRow"><label>角色标识 roleKey <em>*</em><input name="roleKey" required maxlength="64" placeholder="例如 AUDITOR" autocomplete="off"></label><label>角色显示名 <em>*</em><input name="displayName" required maxlength="128" placeholder="例如 内容审核员" autocomplete="off"></label></div>'
   +'<label>角色说明<textarea name="description" rows="2" maxlength="500" placeholder="说明这个角色的职责"></textarea></label>'
   +'<div class="admMgrFieldLabel">初始权限<span>可选，创建后还能在「编辑角色」里修改</span></div>'
   +admMgrPermChecksHTML(perms,'permissions',[],false)
   +'<p class="admFormHint">'+icon('info')+'<span>角色标识创建后不可修改；新建角色默认启用。自定义角色可以删除，内置角色不可删除。</span></p>'
  box.innerHTML=admMgrFormHTML(sub,inner,'创建角色','green')
  return
 }
 if(sub.op==='roleEdit'){
  const [roles,perms]=await Promise.all([admMgrFetchRoles(true),admMgrFetchPerms(true)])
  if(!box.isConnected)return
  if(!roles.length){box.innerHTML='<div class="admPanel admMgrPanel">'+admMgrPanelHead(sub)+admMgrEmptyHTML('shield','暂无角色')+'</div>';return}
  const selId=String(admState.mgrEditRoleId||'')
  const opts='<option value="">请选择要编辑的角色</option>'+roles.map(r=>'<option value="'+esc(r.id)+'"'+(String(r.id)===selId?' selected':'')+'>'+esc(admMgrRoleName(r))+(r.isSystem?' · 内置':' · 自定义')+(r.enabled?'':' · 已停用')+'</option>').join('')
  const inner='<label>选择角色 <em>*</em><select name="roleId" id="admMgrEditRoleSelect" required>'+opts+'</select></label>'
   +'<div id="admMgrEditFields"></div>'
   +'<div class="admFormErr admMgrFormErr" role="alert"></div>'
   +'<div class="admFormActions"><button type="submit" class="primary">'+icon('edit')+'<span>保存角色</span></button></div>'
  box.innerHTML='<div class="admPanel admMgrPanel '+admToneClass(sub.tone)+'">'+admMgrPanelHead(sub)
   +'<form class="admForm admMgrForm" data-op="roleEdit" data-action="编辑角色" novalidate>'+inner+'</form><div id="admMgrResult"></div></div>'
  admState.mgrEditRoleId=''
  const sel=$('#admMgrEditRoleSelect')
  const fill=()=>admMgrFillEditRole(roles,perms,sel?.value||'')
  if(sel){sel.onchange=fill;if(sel.value)fill()}
  return
 }
 if(sub.op==='roleDel'){
  const roles=await admMgrFetchRoles(true)
  if(!box.isConnected)return
  const custom=roles.filter(r=>!r.isSystem)
  if(!custom.length){box.innerHTML='<div class="admPanel admMgrPanel '+admToneClass(sub.tone)+'">'+admMgrPanelHead(sub)+admMgrEmptyHTML('checkSmall','没有可删除的自定义角色','内置角色受保护，不能删除。','green')+'</div>';return}
  const opts='<option value="">请选择要删除的自定义角色</option>'+custom.map(r=>'<option value="'+esc(r.id)+'">'+esc(admMgrRoleName(r))+'</option>').join('')
  const inner='<label>选择角色 <em>*</em><select name="roleId" id="admMgrDelRoleSelect" required>'+opts+'</select></label>'
   +'<div id="admMgrDelInfo" class="admMgrPickInfo"></div>'
   +'<p class="admFormHint">'+icon('warning')+'<span>删除后不可恢复；已分配给用户的该角色关系也会失效。</span></p>'
  box.innerHTML='<div class="admPanel admMgrPanel '+admToneClass(sub.tone)+'">'+admMgrPanelHead(sub)
   +'<form class="admForm admMgrForm" data-op="roleDel" data-action="删除角色" novalidate>'+inner+'<div class="admFormErr admMgrFormErr" role="alert"></div><div class="admFormActions"><button type="submit" class="primary">'+icon('xSmall')+'<span>确认删除角色</span></button></div></form><div id="admMgrResult"></div></div>'
  const sel=$('#admMgrDelRoleSelect'),info=$('#admMgrDelInfo')
  const fill=()=>{const r=custom.find(x=>String(x.id)===sel?.value);if(info)info.innerHTML=r?('<span class="admMgrChip '+admToneClass('gray')+'">'+icon('key')+esc(r.roleKey)+'</span><span class="admMgrChip '+admToneClass('gray')+'">'+icon('shield')+((r.permissions&&r.permissions.length)||0)+' 项权限</span>'):''}
  if(sel){sel.onchange=fill;fill()}
  return
 }
 if(sub.op==='userLookup'){
  const vals=admMgrUserFormHTML(sub,'开始查询','search','userLookup')
  box.innerHTML=vals
  return
 }
 if(sub.op==='grantRole'){
  const roles=await admMgrFetchRoles(true)
  if(!box.isConnected)return
  const assignable=roles.filter(r=>r.enabled&&r.roleKey!=='ADMIN'&&r.roleKey!=='USER')
  const opts=assignable.length?'<option value="">请选择要授予的角色</option>'+assignable.map(r=>'<option value="'+esc(r.id)+'">'+esc(admMgrRoleName(r))+' · '+((r.permissions&&r.permissions.length)||0)+' 项权限</option>').join(''):'<option value="">没有可授予的角色</option>'
  const inner='<div class="admFormRow"><label>用户 ID <em>*</em><input name="userId" inputmode="numeric" pattern="\\d+" required placeholder="输入数字用户 ID" value="'+esc(admState.mgrLastUserId||'')+'" autocomplete="off"></label><label>授予角色 <em>*</em><select name="roleId" required'+(assignable.length?'':' disabled')+'>'+opts+'</select></label></div>'
   +'<p class="admFormHint">'+icon('info')+'<span>可授予内容审核员（MODERATOR）或已启用的自定义角色；最高管理员 ADMIN 是账号主角色，不在这里授予。提交后会清理该用户的权限缓存。</span></p>'
  box.innerHTML=admMgrFormHTML(sub,inner,'确认授予','green')
  return
 }
 if(sub.op==='revokeRole'){
  const vals=admMgrRevokeFormHTML(sub)
  box.innerHTML=vals
  return
 }
 box.innerHTML='<div class="admPanel admMgrPanel">'+admMgrPanelHead(sub)+admMgrEmptyHTML('info','暂无页面')+'</div>'
}
function admMgrFillEditRole(roles,perms,id){
 const box=$('#admMgrEditFields');if(!box)return
 const r=roles.find(x=>String(x.id)===String(id))
 if(!r){box.innerHTML='';return}
 const isAdmin=r.roleKey==='ADMIN',isSystem=!!r.isSystem
 const checked=Array.isArray(r.permissions)?r.permissions:[]
 const permArea=isAdmin
  ?'<div class="admMgrNotice '+admToneClass('purple')+'">'+icon('shieldCheck')+'<div><b>最高管理员 ADMIN 默认拥有全部权限</b><small>ADMIN 不走逐项权限勾选，这里不需要也不能修改它的权限项。</small></div></div>'
  :admMgrPermChecksHTML(perms,'permissions',checked,false)
 box.innerHTML='<div class="admFormRow"><label>角色标识<input value="'+esc(r.roleKey||'')+'" readonly></label><label>角色显示名 <em>*</em><input name="displayName" required maxlength="128" value="'+esc(admMgrRoleTitle(r))+'" autocomplete="off"></label></div>'
  +'<label>角色说明<textarea name="description" rows="2" maxlength="500">'+esc(admMgrRoleDesc(r))+'</textarea></label>'
  +'<div class="admMgrFieldLabel">角色权限<span>'+(isAdmin?'ADMIN 默认全部':'勾选后提交会整体替换当前权限')+'</span></div>'
  +permArea
  +'<div class="admMgrChecks"><label class="admCheck'+(isSystem?' disabled':'')+'"><input type="checkbox" name="enabled"'+(r.enabled?' checked':'')+(isSystem?' disabled':'')+'><span>启用该角色</span></label>'+(isSystem?'<small class="admMgrInlineHint">'+icon('lock')+'内置角色不能停用或删除</small>':'')+'</div>'
}
function admMgrUserFormHTML(sub,submitText,ic,op){
 const inner='<label>用户 ID <em>*</em><input name="userId" inputmode="numeric" pattern="\\d+" required placeholder="输入数字用户 ID" value="'+esc(admState.mgrLastUserId||'')+'" autocomplete="off"></label>'
  +'<p class="admFormHint">'+icon('info')+'<span>后端目前只能按用户 ID 查询，不能按昵称或姓名搜索，也没有人员花名册。</span></p>'
 return '<div class="admPanel admMgrPanel '+admToneClass(sub.tone)+'">'+admMgrPanelHead(sub)
  +'<form class="admForm admMgrForm" data-op="'+esc(op)+'" data-action="'+esc(sub.action)+'" novalidate>'+inner
  +'<div class="admFormErr admMgrFormErr" role="alert"></div><div class="admFormActions"><button type="submit" class="primary">'+icon(ic||sub.ic)+'<span>'+esc(submitText||sub.t)+'</span></button></div></form><div id="admMgrResult"></div></div>'
}
function admMgrRevokeFormHTML(sub){
 const inner='<label>用户 ID <em>*</em><input name="userId" inputmode="numeric" pattern="\\d+" required placeholder="输入数字用户 ID" value="'+esc(admState.mgrLastUserId||'')+'" autocomplete="off"></label>'
  +'<p class="admFormHint">'+icon('info')+'<span>先查询该用户当前通过 RBAC 获得的角色，再点角色卡片上的撤销按钮。</span></p>'
 return '<div class="admPanel admMgrPanel '+admToneClass(sub.tone)+'">'+admMgrPanelHead(sub)
  +'<form class="admForm admMgrForm" data-op="revokeLookup" data-action="查询用户角色" novalidate>'+inner
  +'<div class="admFormErr admMgrFormErr" role="alert"></div><div class="admFormActions"><button type="submit" class="primary">'+icon('search')+'<span>查询已授予角色</span></button></div></form><div id="admMgrResult"></div></div>'
}
function admMgrUserCardHTML(view,opts){
 opts=opts||{}
 const v=view&&typeof view==='object'?view:{}
 const uid=String(v.userId??'')
 const base=String(v.baseRole||'')
 const baseLabel=ADM_MGR_ROLE_LABEL[base]||base||'未知'
 const custom=Array.isArray(v.customRoles)?v.customRoles:[]
 const perms=Array.isArray(v.effectivePermissions)?v.effectivePermissions:[]
 const roles=Array.isArray(admState.mgrRoles)?admState.mgrRoles:[]
 const roleByKey={};for(const r of roles)roleByKey[String(r.roleKey)]=r
 const chips=custom.length?custom.map(k=>{const r=roleByKey[k];return '<span class="admMgrChip '+admToneClass('green')+'">'+icon('key')+esc(r?admMgrRoleName(r):k)+'</span>'}).join(''):'<span class="admMgrChip '+admToneClass('gray')+'">'+icon('info')+'未授予 RBAC 额外角色</span>'
 const permChips=perms.length?perms.map(k=>'<span class="admMgrChip '+admToneClass('gray')+'">'+icon('key')+esc(admMgrPermZh(k))+'</span>').join(''):'<span class="admMgrChip '+admToneClass('yellow')+'">'+icon('warning')+'没有有效权限</span>'
 const isCustomRevoke=opts.mode==='revoke'
 return '<article class="admMgrCard '+admToneClass('green')+' admMgrUserCard">'
  +'<div class="admMgrCardHead"><span class="admMgrCardIcon">'+icon('user')+'</span><div class="admMgrCardName"><b>用户 '+esc(uid||'—')+'</b><small>账号主角色 · '+esc(baseLabel)+'</small></div><span class="admMgrBadge '+admToneClass('purple')+'">'+icon('shield')+esc(baseLabel)+'</span></div>'
  +'<div class="admMgrUserSec"><div class="admMgrUserSecTitle">'+icon('key')+'<b>额外角色</b><small>'+custom.length+' 个</small></div><div class="admMgrChips">'+chips+'</div></div>'
  +(isCustomRevoke?'':'<div class="admMgrUserSec"><div class="admMgrUserSecTitle">'+icon('shieldCheck')+'<b>有效权限</b><small>'+perms.length+' 项</small></div><div class="admMgrChips">'+permChips+'</div></div>')
  +(opts.actions?'<div class="admMgrCardActions">'+btn('xadm:mgr-to-grant',icon('userCheck')+'去授予角色','admMgrAct '+admToneClass('green'))+btn('xadm:mgr-to-revoke',icon('userX')+'去撤销角色','admMgrAct '+admToneClass('red'))+'</div>':'')
  +'</article>'
}
function admMgrResultHTML(ic,title,desc,extra,tone,showBack){
 return '<div class="admMgrResult '+admToneClass(tone||'green')+'"><div class="admMgrResultHead"><span class="admMgrResultIcon">'+icon(ic||'checkSmall')+'</span><div><b>'+esc(title||'操作成功')+'</b><small>'+esc(desc||'')+'</small></div></div>'+(extra||'')+(showBack===false?'':'<div class="admMgrResultActions">'+btn('xadm:mgr-sub-roleList',icon('list')+'返回角色列表','admMgrAct '+admToneClass('gray'))+'</div>')+'</div>'
}
function admMgrPaintResult(html){const box=$('#admMgrResult');if(!box)return;box.innerHTML=html;admBindFolds(box)}
function admMgrFormErr(f,m){const e=f?.querySelector('.admMgrFormErr');if(e)e.textContent=m||''}
function admMgrAsk(title,desc,cb,tone){
 const cls=tone==='purple'?'admAskPurple':(tone==='red'?'admAskDanger':'admAskGreen')
 const html='<div class="admAskDesc">'+esc(desc)+'</div><div class="admAskErr error" role="alert"></div><div class="admAskBtns"><button type="button" data-mgr-ask="cancel" class="admAskCancel">取消</button><button type="button" data-mgr-ask="ok" class="'+cls+'">确认</button></div>'
 modal(title,html);dlg.classList.add('admAskDlg')
 let busy=false
 const close=()=>{dlg.removeEventListener('click',handler);dlg.classList.remove('admAskDlg');if(dlg.open)dlg.close()}
 const handler=async e=>{
  const b=e.target.closest('[data-mgr-ask]');if(!b||!dlg.classList.contains('admAskDlg'))return
  if(b.dataset.mgrAsk==='cancel'){close();return}
  if(busy)return;busy=true;b.disabled=true
  const err=dlg.querySelector('.admAskErr');if(err)err.textContent=''
  try{await cb();close()}catch(ex){if(err)err.textContent=(ex&&ex.message)||'操作失败';busy=false;b.disabled=false}
 }
 dlg.addEventListener('click',handler)
 dlg.addEventListener('close',close,{once:true})
}
/* ---------- 表单提交 ---------- */
async function admMgrSubmit(f){
 const op=f.dataset.op,action=f.dataset.action||'人员与权限'
 admMgrFormErr(f,'')
 const fd=new FormData(f)
 const val=n=>String(fd.get(n)??'').trim()
 const sb=f.querySelector('button[type="submit"]')
 const lock=on=>{if(sb)sb.disabled=on}
 if(op==='userLookup'){
  const uid=val('userId')
  if(!/^\d+$/.test(uid)){admMgrFormErr(f,'用户 ID 必须是纯数字');return}
  lock(true)
  try{
   await admMgrFetchRoles(false).catch(()=>[])
   const view=await api('/api/v1/admin/roles/users/'+encodeURIComponent(uid))
   admState.mgrLastUserId=uid
   admMgrPaintResult(admMgrUserCardHTML(view,{actions:true}))
   notice('已查询用户授权',1)
  }catch(e){admMgrFormErr(f,admMgrErrText(e,action))}
  finally{lock(false)}
  return
 }
 if(op==='roleNew'){
  const roleKey=val('roleKey'),displayName=val('displayName')
  if(!roleKey){admMgrFormErr(f,'请填写角色标识 roleKey');return}
  if(!/^[A-Za-z0-9_:-]+$/.test(roleKey)){admMgrFormErr(f,'角色标识只能包含字母、数字、下划线、冒号或短横线');return}
  if(!displayName){admMgrFormErr(f,'请填写角色显示名');return}
  const permissions=[...f.querySelectorAll('input[name="permissions"]:checked')].map(x=>x.value)
  lock(true)
  try{
   const role=await api('/api/v1/admin/roles','post',{roleKey,displayName,description:val('description'),permissions})
   admState.mgrRoles=null
   const extra=admMgrRoleSummaryHTML(role)
   admMgrPaintResult(admMgrResultHTML('plus','角色已创建',admMgrRoleTitle(role||{roleKey,displayName})+'（'+(role?.roleKey||roleKey)+'）已保存并启用。',extra,'green'))
   notice('角色已创建',1)
  }catch(e){admMgrFormErr(f,admMgrErrText(e,action))}
  finally{lock(false)}
  return
 }
 if(op==='roleEdit'){
  const roleId=val('roleId')
  if(!roleId){admMgrFormErr(f,'请选择要编辑的角色');return}
  const roles=await admMgrFetchRoles(false).catch(()=>[])
  const role=roles.find(r=>String(r.id)===roleId)
  if(!role){admMgrFormErr(f,'找不到这个角色，请刷新后重试');return}
  const displayName=val('displayName')
  if(!displayName){admMgrFormErr(f,'请填写角色显示名');return}
  const isAdmin=role.roleKey==='ADMIN',isSystem=!!role.isSystem
  const enabled=isSystem?true:!!f.querySelector('input[name="enabled"]')?.checked
  const permissions=isAdmin?null:[...f.querySelectorAll('input[name="permissions"]:checked')].map(x=>x.value)
  lock(true)
  try{
   if(!isAdmin)await api('/api/v1/admin/roles/'+encodeURIComponent(roleId)+'/permissions','put',{permissions})
   const meta={displayName,description:val('description')}
   if(!isSystem)meta.enabled=enabled
   const updated=await api('/api/v1/admin/roles/'+encodeURIComponent(roleId),'put',meta)
   admState.mgrRoles=null
   admMgrPaintResult(admMgrResultHTML('edit','角色已保存',admMgrRoleTitle(updated||role)+'（'+(updated?.roleKey||role.roleKey)+'）的资料'+(isAdmin?'已更新；ADMIN 权限保持全部默认。':'与权限已更新。'),admMgrRoleSummaryHTML(updated||role),'purple'))
   notice('角色已保存',1)
  }catch(e){admMgrFormErr(f,admMgrErrText(e,action))}
  finally{lock(false)}
  return
 }
 if(op==='roleDel'){
  const roleId=val('roleId')
  if(!roleId){admMgrFormErr(f,'请选择要删除的自定义角色');return}
  const role=(admState.mgrRoles||[]).find(r=>String(r.id)===roleId)
  if(!role){admMgrFormErr(f,'找不到这个角色，请刷新后重试');return}
  admMgrAsk('删除角色','确认删除自定义角色「'+(role.displayName||role.roleKey)+'」（'+role.roleKey+'）？此操作不可恢复。',async()=>{
   await api('/api/v1/admin/roles/'+encodeURIComponent(roleId),'delete')
   admState.mgrRoles=null
   notice('角色已删除',1)
   admState.mgrSub='roleList';admMgrRenderChrome();admMgrRenderBody()
  },'red')
  return
 }
 if(op==='grantRole'){
  const uid=val('userId'),roleId=val('roleId')
  if(!/^\d+$/.test(uid)){admMgrFormErr(f,'用户 ID 必须是纯数字');return}
  if(!roleId){admMgrFormErr(f,'请选择要授予的角色');return}
  const role=(admState.mgrRoles||[]).find(r=>String(r.id)===roleId)
  const rname=role?admMgrRoleName(role):('角色 #'+roleId)
  admMgrAsk('授予角色','确认给用户 '+uid+' 授予「'+rname+'」？提交后会立即清理该用户权限缓存。',async()=>{
   try{
    const view=await api('/api/v1/admin/roles/'+encodeURIComponent(roleId)+'/users/'+encodeURIComponent(uid),'post')
    admState.mgrLastUserId=uid
    admMgrPaintResult(admMgrResultHTML('userCheck','角色已授予','已把「'+rname+'」授予用户 '+uid+'，下方为该用户最新的授权视图。',admMgrUserCardHTML(view),'green',false))
    notice('角色已授予',1)
   }catch(e){admMgrFormErr(f,admMgrErrText(e,action));throw e}
  },'green')
  return
 }
 if(op==='revokeLookup'){
  const uid=val('userId')
  if(!/^\d+$/.test(uid)){admMgrFormErr(f,'用户 ID 必须是纯数字');return}
  lock(true)
  try{
   await admMgrFetchRoles(false).catch(()=>[])
   const view=await api('/api/v1/admin/roles/users/'+encodeURIComponent(uid))
   admState.mgrLastUserId=uid;admState.mgrRevokeUserId=uid;admState.mgrRevokeView=view
   admMgrPaintResult(admMgrRevokeViewHTML(view,uid))
  }catch(e){admMgrFormErr(f,admMgrErrText(e,action))}
  finally{lock(false)}
  return
 }
}
function admMgrRoleSummaryHTML(role){
 if(!role||typeof role!=='object')return ''
 const perms=Array.isArray(role.permissions)?role.permissions:[]
 const permStr=role.roleKey==='ADMIN'?'全部权限（默认）':(perms.length?perms.slice(0,4).map(k=>admMgrPermZh(k)).join('、')+(perms.length>4?' 等 '+perms.length+' 项':''):'未分配权限')
 return '<div class="admMgrSummary"><span class="admMgrChip '+admToneClass('gray')+'">'+icon('key')+esc(role.roleKey||'—')+'</span><span class="admMgrChip '+admToneClass('gray')+'">'+icon('shield')+esc(permStr)+'</span><span class="admMgrChip '+admToneClass(role.enabled?'green':'gray')+'">'+icon(role.enabled?'checkSmall':'clock')+esc(role.enabled?'已启用':'已停用')+'</span></div>'
}
function admMgrRevokeViewHTML(view,uid){
 const custom=Array.isArray(view?.customRoles)?view.customRoles:[]
 const roles=Array.isArray(admState.mgrRoles)?admState.mgrRoles:[]
 const byKey={};for(const r of roles)byKey[String(r.roleKey)]=r
 let list=''
 if(!custom.length){
  list=admMgrEmptyHTML('checkSmall','没有可撤销的角色','用户 '+uid+' 当前没有通过 RBAC 获得额外角色。')
 }else{
  list='<div class="admMgrList">'+custom.map(k=>{
   const r=byKey[k]
   const can=!!r
   return '<article class="admMgrCard '+admToneClass('red')+'"><div class="admMgrCardHead"><span class="admMgrCardIcon">'+icon('key')+'</span><div class="admMgrCardName"><b>'+esc(r?admMgrRoleTitle(r):k)+'</b><small>'+esc(k)+(r?' · #'+esc(r.id):' · 未在当前角色列表中找到')+'</small></div><span class="admMgrBadge '+admToneClass(r?.enabled?'green':'gray')+'">'+icon('key')+'已授予角色</span></div>'
    +(r&&admMgrRoleDesc(r)?'<p class="admMgrDesc">'+esc(admMgrRoleDesc(r))+'</p>':'')
    +'<div class="admMgrMeta"><span>'+icon('shield')+'权限 <b>'+((r?.permissions?.length)||0)+'</b> 项</span></div>'
    +'<div class="admMgrCardActions">'+(can?btn('xadm:mgr-revoke-'+r.id,icon('userX')+'撤销该角色','admMgrAct '+admToneClass('red')):'<span class="admMgrInlineHint">'+icon('warning')+'当前角色列表找不到该角色，无法直接撤销</span>')+'</div></article>'
  }).join('')+'</div>'
 }
 return '<div class="admMgrRevokeBox"><div class="admMgrRevokeTitle">'+icon('user')+'<b>用户 '+esc(uid)+' 当前已授予角色</b><small>'+custom.length+' 个</small></div>'+list+'</div>'
}
async function admMgrRevokeRole(roleId){
 const uid=admState.mgrRevokeUserId;if(!uid)return
 const role=(admState.mgrRoles||[]).find(r=>String(r.id)===String(roleId))
 const rname=role?admMgrRoleName(role):('角色 #'+roleId)
 admMgrAsk('撤销角色','确认撤销用户 '+uid+' 的「'+rname+'」角色？撤销后会立即清理该用户权限缓存。',async()=>{
  const view=await api('/api/v1/admin/roles/'+encodeURIComponent(roleId)+'/users/'+encodeURIComponent(uid),'delete')
  admState.mgrRevokeView=view
  admMgrPaintResult(admMgrRevokeViewHTML(view,uid))
  notice('角色已撤销',1)
 },'red')
}
document.addEventListener('submit',async e=>{
 const f=e.target?.closest?.('.admMgrForm');if(!f)return
 e.preventDefault();e.stopImmediatePropagation()
 await admMgrSubmit(f)
},true)
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-go^="xadm:mgr-"]');if(!b)return
 const a=b.dataset.go.slice(5)
 if(a.startsWith('mgr-sec-')){
  admState.mgrSec=a.slice(8);admState.mgrSub='';admMgrRenderChrome();admMgrRenderBody();window.scrollTo(0,0);return
 }
 if(a.startsWith('mgr-sub-roleEdit-')){
  admState.mgrEditRoleId=a.slice(17);admState.mgrSec='roles';admState.mgrSub='roleEdit';admMgrRenderChrome();admMgrRenderBody();window.scrollTo(0,0);return
 }
 if(a.startsWith('mgr-sub-')){
  admState.mgrSub=a.slice(8);admMgrRenderChrome();admMgrRenderBody();return
 }
 if(a==='mgr-refresh'){admMgrRenderBody();return}
 if(a==='mgr-to-grant'){admState.mgrSec='grant';admState.mgrSub='grantRole';admMgrRenderChrome();admMgrRenderBody();window.scrollTo(0,0);return}
 if(a==='mgr-to-revoke'){admState.mgrSec='grant';admState.mgrSub='revokeRole';admMgrRenderChrome();admMgrRenderBody();window.scrollTo(0,0);return}
 if(a.startsWith('mgr-revoke-')){admMgrRevokeRole(a.slice(11));return}
})
