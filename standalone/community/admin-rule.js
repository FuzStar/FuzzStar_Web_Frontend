/* 星绒社区 3007 · 管理台规则页（MES 风格：二级业务分类 + 三级子菜单 / 中文表单 / 权限提示）
   依赖 admin.js 提供的 admState / admToneClass / admTime / admBindFolds / icon / btn / esc / api / notice / modal。 */
const ADM_RULE_TONE={announce:'green',guideline:'gray',words:'yellow',config:'purple',invite:'yellow',board:'green',edit:'purple'}
const ADM_RULE_FIELDS={
 cfgCat:{AUTH:'认证与安全',FEATURE:'功能开关',SYSTEM:'系统参数',MAIL:'邮件',SMS:'短信',WEBHOOK:'Webhook',MODERATION:'内容审核',FORUM:'论坛',STORAGE:'存储',RATE_LIMIT:'限流',ENGAGEMENT:'互动与通知',I18N:'多语言',RETENTION:'数据留存',SECURITY:'安全策略',SITE:'站点开关',VERIFICATION:'创作者认证'},
 wordAction:{BLOCK:'直接拦截',REVIEW:'送审核',MASK:'打码处理',WARN:'警告提示'},
 announcementCat:{NOTICE:'站点公告',UPDATE:'版本更新',EVENT:'社区活动',MAINTENANCE:'维护通知',SAFETY:'安全提醒'},
 boardIcon:{'chat':'综合讨论','coffee':'日常交流','scissors':'创作交流','palette':'作品展示','calendar':'活动聚会','question':'问答求助','megaphone':'站务公告'}
}
const ADM_RULES=[
 {key:'policy',t:'公告与规范',ic:'megaphone',tone:'green',subs:[
  {key:'announce',t:'发布公告',ic:'megaphone',tone:'green',kind:'form',op:'announce',perm:'config:write',desc:'发布站点公告；置顶和需要确认已读按需勾选。'},
  {key:'guideline',t:'发布规范',ic:'book',tone:'gray',kind:'form',op:'guideline',perm:'config:write',desc:'发布新的社区规范版本，旧版本由后端版本机制管理。'}
 ]},
 {key:'words',t:'敏感词库',ic:'list',tone:'yellow',subs:[
  {key:'wordList',t:'全部敏感词',ic:'list',tone:'gray',kind:'list',api:'admin/sensitive-words',perm:'config:read',desc:'查看当前生效的敏感词库。'},
  {key:'wordAdd',t:'新增敏感词',ic:'plus',tone:'yellow',kind:'form',op:'wordAdd',perm:'config:write',desc:'添加新敏感词并立即刷新缓存。'},
  {key:'wordDel',t:'删除敏感词',ic:'xSmall',tone:'red',kind:'form',op:'wordDel',perm:'config:write',desc:'删除后立即从词库和缓存移除。'}
 ]},
 {key:'config',t:'系统配置',ic:'settings',tone:'purple',subs:[
  {key:'configList',t:'配置列表',ic:'settings',tone:'gray',kind:'list',api:'admin/configs',perm:'config:read',desc:'查看全部动态配置项，可按配置键或说明筛选。'},
  {key:'configEdit',t:'修改配置项',ic:'edit',tone:'purple',kind:'form',op:'configEdit',perm:'config:write',desc:'选择配置项后修改值，提交后立即清缓存生效。'}
 ]},
 {key:'community',t:'版块与邀请',ic:'forum',tone:'green',subs:[
  {key:'invite',t:'生成邀请码',ic:'key',tone:'yellow',kind:'form',op:'invite',perm:'config:write',desc:'生成有使用次数和有效期限制的邀请码。'},
  {key:'boardNew',t:'新建版块',ic:'forum',tone:'green',kind:'form',op:'boardNew',perm:'forum:admin',desc:'新建论坛版块并设置前缀、信任等级与功能开关。'},
  {key:'boardEdit',t:'修改版块',ic:'edit',tone:'purple',kind:'form',op:'boardEdit',perm:'forum:admin',desc:'选择版块后修改资料、前缀或归档状态。'}
 ]}
]
Object.assign(admState,{ruleSec:'',ruleSub:'',ruleBusy:false,ruleWordCache:null,ruleCfgCache:null,ruleBoardCache:null})

function admRuleUserName(){return admState.me?.nickname||admState.me?.username||'当前账号'}
function admRuleCan(perm){
 if(!perm)return true
 if(Array.isArray(admState.perms)&&admState.perms.length)return admState.perms.includes(perm)
 return admState.role==='ADMIN'
}
function admRuleDenyHTML(missing,action){
 return '<div class="admPermDeny">'+icon('lock')+'<b>'+esc(admRuleUserName())+' 没有「'+esc(action)+'」权限</b><small>需要权限：'+esc(missing)+'，请联系管理员分配权限</small></div>'
}
function admRuleErrText(e,action,perm){
 if(e&&(e.status===403||e.status===401))return admRuleUserName()+' 没有「'+action+'」权限'+(perm?'（'+perm+'）':'')+'，请联系管理员分配权限'
 return (e&&e.message)||String(e)
}
function admRuleSubs(mod){return (mod?.subs||[]).filter(s=>admRuleCan(s.perm)&&(!s.pcOnly||admPc()))}
function admRuleMods(){return ADM_RULES.filter(m=>admRuleSubs(m).length)}
function admRuleResolve(){
 const mods=admRuleMods();if(!mods.length)return {mods,mod:null,subs:[],sub:null}
 if(!mods.some(m=>m.key===admState.ruleSec))admState.ruleSec=mods[0].key
 const mod=mods.find(m=>m.key===admState.ruleSec)||mods[0],subs=admRuleSubs(mod)
 if(!subs.some(s=>s.key===admState.ruleSub))admState.ruleSub=subs[0].key
 return {mods,mod,subs,sub:subs.find(s=>s.key===admState.ruleSub)||subs[0]}
}
function admRuleShellHTML(){
 const ctx=admRuleResolve()
 if(!ctx.mod)return '<div class="admRulePage"><div class="admPanel">'+admRuleDenyHTML('config:read','规则中心')+'</div></div>'
 return '<div class="admRulePage">'
 +'<div class="admSticky admRuleSticky">'
 +'<div class="admRuleL1" id="admRuleL1">'+admRuleL1HTML(ctx)+'</div>'
 +'<div class="admRuleL2" id="admRuleL2">'+admRuleL2HTML(ctx)+'</div>'
 +'</div><div id="admRuleBody" class="admRuleBody"></div></div>'
}
function admRuleL1HTML(ctx){
 return ctx.mods.map(m=>btn('xadm:rule-sec-'+m.key,icon(m.ic)+'<span>'+esc(m.t)+'</span>','admRuleL1Btn '+admToneClass(m.tone)+(m.key===ctx.mod.key?' on':''))).join('')
}
function admRuleL2HTML(ctx){
 return ctx.subs.map(s=>btn('xadm:rule-sub-'+s.key,icon(s.ic)+'<span>'+esc(s.t)+'</span>','admRuleL2Btn '+admToneClass(s.tone)+(s.key===ctx.sub.key?' on':''))).join('')
}
function admRuleInit(){admRuleRenderChrome();admRuleRenderBody()}
function admRuleRenderChrome(){
 const ctx=admRuleResolve()
 const l1=$('#admRuleL1'),l2=$('#admRuleL2')
 if(l1)l1.innerHTML=admRuleL1HTML(ctx)
 if(l2)l2.innerHTML=admRuleL2HTML(ctx)
}
async function admRuleRenderBody(){
 const body=$('#admRuleBody');if(!body)return
 const {sub}=admRuleResolve()
 if(!sub){body.innerHTML='<div class="admPanel">'+admRuleDenyHTML('config:read','规则中心')+'</div>';return}
 if(sub.kind==='list')return admRuleLoadList(sub,body)
 body.innerHTML=admRuleFormHTML(sub)
 admRuleMountForm(sub)
}
function admRuleHeadHTML(sub,extra){
 return '<div class="admRulePanelHead '+admToneClass(sub.tone)+'"><span class="admTypeIcon">'+icon(sub.ic)+'</span><div class="admRulePanelTitle"><b>'+esc(sub.t)+'</b><small>'+esc(sub.desc||'')+'</small></div>'+(extra||'')+'</div>'
}
function admRuleFormHTML(sub){
 const p=sub.perm?'<span class="admRulePerm"><i></i>'+icon('lock')+esc(sub.perm)+'</span>':''
 let inner=''
 if(sub.op==='announce'){
  inner='<label>公告标题 <em>*</em><input name="title" required maxlength="200" placeholder="请输入公告标题"></label>'
  +'<label>公告分类<select name="category">'+Object.entries(ADM_RULE_FIELDS.announcementCat).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label>'
  +'<label>公告正文（Markdown）<textarea name="contentMarkdown" rows="5" placeholder="支持 Markdown，例如标题、列表、链接"></textarea></label>'
  +'<div class="admFormRow"><label class="admCheck"><input type="checkbox" name="pinned">置顶公告</label><label class="admCheck"><input type="checkbox" name="requireAck">要求用户确认已读</label><label class="admCheck"><input type="checkbox" name="published" checked>立即发布</label></div>'
 }else if(sub.op==='guideline'){
  inner='<div class="admFormRow"><label>规范版本 <em>*</em><input name="version" required maxlength="32" placeholder="例如 v1.0"></label><label>规范标题 <em>*</em><input name="title" required maxlength="200" placeholder="例如 星绒社区社区规范"></label></div>'
  +'<label>规范正文（Markdown）<textarea name="contentMarkdown" rows="6" placeholder="输入完整社区规范正文"></textarea></label>'
 }else if(sub.op==='wordAdd'){
  inner='<label>敏感词 <em>*</em><input name="word" required maxlength="100" placeholder="输入要拦截或审核的词"></label>'
  +'<div class="admFormRow"><label>分类 <em>*</em><select name="category"><option value="辱骂">辱骂骚扰</option><option value="广告">广告诈骗</option><option value="色情低俗">色情低俗</option><option value="隐私">隐私泄露</option><option value="其他">其他</option></select></label>'
  +'<label>处理动作<select name="action">'+Object.entries(ADM_RULE_FIELDS.wordAction).map(([k,v])=>'<option value="'+k+'">'+v+'（'+k+'）</option>').join('')+'</select></label></div>'
 }else if(sub.op==='wordDel'){
  inner='<label>选择要删除的敏感词 <em>*</em><select name="id" id="admRuleWordSelect" required><option value="">正在读取词库…</option></select></label>'
  +'<p class="admFormHint">'+icon('warning')+'删除后立即从敏感词库和内存缓存移除，无法撤销。</p>'
 }else if(sub.op==='configEdit'){
  inner='<label>选择配置项 <em>*</em><select name="key" id="admRuleConfigSelect" required><option value="">正在读取配置…</option></select></label>'
  +'<div class="admRuleCfgMeta" id="admRuleCfgMeta"></div>'
  +'<label>新的配置值 <em>*</em><textarea name="value" id="admRuleConfigValue" rows="3" required placeholder="输入新的配置值"></textarea></label>'
  +'<p class="admFormHint">'+icon('info')+'提交后后端会立即清理 Redis 缓存并生效。</p>'
 }else if(sub.op==='invite'){
  inner='<div class="admFormRow"><label>最大使用次数 <em>*</em><input name="maxUses" type="number" min="1" max="10000" value="1" required></label><label>过期时间（选填）<input name="expiresAt" type="datetime-local"></label></div>'
  +'<p class="admFormHint">'+icon('info')+'不填过期时间则按后端默认策略处理。</p>'
 }else if(sub.op==='boardNew'){
  inner=admRuleBoardFieldsHTML(false)
 }else if(sub.op==='boardEdit'){
  inner='<label>选择要修改的版块 <em>*</em><select name="boardId" id="admRuleBoardSelect" required><option value="">正在读取版块…</option></select></label>'+admRuleBoardFieldsHTML(true)
 }
 return '<div class="admPanel admRulePanel '+admToneClass(sub.tone)+'">'+admRuleHeadHTML(sub,p)
 +'<form class="admForm admRuleForm" id="admRuleForm" data-op="'+sub.op+'" data-perm="'+esc(sub.perm)+'" data-title="'+esc(sub.t)+'" autocomplete="off">'+inner
 +'<div class="admFormErr" id="admRuleErr" role="alert"></div><div class="admFormActions"><button type="submit" class="primary">'+icon(sub.ic)+'<span>'+esc(sub.t)+'</span></button></div></form>'
 +'<div id="admRuleResult"></div></div>'
}
function admRuleBoardFieldsHTML(edit){
 return '<div class="admFormRow"><label>版块标识 slug'+(edit?'':' <em>*</em>')+'<input name="slug" '+(edit?'':'required ')+'maxlength="64" placeholder="例如 art"></label>'
 +'<label>版块名称'+(edit?'':' <em>*</em>')+'<input name="name" '+(edit?'':'required ')+'maxlength="100" placeholder="例如 作品展示"></label></div>'
 +'<label>版块说明<textarea name="description" rows="2" maxlength="500" placeholder="一句话说明这个版块的用途"></textarea></label>'
 +'<div class="admFormRow"><label>图标标识<input name="iconKey" maxlength="64" placeholder="例如 palette"></label><label>版块前缀（逗号分隔）<input name="prefixes" maxlength="300" placeholder="例如 闲聊,讨论,分享"></label></div>'
 +'<div class="admFormRow"><label>最低信任等级<input name="minTrustLevel" type="number" min="0" max="99" value="0"></label><label>慢速模式秒数<input name="defaultSlowModeSeconds" type="number" min="0" max="86400" value="0"></label></div>'
 +'<div class="admFormRow"><label class="admCheck"><input type="checkbox" name="allowAnonymous">允许匿名</label><label class="admCheck"><input type="checkbox" name="allowPolls">允许投票</label><label class="admCheck"><input type="checkbox" name="allowWiki">允许百科帖</label><label class="admCheck"><input type="checkbox" name="allowSolved">允许已解决标记</label>'+(edit?'<label class="admCheck"><input type="checkbox" name="isArchived">归档版块</label>':'')+'</div>'
}
function admRuleSelectOptions(list,labelFn,selected){
 return '<option value="">请选择</option>'+list.map(x=>'<option value="'+esc(x.id)+'"'+(String(x.id)===String(selected)?' selected':'')+'>'+esc(labelFn(x))+'</option>').join('')
}
async function admRuleMountForm(sub){
 const form=$('#admRuleForm');if(!form)return
 try{
  if(sub.op==='wordDel'){
   const list=await api('admin/sensitive-words');admState.ruleWordCache=list||[]
   const sel=$('#admRuleWordSelect');if(sel)sel.innerHTML=admRuleSelectOptions(admState.ruleWordCache||[],x=>x.word+' · '+(x.category||'未分类')+' · '+((x.enabled===false)?'已停用':'启用中'))
  }else if(sub.op==='configEdit'){
   const list=await api('admin/configs');admState.ruleCfgCache=list||[]
   const sel=$('#admRuleConfigSelect'),val=$('#admRuleConfigValue'),meta=$('#admRuleCfgMeta')
   if(sel){
    sel.innerHTML='<option value="">请选择配置项</option>'+(admState.ruleCfgCache||[]).map(x=>'<option value="'+esc(x.configKey)+'">'+esc(x.configKey)+' · '+esc(x.description||x.category||'配置项')+'</option>').join('')
    sel.onchange=()=>{const item=(admState.ruleCfgCache||[]).find(x=>x.configKey===sel.value);if(val)val.value=item?(item.configValue??''):'';if(meta)meta.innerHTML=item?('<span class="admChip gray">'+icon('database')+esc(item.category||'通用')+'</span><span class="admChip gray">'+esc(item.valueType||'STRING')+'</span>'+(item.isPublic?'<span class="admChip green">公开</span>':'<span class="admChip gray">内部</span>')):''}
   }
  }else if(sub.op==='boardEdit'){
   const list=await api('forum/boards');admState.ruleBoardCache=list||[]
   const sel=$('#admRuleBoardSelect')
   if(sel){
    sel.innerHTML=admRuleSelectOptions(admState.ruleBoardCache||[],x=>x.name+' · /'+x.slug+(x.isArchived?' · 已归档':''))
    sel.onchange=()=>admRuleFillBoard(sel.value)
   }
  }
 }catch(e){
  if(sub.op==='wordDel'){const sel=$('#admRuleWordSelect');if(sel)sel.innerHTML='<option value="">词库读取失败</option>'}
  if(sub.op==='configEdit'){const sel=$('#admRuleConfigSelect');if(sel)sel.innerHTML='<option value="">配置读取失败</option>'}
  if(sub.op==='boardEdit'){const sel=$('#admRuleBoardSelect');if(sel)sel.innerHTML='<option value="">版块读取失败</option>'}
  const err=$('#admRuleErr');if(err)err.textContent=admRuleErrText(e,sub.t,sub.perm)
 }
}
function admRuleFillBoard(id){
 const form=$('#admRuleForm');if(!form)return
 const b=(admState.ruleBoardCache||[]).find(x=>String(x.id)===String(id))
 if(!b)return
 const set=(n,v)=>{const el=form.elements.namedItem(n);if(el)el.value=v??''}
 const chk=(n,v)=>{const el=form.elements.namedItem(n);if(el)el.checked=!!v}
 set('slug',b.slug);set('name',b.name);set('description',b.description||'');set('iconKey',b.iconKey||'')
 set('prefixes',Array.isArray(b.prefixes)?b.prefixes.join(','):(b.prefixes||''))
 set('minTrustLevel',b.minTrustLevel??0);set('defaultSlowModeSeconds',b.defaultSlowModeSeconds??0)
 chk('allowAnonymous',b.allowAnonymous);chk('allowPolls',b.allowPolls);chk('allowWiki',b.allowWiki);chk('allowSolved',b.allowSolved);chk('isArchived',b.isArchived)
}
async function admRuleLoadList(sub,body){
 body.innerHTML='<div class="admPanel admRulePanel '+admToneClass(sub.tone)+'">'+admRuleHeadHTML(sub)+'<div class="admRuleSkeleton">'+icon('refreshCw')+'正在读取列表…</div></div>'
 try{
  const data=await api(sub.api)
  if(!$('#admRuleBody')?.isConnected)return
  const list=Array.isArray(data)?data:(data&&Array.isArray(data.items)?data.items:(data&&Array.isArray(data.list)?data.list:[]))
  body.innerHTML=sub.key==='wordList'?admRuleWordListHTML(sub,list):admRuleConfigListHTML(sub,list)
  admBindFolds(body)
  if(sub.key==='configList')admRuleBindCfgFilter(list.length)
 }catch(e){
  if(body.isConnected)body.innerHTML='<div class="admPanel admRulePanel '+admToneClass(sub.tone)+'">'+admRuleHeadHTML(sub)+'<div class="admEmptyCard">'+icon('alert')+esc(admRuleErrText(e,sub.t,sub.perm))+'</div></div>'
 }
}
function admRuleWordListHTML(sub,list){
 let items=''
 if(!list.length){
  items='<div class="admRuleEmpty">'+icon('list')+'<b>敏感词库为空</b><small>还没有新增敏感词，可以在上方「新增敏感词」里添加。</small></div>'
 }else{
  items='<div class="admRuleList">'+list.map(x=>{
   const act=String(x.action||'').toUpperCase(),tone=act==='BLOCK'?'red':act==='REVIEW'?'purple':act==='WARN'?'yellow':act==='MASK'?'yellow':'gray'
   const actZh=ADM_RULE_FIELDS.wordAction[act]||act||'默认处理'
   const enabled=x.enabled!==false
   return '<article class="admRuleItem '+admToneClass(tone)+'">'
   +'<div class="admRuleItemHead"><span class="admRuleItemIcon">'+icon('list')+'</span><span class="admRuleItemName"><b>'+esc(x.word||'未命名词')+'</b><small>#'+esc(admShortId(x.id))+' · '+esc(x.category||'未分类')+'</small></span><span class="admToneBadge">'+icon(enabled?'shieldCheck':'ban')+esc(actZh)+'</span></div>'
   +'<div class="admMetaRow"><span>'+icon(enabled?'checkSmall':'ban')+(enabled?'已启用':'已停用')+'</span><span>'+icon('clock')+esc(admTime(x.createdAt))+'</span></div>'
   +'</article>'
  }).join('')+'</div>'
 }
 return '<div class="admPanel admRulePanel '+admToneClass(sub.tone)+'">'+admRuleHeadHTML(sub,'<span class="admRuleCount">'+icon('list')+'共 <b>'+list.length+'</b> 条</span>')
 +items+'</div>'
}
function admRuleConfigListHTML(sub,list){
 let items=''
 if(!list.length){
  items='<div class="admRuleEmpty">'+icon('settings')+'<b>暂无动态配置</b><small>后端没有返回任何配置项。</small></div>'
 }else{
  items='<div class="admRuleList admRuleCfgList" id="admRuleCfgList">'+list.map(x=>{
   const cat=String(x.category||'通用').toUpperCase(),catZh=ADM_RULE_FIELDS.cfgCat[cat]||cat
   const pub=x.isPublic===true
   const text=[x.configKey,x.description,x.category,x.configValue].filter(Boolean).join(' ').toLowerCase()
   return '<article class="admRuleItem '+admToneClass(pub?'green':'gray')+'" data-cfg-text="'+esc(text)+'">'
   +'<div class="admRuleItemHead"><span class="admRuleItemIcon">'+icon('settings')+'</span><span class="admRuleItemName"><b>'+esc(x.description||x.configKey||'配置项')+'</b><small>'+esc(x.configKey||'')+'</small></span><span class="admToneBadge">'+icon(pub?'eyeCheck':'lock')+esc(catZh)+'</span></div>'
   +'<div class="admRuleCfgValue"><div class="admFold" data-adm-fold><div class="admFoldBody">'+esc(String(x.configValue??'（空）'))+'</div><button type="button" class="admFoldBtn" data-adm-fold-btn hidden>展开</button></div></div>'
   +'<div class="admMetaRow"><span>'+icon('database')+esc(x.valueType||'STRING')+'</span><span>'+icon(pub?'eyeCheck':'lock')+(pub?'公开':'内部')+'</span><span>'+icon('clock')+'更新于 '+esc(admTime(x.updatedAt||x.createdAt))+'</span></div>'
   +'</article>'
  }).join('')+'</div>'
 }
 const head=admRuleHeadHTML(sub,'<span class="admRuleCount" id="admRuleCfgCount">'+icon('settings')+'共 <b>'+list.length+'</b> 项</span>')
 const search=list.length?'<div class="admRuleFilter"><span class="admUserSearchIcon">'+icon('search')+'</span><input id="admRuleCfgFilter" type="search" placeholder="筛选配置键、中文说明或分类，例如 mail / 邮件 / 限流" aria-label="筛选配置项"></div>':''
 return '<div class="admPanel admRulePanel '+admToneClass(sub.tone)+'">'+head+search+items+'</div>'
}
function admRuleBindCfgFilter(total){
 const input=$('#admRuleCfgFilter');if(!input)return
 const cards=()=>[...document.querySelectorAll('#admRuleCfgList .admRuleItem')]
 const apply=()=>{
  const q=input.value.trim().toLowerCase();let shown=0
  cards().forEach(el=>{const ok=!q||(el.dataset.cfgText||'').includes(q);el.hidden=!ok;if(ok)shown++})
  const c=$('#admRuleCfgCount');if(c)c.innerHTML=icon('settings')+'显示 <b>'+shown+'</b> / '+total+' 项'
  const empty=$('#admRuleCfgNoResult');if(empty)empty.hidden=shown>0
  if(!document.getElementById('admRuleCfgNoResult')){const box=$('#admRuleCfgList');if(box)box.insertAdjacentHTML('afterend','<div class="admRuleEmpty" id="admRuleCfgNoResult" hidden>'+icon('search')+'<b>没有匹配的配置项</b><small>换一个关键词试试。</small></div>')}
  const empty2=$('#admRuleCfgNoResult');if(empty2)empty2.hidden=shown>0
 }
 input.addEventListener('input',apply)
}
function admRuleLoadingHTML(text){return '<div class="admRuleSkeleton">'+icon('refreshCw')+esc(text||'正在处理…')+'</div>'}
function admRuleResultHTML(op,data){
 const d=data&&typeof data==='object'?data:{value:data}
 let title='操作已提交',sub='后端已返回成功。',ic='checkSmall',rows=''
 if(op==='invite'){
  title='邀请码已生成';sub='把邀请码发给受邀用户即可注册。';ic='key'
  rows='<div class="admRuleCode">'+esc(d.code||'—')+'</div><div class="admMetaRow"><span>'+icon('user')+'最大使用 '+esc(d.maxUses??'—')+' 次</span><span>'+icon('clock')+(d.expiresAt?'过期 '+esc(admTime(d.expiresAt)):'默认有效期')+'</span>'+(d.id?'<span>'+icon('ticket')+'#'+esc(admShortId(d.id))+'</span>':'')+'</div>'
 }else if(op==='announce'){
  title='公告已发布';sub=(d.title||'公告')+' 已写入公告队列。';ic='megaphone'
  rows='<div class="admMetaRow"><span>'+icon('megaphone')+esc(ADM_RULE_FIELDS.announcementCat[String(d.category||'').toUpperCase()]||d.category||'站点公告')+'</span><span>'+icon('eyeCheck')+(d.published?'已发布':'草稿')+'</span><span>'+icon('clock')+esc(admTime(d.createdAt))+'</span></div>'
 }else if(op==='guideline'){
  title='社区规范已发布';sub='版本 '+(d.version||'—')+' 已生效。';ic='book'
  rows='<div class="admMetaRow"><span>'+icon('book')+esc(d.title||'社区规范')+'</span><span>'+icon('clock')+esc(admTime(d.createdAt))+'</span></div>'
 }else if(op==='wordAdd'){
  title='敏感词已新增';sub='词库已更新并刷新缓存。';ic='plus'
  rows='<div class="admMetaRow"><span>'+icon('list')+esc(d.word||'')+'</span><span>'+icon('flag')+esc(ADM_RULE_FIELDS.wordAction[String(d.action||'').toUpperCase()]||d.action||'默认处理')+'</span><span>'+icon('clock')+esc(admTime(d.createdAt))+'</span></div>'
 }else if(op==='wordDel'){
  title='敏感词已删除';sub='目标词已从词库和缓存移除。';ic='xSmall'
 }else if(op==='configEdit'){
  title='配置项已更新';sub='新值已写入并清理缓存。';ic='settings'
  rows='<div class="admRuleCfgPreview"><div class="admFold" data-adm-fold><div class="admFoldBody">'+esc(String(d.configValue??'')||'（空值）')+'</div><button type="button" class="admFoldBtn" data-adm-fold-btn hidden>展开</button></div></div>'
 }else if(op==='boardNew'||op==='boardEdit'){
  title=op==='boardNew'?'版块已创建':'版块已修改';sub=(d.name||'版块')+(op==='boardEdit'&&d.isArchived?' 已归档':' 设置已生效。');ic='forum'
  rows='<div class="admMetaRow"><span>'+icon('forum')+esc(d.slug||'')+'</span><span>'+icon('shieldCheck')+'信任等级 ≥ '+esc(d.minTrustLevel??0)+'</span><span>'+icon('clock')+esc(admTime(d.updatedAt||d.createdAt))+'</span></div>'
 }
 return '<div class="admRuleResult '+admToneClass(op==='wordDel'?'red':'green')+'"><div class="admRuleResultHead"><span class="admRuleResultIcon">'+icon(ic)+'</span><div><b>'+esc(title)+'</b><small>'+esc(sub)+'</small></div></div>'+rows+'<div class="admRuleResultActions">'+btn('xadm:rule-reset',icon('refreshCw')+'继续操作','admAct gray')+'</div></div>'
}
document.addEventListener('submit',async e=>{
 const form=e.target?.closest?.('.admRuleForm');if(!form)return
 e.preventDefault();e.stopImmediatePropagation()
 if(form.busy)return
 const op=form.dataset.op,perm=form.dataset.perm,title=form.dataset.title||'规则操作'
 const err=$('#admRuleErr');if(err)err.textContent=''
 const fd=new FormData(form)
 const val=n=>String(fd.get(n)??'').trim()
 const on=n=>fd.get(n)==='on'
 const num=(n,d)=>{const v=val(n);if(v==='')return d;const x=Number(v);return Number.isFinite(x)?x:d}
 let path='',method='post',body=null
 try{
  if(op==='announce'){
   if(!val('title'))throw Error('请填写公告标题')
   body={title:val('title'),contentMarkdown:String(fd.get('contentMarkdown')??''),category:val('category')||'NOTICE',pinned:on('pinned'),requireAck:on('requireAck'),published:on('published')}
   path='/api/v1/admin/announcements'
  }else if(op==='guideline'){
   if(!val('version')||!val('title'))throw Error('请填写规范版本和标题')
   body={version:val('version'),title:val('title'),contentMarkdown:String(fd.get('contentMarkdown')??'')}
   path='/api/v1/admin/guidelines'
  }else if(op==='wordAdd'){
   if(!val('word')||!val('category'))throw Error('请填写敏感词和分类')
   body={word:val('word'),category:val('category'),action:val('action')||'BLOCK'}
   path='/api/v1/admin/sensitive-words'
  }else if(op==='wordDel'){
   const id=val('id');if(!id)throw Error('请选择要删除的敏感词');path='/api/v1/admin/sensitive-words/'+encodeURIComponent(id);method='delete'
  }else if(op==='configEdit'){
   const key=val('key');if(!key)throw Error('请选择配置项');if(String(fd.get('value')??'')==='')throw Error('请填写新的配置值')
   path='/api/v1/admin/configs/'+encodeURIComponent(key);method='put';body={value:String(fd.get('value')??'')}
  }else if(op==='invite'){
   body={maxUses:num('maxUses',1)}
   if(val('expiresAt')){const d=new Date(val('expiresAt'));if(isNaN(d.getTime()))throw Error('过期时间格式不正确');body.expiresAt=d.toISOString()}
   path='/api/v1/admin/invite-codes'
  }else if(op==='boardNew'){
   if(!val('slug')||!val('name'))throw Error('请填写版块标识和名称')
   body={slug:val('slug'),name:val('name'),description:String(fd.get('description')??''),iconKey:val('iconKey')||undefined,prefixes:val('prefixes')?val('prefixes').split(/[,，、\s]+/).filter(Boolean):[],minTrustLevel:num('minTrustLevel',0),allowAnonymous:on('allowAnonymous'),allowPolls:on('allowPolls'),allowWiki:on('allowWiki'),allowSolved:on('allowSolved'),defaultSlowModeSeconds:num('defaultSlowModeSeconds',0)}
   path='/api/v1/admin/forum/boards'
  }else if(op==='boardEdit'){
   const id=val('boardId');if(!id)throw Error('请选择要修改的版块')
   body={name:val('name')||undefined,description:String(fd.get('description')??''),prefixes:val('prefixes')?val('prefixes').split(/[,，、\s]+/).filter(Boolean):[],minTrustLevel:num('minTrustLevel',0),allowAnonymous:on('allowAnonymous'),allowPolls:on('allowPolls'),allowWiki:on('allowWiki'),allowSolved:on('allowSolved'),defaultSlowModeSeconds:num('defaultSlowModeSeconds',0),isArchived:on('isArchived')}
   path='/api/v1/admin/forum/boards/'+encodeURIComponent(id);method='put'
  }else throw Error('未知规则操作')
 }catch(ve){if(err)err.textContent=ve.message||String(ve);return}
 form.busy=true;const btnEl=form.querySelector('button[type=submit]');if(btnEl)btnEl.disabled=true
 const resultBox=$('#admRuleResult');if(resultBox)resultBox.innerHTML=admRuleLoadingHTML('正在提交，请稍候…')
 try{
  const data=await api(path,method,body||undefined)
  if(!form.isConnected)return
  form.hidden=true
  if(resultBox){resultBox.innerHTML=admRuleResultHTML(op,data);admBindFolds(resultBox)}
  notice(title+'成功',1)
 }catch(ex){
  form.busy=false;if(btnEl)btnEl.disabled=false
  if(resultBox)resultBox.innerHTML=''
  const msg=ex&&ex.status===403?admRuleErrText(ex,title,perm):((ex&&ex.message)||String(ex))
  if(err)err.textContent=msg
  if(ex&&ex.status===403)notice(msg)
 }
},true)
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-go^="xadm:rule-"]');if(!b)return
 const a=b.dataset.go.slice(5)
 if(a.startsWith('rule-sec-')){
  admState.ruleSec=a.slice(9);admState.ruleSub='';admRuleRenderChrome();admRuleRenderBody();window.scrollTo(0,0);return
 }
 if(a.startsWith('rule-sub-')){
  admState.ruleSub=a.slice(9);admRuleRenderChrome();admRuleRenderBody();return
 }
 if(a==='rule-reset'){
  admRuleRenderBody();return
 }
 if(a==='rule-reload'){
  admRuleRenderBody();return
 }
})
