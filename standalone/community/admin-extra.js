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
  'redirect_uri must not contain fragment':'回调地址不能包含锚点 #'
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
if(admExtraDeadMod)admExtraDeadMod.subs.push({key:'mqProviders',t:'MQ 供应商',d:'查看当前生效与预留的消息队列适配器状态',p:'admin/outbox/mq-providers',m:'get'})
ADM_OPS_MODULES.push({key:'oidc',t:'OIDC 接入',ic:'key',subs:[
 {key:'oidcReg',t:'注册客户端',d:'注册 OAuth 2.1 + OIDC 客户端（强制 PKCE 与精确回调地址）',p:'admin/oidc/clients',m:'post'},
 {key:'oidcGet',t:'查询客户端',d:'按 clientId 查询已注册客户端',p:'admin/oidc/clients/{clientId}',m:'get'}
]})
const _admOpsLoad=admOpsLoad,_admOpsRender=admOpsRender
admOpsLoad=async function(){
 const mod=admOpsMod(),sub=admOpsSub()
 if(mod.key==='oidc'||sub.key==='mqProviders')return admExtraOpsLoad(mod,sub)
 return _admOpsLoad()
}
admOpsRender=function(data,sub){
 if(sub.key==='oidcReg'||sub.key==='oidcGet'||sub.key==='mqProviders')return admExtraOpsRender(data,sub)
 return _admOpsRender(data,sub)
}
let admExtraOpsSeq=0
async function admExtraOpsLoad(mod,sub){
 const box=admOpsBox();if(!box)return
 const my=++admExtraOpsSeq
 box.innerHTML=admOpsEmptyHTML('refreshCw','正在加载「'+esc(sub.t)+'」…')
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
