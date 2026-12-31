/* 星绒社区 3007 · 管理台补充模块（17 个未接 admin 接口）
   规则页：内容与媒体 / 分类词典 / 敏感词批量导入与试跑
   用户页：徽章管理 / 匿名揭示 / 审计 JSONL 导出
   运维页：OIDC 客户端 / MQ 供应商 */
Object.assign(symbols,{
 trash:'<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/>',
 upload:'<path d="M12 16V4M7.5 8.5 12 4l4.5 4.5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
 tag:'<path d="M3.5 12.5V4h8.5l8.5 8.5-8 8-8.5-8Z"/><circle cx="8" cy="8.5" r="1.4"/>',
 leaf:'<path d="M20 4C11 4 4 8 4 15c0 3 2 5 5 5 7 0 11-7 11-16Z"/><path d="M4 20c3-6 7-9 12-11"/>'
})
Object.assign(admState,{
 extraConventions:null,extraHashCache:[],extraBadgeCache:[],extraSpeciesCache:[],extraAliasCache:[],extraPromptCache:[],
 extraExportText:'',extraBadgeFlash:null
})

/* ---------- 通用小工具 ---------- */
function admExtraRole(){return String(admState.role||'').toUpperCase()}
function admExtraIsAdmin(){return admExtraRole()==='ADMIN'}
function admExtraIsMod(){return admExtraRole()==='ADMIN'||admExtraRole()==='MODERATOR'}
function admExtraCan(perm){if(admExtraIsAdmin())return true;if(!perm)return admExtraIsMod();return typeof admRuleCan==='function'?admRuleCan(perm):false}
function admExtraTone(t){return typeof admToneClass==='function'?admToneClass(t||'gray'):('adm-tone-'+(t||'gray'))}
function admExtraDenyHTML(perm,action){
 if(typeof admRuleDenyHTML==='function')return admRuleDenyHTML(perm||'',action||'该操作');
 return '<div class="admPermDeny">'+icon('lock')+'<b>当前账号没有「'+esc(action||'该操作')+'」权限</b><small>需要权限：'+esc(perm||'管理员')+'，请联系管理员分配权限</small></div>'
}
function admExtraZh(msg){
 const m=String(msg||'')
 if(!m)return ''
 const exact={
  'OAuth2 client not found':'未找到这个 clientId 对应的 OIDC 客户端',
  'OAuth2 clientId already exists':'这个 clientId 已被注册，请换一个',
  'Invalid OAuth2 scope':'scope 格式不正确（仅小写字母、数字、点、下划线和短横线）',
  'Wildcard or blank redirect_uri is forbidden':'回调地址不能为空，也不能包含 * 通配符',
  'redirect_uri must have a host and must not contain userinfo':'回调地址必须包含主机名，且不能包含用户名或密码',
  'redirect_uri must not contain fragment':'回调地址不能包含锚点 #',
  'Forum topic not found':'未找到该话题',
  'Post not found':'未找到该回复',
  'Board not found':'未找到该版块',
  'Target topic not found':'未找到目标话题',
  'Target board not found':'未找到目标版块',
  'Copyright claim not found':'未找到该版权投诉',
  'Submission not found':'未找到该会展投稿',
  'Claim not found':'未找到该认领申请',
  'Convention not found':'未找到该会展',
  'Target convention not found':'未找到目标会展词条，请检查会展 ID',
  'Organizer claim not found':'未找到对应的认领申请',
  'Convention submissions are disabled':'会展投稿功能当前未启用',
  'Convention organizer claims are disabled':'主办方认领功能当前未启用',
  'Submission is already':'该投稿已处理，不能重复审核',
  'Organizer claim is already reviewed':'该认领申请已审核，不能重复处理',
  'Claim challenge code has expired':'认领挑战码已过期，请让用户重新获取',
  'Convention slug already exists':'该会展 slug 已被使用，请换一个',
  'Slug already exists':'该会展 slug 已被使用，请换一个',
  'Only pending claims can be submitted':'只有待提交的认领申请才能提交审核',
  'Only challenge-issued claims can be submitted':'只有已获取挑战码的认领申请才能提交审核',
  'Only pending claims can be submitted':'只有待提交的认领申请才能提交审核',
  'Counter-notice is only allowed after takedown is applied':'只有已下架的内容才能提交反通知',
  'Content can only be restored after a counter-notice':'只有在收到反通知后才能恢复内容',
  'Copyright takedown workflow is disabled':'版权投诉流程当前未启用',
  'Too many proof media items':'证明材料媒体最多 10 个',
  'Unsupported targetType':'不支持的被投诉内容类型'
 }
 if(exact[m])return exact[m]
 if(/^Malformed redirect_uri:/i.test(m))return '回调地址格式不正确：'+m.replace(/^Malformed redirect_uri:\s*/i,'')
 if(/^Non-localhost redirect_uri must use HTTPS:/i.test(m))return '非 localhost 的回调地址必须使用 HTTPS：'+m.replace(/^Non-localhost redirect_uri must use HTTPS:\s*/i,'')
 if(/^Unsupported redirect_uri scheme:/i.test(m))return '回调地址协议不支持：'+m.replace(/^Unsupported redirect_uri scheme:\s*/i,'')
 return m
}
function admExtraErr(e,action,perm){
 if(e&&(e.status===403||e.status===401))return ((typeof admRuleUserName==='function')?admRuleUserName():'当前账号')+' 没有「'+(action||'该操作')+'」权限'+(perm?'（'+perm+'）':'')+'，请联系管理员分配权限'
 return admExtraZh((e&&e.message)||String(e))
}
function admExtraErrHTML(e,action,perm){return '<div class="admRuleEmpty">'+icon('alert')+'<b>'+esc(admExtraErr(e,action,perm))+'</b><small>可以返回重试，或检查当前账号权限。</small></div>'}
function admExtraLoadingHTML(text){return '<div class="admRuleSkeleton">'+icon('refreshCw')+esc(text||'正在加载…')+'</div>'}
function admExtraPanel(sub,inner,extra){
 const head=(typeof admRuleHeadHTML==='function')?admRuleHeadHTML(sub,extra)
  :'<div class="admRulePanelHead '+admExtraTone(sub.tone)+'"><span class="admTypeIcon">'+icon(sub.ic||'info')+'</span><div class="admRulePanelTitle"><b>'+esc(sub.t||'')+'</b><small>'+esc(sub.desc||'')+'</small></div></div>'
 return '<div class="admPanel admRulePanel '+admExtraTone(sub.tone||'purple')+'">'+head+inner+'</div>'
}
function admExtraForm(sub,op,inner,label){
 return '<form class="admForm admExtraForm" data-extra-op="'+esc(op)+'" data-title="'+esc(sub?.t||label||'操作')+'" autocomplete="off">'+inner
  +'<div class="admFormErr admExtraErr" role="alert"></div><div class="admFormActions"><button type="submit" class="primary">'+icon(sub?.ic||'checkSmall')+'<span>'+esc(label||'提交')+'</span></button></div></form>'
}
function admExtraSuccess(title,desc,rows,ic,tone){
 return '<div class="admRuleResult '+admExtraTone(tone||'green')+'"><div class="admRuleResultHead"><span class="admRuleResultIcon">'+icon(ic||'checkSmall')+'</span><div><b>'+esc(title||'操作成功')+'</b><small>'+esc(desc||'')+'</small></div></div>'+(rows||'')+'</div>'
}
function admExtraMeta(items){
 const arr=(items||[]).filter(Boolean);if(!arr.length)return ''
 return '<div class="admMetaRow">'+arr.map(x=>'<span>'+icon(x[0]||'info')+esc(x[1]??'')+'</span>').join('')+'</div>'
}
function admExtraFold(label,text){
 const s=String(text??'').trim();if(!s)return ''
 return '<div class="admRuleCfgValue"><div class="admFold" data-adm-fold><div class="admFoldBody">'+esc(s)+'</div><button type="button" class="admFoldBtn" data-adm-fold-btn hidden>展开</button></div></div>'
}
function admExtraChipList(list,tone){
 const arr=Array.isArray(list)?list:[]
 if(!arr.length)return '<span class="admMuted">无</span>'
 return '<div class="admExtraChips">'+arr.map(x=>'<span class="admChip '+(tone||'gray')+'">'+esc(String(x))+'</span>').join('')+'</div>'
}
function admExtraToIso(v,label){
 const d=new Date(String(v));if(isNaN(d.getTime()))throw Error((label||'时间')+'格式不正确');return d.toISOString()
}
function admExtraSplitLines(v){return String(v??'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean)}
function admExtraSplitList(v){return String(v??'').split(/[,，、\s]+/).map(x=>x.trim()).filter(Boolean)}
function admExtraNumOrStr(v){const s=String(v??'').trim();return s}
async function admExtraDo(form,fn){
 if(form.dataset.busy==='1')return
 form.dataset.busy='1';const sb=form.querySelector('button[type="submit"]');if(sb)sb.disabled=true
 try{await fn()}finally{form.dataset.busy='';if(sb)sb.disabled=false}
}

/* ---------- 规则页接入：内容与媒体 / 分类词典 / 敏感词扩展 ---------- */
ADM_RULES.push(
 {key:'content',t:'内容与媒体',ic:'image',tone:'purple',subs:[
  {key:'xConv',t:'兽展日程',ic:'calendar',tone:'green',kind:'extra',perm:'convention:review',desc:'为指定兽展添加日程，并查看该兽展已有日程。'},
  {key:'xMediaHash',t:'媒体黑名单',ic:'shield',tone:'red',kind:'extra',perm:'moderation:review',desc:'维护 16 位感知哈希（dHash）黑名单，命中图片会被拦截。'},
  {key:'xMediaSim',t:'相似图查找',ic:'search',tone:'purple',kind:'extra',perm:'moderation:review',desc:'按 dHash 与汉明距离查找站内相似图片。'},
  {key:'xPrompt',t:'创作企划',ic:'sparkles',tone:'yellow',kind:'extra',perm:'config:read',desc:'创建非商业主题创作企划，并查看已发布企划。'}
 ]},
 {key:'taxonomy',t:'分类词典',ic:'tag',tone:'green',subs:[
  {key:'xSpecies',t:'物种分类',ic:'leaf',tone:'green',kind:'extra',perm:'taxonomy:manage',desc:'查看物种分类树，并新增物种节点。'},
  {key:'xTagAlias',t:'标签别名',ic:'tag',tone:'yellow',kind:'extra',perm:'taxonomy:manage',desc:'维护标签别名到标准标签的映射，同一别名会覆盖更新。'}
 ]},
 {key:'gov',t:'治理与合规',ic:'scale',tone:'purple',pcOnly:true,subs:[
  {key:'recentAudit',t:'最近审计',ic:'list',tone:'gray',kind:'extra',perm:'config:write',pcOnly:true,desc:'查看最近的管理操作审计记录（GET /admin/audit）。'},
  {key:'forumMod',t:'论坛版主',ic:'shield',tone:'green',kind:'extra',perm:'forum:admin',pcOnly:true,desc:'为版块添加或移除版主（POST / DELETE 版主接口）。'},
  {key:'legalPublish',t:'法务文本发布',ic:'book',tone:'green',kind:'extra',perm:'config:write',pcOnly:true,desc:'发布新的法务/合规文本版本，可要求用户重新同意。'},
  {key:'minorMark',t:'未成年人标记',ic:'user',tone:'yellow',kind:'extra',perm:'moderation:review',pcOnly:true,desc:'管理员/版主手动把账号标记为未成年人已验证。'},
  {key:'growthLevel',t:'成长等级',ic:'trophy',tone:'purple',kind:'extra',perm:'config:write',pcOnly:true,desc:'动态配置成长等级门槛、称号、徽章与权益，或删除等级。'},
  {key:'creatorVerify',t:'创作者认证',ic:'eyeCheck',tone:'green',kind:'extra',perm:'moderation:review',pcOnly:true,desc:'查看待审核创作者认证，执行通过、驳回或撤销。'}
 ]}
)
/* 论坛裁决 / 版权投诉 / 会展管理：手机与 PC 管理台共用（不设 pcOnly） */
ADM_RULES.push(
 {key:'forumGovern',t:'论坛裁决',ic:'forum',tone:'green',subs:[
  {key:'xForumTopicState',t:'话题状态与采纳',ic:'shield',tone:'green',kind:'extra',desc:'置顶、精华、锁定、下沉、慢速模式、百科帖与采纳最佳答案。'},
  {key:'xForumTopicMove',t:'移动 / 合并 / 拆分',ic:'workflow',tone:'purple',kind:'extra',desc:'移动话题到新版块、合并到目标话题，或把指定楼层拆成新话题。'}
 ]},
 {key:'copyrightAdmin',t:'版权投诉',ic:'scale',tone:'red',subs:[
  {key:'xCopyrightClaims',t:'投诉与反通知处理',ic:'scale',tone:'red',kind:'extra',desc:'查看版权投诉队列，审核通过（下架）或驳回，并处理反通知恢复内容。'}
 ]},
 {key:'conventionAdmin',t:'会展管理',ic:'calendar',tone:'green',subs:[
  {key:'xConvCreate',t:'创建会展',ic:'calendar',tone:'green',kind:'extra',desc:'由管理员或版主创建纯信息会展词条（无需票务字段）。'},
  {key:'xConvCommunity',t:'投稿与认领审核',ic:'eyeCheck',tone:'purple',kind:'extra',desc:'查看用户提交的会展投稿/纠错并审核，以及审核主办方认领申请。'}
 ]}
)
const admExtraWordsMod=ADM_RULES.find(m=>m.key==='words')
if(admExtraWordsMod){
 admExtraWordsMod.subs.push(
  {key:'xWordImport',t:'批量导入',ic:'upload',tone:'yellow',kind:'extra',perm:'config:write',desc:'每行一个敏感词，一次最多 500 个，可指定处理动作。'},
  {key:'xWordDry',t:'试跑检测',ic:'play',tone:'purple',kind:'extra',perm:'config:write',desc:'用一段样例文本试跑当前启用的敏感词规则。'}
 )
}
const _admRuleRenderBody=admRuleRenderBody
admRuleRenderBody=async function(){
 const ctx=admRuleResolve()
 if(ctx.sub&&ctx.sub.kind==='extra')return admExtraRuleRender(ctx.sub)
 return _admRuleRenderBody()
}
async function admExtraRuleRender(sub){
 const body=$('#admRuleBody');if(!body)return
 if(sub.key==='xWordImport'){body.innerHTML=admExtraPanel(sub,admExtraWordImportInner(sub)+'<div id="admExtraWordImportResult"></div>');return}
 if(sub.key==='xWordDry'){body.innerHTML=admExtraPanel(sub,admExtraWordDryInner(sub)+'<div id="admExtraWordDryResult"></div>');return}
 if(sub.key==='xMediaSim'){body.innerHTML=admExtraPanel(sub,admExtraMediaSimInner(sub));return}
 if(sub.key==='xConv')return admExtraRenderConv(sub,body)
 if(sub.key==='xMediaHash')return admExtraRenderMediaHash(sub,body)
 if(sub.key==='xPrompt')return admExtraRenderPrompt(sub,body)
 if(sub.key==='xSpecies')return admExtraRenderSpecies(sub,body)
 if(sub.key==='xTagAlias')return admExtraRenderTagAlias(sub,body)
 if(sub.key==='recentAudit')return admExtraRenderRecentAudit(sub,body)
 if(sub.key==='forumMod')return admExtraRenderForumMod(sub,body)
 if(sub.key==='legalPublish')return admExtraRenderLegalPublish(sub,body)
 if(sub.key==='minorMark')return admExtraRenderMinorMark(sub,body)
 if(sub.key==='growthLevel')return admExtraRenderGrowthLevel(sub,body)
 if(sub.key==='creatorVerify')return admExtraRenderCreatorVerify(sub,body)
 if(sub.key==='xForumTopicState')return admExtraRenderForumTopicState(sub,body)
 if(sub.key==='xForumTopicMove')return admExtraRenderForumTopicMove(sub,body)
 if(sub.key==='xCopyrightClaims')return admExtraRenderCopyrightClaims(sub,body)
 if(sub.key==='xConvCreate')return admExtraRenderConvCreate(sub,body)
 if(sub.key==='xConvCommunity')return admExtraRenderConvCommunity(sub,body)
 body.innerHTML=admExtraPanel(sub,admExtraDenyHTML('',sub.t))
}

/* ---------- 敏感词：批量导入 / 试跑 ---------- */
function admExtraWordImportInner(sub){
 return admExtraForm(sub,'wordImport',
  '<label>敏感词列表 <em>*</em><textarea name="words" rows="8" required placeholder="每行一个敏感词，最多 500 个，单个不超过 100 个字符"></textarea></label>'
  +'<div class="admFormRow"><label>处理动作<select name="action"><option value="REVIEW">送审核（REVIEW）</option><option value="BLOCK">直接拦截（BLOCK）</option></select></label></div>'
  +'<p class="admFormHint">'+icon('upload')+'导入的词会写入「IMPORTED」分类并立即刷新缓存；重复词会按小写去重跳过。</p>',
  '批量导入敏感词')
}
function admExtraWordDryInner(sub){
 return admExtraForm(sub,'wordDry',
  '<label>样例文本 <em>*</em><textarea name="text" rows="7" maxlength="10000" required placeholder="粘贴要检测的文本，例如一段疑似广告或违规内容"></textarea></label>'
  +'<p class="admFormHint">'+icon('play')+'只做检测，不会写入数据；会返回命中词和本次检查的启用规则数量。</p>',
  '开始试跑检测')
}

/* ---------- 兽展日程 ---------- */
async function admExtraRenderConv(sub,body){
 body.innerHTML=admExtraPanel(sub,admExtraLoadingHTML('正在读取兽展列表…'))
 let list
 try{list=await api('/api/v1/conventions')}catch(e){if(body.isConnected&&admState.ruleSub==='xConv')body.innerHTML=admExtraPanel(sub,admExtraErrHTML(e,sub.t,sub.perm));return}
 if(!body.isConnected||admState.ruleSub!=='xConv')return
 list=Array.isArray(list)?list:(list?.items||[])
 admState.extraConventions=list
 const sorted=list.slice().sort((a,b)=>String(b.startDate||'').localeCompare(String(a.startDate||'')))
 const opts=sorted.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name||('兽展 #'+c.id))+' · '+esc(c.city||'未知城市')+' · '+esc(c.startDate||'—')+(c.endDate?' ~ '+esc(c.endDate):'')+'</option>').join('')
 const form=admExtraForm(sub,'convCreate',
  '<label>兽展 <em>*</em><input name="conventionId" id="admExtraConvSelect" list="admExtraConvList" required inputmode="numeric" pattern="[0-9]+" placeholder="选择兽展，或直接输入兽展 ID"></label>'
  +'<datalist id="admExtraConvList">'+opts+'</datalist>'
  +(sorted.length?'':'<p class="admFormHint">'+icon('info')+'当前接口没有返回兽展列表，可直接输入兽展 ID（纯数字）。</p>')
  +'<div class="admFormRow"><label>日程标题 <em>*</em><input name="title" required maxlength="200" placeholder="例如 开场舞台活动"></label><label>舞台 / 位置<input name="stageLocation" maxlength="200" placeholder="例如 主舞台 / 3F 展厅"></label></div>'
  +'<label>日程说明<textarea name="description" rows="3" maxlength="4000" placeholder="选填，活动流程、注意事项等"></textarea></label>'
  +'<div class="admFormRow"><label>开始时间 <em>*</em><input name="startAt" type="datetime-local" required></label><label>结束时间（选填）<input name="endAt" type="datetime-local"></label></div>'
  +'<p class="admFormHint">'+icon('info')+'时间按本地时区填写，提交时会转换为标准时间；结束时间不能早于开始时间。</p>',
  '添加兽展日程')
 body.innerHTML=admExtraPanel(sub,form+'<div id="admExtraConvResult"></div><div id="admExtraConvExisting" class="admExtraSubBox"><div class="admRuleEmpty">'+icon('calendar')+'<b>先选择一个兽展</b><small>选择后会在这里显示该兽展已有的日程。</small></div></div>')
 const sel=$('#admExtraConvSelect')
 if(sel){
  const onId=()=>{const v=sel.value.trim();if(/^\d+$/.test(v))admExtraLoadConvSchedules(v)}
  sel.addEventListener('change',onId)
 }
}
async function admExtraLoadConvSchedules(convId){
 const box=$('#admExtraConvExisting');if(!box)return
 if(!convId){box.innerHTML='<div class="admRuleEmpty">'+icon('calendar')+'<b>先选择一个兽展</b><small>选择后会在这里显示该兽展已有的日程。</small></div>';return}
 box.innerHTML=admExtraLoadingHTML('正在读取该兽展的日程…')
 try{
  const list=await api('/api/v1/conventions/'+encodeURIComponent(convId)+'/schedules')
  if(!box.isConnected)return
  box.innerHTML=admExtraSchedulesHTML(Array.isArray(list)?list:[])
  admBindFolds(box)
 }catch(e){if(box.isConnected)box.innerHTML='<div class="admRuleEmpty">'+icon('alert')+'<b>'+esc(admExtraErr(e,'读取兽展日程','convention:review'))+'</b></div>'}
}
function admExtraSchedulesHTML(list){
 if(!list.length)return '<div class="admRuleEmpty">'+icon('calendar')+'<b>这个兽展还没有日程</b><small>填写上方表单添加第一条日程。</small></div>'
 return '<div class="admRuleList">'+list.map(s=>{
  const time=(s.startAt?admTime(s.startAt):'—')+(s.endAt?' ~ '+admTime(s.endAt):'')
  return '<article class="admRuleItem adm-tone-green"><div class="admRuleItemHead"><span class="admRuleItemIcon">'+icon('calendar')+'</span><span class="admRuleItemName"><b>'+esc(s.title||'未命名日程')+'</b><small>'+esc(s.stageLocation||'未填写位置')+' · #'+esc(admShortId(s.id))+'</small></span></div>'
   +admExtraMeta([['clock',time],s.createdAt?['plus','创建于 '+admTime(s.createdAt)]:null])
   +admExtraFold('日程说明',s.description)+'</article>'
 }).join('')+'</div>'
}

/* ---------- 媒体安全：黑名单 / 相似图 ---------- */
async function admExtraRenderMediaHash(sub,body){
 body.innerHTML=admExtraPanel(sub,admExtraLoadingHTML('正在读取媒体黑名单…'))
 let list
 try{list=await api('admin/media-hashes/blocked')}catch(e){if(body.isConnected&&admState.ruleSub==='xMediaHash')body.innerHTML=admExtraPanel(sub,admExtraErrHTML(e,sub.t,sub.perm));return}
 if(!body.isConnected||admState.ruleSub!=='xMediaHash')return
 admState.extraHashCache=Array.isArray(list)?list:[]
 const form=admExtraForm(sub,'mediaHashAdd',
  '<div class="admFormRow"><label>感知哈希 dHash <em>*</em><input name="dhash" required pattern="[0-9a-fA-F]{16}" maxlength="16" placeholder="16 位十六进制 dHash"></label><label>拦截原因<input name="reason" maxlength="500" placeholder="选填，记录加入黑名单的原因"></label></div>'
  +'<p class="admFormHint">'+icon('shield')+'必须是 16 位十六进制字符串；上传图片的 dHash 命中黑名单时会被后端拦截。</p>',
  '加入黑名单')
 body.innerHTML=admExtraPanel(sub,form+'<div id="admExtraHashResult"></div><div id="admExtraHashList"></div>')
 admExtraPaintHashList()
}
function admExtraPaintHashList(){
 const box=$('#admExtraHashList');if(!box)return
 box.innerHTML=admExtraHashListHTML(admState.extraHashCache||[]);admBindFolds(box)
}
function admExtraHashListHTML(list){
 if(!list.length)return '<div class="admRuleEmpty">'+icon('shield')+'<b>黑名单为空</b><small>还没有被拦截的媒体 dHash。</small></div>'
 return '<div class="admRuleList">'+list.map(h=>'<article class="admRuleItem adm-tone-red">'
  +'<div class="admRuleItemHead"><span class="admRuleItemIcon">'+icon('shield')+'</span><span class="admRuleItemName"><b class="admExtraMono">'+esc(h.dhash||'—')+'</b><small>规则 #'+esc(admShortId(h.id))+'</small></span><span class="admToneBadge">'+icon('shield')+'已拦截</span></div>'
  +admExtraMeta([['info',h.reason||'未填写原因'],['clock',admTime(h.createdAt)],h.createdBy?['user','添加人 #'+admShortId(h.createdBy)]:null])
  +'<div class="admRuleResultActions"><button type="button" class="admAct red" data-extra-act="delHash" data-id="'+esc(h.id)+'">'+icon('trash')+'移除黑名单</button></div></article>').join('')+'</div>'
}
async function admExtraReloadHashList(){
 const list=await api('admin/media-hashes/blocked')
 admState.extraHashCache=Array.isArray(list)?list:[]
 admExtraPaintHashList()
}
function admExtraMediaSimInner(sub){
 return admExtraForm(sub,'mediaSim',
  '<div class="admFormRow"><label>感知哈希 dHash <em>*</em><input name="dhash" required pattern="[0-9a-fA-F]{16}" maxlength="16" placeholder="16 位十六进制 dHash"></label><label>最大汉明距离<input name="maxDistance" type="number" min="0" max="64" value="8" required></label></div>'
  +'<p class="admFormHint">'+icon('search')+'距离越小越相似（0–64），默认 8。结果会列出阈值内匹配到的已上传图片。</p>',
  '查找相似图片')
 +'<div id="admExtraSimResult"></div>'
}
function admExtraSimResultHTML(list,dist,dhash){
 if(!list.length)return '<div class="admRuleEmpty">'+icon('image')+'<b>没有找到相似图片</b><small>阈值 ≤ '+esc(dist)+'，可以适当调大最大汉明距离再试。</small></div>'
 return '<div class="admRuleCount">'+icon('image')+'匹配 <b>'+list.length+'</b> 张 · 阈值 ≤ '+esc(dist)+'</div>'
  +'<div class="admRuleList admExtraTopGap">'+list.map(x=>{
   const tone=String(x.moderationStatus||'').toUpperCase()==='APPROVED'?'green':String(x.moderationStatus||'').toUpperCase()==='REJECTED'?'red':'yellow'
   const dims=(x.width&&x.height)?(x.width+' × '+x.height):'尺寸未知'
   return '<article class="admRuleItem '+admExtraTone(tone)+'"><div class="admRuleItemHead"><span class="admRuleItemIcon">'+icon('image')+'</span><span class="admRuleItemName"><b>媒体 #'+esc(admShortId(x.id))+'</b><small class="admExtraMono">'+esc(x.dhash||'')+'</small></span><span class="admToneBadge">'+icon('shield')+esc(x.moderationStatus||'未知状态')+'</span></div>'
    +admExtraMeta([['user','上传者 #'+admShortId(x.ownerUserId)],['image',dims],['hash',x.mimeType||'类型未知'],['clock',admTime(x.createdAt)]])
    +'</article>'
  }).join('')+'</div>'
}

/* ---------- 创作企划 ---------- */
async function admExtraRenderPrompt(sub,body){
 if(!admExtraIsMod()){body.innerHTML=admExtraPanel(sub,admExtraDenyHTML('',sub.t));return}
 body.innerHTML=admExtraPanel(sub,admExtraLoadingHTML('正在读取创作企划…'))
 let list=[];try{list=await api('/api/v1/prompts')}catch(e){list=[]}
 if(!body.isConnected||admState.ruleSub!=='xPrompt')return
 admState.extraPromptCache=Array.isArray(list)?list:[]
 const form=admExtraForm(sub,'promptCreate',
  '<div class="admFormRow"><label>企划标识 slug <em>*</em><input name="slug" required pattern="[a-z0-9][a-z0-9-]{1,62}" maxlength="63" placeholder="小写字母/数字/短横线，例如 summer-art-2027"></label><label>企划标题 <em>*</em><input name="title" required maxlength="200" placeholder="例如 夏日主题创作企划"></label></div>'
  +'<div class="admFormRow"><label>主题标签 tag <em>*</em><input name="tag" required maxlength="32" placeholder="例如 summer2027（不带 #）"></label><label>发布状态<select name="status"><option value="PUBLISHED">立即发布（PUBLISHED）</option><option value="DRAFT">草稿（DRAFT）</option><option value="ARCHIVED">归档（ARCHIVED）</option></select></label></div>'
  +'<label>企划说明（Markdown）<textarea name="descriptionMarkdown" rows="5" placeholder="介绍企划主题、参与方式与时间安排"></textarea></label>'
  +'<div class="admFormRow"><label>封面媒体 ID（选填）<input name="coverMediaId" inputmode="numeric" pattern="[0-9]*" placeholder="必须是当前账号拥有的媒体ID"></label><label>开始时间（选填）<input name="startAt" type="datetime-local"></label><label>结束时间（选填）<input name="endAt" type="datetime-local"></label></div>'
  +'<p class="admFormHint">'+icon('info')+'封面媒体会校验归属当前账号；结束时间必须晚于开始时间；标签会转为小写。</p>',
  '创建创作企划')
 body.innerHTML=admExtraPanel(sub,form+'<div id="admExtraPromptResult"></div>')
  +admExtraPanel({t:'已发布的创作企划',ic:'sparkles',tone:'yellow',desc:'来自 GET /api/v1/prompts，仅显示状态为 PUBLISHED 的企划。'},'<div class="admExtraPromptList">'+admExtraPromptListHTML(admState.extraPromptCache)+'</div>')
}
function admExtraPromptListHTML(list){
 if(!list.length)return '<div class="admRuleEmpty">'+icon('sparkles')+'<b>暂无已发布的创作企划</b><small>可在上方创建企划并选择立即发布。</small></div>'
 return '<div class="admRuleList">'+list.map(p=>'<article class="admRuleItem adm-tone-yellow"><div class="admRuleItemHead"><span class="admRuleItemIcon">'+icon('sparkles')+'</span><span class="admRuleItemName"><b>'+esc(p.title||p.slug||'未命名企划')+'</b><small>'+esc(p.slug||'')+' · #'+esc(admShortId(p.id))+'</small></span><span class="admToneBadge">'+icon('tag')+'#'+esc(p.tag||'')+'</span></div>'
  +admExtraMeta([['clock',(p.startAt?admTime(p.startAt):'未设开始')+(p.endAt?' ~ '+admTime(p.endAt):'')],p.createdAt?['plus','创建于 '+admTime(p.createdAt)]:null])
  +admExtraFold('企划说明',p.descriptionMarkdown)+'</article>').join('')+'</div>'
}
async function admExtraReloadPromptList(){
 try{
  const list=await api('/api/v1/prompts');admState.extraPromptCache=Array.isArray(list)?list:[]
  const panels=document.querySelectorAll('.admExtraPromptList');if(panels.length)panels.forEach(p=>{p.innerHTML=admExtraPromptListHTML(admState.extraPromptCache);admBindFolds(p)})
 }catch(e){}
}

/* ---------- 分类词典：物种 / 标签别名 ---------- */
async function admExtraRenderSpecies(sub,body){
 body.innerHTML=admExtraPanel(sub,admExtraLoadingHTML('正在读取物种分类…'))
 let list
 try{list=await api('/api/v1/taxonomy/species')}catch(e){if(body.isConnected&&admState.ruleSub==='xSpecies')body.innerHTML=admExtraPanel(sub,admExtraErrHTML(e,sub.t,sub.perm));return}
 if(!body.isConnected||admState.ruleSub!=='xSpecies')return
 admState.extraSpeciesCache=Array.isArray(list)?list:[]
 const form=admExtraForm(sub,'speciesCreate',
  '<div class="admFormRow"><label>物种标识 slug <em>*</em><input name="slug" required pattern="[a-zA-Z0-9_-]{2,80}" maxlength="80" placeholder="2–80 位字母/数字/下划线/短横线，例如 red_fox"></label><label>物种名称 <em>*</em><input name="name" required maxlength="80" placeholder="例如 赤狐"></label></div>'
  +'<label>上级分类（选填）<select name="parentId" id="admExtraSpeciesParent"><option value="">无（顶级节点）</option>'+admExtraSpeciesOptions()+'</select></label>'
  +'<label>别名（选填，逗号分隔，最多 20 个）<input name="aliases" maxlength="1000" placeholder="例如 red fox, vulpes vulpes"></label>'
  +'<label>说明（选填）<textarea name="description" rows="3" maxlength="2000" placeholder="一句话说明该物种分类"></textarea></label>',
  '新增物种节点')
 body.innerHTML=admExtraPanel(sub,form+'<div id="admExtraSpeciesResult"></div><div id="admExtraSpeciesList"></div>')
 admExtraPaintSpeciesList()
}
function admExtraSpeciesOptions(){
 return (admState.extraSpeciesCache||[]).map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name||x.slug||'未命名')+'（'+esc(x.slug||'')+'）</option>').join('')
}
function admExtraPaintSpeciesList(){
 const box=$('#admExtraSpeciesList');if(!box)return
 box.innerHTML=admExtraSpeciesListHTML(admState.extraSpeciesCache||[]);admBindFolds(box)
}
function admExtraSpeciesListHTML(list){
 if(!list.length)return '<div class="admRuleEmpty">'+icon('leaf')+'<b>还没有物种分类</b><small>填写上方表单新增第一个物种节点。</small></div>'
 const byId={};list.forEach(x=>byId[String(x.id)]=x)
 return '<div class="admRuleList">'+list.map(x=>{
  const parent=x.parentId?byId[String(x.parentId)]:null
  const aliases=Array.isArray(x.aliases)?x.aliases:[]
  return '<article class="admRuleItem adm-tone-green"><div class="admRuleItemHead"><span class="admRuleItemIcon">'+icon('leaf')+'</span><span class="admRuleItemName"><b>'+esc(x.name||'未命名物种')+'</b><small>'+esc(x.slug||'')+' · #'+esc(admShortId(x.id))+'</small></span>'+(parent?'<span class="admToneBadge">'+icon('leaf')+'上级 '+esc(parent.name||parent.slug)+'</span>':'<span class="admToneBadge">'+icon('leaf')+'顶级节点</span>')+'</div>'
   +(aliases.length?'<div class="admMetaRow"><span>'+icon('tag')+'别名</span></div>'+admExtraChipList(aliases,'gray'):'')
   +admExtraMeta([['clock',admTime(x.createdAt)]])
   +admExtraFold('说明',x.description)+'</article>'
 }).join('')+'</div>'
}
async function admExtraRefreshSpecies(){
 const list=await api('/api/v1/taxonomy/species');admState.extraSpeciesCache=Array.isArray(list)?list:[]
 const sel=$('#admExtraSpeciesParent')
 if(sel){const cur=sel.value;sel.innerHTML='<option value="">无（顶级节点）</option>'+admExtraSpeciesOptions();if(cur&&[...sel.options].some(o=>o.value===cur))sel.value=cur}
 admExtraPaintSpeciesList()
}
async function admExtraRenderTagAlias(sub,body){
 body.innerHTML=admExtraPanel(sub,admExtraLoadingHTML('正在读取标签别名…'))
 let list
 try{list=await api('/api/v1/taxonomy/tag-aliases')}catch(e){if(body.isConnected&&admState.ruleSub==='xTagAlias')body.innerHTML=admExtraPanel(sub,admExtraErrHTML(e,sub.t,sub.perm));return}
 if(!body.isConnected||admState.ruleSub!=='xTagAlias')return
 admState.extraAliasCache=Array.isArray(list)?list:[]
 const form=admExtraForm(sub,'tagAlias',
  '<div class="admFormRow"><label>别名 alias <em>*</em><input name="alias" required maxlength="64" placeholder="例如 fursuit"></label><label>标准标签 canonicalTag <em>*</em><input name="canonicalTag" required maxlength="64" placeholder="例如 fursuiting"></label></div>'
  +'<p class="admFormHint">'+icon('info')+'同一 alias 已存在时会更新为新的 canonicalTag。</p>',
  '保存标签别名')
 body.innerHTML=admExtraPanel(sub,form+'<div id="admExtraTagAliasResult"></div><div id="admExtraTagAliasList"></div>')
 admExtraPaintTagAliasList()
}
function admExtraPaintTagAliasList(){
 const box=$('#admExtraTagAliasList');if(!box)return
 box.innerHTML=admExtraTagAliasListHTML(admState.extraAliasCache||[]);admBindFolds(box)
}
function admExtraTagAliasListHTML(list){
 if(!list.length)return '<div class="admRuleEmpty">'+icon('tag')+'<b>暂无标签别名</b><small>填写上方表单保存第一条映射。</small></div>'
 return '<div class="admRuleList">'+list.map(x=>'<article class="admRuleItem adm-tone-yellow"><div class="admRuleItemHead"><span class="admRuleItemIcon">'+icon('tag')+'</span><span class="admRuleItemName"><b>'+esc(x.alias||'—')+' → '+esc(x.canonicalTag||'—')+'</b><small>#'+esc(admShortId(x.id))+'</small></span></div>'+admExtraMeta([['clock',admTime(x.createdAt)]])+'</article>').join('')+'</div>'
}
async function admExtraRefreshTagAliases(){
 const list=await api('/api/v1/taxonomy/tag-aliases');admState.extraAliasCache=Array.isArray(list)?list:[]
 admExtraPaintTagAliasList()
}

/* ---------- 用户页：徽章管理 / 匿名揭示 / 审计导出 ---------- */
ADM_USER_TABS.push({k:'badges',t:'徽章管理',ic:'trophy'},{k:'reveal',t:'匿名揭示',ic:'eyeOff'})
const _admUserTabAllowed=admUserTabAllowed
admUserTabAllowed=function(k){
 if(k==='badges'||k==='reveal')return admExtraIsMod()
 return _admUserTabAllowed(k)
}
const _admUserRenderTab=admUserRenderTab
admUserRenderTab=function(){
 if(admState.userTab==='badges'||admState.userTab==='reveal'){
  const body=$('#admUserBody');if(!body||!body.isConnected)return
  const tabs=ADM_USER_TABS.filter(t=>admUserTabAllowed(t.k))
  if(!tabs.length){body.innerHTML='<div class="admPanel">'+admExtraDenyHTML('moderation:review','用户治理')+'</div>';return}
  if(!tabs.some(t=>t.k===admState.userTab))admState.userTab=tabs[0].k
  const tabsEl=$('#admUserTabs')
  if(tabsEl)tabsEl.innerHTML=tabs.map(t=>btn('xadm:ut-'+t.k,icon(t.ic)+'<span>'+esc(t.t)+'</span>','admUserTab'+(t.k===admState.userTab?' on':''))).join('')
  if(admState.userTab==='badges'){body.innerHTML='<div id="admExtraUserBody"></div>';admExtraRenderBadges()}
  else{body.innerHTML='<div id="admExtraUserBody"></div>';admExtraRenderReveal()}
  return
 }
 return _admUserRenderTab()
}
async function admExtraRenderBadges(){
 const body=$('#admExtraUserBody');if(!body||!body.isConnected)return
 if(!admExtraIsMod()){body.innerHTML=admExtraPanel({t:'徽章管理',ic:'trophy',tone:'yellow'},admExtraDenyHTML('badge:grant','徽章管理'));return}
 body.innerHTML=admExtraPanel({t:'徽章管理',ic:'trophy',tone:'yellow',desc:'新建社区徽章、给用户授予徽章，并查看徽章列表。'},admExtraLoadingHTML('正在读取徽章列表…'))
 let badges=[]
 try{badges=await api('/api/v1/badges')}catch(e){badges=[]}
 if(!body.isConnected||admState.userTab!=='badges')return
 admState.extraBadgeCache=Array.isArray(badges)?badges:[]
 const uid=admState.userSelected?String(admState.userSelected):''
 let userBadges=null,ubErr=null
 if(uid){try{userBadges=await api('/api/v1/users/'+encodeURIComponent(uid)+'/badges')}catch(e){ubErr=e}}
 if(!body.isConnected||admState.userTab!=='badges')return
 const list=admState.extraBadgeCache||[]
 const opts=list.map(b=>'<option value="'+esc(b.id)+'">'+esc(b.name||'未命名徽章')+'（'+esc(b.code||'')+'）</option>').join('')
 const grantForm=admExtraForm({t:'授予徽章',ic:'trophy',tone:'green'},'badgeGrant',
  '<div class="admFormRow"><label>用户 ID <em>*</em><input name="userId" required inputmode="numeric" pattern="[0-9]+" value="'+esc(uid)+'" placeholder="输入用户ID"></label><label>选择徽章 <em>*</em><select name="badgeId" required>'+(list.length?'<option value="">请选择徽章</option>'+opts:'<option value="">暂无徽章，请先新建</option>')+'</select></label></div>'
  +'<label>授予理由<input name="reason" maxlength="500" placeholder="选填，记录授予原因"></label>'
  +'<p class="admFormHint">'+icon('info')+'当前目标用户：'+(uid?('#'+esc(uid)):'未选择')+'；授予后用户徽章列表会立即更新。</p>',
  '授予徽章')
 let createInner=''
 if(admExtraIsAdmin()){
  createInner=admExtraForm({t:'新建徽章',ic:'plus',tone:'purple'},'badgeCreate',
   '<div class="admFormRow"><label>徽章标识 code <em>*</em><input name="code" required maxlength="64" placeholder="例如 early_bird"></label><label>徽章名称 <em>*</em><input name="name" required maxlength="100" placeholder="例如 早起鸟"></label></div>'
   +'<div class="admFormRow"><label>徽章分类<input name="category" maxlength="64" placeholder="例如 活动 / 社区 / 成就"></label><label>图标标识 iconKey<input name="iconKey" maxlength="64" placeholder="例如 trophy"></label></div>'
   +'<label>徽章说明<textarea name="description" rows="2" maxlength="500" placeholder="一句话说明获得条件"></textarea></label>',
   '创建徽章')
 }else createInner='<div class="admRuleEmpty">'+icon('lock')+'<b>新建徽章需要管理员角色</b><small>当前账号可授予徽章，但不能新建徽章。</small></div>'
 const userBadgeInner=!uid?'<div class="admRuleEmpty">'+icon('user')+'<b>还没有选择目标用户</b><small>先到「用户溯源」选择用户，再回来查看该用户已授予的徽章。</small></div>'
  :(ubErr?'<div class="admRuleEmpty">'+icon('alert')+'<b>'+esc(admExtraErr(ubErr,'查看用户徽章',''))+'</b></div>':admExtraUserBadgesHTML(userBadges||[],list,uid))
 const flash=admState.extraBadgeFlash?admExtraSuccess(admState.extraBadgeFlash.title,admState.extraBadgeFlash.desc,admState.extraBadgeFlash.rows,admState.extraBadgeFlash.ic,admState.extraBadgeFlash.tone):''
 admState.extraBadgeFlash=null
 body.innerHTML=flash
  +admExtraPanel({t:'授予徽章',ic:'trophy',tone:'green',desc:'把已有徽章授予指定用户。'},grantForm)
  +admExtraPanel({t:'新建徽章',ic:'plus',tone:'purple',desc:'新建自定义社区徽章（仅管理员）。'},createInner)
  +admExtraPanel({t:'全部徽章',ic:'list',tone:'yellow',desc:'来自 GET /api/v1/badges，共 '+(admState.extraBadgeCache||[]).length+' 个徽章。'},admExtraBadgeListHTML(list))
  +admExtraPanel({t:'目标用户的徽章',ic:'user',tone:'gray',desc:uid?('用户 #'+uid+' 已授予的徽章'):'在用户溯源选择目标用户后显示'},userBadgeInner)
 admBindFolds(body)
}
function admExtraBadgeListHTML(list){
 if(!list.length)return '<div class="admRuleEmpty">'+icon('trophy')+'<b>还没有社区徽章</b><small>管理员可在上方新建第一枚徽章。</small></div>'
 return '<div class="admRuleList">'+list.map(b=>'<article class="admRuleItem adm-tone-yellow"><div class="admRuleItemHead"><span class="admRuleItemIcon">'+icon('trophy')+'</span><span class="admRuleItemName"><b>'+esc(b.name||'未命名徽章')+'</b><small>'+esc(b.code||'')+' · #'+esc(admShortId(b.id))+'</small></span><span class="admToneBadge">'+icon(b.enabled===false?'ban':'checkSmall')+(b.enabled===false?'已停用':'启用中')+'</span></div>'
  +admExtraMeta([['tag',b.category||'未分类'],['palette',b.iconKey||'无图标键'],['clock',admTime(b.createdAt)]])
  +admExtraFold('徽章说明',b.description)+'</article>').join('')+'</div>'
}
function admExtraUserBadgesHTML(list,badges,uid){
 const arr=Array.isArray(list)?list:[]
 if(!arr.length)return '<div class="admRuleEmpty">'+icon('trophy')+'<b>该用户还没有徽章</b><small>可以在上方选择徽章授予给用户 #'+esc(uid)+'。</small></div>'
 const byId={};badges.forEach(b=>byId[String(b.id)]=b)
 return '<div class="admRuleList">'+arr.map(x=>{const b=byId[String(x.badgeId)];return '<article class="admRuleItem adm-tone-yellow"><div class="admRuleItemHead"><span class="admRuleItemIcon">'+icon('trophy')+'</span><span class="admRuleItemName"><b>'+esc(b?.name||('徽章 #'+admShortId(x.badgeId)))+'</b><small>记录 #'+esc(admShortId(x.id))+'</small></span>'+(x.pinned?'<span class="admToneBadge">'+icon('pin')+'置顶</span>':'')+'</div>'+admExtraMeta([['clock','授予于 '+admTime(x.grantedAt)]])+'</article>'}).join('')+'</div>'
}
function admExtraRenderReveal(){
 const body=$('#admExtraUserBody');if(!body||!body.isConnected)return
 if(!admExtraIsMod()){body.innerHTML=admExtraPanel({t:'匿名揭示',ic:'eyeOff',tone:'purple'},admExtraDenyHTML('moderation:review','匿名揭示'));return}
 const form=admExtraForm({t:'匿名揭示',ic:'eyeOff',tone:'purple'},'anonReveal',
  '<div class="admFormRow"><label>目标类型 <em>*</em><select name="targetType"><option value="TOPIC">论坛话题（TOPIC）</option><option value="POST">帖子回复（POST）</option></select></label><label>目标 ID <em>*</em><input name="targetId" required inputmode="numeric" pattern="[0-9]+" placeholder="输入话题 ID 或帖子 ID"></label></div>'
  +'<p class="admFormHint">'+icon('warning')+'揭示结果包含匿名别名和真实用户 ID；每次揭示都会写入审计日志，请仅在处理违规或申诉时使用。</p>',
  '揭示真实作者')
 body.innerHTML=admExtraPanel({t:'匿名揭示',ic:'eyeOff',tone:'purple',desc:'按论坛话题或帖子 ID 揭示匿名作者；操作会被审计。'},form+'<div id="admExtraRevealResult"></div>')
}
const _admUserAuditHTML=admUserAuditHTML
admUserAuditHTML=function(){
 const base=_admUserAuditHTML()
 if(!admExtraIsAdmin())return base
 const block=admExtraPanel({t:'导出审计日志（JSONL）',ic:'download',tone:'purple',desc:'按时间正序导出哈希链审计日志，第一行为校验头，其余每行一条记录；仅管理员可导出。'},
  '<form class="admForm admExtraForm" data-extra-op="auditExport" data-title="导出审计日志" autocomplete="off">'
  +'<div class="admFormRow"><label>导出条数（1–1000）<input name="limit" type="number" min="1" max="1000" value="200" required></label></div>'
  +'<p class="admFormHint">'+icon('download')+'后端返回 text/plain JSONL；导出不会修改任何审计记录。</p>'
  +'<div class="admFormErr admExtraErr" role="alert"></div><div class="admFormActions"><button type="submit" class="primary">'+icon('download')+'<span>导出 JSONL</span></button></div></form>'
  +'<div id="admExtraAuditExportRes"></div>')
 return base.replace('<div class="admSecTitle"><b>审计日志</b>',block+'<div class="admSecTitle"><b>审计日志</b>')
}

/* ---------- 运维页：MQ 供应商 / OIDC 客户端 ---------- */
const admExtraDeadMod=ADM_OPS_MODULES.find(m=>m.key==='dead')
if(admExtraDeadMod)admExtraDeadMod.subs.push({key:'mqProviders',t:'MQ 供应商',d:'查看当前生效与预留的消息队列适配器状态',p:'admin/outbox/mq-providers',m:'get',pcOnly:true})
const admExtraMailMod=ADM_OPS_MODULES.find(m=>m.key==='mail')
if(admExtraMailMod)admExtraMailMod.subs.push({key:'mailTplOps',t:'模板维护',d:'查询、保存、预览或删除单个邮件模板',p:'admin/mail/templates/{code}',m:'get',pcOnly:true})
const admExtraSmsMod=ADM_OPS_MODULES.find(m=>m.key==='sms')
if(admExtraSmsMod)admExtraSmsMod.subs.push({key:'smsProviderCfg',t:'配置服务商',d:'更新单个短信服务商的接入参数',p:'admin/sms/providers/{provider}',m:'put',pcOnly:true})
const admExtraHookMod=ADM_OPS_MODULES.find(m=>m.key==='webhook')
if(admExtraHookMod)admExtraHookMod.subs.push({key:'hookDel',t:'删除 Webhook',d:'按 ID 删除已创建的 Webhook',p:'admin/webhooks/{id}',m:'delete',pcOnly:true})
ADM_OPS_MODULES.push({key:'oidc',t:'OIDC 接入',ic:'key',subs:[
 {key:'oidcReg',t:'注册客户端',d:'注册 OAuth 2.1 + OIDC 客户端（强制 PKCE 与精确回调地址）',p:'admin/oidc/clients',m:'post'},
 {key:'oidcGet',t:'查询客户端',d:'按 clientId 查询已注册客户端',p:'admin/oidc/clients/{clientId}',m:'get'}
]})
const admExtraNewOpsKeys=['mailTplOps','smsProviderCfg','hookDel']
const _admOpsLoad=admOpsLoad,_admOpsRender=admOpsRender
admOpsLoad=async function(){
 const mod=admOpsMod(),sub=admOpsSub()
 if(mod.key==='oidc'||sub.key==='mqProviders'||admExtraNewOpsKeys.includes(sub.key))return admExtraOpsLoad(mod,sub)
 return _admOpsLoad()
}
admOpsRender=function(data,sub){
 if(sub.key==='oidcReg'||sub.key==='oidcGet'||sub.key==='mqProviders'||admExtraNewOpsKeys.includes(sub.key))return admExtraOpsRender(data,sub)
 return _admOpsRender(data,sub)
}
let admExtraOpsSeq=0
async function admExtraOpsLoad(mod,sub){
 const box=admOpsBox();if(!box)return
 const my=++admExtraOpsSeq
 box.innerHTML=admOpsEmptyHTML('refreshCw','正在加载「'+esc(sub.t)+'」…')
 if(sub.key==='mailTplOps'){admOpsPaint(admExtraMailTplPanel(sub));return}
 if(sub.key==='smsProviderCfg'){admOpsPaint(admExtraSmsProviderPanel(sub));return}
 if(sub.key==='hookDel'){admOpsPaint(admExtraHookDelPanel(sub));return}
 if(sub.key==='mqProviders'){
  try{
   const data=await api('admin/outbox/mq-providers')
   if(my!==admExtraOpsSeq||!box.isConnected)return
   admOpsPaint(admExtraMqHTML(sub,data))
  }catch(e){if(my===admExtraOpsSeq&&box.isConnected)box.innerHTML=admOpsEmptyHTML('alert',admExtraErr(e,sub.t,'oidc:manage'),'可以点右上角刷新重试。')}
  return
 }
 if(sub.key==='oidcReg'){admOpsPaint(admExtraOidcPanel(sub,
  admExtraForm({t:'注册 OIDC 客户端',ic:'key',tone:'purple'},'oidcCreate',
   '<div class="admFormRow"><label>clientId <em>*</em><input name="clientId" required pattern="[A-Za-z0-9._-]+" maxlength="100" placeholder="例如 fuzzstar-mobile"></label><label>客户端名称 <em>*</em><input name="clientName" required maxlength="150" placeholder="例如 星绒移动端"></label></div>'
   +'<label>clientSecret（选填）<input name="clientSecret" type="password" maxlength="200" placeholder="留空 = 公共客户端（PKCE）"></label>'
   +'<label>精确回调地址 redirectUris <em>*</em><textarea name="redirectUris" rows="3" required placeholder="每行一个回调地址；非 localhost 必须 HTTPS，且不能包含 * 或 #"></textarea></label>'
   +'<label>scopes（选填，空格或逗号分隔）<input name="scopes" maxlength="500" placeholder="openid profile email"></label>'
   +'<p class="admFormHint">'+icon('lock')+'后端强制 PKCE；回调地址必须精确匹配，允许 http://localhost 或 http://127.0.0.1，其它主机必须 HTTPS。clientSecret 留空时注册为公共客户端。</p>',
   '注册 OIDC 客户端')+'<div id="admExtraOidcResult"></div>'))
  return
 }
 if(sub.key==='oidcGet'){
  admOpsPaint(admExtraOidcPanel(sub,
   admExtraForm({t:'查询 OIDC 客户端',ic:'search',tone:'yellow'},'oidcGet',
    '<label>clientId <em>*</em><input name="clientId" required maxlength="100" placeholder="输入要查询的 clientId"></label>'
    +'<p class="admFormHint">'+icon('search')+'按 clientId 查询已注册客户端的名称、回调地址、scopes 与 PKCE 状态。</p>',
    '查询客户端')+'<div id="admExtraOidcResult"></div>'))
  return
 }
 admOpsPaint(admOpsHeadHTML(sub)+admOpsEmptyHTML('info','暂无页面','这个二级菜单还没有可展示的内容。'))
}
function admExtraOpsRender(){/* 由 admExtraOpsLoad 直接绘制 */}
function admExtraOidcPanel(sub,inner){
 return '<div class="admPanel admRulePanel adm-tone-purple">'+admOpsHeadHTML(sub)+inner+'</div>'
}
function admExtraMqHTML(sub,data){
 const d=data&&typeof data==='object'?data:{}
 const providers=Array.isArray(d.providers)?d.providers:[]
 const active=String(d.activeProvider||'—')
 let html=admOpsHeadHTML(sub,'<span class="admRuleCount">'+icon('wifi')+'生效 <b>'+esc(active)+'</b></span>')
 if(!providers.length){html+=admOpsEmptyHTML('wifi','暂无消息队列供应商信息','后端没有返回 providers 列表。');return html}
 html+='<div class="admOpsList">'+providers.map(p=>{
  const configured=p.configured===true
  return '<article class="admCard2 '+admToneClass(configured?'green':'gray')+'"><div class="admCardHead"><span class="admTypeIcon">'+icon('wifi')+'</span><span class="admTypeName"><b>'+esc(p.provider||'未命名供应商')+'</b><small>消息队列适配器</small></span><span class="admToneBadge">'+icon(configured?'checkSmall':'ban')+(configured?'已配置':'未配置/预留')+'</span></div>'
   +'<div class="admMetaRow"><span>'+icon('shield')+(String(p.provider||'')===active?'当前生效':'备用/预留')+'</span><span>'+icon('info')+'状态由后端 MessageQueueRouter 返回</span></div></article>'
 }).join('')+'</div>'
 return html
}
function admExtraOidcMapHTML(d){
 if(!d||typeof d!=='object')return '<div class="admRuleEmpty">'+icon('info')+'<b>暂无返回数据</b></div>'
 const uris=Array.isArray(d.redirectUris)?d.redirectUris:[]
 const scopes=Array.isArray(d.scopes)?d.scopes:[]
 return admExtraSuccess(d.clientName?'OIDC 客户端信息':'操作成功',d.clientId?('clientId：'+(d.clientId||'')):'', 
  admExtraMeta([['key',d.clientId||'—'],['user',d.clientName||'—'],d.id?['database',d.id]:null])
  +'<div class="admRuleCfgValue"><small class="admExtraLabel">回调地址</small>'+(uris.length?admExtraChipList(uris,'purple'):'<span class="admMuted">无</span>')+'</div>'
  +'<div class="admRuleCfgValue"><small class="admExtraLabel">scopes</small>'+(scopes.length?admExtraChipList(scopes,'gray'):'<span class="admMuted">无</span>')+'</div>'
  +admExtraMeta([['lock',d.requireProofKey===false?'未强制 PKCE':'强制 PKCE（requireProofKey=true）'],d.publicClient!==undefined?['user',d.publicClient?'公共客户端':'机密客户端']:null]),
  'key','green')
}

/* ---------- 规则页：治理与合规（仅 PC 可见，手机端不受影响） ---------- */
function admExtraResultBox(id){return '<div id="'+id+'"></div>'}
async function admExtraRenderRecentAudit(sub,body){
 body.innerHTML=admExtraPanel(sub,
  '<div class="admRuleResultActions"><button type="button" class="admAct purple" data-extra-act="refreshRecentAudit">'+icon('refreshCw')+'刷新记录</button></div>'
  +'<div id="admExtraRecentAuditBody">'+admExtraLoadingHTML('正在加载最近审计记录…')+'</div>')
 await admExtraLoadRecentAudit()
}
async function admExtraLoadRecentAudit(){
 const box=$('#admExtraRecentAuditBody');if(!box)return
 box.innerHTML=admExtraLoadingHTML('正在加载最近审计记录…')
 try{
  const data=await api('admin/audit?limit=50')
  const list=Array.isArray(data)?data:(Array.isArray(data?.items)?data.items:(Array.isArray(data?.records)?data.records:(Array.isArray(data?.list)?data.list:[])))
  if(!list.length){box.innerHTML='<div class="admRuleEmpty">'+icon('info')+'<b>暂无审计记录</b><small>后端没有返回最近的审计记录。</small></div>';return}
  box.innerHTML='<div class="admOpsList">'+list.map(x=>{
   x=x&&typeof x==='object'?x:{}
   const action=String(x.action||x.type||x.targetType||'操作').toUpperCase()
   const actor=x.actorUsername||x.operatorName||x.actorId||x.userId||'—'
   const target=[x.targetType,x.targetId].filter(Boolean).join(' #')||x.resource||'—'
   const detail=x.detail||x.details||x.metadata||x.extra
   const dt=detail?(typeof detail==='string'?detail:JSON.stringify(detail,null,2)):''
   return '<article class="admCard2 adm-tone-purple"><div class="admCardHead"><span class="admTypeIcon">'+icon('list')+'</span><span class="admTypeName"><b>'+esc(action)+'</b><small>'+esc(admTime(x.createdAt||x.createdTime||x.at||''))+'</small></span><span class="admToneBadge">'+icon('user')+esc(String(actor))+'</span></div>'
    +admExtraMeta([['hash','目标：'+target],x.ip?['info','IP：'+x.ip]:null,x.reason?['alert','原因：'+x.reason]:null])
    +(dt?'<div class="admRuleCfgValue"><small class="admExtraLabel">详情</small><pre class="admExtraPre">'+esc(dt)+'</pre></div>':'')
    +'</article>'
  }).join('')+'</div>'
 }catch(e){box.innerHTML=admExtraErrHTML(e,'查看最近审计','config:write')}
}
function admExtraRenderForumMod(sub,body){
 body.innerHTML=admExtraPanel(sub,
  admExtraForm({t:'添加版主',ic:'plus',tone:'green'},'forumModGrant',
   '<div class="admFormRow"><label>版块 ID <em>*</em><input name="boardId" required pattern="[0-9]+" maxlength="20" placeholder="例如 1"></label><label>用户 ID <em>*</em><input name="userId" required pattern="[0-9]+" maxlength="20" placeholder="例如 1001"></label></div>'
   +'<p class="admFormHint">'+icon('shield')+'POST /api/v1/admin/forum/boards/{boardId}/moderators/{userId}：为该用户授予版块版主权限，操作会写入审计。</p>','添加版主')
  +admExtraResultBox('admExtraForumModGrantRes')
  +admExtraForm({t:'移除版主',ic:'trash',tone:'red'},'forumModRevoke',
   '<div class="admFormRow"><label>版块 ID <em>*</em><input name="boardId" required pattern="[0-9]+" maxlength="20" placeholder="例如 1"></label><label>用户 ID <em>*</em><input name="userId" required pattern="[0-9]+" maxlength="20" placeholder="例如 1001"></label></div>'
   +'<p class="admFormHint">'+icon('alert')+'DELETE /api/v1/admin/forum/boards/{boardId}/moderators/{userId}：移除后该用户不再拥有此版块的版主权限。</p>','移除版主')
  +admExtraResultBox('admExtraForumModRevokeRes'))
}
function admExtraRenderLegalPublish(sub,body){
 body.innerHTML=admExtraPanel(sub,
  admExtraForm({t:'发布法务文本',ic:'book',tone:'green'},'legalPublish',
   '<div class="admFormRow"><label>文档类型 docType <em>*</em><input name="docType" required pattern="[A-Za-z0-9_.-]{2,40}" maxlength="40" placeholder="例如 terms_of_service"></label><label>版本号 version <em>*</em><input name="version" required maxlength="40" placeholder="例如 2026.12"></label></div>'
   +'<label>标题 title <em>*</em><input name="title" required maxlength="200" placeholder="例如 用户服务协议"></label>'
   +'<label>正文 Markdown contentMarkdown<textarea name="contentMarkdown" rows="10" maxlength="200000" placeholder="粘贴法务或合规文本正文（Markdown）"></textarea></label>'
   +'<div class="admOpsChecks"><label class="admCheck"><input type="checkbox" name="requireReconsent"><span>要求已同意旧版本的用户重新确认</span></label></div>'
   +'<p class="admFormHint">'+icon('lock')+'POST /api/v1/compliance/legal/admin/publish：发布后立即成为当前有效版本。</p>','发布文本')
  +admExtraResultBox('admExtraLegalRes'))
}
function admExtraRenderMinorMark(sub,body){
 body.innerHTML=admExtraPanel(sub,
  admExtraForm({t:'标记未成年人',ic:'user',tone:'yellow'},'minorMark',
   '<label>用户 ID <em>*</em><input name="userId" required pattern="[0-9]+" maxlength="20" placeholder="例如 1001"></label>'
   +'<label>标记原因 reason<textarea name="reason" rows="4" maxlength="1000" placeholder="例如：人工核验为未成年人账号"></textarea></label>'
   +'<p class="admFormHint">'+icon('alert')+'POST /api/v1/compliance/minor/admin/{userId}/mark-minor：把账号覆盖标记为 MINOR_VERIFIED，并记录操作审计。</p>','标记为未成年人')
  +admExtraResultBox('admExtraMinorRes'))
}
async function admExtraRenderGrowthLevel(sub,body){
 body.innerHTML=admExtraPanel(sub,
  '<div class="admRuleResultActions"><button type="button" class="admAct purple" data-extra-act="refreshGrowthLevels">'+icon('refreshCw')+'刷新等级列表</button></div>'
  +'<div id="admExtraGrowthList">'+admExtraLoadingHTML('正在加载成长等级…')+'</div>'
  +admExtraForm({t:'新增或修改成长等级',ic:'trophy',tone:'purple'},'growthLevelSave',
   '<div class="admFormRow"><label>等级编号 levelNo <em>*</em><input name="levelNo" required type="number" min="1" step="1" placeholder="例如 2"></label><label>称号 title <em>*</em><input name="title" required maxlength="64" placeholder="例如 新星"></label></div>'
   +'<div class="admFormRow"><label>最低经验值 minXp <em>*</em><input name="minXp" required type="number" min="0" step="1" placeholder="例如 100"></label><label>徽章代码 badgeCode<input name="badgeCode" maxlength="48" placeholder="例如 LEVEL_2"></label></div>'
   +'<label>权益配置 perksJson<textarea name="perksJson" rows="4" maxlength="2000" placeholder=\'例如 {"features":["badge"]}\'></textarea></label>'
   +'<p class="admFormHint">'+icon('info')+'PUT /api/v1/growth/admin/levels/{levelNo}：新增或更新成长等级配置。</p>','保存等级')
  +admExtraResultBox('admExtraGrowthSaveRes')
  +admExtraForm({t:'删除成长等级',ic:'trash',tone:'red'},'growthLevelDelete',
   '<label>等级编号 levelNo <em>*</em><input name="levelNo" required type="number" min="1" step="1" placeholder="例如 2（1 级不可删除）"></label>'
   +'<p class="admFormHint">'+icon('alert')+'DELETE /api/v1/growth/admin/levels/{levelNo}：level 1 为内置等级，后端禁止删除。</p>','删除等级')
  +admExtraResultBox('admExtraGrowthDelRes'))
 await admExtraLoadGrowthLevels()
}
async function admExtraLoadGrowthLevels(){
 const box=$('#admExtraGrowthList');if(!box)return
 box.innerHTML=admExtraLoadingHTML('正在加载成长等级…')
 try{
  const data=await api('growth/levels')
  const list=Array.isArray(data)?data:[]
  if(!list.length){box.innerHTML='<div class="admRuleEmpty">'+icon('info')+'<b>暂无成长等级配置</b><small>可以通过下方表单新增等级。</small></div>';return}
  box.innerHTML='<div class="admOpsList">'+list.map(x=>{
   const no=x.levelNo??x.level??'—';const title=x.title||x.name||'未命名等级'
   return '<article class="admCard2 adm-tone-purple"><div class="admCardHead"><span class="admTypeIcon">'+icon('trophy')+'</span><span class="admTypeName"><b>Lv.'+esc(String(no))+' · '+esc(title)+'</b><small>最低经验 '+esc(String(x.minXp??'—'))+'</small></span><span class="admToneBadge">'+icon('hash')+esc(String(x.badgeCode||'无徽章'))+'</span></div>'
    +admExtraMeta([['settings',x.perksJson?'权益：'+String(x.perksJson):'未配置额外权益'],x.updatedAt?['clock',admTime(x.updatedAt)]:null])
    +'</article>'
  }).join('')+'</div>'
 }catch(e){box.innerHTML=admExtraErrHTML(e,'加载成长等级','config:write')}
}
async function admExtraRenderCreatorVerify(sub,body){
 body.innerHTML=admExtraPanel(sub,
  '<div class="admRuleResultActions"><button type="button" class="admAct purple" data-extra-act="refreshCreatorPending">'+icon('refreshCw')+'刷新待审核</button></div>'
  +'<div id="admExtraCreatorList">'+admExtraLoadingHTML('正在加载待审核创作者认证…')+'</div>'
  +admExtraForm({t:'审核创作者认证',ic:'eyeCheck',tone:'green'},'creatorReview',
   '<div class="admFormRow"><label>认证申请 ID <em>*</em><input name="id" required pattern="[0-9]+" maxlength="20" placeholder="填写上方卡片里的申请 ID"></label><label>审核结果 <em>*</em><select name="approve"><option value="true">通过</option><option value="false">驳回</option></select></label></div>'
   +'<label>审核备注 note<textarea name="note" rows="3" maxlength="500" placeholder="选填，最多 500 字"></textarea></label>'
   +'<p class="admFormHint">'+icon('shield')+'POST /api/v1/verification/creators/admin/{id}/review：通过或驳回待审核申请。</p>','提交审核')
  +admExtraResultBox('admExtraCreatorReviewRes')
  +admExtraForm({t:'撤销创作者认证',ic:'trash',tone:'red'},'creatorRevoke',
   '<label>认证申请 ID <em>*</em><input name="id" required pattern="[0-9]+" maxlength="20" placeholder="填写要撤销的申请 ID"></label>'
   +'<label>撤销原因 reason <em>*</em><textarea name="reason" rows="3" required maxlength="500" placeholder="例如：外部主页认证失效"></textarea></label>'
   +'<p class="admFormHint">'+icon('alert')+'POST /api/v1/verification/creators/admin/{id}/revoke：仅管理员可撤销，撤销后认证徽章失效。</p>','撤销认证')
  +admExtraResultBox('admExtraCreatorRevokeRes'))
 await admExtraLoadCreatorPending()
}
async function admExtraLoadCreatorPending(){
 const box=$('#admExtraCreatorList');if(!box)return
 box.innerHTML=admExtraLoadingHTML('正在加载待审核创作者认证…')
 try{
  const data=await api('verification/creators/admin/pending')
  const list=Array.isArray(data)?data:[]
  if(!list.length){box.innerHTML='<div class="admRuleEmpty">'+icon('checkSmall')+'<b>暂无待审核认证</b><small>当前没有等待审核的创作者认证申请。</small></div>';return}
  box.innerHTML='<div class="admOpsList">'+list.map(x=>{
   x=x&&typeof x==='object'?x:{}
   const id=x.id??'—',uid=x.userId??'—'
   const type=x.creatorType||'创作者',plat=x.externalPlatform||'外部平台',url=x.externalProfileUrl||''
   return '<article class="admCard2 adm-tone-green"><div class="admCardHead"><span class="admTypeIcon">'+icon('eyeCheck')+'</span><span class="admTypeName"><b>申请 #'+esc(String(id))+' · '+esc(String(type))+'</b><small>用户 #'+esc(String(uid))+' · '+esc(String(plat))+'</small></span><span class="admToneBadge">'+icon('clock')+esc(String(x.status||'PENDING'))+'</span></div>'
    +admExtraMeta([url?['link','外部主页：'+url]:null,x.note?['info','说明：'+x.note]:null,x.createdAt?['clock',admTime(x.createdAt)]:null])
    +'</article>'
  }).join('')+'</div>'
 }catch(e){box.innerHTML=admExtraErrHTML(e,'加载待审核创作者认证','moderation:review')}
}
function admExtraMailTplResultHTML(d){
 if(!d||typeof d!=='object')return admExtraSuccess('操作成功','后端没有返回模板详情。',admExtraMeta([['mail','模板已处理']]),'mail','green')
 const rows=admExtraMeta([['mail',(d.templateCode||d.code)?'模板：'+(d.templateCode||d.code):null],d.name?['tag','名称：'+d.name]:null,d.enabled!==undefined?['checkSmall',d.enabled?'已启用':'已停用']:null,d.updatedAt?['clock',admTime(d.updatedAt)]:null])
 const body=(d.htmlTemplate||d.textTemplate)?'<div class="admRuleCfgValue"><small class="admExtraLabel">HTML 模板</small><pre class="admExtraPre">'+esc(String(d.htmlTemplate||'（空）'))+'</pre></div>'
  +'<div class="admRuleCfgValue"><small class="admExtraLabel">纯文本模板</small><pre class="admExtraPre">'+esc(String(d.textTemplate||'（空）'))+'</pre></div>':''
 return admExtraSuccess('邮件模板操作成功',d.subjectTemplate?'主题：'+d.subjectTemplate:'',rows+body,'mail','green')
}
function admExtraMailTplPanel(sub){
 return admExtraPanel(sub,
  admExtraForm({t:'查询单个模板',ic:'search',tone:'purple'},'mailTplGet',
   '<label>模板代码 code <em>*</em><input name="code" required maxlength="64" placeholder="例如 VERIFY_EMAIL"></label>'
   +'<p class="admFormHint">'+icon('search')+'GET /api/v1/admin/mail/templates/{code}：查看指定模板的完整内容。</p>','查询模板')
  +admExtraResultBox('admExtraMailTplGetRes')
  +admExtraForm({t:'新增或修改模板',ic:'edit',tone:'green'},'mailTplSave',
   '<div class="admFormRow"><label>模板代码 code <em>*</em><input name="code" required maxlength="64" placeholder="例如 VERIFY_EMAIL"></label><label>模板名称 name <em>*</em><input name="name" required maxlength="120" placeholder="例如 邮箱验证码"></label></div>'
   +'<label>邮件主题 subjectTemplate <em>*</em><input name="subjectTemplate" required maxlength="240" placeholder="例如 星绒社区验证码"></label>'
   +'<label>HTML 内容 htmlTemplate<textarea name="htmlTemplate" rows="7" maxlength="50000" placeholder="支持变量的 HTML 模板正文"></textarea></label>'
   +'<label>纯文本内容 textTemplate<textarea name="textTemplate" rows="3" maxlength="10000" placeholder="纯文本备用正文"></textarea></label>'
   +'<div class="admFormRow"><label>变量说明 variablesHint<input name="variablesHint" maxlength="300" placeholder="例如 code, nickname"></label><label class="admCheck"><input type="checkbox" name="enabled" checked><span>启用模板</span></label></div>'
   +'<p class="admFormHint">'+icon('info')+'PUT /api/v1/admin/mail/templates/{code}：不存在则新建，存在则覆盖更新。</p>','保存模板')
  +admExtraResultBox('admExtraMailTplSaveRes')
  +admExtraForm({t:'预览模板',ic:'eye',tone:'yellow'},'mailTplPreview',
   '<div class="admFormRow"><label>模板代码 code <em>*</em><input name="code" required maxlength="64" placeholder="例如 VERIFY_EMAIL"></label></div>'
   +'<label>模板变量 JSON（选填）<textarea name="variables" rows="3" placeholder=\'例如 {"code":"123456"}\'></textarea></label>'
   +'<p class="admFormHint">'+icon('eye')+'POST /api/v1/admin/mail/templates/{code}/preview：渲染模板并返回主题与正文，不会真的发信。</p>','预览模板')
  +admExtraResultBox('admExtraMailTplPreviewRes')
  +admExtraForm({t:'删除邮件模板',ic:'trash',tone:'red'},'mailTplDelete',
   '<label>模板代码 code <em>*</em><input name="code" required maxlength="64" placeholder="输入要删除的模板代码"></label>'
   +'<p class="admFormHint">'+icon('alert')+'DELETE /api/v1/admin/mail/templates/{code}：删除后无法恢复，请谨慎操作。</p>','删除模板')
  +admExtraResultBox('admExtraMailTplDeleteRes'))
}
function admExtraSmsProviderPanel(sub){
 const opts=[['ALIYUN_SMS','阿里云短信（ALIYUN_SMS）'],['ALIYUN_DYPNS','阿里云号码认证（ALIYUN_DYPNS）'],['SMSBAO','短信宝（SMSBAO）'],['TENCENT_SMS','腾讯云短信（TENCENT_SMS）']].map(x=>'<option value="'+x[0]+'">'+x[1]+'</option>').join('')
 return admExtraPanel(sub,
  admExtraForm({t:'更新短信服务商配置',ic:'sms',tone:'yellow'},'smsProviderSave',
   '<label>短信服务商 <em>*</em><select name="provider" required>'+opts+'</select></label>'
   +'<label>配置项（每行一条 key=value）<textarea name="settings" rows="8" placeholder="sms.aliyun.endpoint=https://dysmsapi.aliyuncs.com&#10;sms.aliyun.access_key_id=你的KeyId&#10;sms.aliyun.access_key_secret=你的Secret"></textarea></label>'
   +'<p class="admFormHint">'+icon('lock')+'PUT /api/v1/admin/sms/providers/{provider}：只提交填写的键；密钥类配置留空表示不修改，非空会加密保存。常见键：sms.aliyun.endpoint、access_key_id、access_key_secret、sign_name、template_code；短信宝：sms.smsbao.endpoint、username、api_key、content_template；腾讯云：sms.tencent.region、secret_id、secret_key、sdk_app_id、sign_name、template_id。</p>','保存服务商配置')
  +admExtraResultBox('admExtraSmsProviderRes'))
}
function admExtraHookDelPanel(sub){
 return admExtraPanel(sub,
  admExtraForm({t:'删除 Webhook',ic:'trash',tone:'red'},'hookDelete',
   '<label>Webhook ID <em>*</em><input name="id" required pattern="[0-9]+" maxlength="20" placeholder="填写 Webhook 列表里的 ID"></label>'
   +'<p class="admFormHint">'+icon('alert')+'DELETE /api/v1/admin/webhooks/{id}：删除后该地址不再接收安全告警事件，且无法恢复。</p>','删除 Webhook')
  +admExtraResultBox('admExtraHookDelRes'))
}

/* ---------- 治理与合规 / 运维补充：表单提交 ---------- */
async function admExtraHandleNewSubmit(op,c){
 const {form,fd,val,showResult,setErr}=c
 if(op==='mailTplGet'){
  const code=val('code')
  if(!code)throw Error('请填写模板代码')
  if(code.length>64)throw Error('模板代码最多 64 个字符')
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/admin/mail/templates/'+encodeURIComponent(code))
   showResult('admExtraMailTplGetRes',admExtraMailTplResultHTML(d))
   notice('邮件模板查询完成',1)
  })
  return true
 }
 if(op==='mailTplSave'){
  const code=val('code'),name=val('name'),subjectTemplate=val('subjectTemplate')
  if(!code)throw Error('请填写模板代码')
  if(code.length>64)throw Error('模板代码最多 64 个字符')
  if(!name)throw Error('请填写模板名称')
  if(!subjectTemplate)throw Error('请填写邮件主题')
  const body={name,subjectTemplate,htmlTemplate:String(fd.get('htmlTemplate')??''),textTemplate:String(fd.get('textTemplate')??''),variablesHint:val('variablesHint'),enabled:!!fd.get('enabled')}
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/admin/mail/templates/'+encodeURIComponent(code),'put',body)
   showResult('admExtraMailTplSaveRes',admExtraMailTplResultHTML(d))
   notice('邮件模板已保存',1)
  })
  return true
 }
 if(op==='mailTplPreview'){
  const code=val('code')
  if(!code)throw Error('请填写模板代码')
  const raw=val('variables')
  let vars={}
  if(raw){
   try{const o=JSON.parse(raw);if(!o||typeof o!=='object'||Array.isArray(o))throw Error('');vars=o}
   catch(e){throw Error('模板变量必须是 JSON 对象，例如 {"code":"123456"}')}
  }
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/admin/mail/templates/'+encodeURIComponent(code)+'/preview','post',vars)||{}
   const rows=admExtraMeta([['mail',d.subject?'主题：'+d.subject:'模板：'+code],['clock',d.renderedAt?admTime(d.renderedAt):'实时预览']])
    +'<div class="admRuleCfgValue"><small class="admExtraLabel">HTML 预览</small><pre class="admExtraPre">'+esc(String(d.html||d.htmlBody||'（空）'))+'</pre></div>'
    +'<div class="admRuleCfgValue"><small class="admExtraLabel">纯文本预览</small><pre class="admExtraPre">'+esc(String(d.plainText||d.text||d.textBody||'（空）'))+'</pre></div>'
   showResult('admExtraMailTplPreviewRes',admExtraSuccess('模板预览已生成','变量已按模板渲染，未发送真实邮件。',rows,'eye','yellow'))
   notice('模板预览完成',1)
  })
  return true
 }
 if(op==='mailTplDelete'){
  const code=val('code')
  if(!code)throw Error('请填写模板代码')
  const run=async()=>{
   try{await admExtraDo(form,async()=>{
    await api('/api/v1/admin/mail/templates/'+encodeURIComponent(code),'delete')
    showResult('admExtraMailTplDeleteRes',admExtraSuccess('邮件模板已删除','模板代码：'+code,admExtraMeta([['trash',code]]),'trash','red'))
    notice('邮件模板已删除',1)
   })}catch(ex){setErr(admExtraZh((ex&&ex.message)||String(ex)));notice(admExtraZh((ex&&ex.message)||'删除失败'),0)}
  }
  if(typeof admMgrAsk==='function'){admMgrAsk('删除邮件模板','确认删除模板「'+code+'」？删除后无法恢复。',run,'red');return true}
  await run();return true
 }
 if(op==='smsProviderSave'){
  const provider=val('provider')
  if(!provider)throw Error('请选择短信服务商')
  const lines=admExtraSplitLines(fd.get('settings'))
  if(!lines.length)throw Error('请至少填写一条配置项（key=value）')
  const body={}
  for(const line of lines){
   const idx=line.indexOf('=')
   if(idx<=0)throw Error('配置行格式应为 key=value：'+line)
   const k=line.slice(0,idx).trim(),v=line.slice(idx+1).trim()
   if(!k)throw Error('配置键不能为空')
   body[k]=v
  }
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/admin/sms/providers/'+encodeURIComponent(provider),'put',body)
   const p=(Array.isArray(d?.providers)?d.providers:[]).find(x=>String(x.provider)===String(provider))
   const rows=admExtraMeta([['sms','服务商：'+provider],['hash','提交 '+Object.keys(body).length+' 项配置'],p&&p.configured!==undefined?['checkSmall',p.configured?'已配置':'尚未完整配置']:null])
   showResult('admExtraSmsProviderRes',admExtraSuccess('短信服务商配置已保存','已更新 '+provider+' 的接入参数。',rows,'sms','green'))
   notice('短信服务商配置已保存',1)
  })
  return true
 }
 if(op==='hookDelete'){
  if(!admExtraIsAdmin())throw Error('删除 Webhook 需要管理员权限')
  const id=val('id')
  if(!/^\d+$/.test(id))throw Error('Webhook ID 必须是纯数字')
  const run=async()=>{
   try{await admExtraDo(form,async()=>{
    await api('/api/v1/admin/webhooks/'+encodeURIComponent(id),'delete')
    showResult('admExtraHookDelRes',admExtraSuccess('Webhook 已删除','ID #'+id+' 已从告警推送列表移除。',admExtraMeta([['trash','Webhook #'+id]]),'trash','red'))
    notice('Webhook 已删除',1)
   })}catch(ex){setErr(admExtraZh((ex&&ex.message)||String(ex)));notice(admExtraZh((ex&&ex.message)||'删除失败'),0)}
  }
  if(typeof admMgrAsk==='function'){admMgrAsk('删除 Webhook','确认删除 Webhook #'+id+'？删除后不再接收告警事件。',run,'red');return true}
  await run();return true
 }
 if(op==='forumModGrant'||op==='forumModRevoke'){
  const boardId=val('boardId'),userId=val('userId')
  if(!/^\d+$/.test(boardId))throw Error('版块 ID 必须是纯数字')
  if(!/^\d+$/.test(userId))throw Error('用户 ID 必须是纯数字')
  const grant=op==='forumModGrant'
  await admExtraDo(form,async()=>{
   await api('/api/v1/admin/forum/boards/'+encodeURIComponent(boardId)+'/moderators/'+encodeURIComponent(userId),grant?'post':'delete')
   showResult(grant?'admExtraForumModGrantRes':'admExtraForumModRevokeRes',admExtraSuccess(grant?'版主已添加':'版主已移除','版块 #'+boardId+' · 用户 #'+userId,admExtraMeta([['forum','版块 #'+boardId],['user','用户 #'+userId]]),grant?'shield':'trash',grant?'green':'red'))
   notice(grant?'版主已添加':'版主已移除',1)
  })
  return true
 }
 if(op==='legalPublish'){
  const docType=val('docType'),version=val('version'),title=val('title')
  if(!/^[A-Za-z0-9_.-]{2,40}$/.test(docType))throw Error('docType 需为 2–40 位字母、数字、点、下划线或短横线')
  if(!version)throw Error('请填写版本号')
  if(version.length>40)throw Error('版本号最多 40 个字符')
  if(!title)throw Error('请填写标题')
  const body={docType,version,title,contentMarkdown:String(fd.get('contentMarkdown')??''),requireReconsent:!!fd.get('requireReconsent')}
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/compliance/legal/admin/publish','post',body)
   showResult('admExtraLegalRes',admExtraSuccess('法务文本已发布',(d?.title||title)+' · 版本 '+(d?.version||version),admExtraMeta([['book','类型：'+(d?.docType||docType)],['tag','版本：'+(d?.version||version)],d?.requireReconsent!==undefined?['alert',d.requireReconsent?'需要重新同意':'无需重新同意']:null,d?.createdAt?['clock',admTime(d.createdAt)]:null]),'book','green'))
   notice('法务文本已发布',1)
  })
  return true
 }
 if(op==='minorMark'){
  if(!admExtraIsMod())throw Error('标记未成年人需要管理员或版主权限')
  const userId=val('userId')
  if(!/^\d+$/.test(userId))throw Error('用户 ID 必须是纯数字')
  const reason=val('reason')
  if(reason.length>1000)throw Error('原因最多 1000 个字符')
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/compliance/minor/admin/'+encodeURIComponent(userId)+'/mark-minor','post',{reason})
   showResult('admExtraMinorRes',admExtraSuccess('已标记为未成年人','用户 #'+(d?.userId??userId)+' 已标记为未成年人已验证。',admExtraMeta([['user','用户 #'+(d?.userId??userId)],['shield','年龄分级：'+(d?.ageTier||'MINOR_VERIFIED')]]),'user','yellow'))
   notice('未成年人标记成功',1)
  })
  return true
 }
 if(op==='growthLevelSave'){
  const levelNo=val('levelNo')
  if(!/^\d+$/.test(levelNo)||Number(levelNo)<1||Number(levelNo)>100)throw Error('等级编号需为 1–100 的整数')
  const title=val('title')
  if(!title)throw Error('请填写等级称号')
  const minXpRaw=val('minXp')
  if(!/^\d+$/.test(minXpRaw))throw Error('最低经验值需为非负整数')
  const perksRaw=val('perksJson')
  if(perksRaw){
   try{JSON.parse(perksRaw)}catch(e){throw Error('权益配置 perksJson 必须是合法的 JSON')}
  }
  const body={title,minXp:Number(minXpRaw),badgeCode:val('badgeCode'),perksJson:perksRaw}
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/growth/admin/levels/'+encodeURIComponent(levelNo),'put',body)
   showResult('admExtraGrowthSaveRes',admExtraSuccess('成长等级已保存','Lv.'+(d?.levelNo??levelNo)+' · '+(d?.title||title),admExtraMeta([['trophy','称号：'+(d?.title||title)],['info','最低经验：'+(d?.minXp??body.minXp)],d?.badgeCode?['tag','徽章：'+d.badgeCode]:null]),'trophy','purple'))
   notice('成长等级已保存',1);await admExtraLoadGrowthLevels()
  })
  return true
 }
 if(op==='growthLevelDelete'){
  const levelNo=val('levelNo')
  if(!/^\d+$/.test(levelNo)||Number(levelNo)<1)throw Error('等级编号需为大于 0 的整数')
  if(Number(levelNo)===1)throw Error('1 级为内置等级，后端禁止删除')
  const run=async()=>{
   try{await admExtraDo(form,async()=>{
    await api('/api/v1/growth/admin/levels/'+encodeURIComponent(levelNo),'delete')
    showResult('admExtraGrowthDelRes',admExtraSuccess('成长等级已删除','等级 Lv.'+levelNo+' 已移除。',admExtraMeta([['trash','Lv.'+levelNo]]),'trash','red'))
    notice('成长等级已删除',1);await admExtraLoadGrowthLevels()
   })}catch(ex){setErr(admExtraZh((ex&&ex.message)||String(ex)));notice(admExtraZh((ex&&ex.message)||'删除失败'),0)}
  }
  if(typeof admMgrAsk==='function'){admMgrAsk('删除成长等级','确认删除 Lv.'+levelNo+'？删除后该等级配置不可恢复。',run,'red');return true}
  await run();return true
 }
 if(op==='creatorReview'){
  if(!admExtraIsMod())throw Error('审核创作者认证需要管理员或版主权限')
  const id=val('id')
  if(!/^\d+$/.test(id))throw Error('认证申请 ID 必须是纯数字')
  const approve=val('approve')==='true'
  const note=val('note')
  if(note.length>500)throw Error('审核备注最多 500 个字符')
  const body={approve,note:note||undefined}
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/verification/creators/admin/'+encodeURIComponent(id)+'/review','post',body)
   showResult('admExtraCreatorReviewRes',admExtraSuccess(approve?'创作者认证已通过':'创作者认证已驳回','申请 #'+(d?.id??id)+' · 用户 #'+(d?.userId??'—'),admExtraMeta([['eyeCheck','类型：'+(d?.creatorType||'—')],['shield','状态：'+(d?.status||(approve?'APPROVED':'REJECTED'))],d?.reviewedAt?['clock',admTime(d.reviewedAt)]:null]),'eyeCheck',approve?'green':'yellow'))
   notice(approve?'创作者认证已通过':'创作者认证已驳回',approve?1:0);await admExtraLoadCreatorPending()
  })
  return true
 }
 if(op==='creatorRevoke'){
  if(!admExtraIsAdmin())throw Error('撤销创作者认证需要管理员权限')
  const id=val('id')
  if(!/^\d+$/.test(id))throw Error('认证申请 ID 必须是纯数字')
  const reason=val('reason')
  if(!reason)throw Error('请填写撤销原因')
  if(reason.length>500)throw Error('撤销原因最多 500 个字符')
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/verification/creators/admin/'+encodeURIComponent(id)+'/revoke','post',{reason})
   showResult('admExtraCreatorRevokeRes',admExtraSuccess('创作者认证已撤销','申请 #'+(d?.id??id)+' 的认证徽章已失效。',admExtraMeta([['trash','原因：'+(d?.revokeReason||reason)],d?.reviewedAt?['clock',admTime(d.reviewedAt)]:null]),'trash','red'))
   notice('创作者认证已撤销',1);await admExtraLoadCreatorPending()
  })
  return true
 }
 if(op==='forumTopicState'){
  const id=val('topicId'),action=val('action')
  if(!/^\d+$/.test(id))throw Error('话题 ID 必须是纯数字')
  if(!admExtraIsMod())throw Error('话题裁决需要管理员或版主权限')
  let path='',method='PATCH',label=''
  if(action==='PIN'){const scope=val('pinScope')||'NONE';if(!['NONE','BOARD','GLOBAL'].includes(scope))throw Error('pinScope 只能是 NONE / BOARD / GLOBAL');path='/api/v1/forum/topics/'+id+'/pin?pinScope='+scope;label='话题置顶状态已更新'}
  else if(action==='ESSENCE'||action==='LOCK'||action==='SINK'||action==='WIKI'){const value=val('value')==='true';path='/api/v1/forum/topics/'+id+'/'+action.toLowerCase()+'?value='+value;label={ESSENCE:'精华标记已更新',LOCK:'锁定状态已更新',SINK:'下沉状态已更新',WIKI:'百科帖状态已更新'}[action]}
  else if(action==='SLOW'){const sec=Number(val('seconds'));if(!Number.isInteger(sec)||sec<0||sec>86400)throw Error('慢速模式秒数需为 0–86400 的整数');path='/api/v1/forum/topics/'+id+'/slow-mode?seconds='+sec;label='慢速模式已更新'}
  else throw Error('请选择要执行的话题操作')
  await admExtraDo(form,async()=>{
   const d=await api(path,method)
   showResult('admExtraForumStateRes',admExtraSuccess(label,(d?.title?'话题：'+d.title:'话题 #'+id),admExtraMeta([['forum',d?.title||('话题 #'+id)],d?.pinScope?['bookmark','置顶：'+d.pinScope]:null,d?.isEssence!==undefined?['sparkles',d.isEssence?'精华':'非精华']:null,d?.isLocked!==undefined?['lock',d.isLocked?'已锁定':'未锁定']:null,d?.isSunk!==undefined?['alert',d.isSunk?'已下沉':'正常']:null,d?.slowModeSeconds!==undefined?['clock','慢速 '+d.slowModeSeconds+' 秒']:null,d?.isWiki!==undefined?['book','百科帖：'+(d.isWiki?'是':'否')]:null]),'shield','green'))
   notice(label,1)
  })
  return true
 }
 if(op==='forumMarkSolved'){
  const id=val('topicId'),postId=val('postId')
  if(!/^\d+$/.test(id)||!/^\d+$/.test(postId))throw Error('话题 ID 和回复 ID 必须是纯数字')
  if(!admExtraIsMod())throw Error('采纳答案需要话题作者、版主或管理员权限')
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/forum/topics/'+id+'/solved?postId='+postId,'post')
   showResult('admExtraForumSolvedRes',admExtraSuccess('已采纳最佳答案',d?.title?'话题：'+d.title:'话题 #'+id,admExtraMeta([['checkSmall','回复 #'+postId],['forum',d?.title||'']]),'checkSmall','green'))
   notice('已采纳最佳答案',1)
  })
  return true
 }
 if(op==='forumMove'){
  const id=val('topicId'),target=val('targetBoardId')
  if(!/^\d+$/.test(id)||!/^\d+$/.test(target))throw Error('话题 ID 和目标版块 ID 必须是纯数字')
  if(!admExtraIsMod())throw Error('移动话题需要管理员或版主权限')
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/forum/topics/'+id+'/move?targetBoardId='+target,'post')
   showResult('admExtraForumMoveRes',admExtraSuccess('话题已移动',d?.title?'话题：'+d.title:'话题 #'+id,admExtraMeta([['forum','新版块 #'+target],['clock',admTime(d?.updatedAt)]]),'workflow','green'))
   notice('话题已移动',1)
  })
  return true
 }
 if(op==='forumMerge'){
  const id=val('topicId'),target=val('targetTopicId')
  if(!/^\d+$/.test(id)||!/^\d+$/.test(target))throw Error('源话题和目标话题 ID 必须是纯数字')
  if(id===target)throw Error('不能把话题合并到它自己')
  if(!admExtraIsMod())throw Error('合并话题需要管理员或版主权限')
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/forum/topics/'+id+'/merge?targetTopicId='+target,'post')
   showResult('admExtraForumMergeRes',admExtraSuccess('话题已合并','源话题 #'+id+' 的回复已并入目标话题 #'+target,admExtraMeta([['workflow','移动楼层：'+esc(String(d?.movedPosts??'—'))],['forum','目标话题 #'+(d?.targetTopicId??target)]]),'workflow','green'))
   notice('话题已合并',1)
  })
  return true
 }
 if(op==='forumSplit'){
  const id=val('topicId'),raw=val('postIds'),target=val('targetBoardId'),newTitle=val('newTitle')
  if(!/^\d+$/.test(id))throw Error('源话题 ID 必须是纯数字')
  if(!raw)throw Error('请填写要拆出的回复 ID')
  const postIds=raw.split(/[,，\s]+/).filter(Boolean)
  if(!postIds.length||postIds.some(x=>!/^\d+$/.test(x)))throw Error('回复 ID 必须是逗号分隔的数字')
  if(postIds.length>100)throw Error('一次最多拆分 100 条回复')
  if(!/^\d+$/.test(target))throw Error('目标版块 ID 必须是纯数字')
  if(!newTitle)throw Error('请填写新话题标题')
  if(newTitle.length>200)throw Error('新话题标题最多 200 个字符')
  if(!admExtraIsMod())throw Error('拆分话题需要管理员或版主权限')
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/forum/topics/'+id+'/split','post',{postIds,targetBoardId:target,newTitle})
   showResult('admExtraForumSplitRes',admExtraSuccess('话题已拆分','选中的 '+postIds.length+' 条回复已移入新话题',admExtraMeta([['forum','新话题 #'+esc(String(d?.newTopicId??d?.targetTopicId??d?.topicId??'—'))],['hash','目标版块 #'+target],['edit',newTitle]]),'workflow','purple'))
   notice('话题已拆分',1)
  })
  return true
 }
 if(op==='copyrightReview'){
  if(!admExtraIsMod())throw Error('版权审核需要管理员或版主权限')
  const id=val('id'),approve=val('approve')==='true',note=val('note')
  if(!/^\d+$/.test(id))throw Error('投诉编号必须是纯数字')
  if(note.length>1000)throw Error('审核备注最多 1000 个字符')
  const body={approve,note:note||undefined}
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/compliance/copyright/claims/'+id+'/review','post',body)
   showResult('admExtraCopyrightReviewRes',admExtraSuccess(approve?'版权投诉已通过（已下架）':'版权投诉已驳回','投诉 #'+(d?.id??id)+' · 状态：'+(d?.status||(approve?'TAKEDOWN_APPLIED':'REJECTED')),admExtraMeta([['scale','类型：'+(d?.targetType||'—')+' #'+(d?.targetId??'—')],d?.reviewNote?['info','备注：'+d.reviewNote]:null,d?.reviewedAt?['clock',admTime(d.reviewedAt)]:null]),'scale',approve?'red':'yellow'))
   notice(approve?'版权投诉已通过':'版权投诉已驳回',approve?1:0);await admExtraLoadCopyrightClaims()
  })
  return true
 }
 if(op==='copyrightRestore'){
  if(!admExtraIsMod())throw Error('恢复内容需要管理员或版主权限')
  const id=val('id'),note=val('note')
  if(!/^\d+$/.test(id))throw Error('投诉编号必须是纯数字')
  if(note.length>1000)throw Error('恢复备注最多 1000 个字符')
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/compliance/copyright/claims/'+id+'/restore','post',{note:note||undefined})
   showResult('admExtraCopyrightRestoreRes',admExtraSuccess('内容已恢复','投诉 #'+(d?.id??id)+' · 状态：'+(d?.status||'RESTORED'),admExtraMeta([['checkSmall','类型：'+(d?.targetType||'—')+' #'+(d?.targetId??'—')],d?.reviewNote?['info','备注：'+d.reviewNote]:null]),'checkSmall','green'))
   notice('内容已恢复',1);await admExtraLoadCopyrightClaims()
  })
  return true
 }
 if(op==='conventionCreate'){
  if(!admExtraIsMod())throw Error('创建会展需要管理员或版主权限')
  const slug=val('slug').toLowerCase(),name=val('name'),city=val('city'),venueName=val('venueName'),startDate=val('startDate'),endDate=val('endDate')
  if(!/^[a-z0-9][a-z0-9-]{1,62}$/.test(slug))throw Error('slug 需为 2–63 位小写字母、数字或短横线')
  if(!name)throw Error('请填写会展名称')
  if(!city)throw Error('请填写城市')
  if(!startDate||!endDate)throw Error('请填写开始日期和结束日期')
  if(endDate<startDate)throw Error('结束日期不能早于开始日期')
  const cover=val('coverMediaId');if(cover&&!/^\d+$/.test(cover))throw Error('封面媒体 ID 必须是数字')
  const officialInfoUrl=val('officialInfoUrl');if(officialInfoUrl){let u;try{u=new URL(officialInfoUrl)}catch(e){throw Error('官方信息链接格式不正确')}if(!['http:','https:'].includes(u.protocol))throw Error('官方信息链接只支持 http/https')}
  const body={slug,name,city,venueName:venueName||undefined,startDate,endDate,summary:val('summary')||undefined,detailMarkdown:String(fd.get('detailMarkdown')??'')||undefined,coverMediaId:cover||undefined,officialInfoUrl:officialInfoUrl||undefined}
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/conventions','post',body)
   showResult('admExtraConvCreateRes',admExtraSuccess('会展已创建',(d?.name||name)+' · /'+String(d?.slug||slug),admExtraMeta([['calendar','日期：'+String(d?.startDate||startDate)+' ~ '+String(d?.endDate||endDate)],['location',(d?.city||city)+(d?.venueName?' · '+d.venueName:'')],['hash','状态：'+(d?.status||'PUBLISHED')]]),'calendar','green'))
   notice('会展已创建',1)
  })
  return true
 }
 if(op==='convSubmissionReview'){
  if(!admExtraIsMod())throw Error('会展审核需要管理员或版主权限')
  const id=val('id'),approve=val('approve')==='true',note=val('note')
  if(!/^\d+$/.test(id))throw Error('投稿编号必须是纯数字')
  if(note.length>500)throw Error('审核备注最多 500 个字符')
  const body={approve,note:note||undefined}
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/conventions/community/submissions/'+id+'/review','post',body)
   showResult('admExtraConvSubmissionReviewRes',admExtraSuccess(approve?'会展投稿已通过':'会展投稿已驳回','投稿 #'+(d?.id??id)+' · 状态：'+(d?.status||(approve?'APPROVED':'REJECTED')),admExtraMeta([['calendar',(d?.name||'—')+(d?.slug?' · /'+d.slug:'')],['eyeCheck','类型：'+(d?.submissionType||'—')],d?.reviewedAt?['clock',admTime(d.reviewedAt)]:null]),'eyeCheck',approve?'green':'yellow'))
   notice(approve?'会展投稿已通过':'会展投稿已驳回',approve?1:0);await admExtraLoadConvSubmissions()
  })
  return true
 }
 if(op==='convClaimReview'){
  if(!admExtraIsMod())throw Error('认领审核需要管理员或版主权限')
  const claimId=val('claimId'),approve=val('approve')==='true',note=val('note')
  if(!/^\d+$/.test(claimId))throw Error('认领申请编号必须是纯数字')
  if(note.length>500)throw Error('审核备注最多 500 个字符')
  const body={approve,note:note||undefined}
  await admExtraDo(form,async()=>{
   const d=await api('/api/v1/conventions/community/claims/'+claimId+'/review','post',body)
   showResult('admExtraConvClaimReviewRes',admExtraSuccess(approve?'主办方认领已通过':'主办方认领已驳回','认领申请 #'+(d?.id??claimId)+' · 状态：'+(d?.status||(approve?'APPROVED':'REJECTED')),admExtraMeta([['calendar','会展 #'+(d?.conventionId??'—')],['user','平台：'+(d?.officialPlatform||'—')],d?.reviewNote?['info','备注：'+d.reviewNote]:null]),'eyeCheck',approve?'green':'yellow'))
   notice(approve?'主办方认领已通过':'主办方认领已驳回',approve?1:0)
  })
  return true
 }
 return false
}

/* ---------- 表单提交统一处理 ---------- */
document.addEventListener('submit',async e=>{
 const form=e.target&&e.target.closest?e.target.closest('.admExtraForm'):null
 if(!form)return
 e.preventDefault();e.stopImmediatePropagation()
 if(form.dataset.busy==='1')return
 const op=form.dataset.extraOp||'',title=form.dataset.title||'操作'
 const err=form.querySelector('.admExtraErr')
 const setErr=m=>{if(err)err.textContent=m||''}
 setErr('')
 const fd=new FormData(form)
 const val=n=>String(fd.get(n)??'').trim()
 const showResult=(boxId,html)=>{const box=$('#'+boxId);if(box){box.innerHTML=html;admBindFolds(box)}}
 try{
  if(op==='wordImport'){
   const words=admExtraSplitLines(fd.get('words'))
   if(!words.length)throw Error('请至少输入一个敏感词')
   if(words.length>500)throw Error('一次最多导入 500 个敏感词')
   if(words.some(w=>w.length>100))throw Error('单个敏感词不能超过 100 个字符')
   const action=val('action')||'REVIEW'
   await admExtraDo(form,async()=>{
    const d=await api('/api/v1/admin/ops/sensitive-words/batch-import','post',{words,action})
    const inserted=d&&typeof d==='object'?(d.inserted??0):d
    showResult('admExtraWordImportResult',admExtraSuccess('敏感词批量导入完成','本次导入 '+inserted+' 个新词（重复词自动跳过）。',admExtraMeta([['upload','提交 '+words.length+' 个'],['shield',action==='BLOCK'?'动作：直接拦截':'动作：送审核'],['database','实际写入 '+inserted+' 个']]),'upload','green'))
    const ta=form.elements.namedItem('words');if(ta)ta.value=''
    notice('敏感词已批量导入',1)
   })
   return
  }
  if(op==='wordDry'){
   const text=String(fd.get('text')??'')
   if(!text.trim())throw Error('请粘贴要检测的文本')
   await admExtraDo(form,async()=>{
    const d=await api('/api/v1/admin/ops/sensitive-words/dry-run','post',{text})||{}
    const hits=Array.isArray(d.hits)?d.hits:[]
    const matched=d.matched===true||hits.length>0
    showResult('admExtraWordDryResult',admExtraSuccess(matched?'试跑命中敏感词':'试跑未命中敏感词','检查了 '+esc(d.checkedRuleCount??'—')+' 条启用规则。',hits.length?'<div class="admRuleCfgValue"><small class="admExtraLabel">命中词</small>'+admExtraChipList(hits,'red')+'</div>':'',matched?'alert':'checkSmall',matched?'red':'green'))
    notice(matched?'试跑命中敏感词':'试跑通过',matched?0:1)
   })
   return
  }
  if(op==='convCreate'){
   const cid=val('conventionId'),t=val('title'),start=val('startAt'),end=val('endAt')
   if(!cid)throw Error('请选择或输入兽展 ID')
   if(!/^\d+$/.test(cid))throw Error('兽展 ID 必须是纯数字')
   if(!t)throw Error('请填写日程标题')
   if(!start)throw Error('请填写开始时间')
   const sIso=admExtraToIso(start,'开始时间'),eIso=end?admExtraToIso(end,'结束时间'):undefined
   if(eIso&&new Date(eIso)<=new Date(sIso))throw Error('结束时间必须晚于开始时间')
   const body={title:t,stageLocation:val('stageLocation')||undefined,description:String(fd.get('description')??'')||undefined,startAt:sIso,endAt:eIso}
   await admExtraDo(form,async()=>{
    const d=await api('/api/v1/admin/conventions/'+encodeURIComponent(cid)+'/schedules','post',body)
    showResult('admExtraConvResult',admExtraSuccess('兽展日程已添加',(d?.title||t)+' 已写入该兽展日程。',admExtraMeta([['calendar',d?.title||t],['clock',(d?.startAt?admTime(d.startAt):'')+(d?.endAt?' ~ '+admTime(d.endAt):'')]]),'calendar','green'))
    ;['title','stageLocation','description','startAt','endAt'].forEach(n=>{const el=form.elements.namedItem(n);if(el)el.value=''})
    notice('兽展日程已添加',1)
    await admExtraLoadConvSchedules(cid)
   })
   return
  }
  if(op==='mediaHashAdd'){
   const dhash=val('dhash')
   if(!/^[0-9a-fA-F]{16}$/.test(dhash))throw Error('dHash 必须是 16 位十六进制字符串')
   await admExtraDo(form,async()=>{
    const d=await api('admin/media-hashes/blocked','post',{dhash:dhash.toLowerCase(),reason:val('reason')||undefined})
    showResult('admExtraHashResult',admExtraSuccess('已加入媒体黑名单','新上传图片命中该 dHash 时会被拦截。',admExtraMeta([['shield',d?.dhash||dhash.toLowerCase()],['clock',admTime(d?.createdAt)]]),'shield','red'))
    form.reset();notice('已加入媒体黑名单',1);await admExtraReloadHashList()
   })
   return
  }
  if(op==='mediaSim'){
   const dhash=val('dhash')
   if(!/^[0-9a-fA-F]{16}$/.test(dhash))throw Error('dHash 必须是 16 位十六进制字符串')
   const dist=Number(val('maxDistance')||'8')
   if(!Number.isFinite(dist)||dist<0||dist>64)throw Error('最大汉明距离需在 0–64 之间')
   await admExtraDo(form,async()=>{
    const list=await api('admin/media/similar?dhash='+encodeURIComponent(dhash)+'&maxDistance='+encodeURIComponent(String(dist)))
    showResult('admExtraSimResult',admExtraSimResultHTML(Array.isArray(list)?list:[],dist,dhash))
    notice('相似图查找完成',1)
   })
   return
  }
  if(op==='promptCreate'){
   if(!admExtraIsMod())throw Error('当前账号没有管理创作企划的权限')
   const slug=val('slug'),ptitle=val('title'),tag=val('tag')
   if(!slug||!/^[a-z0-9][a-z0-9-]{1,62}$/.test(slug))throw Error('slug 需为 2–63 位小写字母、数字或短横线')
   if(!ptitle)throw Error('请填写企划标题')
   if(!tag)throw Error('请填写主题标签')
   const sStart=val('startAt'),sEnd=val('endAt')
   const startIso=sStart?admExtraToIso(sStart,'开始时间'):undefined,endIso=sEnd?admExtraToIso(sEnd,'结束时间'):undefined
   if(startIso&&endIso&&new Date(endIso)<=new Date(startIso))throw Error('结束时间必须晚于开始时间')
   const cover=val('coverMediaId')
   if(cover&&!/^\d+$/.test(cover))throw Error('封面媒体 ID 必须是数字')
   const body={slug,title:ptitle,descriptionMarkdown:String(fd.get('descriptionMarkdown')??''),tag,status:val('status')||'PUBLISHED'}
   if(cover)body.coverMediaId=cover
   if(startIso)body.startAt=startIso
   if(endIso)body.endAt=endIso
   await admExtraDo(form,async()=>{
    const d=await api('/api/v1/admin/prompts','post',body)
    showResult('admExtraPromptResult',admExtraSuccess('创作企划已创建','状态：'+esc(d?.status||body.status)+'；slug：'+esc(d?.slug||slug)+'。',admExtraMeta([['tag','#'+(d?.tag||tag)],['clock',d?.createdAt?admTime(d.createdAt):'—']]),'sparkles','yellow'))
    form.reset();notice('创作企划已创建',1);await admExtraReloadPromptList()
   })
   return
  }
  if(op==='speciesCreate'){
   const slug=val('slug'),name=val('name')
   if(!/^[a-zA-Z0-9_-]{2,80}$/.test(slug))throw Error('slug 需为 2–80 位字母、数字、下划线或短横线')
   if(!name)throw Error('请填写物种名称')
   const parentId=val('parentId')
   if(parentId&&!/^\d+$/.test(parentId))throw Error('上级分类无效')
   const aliases=val('aliases')?admExtraSplitList(val('aliases')):[]
   if(aliases.length>20)throw Error('别名最多 20 个')
   const body={slug,name,aliases,description:String(fd.get('description')??'')||undefined}
   if(parentId)body.parentId=parentId
   await admExtraDo(form,async()=>{
    const d=await api('/api/v1/admin/taxonomy/species','post',body)
    showResult('admExtraSpeciesResult',admExtraSuccess('物种节点已创建','已写入分类词典。',admExtraMeta([['leaf',d?.name||name],['hash',d?.slug||slug]]),'leaf','green'))
    form.reset();notice('物种节点已创建',1);await admExtraRefreshSpecies()
   })
   return
  }
  if(op==='tagAlias'){
   const alias=val('alias'),canonicalTag=val('canonicalTag')
   if(!alias||!canonicalTag)throw Error('请填写别名和标准标签')
   if(alias.length>64||canonicalTag.length>64)throw Error('别名和标准标签不能超过 64 个字符')
   await admExtraDo(form,async()=>{
    const d=await api('/api/v1/admin/taxonomy/tag-aliases','post',{alias,canonicalTag})
    showResult('admExtraTagAliasResult',admExtraSuccess('标签别名已保存',(d?.alias||alias)+' → '+(d?.canonicalTag||canonicalTag),admExtraMeta([['clock',d?.createdAt?admTime(d.createdAt):'—']]),'tag','yellow'))
    form.reset();notice('标签别名已保存',1);await admExtraRefreshTagAliases()
   })
   return
  }
  if(op==='auditExport'){
   const limit=Number(val('limit')||'200')
   if(!Number.isInteger(limit)||limit<1||limit>1000)throw Error('导出条数需为 1–1000 的整数')
   await admExtraDo(form,async()=>{
    const text=String((await api('admin/audit/export?limit='+encodeURIComponent(String(limit))))??'')
    admState.extraExportText=text
    const lines=text.trim()?text.trim().split(/\r?\n/):[]
    showResult('admExtraAuditExportRes',admExtraSuccess('审计日志已导出','后端返回 '+lines.length+' 行 JSONL（首行为校验头）。','<div class="admRuleResultActions"><button type="button" class="admAct purple" data-extra-act="downloadExport">'+icon('download')+'下载 JSONL 文件</button></div><pre class="admExtraPre">'+esc(text)+'</pre>','download','purple'))
    notice('审计日志已导出',1)
   })
   return
  }
  if(op==='badgeCreate'){
   if(!admExtraIsAdmin())throw Error('新建徽章需要管理员权限')
   const code=val('code'),name=val('name')
   if(!code||!name)throw Error('请填写徽章标识和名称')
   await admExtraDo(form,async()=>{
    const d=await api('admin/badges','post',{code,name,description:val('description')||undefined,iconKey:val('iconKey')||undefined,category:val('category')||undefined})
    admState.extraBadgeFlash={title:'徽章已创建',desc:(d?.name||name)+'（'+(d?.code||code)+'）已写入徽章列表。',rows:admExtraMeta([['trophy',d?.name||name],['tag',d?.category||'未分类']]),ic:'trophy',tone:'green'}
    notice('徽章已创建',1);await admExtraRenderBadges()
   })
   return
  }
  if(op==='badgeGrant'){
   if(!admExtraIsMod())throw Error('当前账号没有授予徽章的权限')
   const uid=val('userId'),bid=val('badgeId')
   if(!/^\d+$/.test(uid))throw Error('用户 ID 必须是纯数字')
   if(!bid)throw Error('请选择徽章')
   const badge=(admState.extraBadgeCache||[]).find(b=>String(b.id)===String(bid))
   await admExtraDo(form,async()=>{
    const d=await api('admin/badges/grant','post',{userId:uid,badgeId:bid,reason:val('reason')||undefined})
    admState.extraBadgeFlash={title:'徽章已授予',desc:'已把「'+(badge?.name||('徽章 #'+admShortId(bid)))+'」授予用户 #'+uid+'。',rows:admExtraMeta([['user','用户 #'+uid],['trophy',badge?.name||('徽章 #'+admShortId(bid))],['clock',d?.grantedAt?admTime(d.grantedAt):'—']]),ic:'trophy',tone:'green'}
    notice('徽章已授予',1);await admExtraRenderBadges()
   })
   return
  }
  if(op==='anonReveal'){
   if(!admExtraIsMod())throw Error('当前账号没有匿名揭示权限')
   const type=val('targetType'),id=val('targetId')
   if(type!=='TOPIC'&&type!=='POST')throw Error('目标类型无效')
   if(!/^\d+$/.test(id))throw Error('目标 ID 必须是纯数字')
   const run=async()=>{
    const d=await api('admin/forum/anonymous/reveal?targetType='+encodeURIComponent(type)+'&targetId='+encodeURIComponent(id))
    const author=String(d?.realAuthorUserId??'')
    showResult('admExtraRevealResult',admExtraSuccess('已揭示匿名作者','此操作已写入审计日志（FORUM_ANONYMOUS_REVEAL）。',
     admExtraMeta([['eyeOff','类型 '+esc(d?.targetType||type)],['hash','目标 #'+esc(d?.targetId||id)],['user','匿名别名 '+(d?.anonymousAlias||'—')]])
     +'<div class="admRuleCfgValue"><small class="admExtraLabel">真实作者</small><b class="admExtraMono">用户 #'+esc(author||'—')+'</b></div>'
     +(author?'<div class="admRuleResultActions">'+btn('xadm:uopen:'+esc(author),icon('user')+'去用户溯源查人','admAct green')+'</div>':''),
     'eyeOff','purple'))
    notice('已揭示匿名作者',1)
   }
   if(typeof admMgrAsk==='function')admMgrAsk('揭示匿名作者','此操作会写入审计日志。确认揭示 '+(type==='TOPIC'?'话题':'帖子')+' #'+id+' 的真实作者？',run,'purple')
   else await run()
   return
  }
  if(op==='oidcCreate'){
   const clientId=val('clientId'),clientName=val('clientName')
   if(!/^[A-Za-z0-9._-]+$/.test(clientId)||clientId.length>100)throw Error('clientId 只能包含字母、数字、点、下划线或短横线，最多 100 位')
   if(!clientName)throw Error('请填写客户端名称')
   if(clientName.length>150)throw Error('客户端名称最多 150 个字符')
   if(val('clientSecret').length>200)throw Error('clientSecret 最多 200 个字符')
   const redirectUris=admExtraSplitLines(fd.get('redirectUris'))
   if(!redirectUris.length)throw Error('请至少填写一个回调地址')
   if(redirectUris.length>20)throw Error('回调地址最多 20 个')
   for(const u of redirectUris){
    if(u.length>500)throw Error('单个回调地址最多 500 个字符')
    if(u.includes('*'))throw Error('回调地址不能包含 * 通配符')
    let uri;try{uri=new URL(u)}catch(e){throw Error('回调地址格式不正确：'+u)}
    if(uri.username||uri.password)throw Error('回调地址不能包含用户信息')
    if(uri.hash)throw Error('回调地址不能包含锚点 #')
    if(uri.protocol==='http:'&&!['localhost','127.0.0.1'].includes(uri.hostname))throw Error('非 localhost 的回调地址必须使用 HTTPS')
    if(uri.protocol!=='http:'&&uri.protocol!=='https:')throw Error('回调地址只支持 http/https')
   }
   const scopes=val('scopes')?admExtraSplitList(val('scopes')):[]
   if(scopes.length>20)throw Error('scopes 最多 20 个')
   for(const sc of scopes)if(!/^[a-z0-9._-]{1,64}$/.test(sc))throw Error('scope 格式不正确：'+sc+'（仅小写字母、数字、点、下划线和短横线）')
   const body={clientId,clientName,redirectUris}
   if(val('clientSecret'))body.clientSecret=val('clientSecret')
   if(scopes.length)body.scopes=scopes
   await admExtraDo(form,async()=>{
    const d=await api('/api/v1/admin/oidc/clients','post',body)
    showResult('admExtraOidcResult',admExtraOidcMapHTML(d))
    form.reset();notice('OIDC 客户端已注册',1)
   })
   return
  }
  if(op==='oidcGet'){
   const clientId=val('clientId')
   if(!clientId)throw Error('请填写 clientId')
   await admExtraDo(form,async()=>{
    const d=await api('admin/oidc/clients/'+encodeURIComponent(clientId))
    showResult('admExtraOidcResult',admExtraOidcMapHTML(d))
    notice('客户端查询完成',1)
   })
   return
  }
  if(await admExtraHandleNewSubmit(op,{form,fd,val,showResult,setErr}))return
  throw Error('未知操作：'+op)
 }catch(ex){
  setErr(admExtraZh((ex&&ex.message)||String(ex)))
  if(ex&&ex.status===403)notice(admExtraZh((ex&&ex.message)||'权限不足'),0)
 }
},true)

/* ---------- 点击处理：移除黑名单 / 下载导出 ---------- */
document.addEventListener('click',e=>{
 const del=e.target.closest('[data-extra-act="delHash"]')
 if(del){
  const id=del.dataset.id;if(!id)return
  const run=async()=>{
   await api('admin/media-hashes/blocked/'+encodeURIComponent(id),'delete')
   const res=$('#admExtraHashResult');if(res)res.innerHTML=''
   notice('黑名单规则已移除',1);await admExtraReloadHashList()
  }
  if(typeof admMgrAsk==='function')admMgrAsk('移除媒体黑名单','确认从黑名单删除这条 dHash？之后新上传不会再按它拦截。',run,'red')
  else run().catch(ex=>notice((ex&&ex.message)||'移除失败',0))
  return
 }
 const dl=e.target.closest('[data-extra-act="downloadExport"]')
 if(dl){
  if(!admState.extraExportText)return
  const blob=new Blob([admState.extraExportText],{type:'application/x-ndjson;charset=utf-8'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download='fuzzstar-audit-export-'+Date.now()+'.jsonl'
  document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  return
 }
})
/* 治理补充页：列表刷新按钮 */
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-extra-act]');if(!a)return
 const act=a.dataset.extraAct
 if(act==='refreshRecentAudit'){admExtraLoadRecentAudit();return}
 if(act==='refreshGrowthLevels'){admExtraLoadGrowthLevels();return}
 if(act==='refreshCreatorPending'){admExtraLoadCreatorPending();return}
 if(act==='refreshCopyrightClaims'){admExtraLoadCopyrightClaims();return}
 if(act==='refreshConvSubmissions'){admExtraLoadConvSubmissions();return}
})

/* ---------- 论坛裁决：话题状态 / 移动合并拆分 ---------- */
function admExtraRenderForumTopicState(sub,body){
 body.innerHTML=admExtraPanel(sub,
  admExtraForm({t:'话题状态操作',ic:'shield',tone:'green'},'forumTopicState',
   '<div class="admFormRow"><label>话题 ID <em>*</em><input name="topicId" required pattern="[0-9]+" maxlength="20" placeholder="例如 1001"></label><label>操作 <em>*</em><select name="action"><option value="PIN">置顶（PIN）</option><option value="ESSENCE">精华（ESSENCE）</option><option value="LOCK">锁定（LOCK）</option><option value="SINK">下沉（SINK）</option><option value="SLOW">慢速模式（SLOW）</option><option value="WIKI">百科帖（WIKI）</option></select></label></div>'
   +'<div class="admFormRow"><label>置顶范围（PIN 时使用）<select name="pinScope"><option value="NONE">取消置顶（NONE）</option><option value="BOARD">版块置顶（BOARD）</option><option value="GLOBAL">全局置顶（GLOBAL）</option></select></label><label>开关值（ESSENCE / LOCK / SINK / WIKI 时使用）<select name="value"><option value="true">开启 / 是（true）</option><option value="false">关闭 / 否（false）</option></select></label><label>慢速秒数（SLOW 时使用）<input name="seconds" type="number" min="0" max="86400" step="1" placeholder="0–86400"></label></div>'
   +'<p class="admFormHint">'+icon('info')+'PATCH /api/v1/forum/topics/{topicId}/pin、/essence、/lock、/sink、/slow-mode、/wiki：按「操作」调用对应接口，只使用该操作需要的参数。</p>','执行话题操作')
  +admExtraResultBox('admExtraForumStateRes')
  +admExtraForm({t:'采纳最佳答案',ic:'checkSmall',tone:'purple'},'forumMarkSolved',
   '<div class="admFormRow"><label>话题 ID <em>*</em><input name="topicId" required pattern="[0-9]+" maxlength="20" placeholder="例如 1001"></label><label>回复 ID <em>*</em><input name="postId" required pattern="[0-9]+" maxlength="20" placeholder="例如 2002"></label></div>'
   +'<p class="admFormHint">'+icon('checkSmall')+'POST /api/v1/forum/topics/{topicId}/solved?postId=…：话题作者也可在话题详情楼层里直接采纳。</p>','采纳最佳答案')
  +admExtraResultBox('admExtraForumSolvedRes'))
}
function admExtraRenderForumTopicMove(sub,body){
 body.innerHTML=admExtraPanel(sub,
  admExtraForm({t:'移动话题',ic:'workflow',tone:'green'},'forumMove',
   '<div class="admFormRow"><label>话题 ID <em>*</em><input name="topicId" required pattern="[0-9]+" maxlength="20" placeholder="源话题 ID"></label><label>目标版块 ID <em>*</em><input name="targetBoardId" required pattern="[0-9]+" maxlength="20" placeholder="新版块 ID"></label></div>'
   +'<p class="admFormHint">POST /api/v1/forum/topics/{topicId}/move?targetBoardId=…</p>','移动话题')
  +admExtraResultBox('admExtraForumMoveRes')
  +admExtraForm({t:'合并话题',ic:'workflow',tone:'purple'},'forumMerge',
   '<div class="admFormRow"><label>源话题 ID <em>*</em><input name="topicId" required pattern="[0-9]+" maxlength="20" placeholder="被合并的话题"></label><label>目标话题 ID <em>*</em><input name="targetTopicId" required pattern="[0-9]+" maxlength="20" placeholder="接收回复的话题"></label></div>'
   +'<p class="admFormHint">POST /api/v1/forum/topics/{topicId}/merge?targetTopicId=…：源话题的所有回复会移入目标话题，源话题随后锁定并下沉。</p>','合并话题')
  +admExtraResultBox('admExtraForumMergeRes')
  +admExtraForm({t:'拆分话题',ic:'workflow',tone:'yellow'},'forumSplit',
   '<div class="admFormRow"><label>源话题 ID <em>*</em><input name="topicId" required pattern="[0-9]+" maxlength="20" placeholder="源话题 ID"></label><label>回复 ID 列表 <em>*</em><input name="postIds" required maxlength="1000" placeholder="用逗号分隔，例如 2001,2002"></label></div>'
   +'<div class="admFormRow"><label>目标版块 ID <em>*</em><input name="targetBoardId" required pattern="[0-9]+" maxlength="20" placeholder="新版块 ID"></label><label>新话题标题 <em>*</em><input name="newTitle" required maxlength="200" placeholder="拆分后新话题的标题"></label></div>'
   +'<p class="admFormHint">POST /api/v1/forum/topics/{topicId}/split：请求体包含 postIds、targetBoardId、newTitle，一次最多 100 条回复。</p>','拆分话题')
  +admExtraResultBox('admExtraForumSplitRes'))
}

/* ---------- 版权投诉：列表 / 审核 / 恢复 ---------- */
function admExtraRenderCopyrightClaims(sub,body){
 body.innerHTML=admExtraPanel(sub,
  '<div class="admRuleResultActions"><label class="admExtraInline"><span>状态筛选</span><select id="admExtraCopyrightStatus"><option value="">全部</option><option value="PENDING">待处理（PENDING）</option><option value="TAKEDOWN_APPLIED">已下架（TAKEDOWN_APPLIED）</option><option value="REJECTED">已驳回（REJECTED）</option><option value="COUNTER_NOTICE_FILED">已提交反通知（COUNTER_NOTICE_FILED）</option><option value="RESTORED">已恢复（RESTORED）</option></select></label><button type="button" class="admAct purple" data-extra-act="refreshCopyrightClaims">'+icon('refreshCw')+'刷新列表</button></div>'
  +'<div id="admExtraCopyrightList">'+admExtraLoadingHTML('正在加载版权投诉…')+'</div>'
  +admExtraForm({t:'审核版权投诉',ic:'scale',tone:'red'},'copyrightReview',
   '<div class="admFormRow"><label>投诉编号 <em>*</em><input name="id" required pattern="[0-9]+" maxlength="20" placeholder="填写上方卡片里的编号"></label><label>审核结果 <em>*</em><select name="approve"><option value="true">通过并下架（APPROVE）</option><option value="false">驳回投诉（REJECT）</option></select></label></div>'
   +'<label>审核备注 note<textarea name="note" rows="3" maxlength="1000" placeholder="选填，最多 1000 字"></textarea></label>'
   +'<p class="admFormHint">POST /api/v1/compliance/copyright/claims/{id}/review：通过后会下架被投诉内容。</p>','提交审核')
  +admExtraResultBox('admExtraCopyrightReviewRes')
  +admExtraForm({t:'反通知后恢复内容',ic:'refreshCw',tone:'green'},'copyrightRestore',
   '<div class="admFormRow"><label>投诉编号 <em>*</em><input name="id" required pattern="[0-9]+" maxlength="20" placeholder="已收到反通知的投诉编号"></label></div>'
   +'<label>恢复备注 note<textarea name="note" rows="3" maxlength="1000" placeholder="选填，例如：反通知理由成立，恢复内容"></textarea></label>'
   +'<p class="admFormHint">POST /api/v1/compliance/copyright/claims/{id}/restore：审核反通知后恢复被下架内容。</p>','恢复内容')
  +admExtraResultBox('admExtraCopyrightRestoreRes'))
 const sel=$('#admExtraCopyrightStatus');if(sel)sel.onchange=()=>admExtraLoadCopyrightClaims()
 admExtraLoadCopyrightClaims()
}
async function admExtraLoadCopyrightClaims(){
 const box=$('#admExtraCopyrightList');if(!box)return
 box.innerHTML=admExtraLoadingHTML('正在加载版权投诉…')
 try{
  const status=$('#admExtraCopyrightStatus')?.value||''
  const data=await api('/api/v1/compliance/copyright/claims'+(status?'?status='+encodeURIComponent(status):''))
  const list=Array.isArray(data)?data:[]
  if(!box.isConnected)return
  if(!list.length){box.innerHTML='<div class="admRuleEmpty">'+icon('checkSmall')+'<b>暂无版权投诉</b><small>当前筛选条件下没有投诉记录。</small></div>';return}
  box.innerHTML='<div class="admOpsList">'+list.map(x=>{
   x=x&&typeof x==='object'?x:{}
   const tone=x.status==='TAKEDOWN_APPLIED'?'red':x.status==='PENDING'?'yellow':x.status==='REJECTED'?'purple':x.status==='COUNTER_NOTICE_FILED'?'green':'green'
   return '<article class="admCard2 '+admToneClass(tone)+'"><div class="admCardHead"><span class="admTypeIcon">'+icon('scale')+'</span><span class="admTypeName"><b>投诉 #'+esc(String(x.id??'—'))+' · '+esc(String(x.status||'—'))+'</b><small>'+esc(String(x.targetType||'—'))+' #'+esc(String(x.targetId??'—'))+' · 投诉人 '+esc(String(x.claimantName||'—'))+'</small></span><span class="admToneBadge">'+icon('clock')+esc(admTime(x.createdAt))+'</span></div>'
    +admExtraMeta([['user','联系方式：'+String(x.claimantContact||'—')],x.originalWorkUrl?['link','原创链接：'+x.originalWorkUrl]:null,x.proofMediaIds?.length?['image','证明媒体：'+x.proofMediaIds.join(', ')]:null])
    +(x.statement?'<div class="admRuleCfgValue"><small class="admExtraLabel">投诉说明</small>'+admExtraFold('投诉说明',x.statement)+'</div>':'')
    +(x.counterNoticeStatement?'<div class="admRuleCfgValue"><small class="admExtraLabel">反通知说明</small>'+admExtraFold('反通知说明',x.counterNoticeStatement)+'</div>':'')
    +admExtraMeta([x.reviewNote?['info','审核备注：'+x.reviewNote]:null,x.reviewedAt?['clock','审核于 '+admTime(x.reviewedAt)]:null])
    +'</article>'
  }).join('')+'</div>'
 }catch(e){if(box.isConnected)box.innerHTML=admExtraErrHTML(e,'加载版权投诉')}
}

/* ---------- 会展管理：创建会展 / 投稿与认领审核 ---------- */
function admExtraRenderConvCreate(sub,body){
 body.innerHTML=admExtraPanel(sub,
  admExtraForm({t:'创建会展词条',ic:'calendar',tone:'green'},'conventionCreate',
   '<div class="admFormRow"><label>会展 slug <em>*</em><input name="slug" required maxlength="63" pattern="[a-z0-9][a-z0-9-]{1,62}" placeholder="小写字母、数字或短横线，例如 christmas-furry-2026"></label><label>会展名称 <em>*</em><input name="name" required maxlength="160" placeholder="例如 圣诞兽聚"></label></div>'
   +'<div class="admFormRow"><label>城市 <em>*</em><input name="city" required maxlength="80" placeholder="例如 上海"></label><label>场馆名称<input name="venueName" maxlength="200" placeholder="例如 国家会展中心"></label></div>'
   +'<div class="admFormRow"><label>开始日期 <em>*</em><input name="startDate" type="date" required></label><label>结束日期 <em>*</em><input name="endDate" type="date" required></label></div>'
   +'<div class="admFormRow"><label>封面媒体 ID（选填）<input name="coverMediaId" pattern="[0-9]+" maxlength="20" placeholder="媒体 ID"></label><label>官方信息链接（选填）<input name="officialInfoUrl" maxlength="500" placeholder="https://…"></label></div>'
   +'<label>摘要 summary<textarea name="summary" rows="3" maxlength="2000" placeholder="会展简介"></textarea></label>'
   +'<label>详情 detailMarkdown<textarea name="detailMarkdown" rows="5" maxlength="20000" placeholder="支持 Markdown 的会展详情"></textarea></label>'
   +'<p class="admFormHint">'+icon('info')+'POST /api/v1/conventions：管理员和版主可创建纯信息会展词条，无需票务字段。</p>','创建会展')
  +admExtraResultBox('admExtraConvCreateRes'))
}
function admExtraRenderConvCommunity(sub,body){
 body.innerHTML=admExtraPanel(sub,
  '<div class="admRuleResultActions"><button type="button" class="admAct purple" data-extra-act="refreshConvSubmissions">'+icon('refreshCw')+'刷新待审核投稿</button></div>'
  +'<div id="admExtraConvSubmissionList">'+admExtraLoadingHTML('正在加载待审核会展投稿…')+'</div>'
  +admExtraForm({t:'审核会展投稿 / 纠错',ic:'eyeCheck',tone:'green'},'convSubmissionReview',
   '<div class="admFormRow"><label>投稿编号 <em>*</em><input name="id" required pattern="[0-9]+" maxlength="20" placeholder="填写上方卡片里的编号"></label><label>审核结果 <em>*</em><select name="approve"><option value="true">通过（APPROVE）</option><option value="false">驳回（REJECT）</option></select></label></div>'
   +'<label>审核备注 note<textarea name="note" rows="3" maxlength="500" placeholder="选填，最多 500 字"></textarea></label>'
   +'<p class="admFormHint">POST /api/v1/conventions/community/submissions/{id}/review：通过 NEW_CONVENTION 会创建新会展，通过 CORRECTION 会更新目标会展信息。</p>','提交审核')
  +admExtraResultBox('admExtraConvSubmissionReviewRes')
  +admExtraForm({t:'审核主办方认领',ic:'shieldCheck',tone:'purple'},'convClaimReview',
   '<div class="admFormRow"><label>认领申请编号 claimId <em>*</em><input name="claimId" required pattern="[0-9]+" maxlength="20" placeholder="用户提交的认领申请 ID"></label><label>审核结果 <em>*</em><select name="approve"><option value="true">通过（APPROVE）</option><option value="false">驳回（REJECT）</option></select></label></div>'
   +'<label>审核备注 note<textarea name="note" rows="3" maxlength="500" placeholder="选填，最多 500 字"></textarea></label>'
   +'<p class="admFormHint">POST /api/v1/conventions/community/claims/{claimId}/review：只处理状态为 PENDING_REVIEW 的认领申请。</p>','审核认领')
  +admExtraResultBox('admExtraConvClaimReviewRes'))
 admExtraLoadConvSubmissions()
}
async function admExtraLoadConvSubmissions(){
 const box=$('#admExtraConvSubmissionList');if(!box)return
 box.innerHTML=admExtraLoadingHTML('正在加载待审核会展投稿…')
 try{
  const data=await api('/api/v1/conventions/community/submissions/pending')
  const list=Array.isArray(data)?data:[]
  if(!box.isConnected)return
  if(!list.length){box.innerHTML='<div class="admRuleEmpty">'+icon('checkSmall')+'<b>暂无待审核投稿</b><small>当前没有等待审核的会展投稿或纠错。</small></div>';return}
  box.innerHTML='<div class="admOpsList">'+list.map(x=>{
   x=x&&typeof x==='object'?x:{}
   const tone=x.submissionType==='CORRECTION'?'purple':'green'
   return '<article class="admCard2 '+admToneClass(tone)+'"><div class="admCardHead"><span class="admTypeIcon">'+icon('calendar')+'</span><span class="admTypeName"><b>投稿 #'+esc(String(x.id??'—'))+' · '+esc(String(x.name||'—'))+'</b><small>'+esc(String(x.submissionType||'—'))+(x.slug?' · /'+esc(x.slug):'')+' · 状态 '+esc(String(x.status||'PENDING'))+'</small></span><span class="admToneBadge">'+icon('clock')+esc(admTime(x.createdAt))+'</span></div>'
    +admExtraMeta([x.targetConventionId?['calendar','目标会展 #'+x.targetConventionId]:null,[ 'location',(x.city||'—')+(x.venue?' · '+x.venue:'')],(x.startDate||x.endDate)?['clock',(x.startDate||'—')+' ~ '+(x.endDate||'—')]:null,x.websiteUrl?['link','官网：'+x.websiteUrl]:null])
    +admExtraMeta([['user','提交用户 #'+(x.submittedBy??'—')],x.sourceProofUrl?['link','来源证明：'+x.sourceProofUrl]:null])
    +(x.description?'<div class="admRuleCfgValue"><small class="admExtraLabel">说明</small>'+admExtraFold('说明',x.description)+'</div>':'')
    +'</article>'
  }).join('')+'</div>'
 }catch(e){if(box.isConnected)box.innerHTML=admExtraErrHTML(e,'加载待审核会展投稿')}
}
