/* 星绒社区 3007 · 私信 / 通知独立页 / 举报 / 拉黑 / 未成年保护 / 通行证 */

/* ---------- 通行证数据 ---------- */
const CARD_KEY = 'xingrong:card'
function cardMeta() {
  try { return JSON.parse(localStorage.getItem(CARD_KEY) || '{}') } catch { return {} }
}
function saveCardMeta(patch) {
  const next = { ...cardMeta(), ...patch }
  try { localStorage.setItem(CARD_KEY, JSON.stringify(next)) } catch {}
  return next
}
function passCardHTML(opts = {}) {
  const p = opts.profile || meState?.data || {}
  const meta = cardMeta()
  const name = opts.name ?? (p.nickname || user?.nickname || user?.username || '未命名')
  const handle = p.username || user?.username || ''
  const birth = meta.birth || p.birthday || ''
  const gender = meta.gender || p.genderLabel || ''
  const species = meta.species || p.species || ''
  return '<div class="passCard' + (opts.small ? ' small' : '') + '">'
    + '<div class="pcTop"><div class="pcAva">' + (opts.avatar ? '<img alt="" src="' + esc(opts.avatar) + '">' : esc(Array.from(name)[0] || '星')) + '</div>'
    + '<div class="pcBrand"><b>XINGRONG</b><small>星绒通行证</small></div></div>'
    + '<div class="pcBottom"><div class="pcName">' + esc(name) + '</div>'
    + '<div class="pcAccount">' + (handle ? '@' + esc(handle) : '未绑定账号') + '</div>'
    + '<div class="pcRows"><span>出生 ' + esc(birth || '未填写') + '</span><span>性别 ' + esc(gender || '未填写') + '</span><span>物种 ' + esc(species || '未填写') + '</span></div></div>'
    + '<div class="pcFoot">FUZZSTAR · COMMUNITY PASS</div></div>'
}
function mountPassCard() {
  const slot = $('#passSlot')
  if (!slot) return
  const p = meState?.data || {}
  slot.innerHTML = passCardHTML({ profile: p, small: true })
  if (p.avatarMediaId) mediaImage(p.avatarMediaId).then(src => {
    const ava = slot.querySelector('.pcAva')
    if (src && ava) ava.innerHTML = '<img alt="" src="' + esc(src) + '">'
  })
}

/* 注册页顶部通行证 + 卡面字段 */
let watchingRegister = false
function watchRegisterCard() {
  if (watchingRegister) return
  watchingRegister = true
  const obs = new MutationObserver(() => {
    const form = dlg.querySelector('form[data-auth="1"]')
    if (!form || form.dataset.cardReady) return
    form.dataset.cardReady = '1'
    const holder = document.createElement('div')
    holder.className = 'registerCard'
    holder.innerHTML = '<div id="regCardSlot"></div>'
      + '<div class="regCardFields">'
      + '<label>出生日期<input type="date" data-card="birth" max="' + new Date().toISOString().slice(0, 10) + '"></label>'
      + '<label>性别<select data-card="gender"><option value="">未选择</option><option>男</option><option>女</option><option>非二元</option><option>不愿透露</option></select></label>'
      + '<label>物种<select data-card="species"><option value="">未选择</option><option>狐</option><option>龙</option><option>猫</option><option>犬</option><option>兔</option><option>狼</option><option value="custom">自定义</option></select></label>'
      + '<label class="customSpecies" hidden>自定义物种<input type="text" data-card="speciesCustom" maxlength="24" placeholder="例如：雪豹"></label>'
      + '</div>'
    form.insertBefore(holder, form.firstChild)
    const draw = () => {
      const nick = form.elements.nickname?.value || '你的名字'
      const meta = cardMeta()
      const slot = holder.querySelector('#regCardSlot')
      if (slot) slot.innerHTML = passCardHTML({ name: nick, profile: { username: '' }, ...meta })
    }
    holder.querySelectorAll('[data-card]').forEach(el => {
      el.addEventListener('input', () => {
        const key = el.dataset.card
        if (key === 'species') {
          const custom = holder.querySelector('.customSpecies')
          if (custom) custom.hidden = el.value !== 'custom'
        }
        if (key === 'speciesCustom') saveCardMeta({ species: el.value })
        else if (key !== 'species') saveCardMeta({ [key]: el.value })
        else saveCardMeta({ species: el.value === 'custom' ? (holder.querySelector('[data-card=speciesCustom]')?.value || '') : el.value })
        draw()
      })
    })
    if (form.elements.nickname) form.elements.nickname.addEventListener('input', draw)
    draw()
  })
  obs.observe(dlg, { childList: true, subtree: true })
}

/* ---------- 私信 ---------- */
let dmState = { cursor: null, hasMore: false, items: [], conv: null, msgCursor: null, convHasMore: false }
function dmTime(t) { return String(t || '').slice(0, 16).replace('T', ' ') }

function inboxHeader(dm){
return '<div class="subHead"><h1>消息</h1>'+(!dm&&user?btn('readAll','通知全部已读','link push'):'')+'</div><div class="subTabs inboxTabs">'+btn('ntfAll','全部消息',!dm&&!ntfState.unreadOnly?'on':'')+btn('dmPage','私信',dm?'on':'')+btn('ntfUnread','未读',!dm&&ntfState.unreadOnly?'on':'')+'</div>'
}
function notificationRow(n){
const dm=n.type==='DM_MESSAGE'
const symbol=dm?'forum':({LIKE:'heart',COMMENT:'comment',FOLLOW:'user',NEW_DEVICE_LOGIN:'shield'})[n.type]||'bell'
const title=n.title||n.payload?.title||(dm?'收到新私信':notifText[n.type])||'社区通知'
const text=n.body||n.content||n.payload?.content||n.payload?.body||''
return btn('ar:'+n.id,'<i>'+icon(symbol)+'</i><span><b>'+esc(title)+'</b><small>'+esc([text,dmTime(n.createdAt)].filter(Boolean).join(' · '))+'</small></span>'+(n.isRead?'':'<em class="dotMark"></em>'),'notifRow'+(n.isRead?'':' unread'))
}
function messagesPage() {
  document.body.classList.add('subpage')
  document.title = '私信 · 星绒社区'
  $('#hero').className = 'nohero'; $('#hero').innerHTML = ''
  $('#content').className = 'subPage'
  $('#content').innerHTML = inboxHeader(true)
    + '<div id="dmBox"><div class="meEmpty">' + icon('refresh') + '<span>加载中</span></div></div>'
  bar()
  if(user)refreshUnread()
  const conv = new URLSearchParams(location.search).get('conv')
  if (user && /^\d{1,19}$/.test(conv)) openConversation(conv)
  else loadConversations(true)
}
async function loadConversations(reset) {
  const box = $('#dmBox')
  if (!box) return
  if (reset) { dmState.cursor = null; dmState.items = [] }
  if (!user) { box.innerHTML = '<div class="meEmpty">' + icon('lock') + '<span>登录后查看私信</span>' + btn('a0', '登录', 'primary') + '</div>'; return }
  try {
    const v = await api('dm/conversations?limit=20' + (dmState.cursor ? '&cursor=' + encodeURIComponent(dmState.cursor) : ''))
    if(!box.isConnected)return
    const arr = v?.items || []
    dmState.items = reset ? arr : dmState.items.concat(arr)
    dmState.cursor = v?.nextCursor || null
    dmState.hasMore = !!v?.hasMore
    if (!box.isConnected) return
    box.innerHTML = dmState.items.length
      ? '<div class="dmList">' + dmState.items.map(c => btn('msgOpen:' + c.id, '<i>' + icon('forum') + '</i><span><b data-peer="'+esc(c.otherUserId)+'">用户 ' + esc(String(c.otherUserId).slice(-4)) + '</b><small>' + esc(c.preview || (c.state === 'PENDING' ? '等待对方回复' : '开始聊天')) + '</small></span><em>' + esc(dmTime(c.lastMessageAt))+(c.unreadCount?'<strong>'+esc(c.unreadCount)+'</strong>':'') + '</em>', 'dmRow' + (c.unreadCount ? ' unread' : ''))).join('') + '</div>'
      + (dmState.hasMore ? '<div class="loadMore">' + btn('dmMore', '加载更多', 'link') + '</div>' : '')
      : '<div class="meEmpty">' + icon('forum') + '<span>还没有私信。在作品详情里点作者旁的「私信」发起对话。</span></div>'
    const ids=[...new Set(dmState.items.map(c=>String(c.otherUserId)).filter(x=>/^\d+$/.test(x)))]
    if(ids.length)api('users/lookup','post',{ids:ids.slice(0,50)}).then(v=>{
      for(const peer of asList(v))if(/^\d+$/.test(peer.id)&&peer.nickname)box.querySelectorAll('[data-peer="'+peer.id+'"]').forEach(b=>b.textContent=peer.nickname)
    }).catch(()=>{})
  } catch(e) { box.innerHTML = '<div class="meEmpty">' + icon('alert') + '<span>' + esc(e.message) + '</span></div>' }
}
async function openConversation(id, reset = true) {
  const box = $('#dmBox')
  if (!box) return
  if(!user||!/^\d{1,19}$/.test(id))return
  dmState.conv = id
  history.replaceState(null, '', '/messages?conv=' + encodeURIComponent(id))
  box.innerHTML = '<div class="dmThreadHead">' + btn('dmBack', icon('arrowLeft') + '私信', 'link') + '</div><div id="dmMessages" class="meEmpty">' + icon('refresh') + '<span>加载中</span></div>'
    + '<form id="dmSend" data-conv="' + esc(id) + '" class="dmSend"><input name="body" maxlength="4000" placeholder="输入消息…" autocomplete="off" required><button class="primary">发送</button></form>'
  localAction(box.querySelector('.dmThreadHead'),'隐藏会话',async()=>{
    if(!confirm('从私信列表隐藏这段会话？'))return
    await api('dm/conversations/'+id+'/hide','post')
    if(dmState.conv===id&&box.querySelector('#dmSend')){history.replaceState(null,'','/messages');await loadConversations(true)}
  })
  if (reset) { dmState.msgCursor = null }
  await loadMessages(id, reset)
}
async function loadMessages(id, reset) {
  const box = $('#dmMessages')
  if (!box) return
  try {
    const v = await api('dm/conversations/' + id + '/messages?limit=50' + (dmState.msgCursor ? '&cursor=' + encodeURIComponent(dmState.msgCursor) : ''))
    const arr = v?.items || []
    if(!box.isConnected)return
    dmState.msgCursor = v?.nextCursor || null
    const mine = await ownId()
    if (!box.isConnected) return
    dmState.messages=[...new Map([...(reset?[]:dmState.messages||[]),...arr].map(x=>[x.id,x])).values()].sort((a,b)=>Date.parse(a.createdAt)-Date.parse(b.createdAt))
    const before=box.scrollHeight-box.scrollTop
    const html = dmState.messages.map(m => '<div class="bubble ' + (String(m.senderId) === mine ? 'me' : 'other') + '"><p>' + esc(m.body) + '</p><small>' + esc(dmTime(m.createdAt)) + '</small></div>').join('')
    box.className = 'dmMessages'
    box.innerHTML = (v?.hasMore ? '<div class="loadMore">' + btn('dmMsgMore', '加载更早', 'link') + '</div>' : '') + (html || '<div class="meEmpty">' + icon('forum') + '<span>还没有消息</span></div>')
    box.scrollTop = reset?box.scrollHeight:box.scrollHeight-before
    if(reset&&arr.some(m=>String(m.senderId)!==mine&&!m.readAt)){
      try{await api('dm/conversations/'+id+'/read','post');refreshUnread()}catch{notice('会话已读状态未同步')}
    }
  } catch(e) { box.innerHTML = '<div class="meEmpty">' + icon('alert') + '<span>' + esc(e.message) + '</span></div>' }
}
function dmCompose(userId) {
  if (!user) return account(0)
  modal('发起私信', '<p class="muted">第一条消息会作为破冰消息发送，对方回复后即可继续聊天。</p>'
    + '<form id="dmComposeForm" data-user="' + esc(userId) + '"><textarea name="body" maxlength="4000" placeholder="写一句破冰语…" required></textarea><button class="primary">发送</button></form>')
}
async function dmComposeSubmit(f) {
  const body = f.elements.body.value.trim()
  if (!body) return
  try {
    const v = await api('dm/leads', 'post', { targetUserId: f.dataset.user, body })
    const id = v?.id || v?.conversationId
    dlg.close()
    notice('私信已发送')
    if (id) location.assign('/messages?conv=' + encodeURIComponent(id))
  } catch(e) {
    if(e.status === 409) { dlg.close(); notice('已经发过破冰消息，等待对方回复'); location.assign('/messages') }
    else throw e
  }
}
async function dmSendSubmit(f) {
  const body = f.elements.body.value.trim()
  if (!body) return
  try {
    await api('dm/conversations/' + f.dataset.conv + '/messages', 'post', { body })
    f.elements.body.value = ''
    loadMessages(f.dataset.conv, true)
  } catch(e) {
    notice(e.status === 409 ? '对方回复后才能继续发送' : e.message)
  }
}

/* ---------- 通知独立页（分页） ---------- */
let ntfState = { limit: 10, unreadOnly: false, items: [] }
function notificationsPage() {
  document.body.classList.add('subpage')
  document.title = '通知 · 星绒社区'
  $('#hero').className = 'nohero'; $('#hero').innerHTML = ''
  $('#content').className = 'subPage'
  ntfState.unreadOnly=location.search==='?unread'
  $('#content').innerHTML = inboxHeader(false)
    + '<div id="ntfBox"><div class="meEmpty">' + icon('refresh') + '<span>加载中</span></div></div>'
  bar()
  if(user)refreshUnread()
  loadNotifPage(true)
}
async function loadNotifPage(reset) {
  const box = $('#ntfBox')
  if (!box) return
  if (!user) { box.innerHTML = '<div class="meEmpty">' + icon('lock') + '<span>登录后查看通知</span>' + btn('a0', '登录', 'primary') + '</div>'; return }
  if (reset) {ntfState.items = [];box.innerHTML='<div class="meEmpty">加载中…</div>'}
  try {
    const ticket=ntfState.ticket=(ntfState.ticket||0)+1
    const v = await api('notifications?limit=' + ntfState.limit + (ntfState.unreadOnly ? '&unreadOnly=true' : ''))
    const arr = Array.isArray(v) ? v : v?.items || []
    if(ticket!==ntfState.ticket)return
    ntfState.items = arr
    if (!box.isConnected) return
    box.innerHTML = arr.length
      ? '<div class="notifList">' + arr.map(notificationRow).join('') + '</div>'
      + (arr.length >= ntfState.limit ? '<div class="loadMore">' + btn('ntfMore', '加载更多', 'link') + '</div>' : '')
      : '<div class="meEmpty">' + icon('bell') + '<span>' + (ntfState.unreadOnly ? '没有未读通知' : '暂时没有通知') + '</span></div>'
  } catch(e) { box.innerHTML = '<div class="meEmpty">' + icon('alert') + '<span>' + esc(e.message) + '</span></div>' }
}
function notifMore() { ntfState.limit += 10; loadNotifPage(false) }

/* ---------- 举报 ---------- */
const reportReasons = [
  ['NSFW_VIOLATION', '色情或不宜内容'],
  ['SUSPECTED_AI', '疑似 AI 生成'],
  ['ART_THEFT', '盗图或抄袭'],
  ['DOXXING', '泄露隐私'],
  ['HARASSMENT', '骚扰或攻击'],
  ['COMMERCIAL_OR_TICKET_SPAM', '广告或倒票'],
  ['OTHER', '其他']
]
function reportSheet(type, id) {
  if (!user) return account(0)
  modal('举报', '<p class="muted">举报会进入人工审核队列，请如实填写。</p>'
    + '<form id="reportForm" data-type="' + esc(type) + '" data-id="' + esc(id) + '">'
    + '<label>原因<select name="reason">' + reportReasons.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join('') + '</select></label>'
    + '<label>补充说明<textarea name="description" maxlength="2000" placeholder="可选，最多 2000 字"></textarea></label>'
    + '<button class="primary">提交举报</button></form>')
}
async function reportSubmit(f) {
  const reason = f.elements.reason.value
  const description = f.elements.description.value.trim()
  await api('reports', 'post', { targetType: f.dataset.type, targetId: f.dataset.id, reason, description })
  dlg.close(); notice('举报已提交，我们会尽快处理', true)
}

/* ---------- 拉黑 ---------- */
async function blockUser(id) {
  if (!user) return account(0)
  if (!confirm('拉黑后双方将互相看不到内容，确认拉黑？')) return
  await api('blocks/' + id, 'post')
  notice('已拉黑该用户')
  dlg.close()
}
async function unblockUser(id, node) {
  if (!confirm('解除对该用户的拉黑？')) return
  await api('blocks/' + id, 'delete')
  notice('已解除拉黑')
  if (node) { node.closest('.blockRow')?.remove() }
}

/* ---------- 安全与未成年保护 ---------- */
function safetyPage() {
  document.body.classList.add('subpage')
  document.title = '安全与隐私 · 星绒社区'
  $('#hero').className = 'nohero'; $('#hero').innerHTML = ''
  $('#content').className = 'subPage'
  $('#content').innerHTML = '<div class="subHead"><h1>安全与隐私</h1></div><div id="safetyBox"><div class="meEmpty">' + icon('refresh') + '<span>加载中</span></div></div>'
  bar()
  if(location.hash==='#minor'){$('.subHead h1').textContent='未成年人保护';document.title='未成年人保护 · 星绒社区'}
  renderSafety()
}
async function renderSafety() {
  const box = $('#safetyBox')
  if (!box) return
  if (!user) { box.innerHTML = '<div class="meEmpty">' + icon('lock') + '<span>登录后管理安全设置</span>' + btn('a0', '登录', 'primary') + '</div>'; return }
  let minor = null, blocks = []
  try { minor = await api('compliance/minor/status') } catch(e){box.textContent=e.message;return}
  if(location.hash!=='#minor')
  try { blocks = await api('blocks') } catch {}
  const tier = minor?.effectiveTier || 'UNKNOWN'
  const tierText = { ADULT: '成年', TEEN: '青少年', CHILD: '儿童', UNKNOWN: '未声明' }[tier] || tier
  box.innerHTML = '<section class="safetyCard"><h3>未成年保护</h3>'
    + '<div class="safetyRow"><span>年龄状态</span><b class="chip">' + esc(tierText) + '</b></div>'
    + '<div class="safetyRow"><span>青少年模式</span><b>' + (minor?.teenModeEnabled ? '已开启' : '未开启') + '</b></div>'
    + '<div class="safetyRow"><span>宵禁限制</span><b>' + (minor?.curfewActive ? '生效中' : '未生效') + '</b></div>'
    + (minor?.locked ? '<p class="muted">出生信息已锁定，如需更正请走申诉。</p>'
      : '<form id="minorBirth" class="inlineForm"><label>出生年份<input name="year" type="number" min="1900" max="' + new Date().getFullYear() + '" placeholder="1998" required></label>'
      + '<label>月份<input name="month" type="number" min="1" max="12" placeholder="6" required></label><button class="primary">提交</button></form>')
    + '<div class="teenRow"><input name="guardianPin" type="password" id="guardianPin" maxlength="12" placeholder="监护人 PIN"><button type="button" class="link" data-go="teenToggle" data-on="' + (minor?.teenModeEnabled ? '1' : '0') + '">' + (minor?.teenModeEnabled ? '关闭青少年模式' : '开启青少年模式') + '</button></div>'
    + '</section>'
    + (location.hash==='#minor'?'':'<section class="safetyCard"><h3>黑名单</h3><div id="blockList">'
    + (blocks.length ? blocks.map(b => { const u = typeof b === 'object' ? b : { targetUserId: b }; const uid = u.targetUserId || u.id; return '<div class="blockRow"><span>用户 ' + esc(String(uid).slice(-6)) + '</span><button type="button" class="link" data-go="unblock:' + esc(uid) + '">解除</button></div>' }).join('') : '<p class="muted">还没有拉黑任何人</p>')
    + '</div></section>'
    + '<section class="safetyCard"><h3>账号</h3><p class="muted">注销后账号内容会按规则清理，且不可恢复。</p><button type="button" class="dangerBtn" data-go="deleteAccount">注销账号</button></section>')
}
async function minorBirthSubmit(f) {
  const year = Number(f.elements.year.value), month = Number(f.elements.month.value)
  await api('compliance/minor/declare-birth', 'post', { birthYear: year, birthMonth: month })
  notice('年龄信息已保存')
  renderSafety()
  refreshUnread()
}
async function teenToggle(node) {
  const pin = ($('#guardianPin')?.value || '').trim()
  if (!pin) return notice('请填写监护人 PIN')
  const on = node.dataset.on === '1'
  try {
    await api('compliance/minor/teen-mode/' + (on ? 'disable' : 'enable'), 'post', { guardianPin: pin })
    notice(on ? '已关闭青少年模式' : '已开启青少年模式')
    renderSafety()
  } catch(e) { notice(e.message) }
}
async function deleteAccount() {
  let disclaimer = ''
  try { disclaimer = (await api('account/deletion/disclaimer'))?.text || '' } catch {}
  if (!confirm((disclaimer ? disclaimer.slice(0, 120) + '\n\n' : '') + '确定要注销账号吗？此操作不可恢复。')) return
  await api('account/deletion/request', 'post', {})
  await farewell('delete')
  save(null)
  location.assign('/')
}

/* ---------- 注销/退出时的通行证剪卡动画 ---------- */
function farewell(mode) {
  return new Promise(resolve => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return resolve()
    const p = meState?.data || {}
    const card = passCardHTML({ profile: p })
    const wrap = document.createElement('div')
    wrap.className = 'farewell'
    wrap.innerHTML = '<div class="fwStage">' + card
      + '<div class="fwCut"></div><div class="fwPiece"></div>'
      + '<div class="fwScissors"><svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M8.3 7.6 20 19M8.3 16.4 20 5"/></svg></div>'
      + '<div class="fwText">' + (mode === 'delete' ? '通行证已注销' : '已退出登录') + '</div></div>'
    document.body.append(wrap)
    setTimeout(() => { wrap.classList.add('out') }, 2300)
    setTimeout(() => { wrap.remove(); resolve() }, 2900)
  })
}
async function farewellLogout() {
  dlg.close()
  await farewell('logout')
  const token = user?.refreshToken
  try { if (token) await api('auth/logout', 'post', { refreshToken: token, allDevices: false }) } catch {}
  save(null)
  tab = 0
  if (location.pathname === '/community') load()
  else location.assign('/community')
}

/* 通知已读：页面和弹窗通用 */
async function readAll(){
  await api('notifications/read-all','post')
  unreadCount = 0
  bar()
  if($('#ntfBox')) loadNotifPage(true)
}
async function readOne(id, node){
  const n=ntfState.items.find(x=>String(x.id)===id)
  if(!n?.isRead)try{await api('notifications/'+id+'/read','post')}catch{notice('通知已读状态未同步')}
  if(n?.type==='DM_MESSAGE'&&/^\d{1,19}$/.test(n.targetId))return location.assign('/messages?conv='+n.targetId)
  refreshUnread()
  if(node) node.classList.remove('unread')
  if($('#ntfBox')) loadNotifPage(true)
  else refreshUnread()
}
/* ---------- 资料页（由各页面入口进入） ---------- */
const libTitles={'prompts':'创作命题','worlds':'世界观','conventions/schedules/my-bookmarks':'我的日程','forum/bookmarks':'收藏话题','guidelines':'社区规范','engagement/culture/makers':'装师名录','taxonomy/species':'物种目录','forum/essence':'精华话题','growth/leaderboard':'成长排行','badges':'社区徽章'}
function libraryPage(){
  const q=new URLSearchParams(location.search)
  const key=q.get('key')||'prompts'
  const from=q.get('from')||'me'
  const back=from==='me'?'/community#creators':from==='discover'?'/community':'/community#square'
  document.title=(libTitles[key]||'资料')+' · 星绒社区'
  const hero=$('#hero');hero.className='nohero';hero.innerHTML=''
  const content=$('#content');content.className='subPage'
  content.innerHTML='<div class="subHead">'+btn('libBack',icon('arrowLeft')+(from==='me'?'我的':from==='discover'?'发现':'广场'),'link')+'<h1>'+esc(libTitles[key]||'资料')+'</h1></div><div id="libBox" class="toolPanel"><div class="meEmpty">'+icon('refresh')+'<span>加载中</span></div></div>'
  const backBtn=$('[data-go=libBack]');if(backBtn)backBtn.dataset.back=back
  bar();loadLibrary(key)
}
async function loadLibrary(key){
  const box=$('#libBox')
  if(!box)return
  if(!user&&['conventions/schedules/my-bookmarks','forum/bookmarks'].includes(key)){box.innerHTML='<div class="meEmpty">'+icon('lock')+'<span>登录后查看</span>'+btn('a0','登录','primary')+'</div>';return}
  try{
    let v
    if(key==='guidelines')v=await readOnce('guidelines/current')
    else v=await readOnce(key+'?limit=30')
    const arr=Array.isArray(v)?v:(v?.items||v?.records||(v?[v]:[]))
    box.innerHTML=arr.length?arr.map(x=>{
      const head=x.title||(key==='forum/bookmarks'?'话题 '+x.topicId:'')||x.name||x.label||x.displayName||x.nickname||x.code||x.version||x.slug||esc(String(x.id||'').slice(-6))
      const body=x.description||x.note||x.body||x.contentMd||x.content||x.summary||x.message||''
      const meta=Object.entries(x).filter(([k,v])=>typeof v==='string'&&['createdAt','publishedAt','startDate','endDate','city','authorNickname'].includes(k)).map(([k,v])=>'<small>'+esc(v)+'</small>').join('')
      return '<details class="toolItem"><summary>'+esc(String(head))+'</summary><p>'+esc(body)+'</p>'+meta+'</details>'
    }).join(''):'<p class="muted">暂无内容</p>'
    libraryExtras(key,box,arr)
    if(key==='growth/leaderboard')box.prepend(localAction(box,'签到与成长记录',growthHub))
    if(ops.some(o=>o.path===base+key&&o.method==='post')&&['worlds'].includes(key))box.insertAdjacentHTML('beforeend',btn('add-'+key,icon('plus')+'新建','primary'))
  }catch(e){box.innerHTML='<div class="meEmpty">'+icon('alert')+'<span>'+esc(e.message)+'</span></div>'}
}


// Scoped controls keep the same page and bind actions only to their own record.
function localAction(root,label,fn,auth=true){
 const b=document.createElement('button')
 b.type='button';b.className='localAction';b.textContent=label
 b.onclick=async()=>{
  if(auth&&!user)return account(0)
  if(b.disabled)return
  b.disabled=true
  try{await fn(b)}catch(e){notice(e.message||'操作未完成，请稍后重试')}
  finally{b.disabled=false}
 }
 root.append(b)
 return b
}
function extraPanel(title){
 modal(title,'<div class="extraPanel"></div>')
 return dlg.querySelector('.extraPanel')
}
function inlineList(root,list,render,empty='暂无记录'){
 root.innerHTML=list.map(render).join('')||'<small>'+esc(empty)+'</small>'
}
function artworkLinks(root,list){
 const entries=asList(list)
 root.replaceChildren()
 if(!entries.length)root.textContent='暂无相关作品'
 for(const item of entries){
  const x=item.artwork||item
  if(x.id!=null)localAction(root,x.title||'查看作品',()=>artworkView(0,x),false)
 }
}
function lazySection(root,label,read){
 const d=document.createElement('details')
 d.className='extraList';d.innerHTML='<summary>'+esc(label)+'</summary><div></div>'
 let started=false
 d.ontoggle=async()=>{
  if(started||!d.open)return
  started=true
  const target=d.lastElementChild
  target.textContent='加载中…'
  try{await read(target)}catch(e){target.textContent=e.message+'，收起后可重试';started=false}
 }
 root.append(d)
}
const notifyFields={inAppEnabled:'站内通知',emailEnabled:'邮件通知',notifyNewDeviceLogin:'新设备登录',notifySecurityAlerts:'安全提醒',notifySocialInteractions:'点赞、评论与关注',notifyTagClaims:'标记认领',notifyCoauthorInvites:'共同署名邀请',notifyAnnouncements:'社区公告'}
const privacyFields={
 profileVisibility:['主页可见范围',{PUBLIC:'所有人',FOLLOWERS_ONLY:'仅粉丝',PRIVATE:'仅自己'}],
 commentPermission:['允许评论的人',{EVERYONE:'所有人',FOLLOWERS_ONLY:'仅粉丝',NOBODY:'不允许评论'}],
 fursonaTagApproval:['设子标记',{REQUIRE_APPROVAL:'需要确认',AUTO_APPROVE:'自动通过'}],
 defaultWatermarkOn:'默认启用水印'
}
async function preferences(privacy){
 const path=privacy?'users/me/privacy':'users/me/notification-preferences'
 const root=extraPanel(privacy?'隐私设置':'通知设置')
 root.textContent='读取中…'
 const data=await api(path)
 if(!root.isConnected)return
 root.replaceChildren()
 const controls=[]
 for(const [k,def] of Object.entries(privacy?privacyFields:notifyFields)){
  const row=document.createElement('label'),select=Array.isArray(def)
  row.textContent=select?def[0]:def
  const input=document.createElement(select?'select':'input')
  input.name=k
  if(select){
   for(const [value,label] of Object.entries(def[1]))input.add(new Option(label,value))
   input.value=data?.[k]??''
  }else{input.type='checkbox';input.checked=data?.[k]===true}
  row.append(input);root.append(row);controls.push(input)
 }
 localAction(root,'保存设置',async()=>{
  const body={}
  for(const input of controls){
   const value=input.type==='checkbox'?input.checked:input.value
   if(value!==''&&value!==(data?.[input.name]??false))body[input.name]=value
  }
  if(!Object.keys(body).length)return notice('设置没有变化',true)
  await api(path,'put',body)
  if(root.isConnected&&dlg.open){dlg.close();notice('设置已保存',true)}
 }).classList.add('primary')
}
function growthHub(){
 const root=extraPanel('成长记录')
 localAction(root,'每日签到',async b=>{
  await api('growth/checkin','post',{})
  b.textContent='今日已签到';b.onclick=null
  root.querySelectorAll('.extraList').forEach(x=>x.remove());sections()
 })
 function sections(){
  lazySection(root,'等级规则',async el=>inlineList(el,asList(await readOnce('growth/levels')),x=>'<p>Lv.'+esc(x.levelNo)+'　'+esc(x.title)+' · '+esc(x.minXp)+' 经验</p>'))
  lazySection(root,'近期成长明细',async el=>inlineList(el,asList(await api('growth/me/ledger?limit=30')),x=>'<p>'+esc(x.note||x.actionCode)+' · 经验 '+esc(x.xpDelta)+' · 积分 '+esc(x.pointsDelta)+'<small>'+esc(dmTime(x.createdAt))+'</small></p>'))
 }
 sections()
}
function accountExtras(){
 const root=dlg.querySelector('.accountLink').parentElement
 localAction(root,'内容过滤',mutedFilters)
 localAction(root,'隐私设置',()=>preferences(true))
 localAction(root,'通知设置',()=>preferences(false))
}
function libraryExtras(key,box,arr){
 if(key==='albums')box.prepend(localAction(box,'新建公开相册',createAlbum))
 box.querySelectorAll('details.toolItem').forEach((item,i)=>{
  const x=arr[i]
  if(key==='announcements')localAction(item,'确认已读',async b=>{
   await api('announcements/'+x.id+'/ack','post')
   b.textContent='已确认';b.onclick=null
  })
  if(key==='forum/bookmarks')localAction(item,'取消收藏',async()=>{
   await api('forum/bookmarks/'+x.id,'delete');item.remove()
   if(!box.querySelector('details'))box.textContent='暂无收藏'
  })
  if(key==='conventions/schedules/my-bookmarks')localAction(item,'取消收藏',async()=>{
   await api('conventions/schedules/'+x.id+'/bookmark','delete');item.remove()
   if(!box.querySelector('details'))box.textContent='暂无收藏'
  })
  if(key!=='albums'&&key!=='prompts')return
  const endpoint=key+'/'+encodeURIComponent(key==='albums'?x.id:x.slug)
  let loaded=false
  item.ontoggle=async()=>{
   if(!item.open||loaded)return
   loaded=true
   const panel=document.createElement('div');item.append(panel);panel.textContent='正在加载作品…'
   try{const v=await readOnce(endpoint);if(key==='albums')await albumDetails(panel,v);else artworkLinks(panel,v.artworks)}
   catch(e){panel.remove();loaded=false;notice(e.message)}
  }
 })
}
async function forumExtras(el,topic,posts){
 const toggle=localAction(el,'收藏话题',async b=>{
  if(bookmark){await api('forum/bookmarks/'+bookmark.id,'delete');bookmark=null}
  else bookmark=await api('forum/bookmarks','post',{topicId:String(topic.id)})
  b.textContent=bookmark?'取消收藏':'收藏话题'
 })
 let bookmark
 el.prepend(toggle)
 lazySection(el,'话题订阅',root=>{root.replaceChildren();subscription(root,'forum/topics/'+topic.id)})
 const me=user?user.userId:null
 el.querySelectorAll('article').forEach((article,i)=>{
  const post=posts[i]
  floorTools(article,post,topic,me)
  if(post.id!=null&&post.editCount>0)lazySection(article,'编辑历史',async box=>{
   inlineList(box,asList(await readOnce('forum/posts/'+post.id+'/revisions')),r=>'<p>'+esc(dmTime(r.createdAt))+' · '+esc(r.editReason||'修改内容')+'</p><p>'+esc(r.previousContentMd)+'</p><p>'+esc(r.newContentMd)+'</p>')
  })
 })
 if(!user)return
 toggle.disabled=true
 try{
  const list=asList(await readOnce('forum/bookmarks'))
  bookmark=list.find(x=>String(x.topicId)===String(topic.id)&&!x.postId)
  toggle.textContent=bookmark?'取消收藏':'收藏话题'
  toggle.disabled=false
 }catch{toggle.textContent='收藏状态不可用'}
}
function conventionExtras(root,c){
 const prefix='conventions/'+encodeURIComponent(c.slug)
 const types={INTERESTED:'感兴趣',ATTENDED:'已参加',FURSUITING:'出装参加'}
 const controls=document.createElement('div')
 controls.className='eventExtras'
 root.querySelector('.artCommentsHead').before(controls)
 const select=document.createElement('select')
 select.ariaLabel='参展状态'
 for(const [k,t] of Object.entries(types))select.add(new Option(t,k))
 controls.append(select)
 const summary=document.createElement('div')
 let version=0
 async function refresh(){
  const ticket=++version
  try{
   const v=await readOnce(prefix+'/checkins')
   if(ticket!==version)return
   summary.textContent='参展登记 '+(v.total??asList(v).length)+' 人'
   const list=asList(v)
   if(list.length)lazySection(summary,'查看登记',el=>inlineList(el,list,x=>'<p>'+esc(types[x.checkinType]||'参展')+'　'+esc(x.note||dmTime(x.createdAt))+'</p>'))
  }catch{summary.textContent='暂时无法查看参展登记'}
 }
 const change=async remove=>{
  const choice=select.value
  if(!confirm(remove?'撤销你在本场展会的登记？':'将参展状态登记为「'+types[choice]+'」？这会替换原登记以及关联设子和备注。'))return
  const buttons=controls.querySelectorAll('button')
  buttons.forEach(b=>b.disabled=true)
  try{await api(prefix+'/checkin',remove?'delete':'post',remove?undefined:{checkinType:choice});notice(remove?'登记已撤销':'参展状态已更新',true);await refresh()}
  finally{buttons.forEach(b=>b.disabled=false)}
 }
 localAction(controls,'登记',()=>change(false))
 localAction(controls,'撤销登记',()=>change(true))
 controls.append(summary);refresh()
 localAction(controls,'投稿纠错',()=>conventionCommunitySheet({convention:c,tab:'submission',defaultType:'CORRECTION'}))
 localAction(controls,'认领主办方',()=>conventionCommunitySheet({convention:c,tab:'claim'}))
 lazySection(controls,'相关作品',async el=>artworkLinks(el,await readOnce(prefix+'/artworks')))
}
async function scheduleButtons(el,arr){
 let saved=[]
 if(user)try{saved=asList(await readOnce('conventions/schedules/my-bookmarks'))}catch{el.append('暂时无法读取收藏状态');return}
 el.querySelectorAll('article').forEach((article,i)=>{
  const id=arr[i].id
  let on=saved.some(x=>String(x.id)===String(id))
  localAction(article,on?'取消收藏':'收藏日程',async b=>{
   await api('conventions/schedules/'+id+'/bookmark',on?'delete':'post')
   on=!on;b.textContent=on?'取消收藏':'收藏日程'
  })
 })
}

// Album, artwork and forum controls for the 3007 client.
function typedField(root,label,value='',multi=false,limit=200){
 const row=document.createElement('label'),input=document.createElement(multi?'textarea':'input')
 row.textContent=label;input.value=value??'';input.maxLength=limit;row.append(input);root.append(row)
 return input
}
function pick(root,label,options){
 const input=document.createElement('select')
 input.setAttribute('aria-label',label)
 for(const [v,t] of options)input.add(new Option(t,v))
 root.append(input)
 return input
}
function createAlbum(){
 const root=extraPanel('新建公开相册')
 const title=typedField(root,'相册名称','',false,100),description=typedField(root,'简介','',true,1000)
 localAction(root,'创建公开相册',async()=>{
  if(!title.value.trim())return notice('请填写相册名称')
  await api('albums','post',{title:title.value.trim(),description:description.value.trim(),visibility:'PUBLIC'})
  dlg.close();await loadLibrary('albums')
 }).classList.add('primary')
}
async function albumDetails(panel,data){
 artworkLinks(panel,data.artworks)
 const album=data.album
 if(!user||!album||String(album.ownerUserId)!==String(await ownId())||!panel.isConnected)return
 const links=[...panel.querySelectorAll('button')]
 links.forEach((b,i)=>{
  const art=data.artworks[i]
  const row=document.createElement('div')
  row.className='manageRow';b.before(row);row.append(b)
  localAction(row,'移出相册',async()=>{
   if(!confirm('仅从相册移出「'+art.title+'」？原作品将保留。'))return
   await api('albums/'+album.id+'/artworks/'+art.id,'delete')
   row.remove()
  })
 })
 localAction(panel,'删除相册',async()=>{
  if(!confirm('确定删除相册「'+album.title+'」？'))return
  await api('albums/'+album.id,'delete')
  await loadLibrary('albums')
 }).classList.add('dangerAction')
}
function artworkControls(box,a,owner){
 const section=document.createElement('div')
 box.querySelector('.artTools').after(section)
 if(user&&a.publishStatus==='PUBLISHED'&&owner)lazySection(section,'加入相册',async root=>{
  const list=asList(await api('albums?ownerUserId='+encodeURIComponent(a.authorUserId))).filter(x=>String(x.ownerUserId)===String(a.authorUserId))
  root.replaceChildren()
  if(!list.length)root.textContent='请先到工具台新建公开相册'
  for(const album of list)localAction(root,album.title,async b=>{
   await api('albums/'+album.id+'/artworks','post',{artworkId:String(a.id)})
   b.textContent='已加入 '+album.title;b.onclick=null
  })
 })
 if(!owner)return
 lazySection(section,'管理作品',root=>{
  root.replaceChildren()
  const title=typedField(root,'作品标题',a.title),description=typedField(root,'作品简介',a.description,true,10000)
  const path='artworks/'+a.id
  localAction(root,'保存修改',async()=>{
   if(!title.value.trim())return notice('标题不能为空')
   const changes={title:title.value.trim(),description:description.value.trim()}
   await api(path,'put',changes)
   Object.assign(a,changes)
   const current=items.find(x=>String(x.id)===String(a.id))
   if(current)Object.assign(current,changes)
   box.querySelector('.artTitle').textContent=a.title
   let desc=box.querySelector('.artDesc')
   if(!desc){desc=document.createElement('p');desc.className='artDesc';section.after(desc)}
   desc.textContent=a.description
   if(box.isConnected){dlg.querySelector('h2').textContent=a.title;notice('作品已更新',true)}
   if(page===0&&$('#results'))cards()
  })
  localAction(root,a.commentsDisabled?'开启评论':'关闭评论',async b=>{
   const commentsDisabled=!a.commentsDisabled
   await api(path+'/comments-settings','put',{commentsDisabled})
   a.commentsDisabled=commentsDisabled
   const current=items.find(x=>String(x.id)===String(a.id))
   if(current)current.commentsDisabled=commentsDisabled
   box.querySelector('#addComment').hidden=commentsDisabled
   b.textContent=commentsDisabled?'开启评论':'关闭评论'
   notice(commentsDisabled?'已关闭评论':'已开启评论',true)
  })
  if(['DRAFT','SCHEDULED'].includes(a.publishStatus))localAction(root,'立即发布',async()=>{
   if(!confirm('立即发布「'+a.title+'」？'))return
   await api(path+'/publish','post');dlg.close();notice('已提交发布')
   if(location.pathname==='/community')load()
  })
  localAction(root,'删除作品',async()=>{
   if(!confirm('确定删除作品「'+a.title+'」？此操作无法从这里撤销。'))return
   await api(path,'delete');dlg.close();notice('作品已删除')
   if(location.pathname==='/community')load()
  }).classList.add('dangerAction')
 })
}
async function draftShelf(){
 const root=extraPanel('作品草稿')
 root.textContent='加载中…'
 const rows=asList(await api('artworks/drafts'))
 root.textContent=rows.length?'':'暂无草稿或定时作品'
 for(const x of rows)localAction(root,(x.publishStatus==='SCHEDULED'?'定时 · ':'草稿 · ')+x.title,()=>artworkView(0,x))
}
function subscription(root,path){
 const select=pick(root,'订阅等级',[['','选择提醒方式'],['WATCHING','全部提醒'],['TRACKING','跟踪更新'],['NORMAL','正常'],['MUTED','静音']])
 localAction(root,'保存订阅',async()=>{
  if(!select.value)return notice('请先选择提醒方式')
  await api(path+'/subscription?level='+select.value,'put')
  notice('订阅设置已保存',true)
 })
}
function forumHeader(){
 const host=$('#results')
 if(!host)return
 const bar=document.createElement('div');bar.className='forumManage'
 host.before(bar)
 if(board?.slug){
  const current=board
  localAction(bar,'版块信息与订阅',async()=>{
   const root=extraPanel(current.name)
   root.textContent='加载中…'
   const data=await readOnce('forum/boards/'+encodeURIComponent(current.slug))
   root.innerHTML='<p>'+esc(data.description||data.name)+'</p>'
   subscription(root,'forum/boards/'+data.id)
  },false)
 }
 localAction(bar,'我的论坛等级',async()=>{
  const root=extraPanel('我的论坛等级')
  root.textContent='加载中…'
  const data=await api('forum/me/trust-level'),m=data.metrics||{}
  root.innerHTML='<h3>信任等级 TL'+esc(data.trustLevel)+'</h3>'+[['浏览话题',m.topicsEntered],['阅读楼层',m.postsRead],['收到赞',m.likesReceived],['发布楼层',m.postsCreated]].map(([t,v])=>'<p>'+t+'　'+esc(v??0)+'</p>').join('')
 })
}
const likedFloors=new Set()
function floorLikeKey(id){return 'xingrong:3007:forum-like:'+user?.userId+':'+id}
function floorTools(article,post,topic,me){
 if(post.id==null||post.deleted||post.deletedAt||post.isDeleted||post.contentMd==='[该楼层已被删除]')return
 const id=String(post.id),path='forum/posts/'+id
 try{if(user&&post.likeCount>0&&sessionStorage.getItem(floorLikeKey(id)))likedFloors.add(id)}catch{}
 const likeText=()=> (likedFloors.has(id)?'取消点赞':'点赞')+' '+(post.likeCount||0)
 localAction(article,likeText(),async b=>{
  const on=likedFloors.has(id)
  await api(path+'/like',on?'delete':'post')
  if(on)likedFloors.delete(id);else likedFloors.add(id)
  try{if(on)sessionStorage.removeItem(floorLikeKey(id));else sessionStorage.setItem(floorLikeKey(id),'1')}catch{}
  post.likeCount=Math.max(0,Number(post.likeCount||0)+(on?-1:1))
  b.textContent=likeText()
 })
 if(topic&&me&&String(topic.authorUserId)===String(me)&&Number(post.postNumber)!==1){
  const solved=String(topic.solvedPostId??'')===id
  const solveBtn=localAction(article,solved?'已采纳为答案':'采纳为答案',async b=>{
   if(!confirm('确认把这条回复采纳为话题的最佳答案？'))return
   await api('forum/topics/'+encodeURIComponent(String(topic.id))+'/solved?postId='+encodeURIComponent(id),'post')
   topic.solvedPostId=post.id
   article.closest('#comments,.modalBody,body')?.querySelectorAll('.localAction').forEach(x=>{if(x.textContent==='采纳为答案'||x.textContent==='已采纳为答案'){x.textContent='已采纳为答案';x.onclick=null}})
   notice('已采纳为最佳答案',true)
  })
  if(solved){solveBtn.disabled=true;solveBtn.textContent='已采纳为答案'}
 }
 if(!me||String(post.authorUserId)!==String(me))return
 localAction(article,'编辑回复',()=>{
  if(article.querySelector('textarea'))return
  const editor=document.createElement('div');article.append(editor)
  const input=typedField(editor,'回复内容',post.contentMd,true,20000)
  localAction(editor,'保存回复',async()=>{
   if(!input.value.trim())return notice('请输入回复内容')
   await api(path,'put',{contentMd:input.value.trim(),contentFormat:post.contentFormat||'MARKDOWN'})
   post.contentMd=input.value.trim();article.querySelector('p').textContent=post.contentMd;editor.remove()
  })
  localAction(editor,'取消',()=>editor.remove())
 })
 localAction(article,'删除回复',async()=>{
  if(!confirm('确定删除这条回复？'))return
  await api(path,'delete')
  article.textContent='该楼层已删除'
 }).classList.add('dangerAction')
}
async function mutedFilters(){
 const root=extraPanel('内容过滤')
 const type=pick(root,'规则类型',[['KEYWORD','关键词'],['TAG','标签']])
 const input=typedField(root,'过滤内容','',false,80)
 localAction(root,'添加规则',async()=>{
  if(!input.value.trim())return notice('请填写关键词或标签')
  await api('users/me/muted-filters','post',{filterType:type.value,filterValue:input.value.trim()})
  input.value='';await refresh()
 })
 const list=document.createElement('div');root.append(list)
 let ticket=0
 async function refresh(){
  const n=++ticket
  const rows=asList(await api('users/me/muted-filters'))
  if(ticket!==n)return
  list.textContent=rows.length?'':'还没有过滤规则'
  for(const x of rows){
   const row=document.createElement('div');row.className='manageRow'
   row.textContent=(x.filterType==='TAG'?'标签 · ':'关键词 · ')+x.filterValue
   localAction(row,'移除',async()=>{await api('users/me/muted-filters/'+x.id,'delete');await refresh()})
   list.append(row)
  }
 }
 await refresh()
}

/* ---------- 普通用户：版权投诉（提交投诉 / 反通知） ---------- */
let lastCopyrightClaimId=''
function copyrightSheet(){
 modal('版权投诉','<section id="copyrightPanel">'
 +'<div class="accSec"><div class="accHead"><h3>提交侵权投诉</h3></div><form id="copyrightClaimForm" autocomplete="off">'
 +'<div class="admFormRow"><label>投诉人姓名 <em>*</em><input name="claimantName" required maxlength="120" placeholder="请输入真实姓名或权利人名称"></label><label>联系方式 <em>*</em><input name="claimantContact" required maxlength="200" placeholder="邮箱或手机号"></label></div>'
 +'<div class="admFormRow"><label>被投诉内容类型 <em>*</em><select name="targetType"><option value="ARTWORK">作品（ARTWORK）</option><option value="FURSONA">设子档案（FURSONA）</option><option value="FURSUIT">兽装档案（FURSUIT）</option><option value="COMMENT">评论（COMMENT）</option></select></label><label>被投诉内容 ID <em>*</em><input name="targetId" required pattern="[0-9]+" maxlength="20" placeholder="例如 1001"></label></div>'
 +'<label>原创作品链接（选填）<input name="originalWorkUrl" maxlength="500" placeholder="https://…"></label>'
 +'<label>证明材料媒体 ID（选填，最多 10 个，用逗号分隔）<input name="proofMediaIds" maxlength="200" placeholder="例如 101,102"></label>'
 +'<label>投诉说明 <em>*</em><textarea name="statement" rows="4" required maxlength="5000" placeholder="请说明侵权事实、权利归属和处理诉求"></textarea></label>'
 +'<button class="primary" type="submit">提交版权投诉</button></form><div id="copyrightClaimResult"></div></div>'
 +'<div class="accSec"><div class="accHead"><h3>提交反通知</h3></div><form id="copyrightCounterForm" autocomplete="off">'
 +'<label>版权投诉编号 <em>*</em><input name="claimId" required pattern="[0-9]+" maxlength="20" placeholder="提交投诉后会返回编号"></label>'
 +'<label>反通知说明 <em>*</em><textarea name="statement" rows="4" required maxlength="5000" placeholder="请说明内容不侵权或已被授权的事实与依据"></textarea></label>'
 +'<button class="primary" type="submit">提交反通知</button></form><div id="copyrightCounterResult"></div></div>'
 +'</section>')
 dlg.classList.add('fullDlg')
}
async function submitCopyrightClaim(f){
 const g=n=>f.elements[n]?.value.trim()||''
 const claimantName=g('claimantName'),claimantContact=g('claimantContact'),targetType=g('targetType'),targetId=g('targetId'),statement=g('statement')
 if(!claimantName||!claimantContact||!targetId||!statement)return notice('请填写带 * 的必填项')
 if(!/^\d+$/.test(targetId))return notice('被投诉内容 ID 必须是纯数字')
 const idsRaw=g('proofMediaIds')
 const proofMediaIds=idsRaw?idsRaw.split(/[,，\s]+/).filter(Boolean):[]
 if(proofMediaIds.some(x=>!/^\d+$/.test(x)))return notice('证明材料媒体 ID 必须是逗号分隔的数字')
 if(proofMediaIds.length>10)return notice('证明材料媒体最多 10 个')
 const body={claimantName,claimantContact,targetType,targetId,statement}
 if(g('originalWorkUrl'))body.originalWorkUrl=g('originalWorkUrl')
 if(proofMediaIds.length)body.proofMediaIds=proofMediaIds
 const btnEl=f.querySelector('button.primary');if(btnEl)btnEl.disabled=true
 try{
  const d=await api('compliance/copyright/claims','post',body)||{}
  lastCopyrightClaimId=d.id!=null?String(d.id):''
  const box=$('#copyrightClaimResult')
  if(box)box.innerHTML='<div class="accSec"><h3>投诉已提交</h3><p>投诉编号：<b>'+esc(lastCopyrightClaimId||'—')+'</b>，当前状态：'+esc(d.status||'PENDING')+'。</p></div>'
  const ci=document.querySelector('#copyrightCounterForm input[name="claimId"]')
  if(ci&&lastCopyrightClaimId)ci.value=lastCopyrightClaimId
  notice('版权投诉已提交',true)
 }catch(e){notice(userErrText(e,'投诉提交失败'))}
 finally{if(btnEl)btnEl.disabled=false}
}
async function submitCopyrightCounter(f){
 const claimId=f.elements.claimId?.value.trim()||'',statement=f.elements.statement?.value.trim()||''
 if(!/^\d+$/.test(claimId))return notice('版权投诉编号必须是纯数字')
 if(!statement)return notice('请填写反通知说明')
 const btnEl=f.querySelector('button.primary');if(btnEl)btnEl.disabled=true
 try{
  const d=await api('compliance/copyright/claims/'+encodeURIComponent(claimId)+'/counter-notice','post',{statement})||{}
  const box=$('#copyrightCounterResult')
  if(box)box.innerHTML='<div class="accSec"><h3>反通知已提交</h3><p>投诉编号：<b>'+esc(String(d.id??claimId))+'</b>，当前状态：'+esc(d.status||'COUNTER_NOTICE_FILED')+'。</p></div>'
  notice('反通知已提交',true);f.reset()
 }catch(e){notice(userErrText(e,'反通知提交失败'))}
 finally{if(btnEl)btnEl.disabled=false}
}

/* ---------- 普通用户：会展社区投稿与主办方认领 ---------- */
function conventionCommunitySheet(opts={}){
 const c=opts.convention||{},isCorrection=opts.defaultType==='CORRECTION'||!!c.id
 const v=(x,max=200)=>esc(String(x??'').slice(0,max))
 modal('会展投稿与认领','<section id="convCommunityPanel">'
 +'<div class="accSec"><div class="accHead"><h3>投稿 / 纠错</h3></div><form id="convSubmissionForm" autocomplete="off">'
 +'<label>投稿类型 <em>*</em><select name="submissionType"><option value="CORRECTION"'+(isCorrection?' selected':'')+'>纠错已有会展词条（CORRECTION）</option><option value="NEW_CONVENTION"'+(!isCorrection?' selected':'')+'>新建会展词条（NEW_CONVENTION）</option></select></label>'
 +'<div class="admFormRow"><label>目标会展 ID（纠错必填）<input name="targetConventionId" pattern="[0-9]+" maxlength="20" value="'+v(c.id,20)+'" placeholder="例如 12"></label><label>会展 slug（新建必填）<input name="slug" maxlength="80" value="'+v(c.slug,80)+'" placeholder="例如 christmas-furry-2026"></label></div>'
 +'<div class="admFormRow"><label>会展名称 <em>*</em><input name="name" required maxlength="160" value="'+v(c.name,160)+'" placeholder="例如 圣诞兽聚"></label><label>城市<input name="city" maxlength="80" value="'+v(c.city,80)+'" placeholder="例如 上海"></label></div>'
 +'<label>场馆<input name="venue" maxlength="200" value="'+v(c.venueName||c.venue,200)+'" placeholder="例如 国家会展中心"></label>'
 +'<div class="admFormRow"><label>开始日期<input name="startDate" type="date" value="'+v(c.startDate,10)+'"></label><label>结束日期<input name="endDate" type="date" value="'+v(c.endDate,10)+'"></label></div>'
 +'<label>官网链接（选填，http/https）<input name="websiteUrl" maxlength="300" value="'+v(c.officialInfoUrl,300)+'" placeholder="https://…"></label>'
 +'<label>官方来源证明链接 <em>*</em><input name="sourceProofUrl" required maxlength="500" placeholder="必须为 https:// 官方公告或主页链接"></label>'
 +'<label>说明（选填）<textarea name="description" rows="4" maxlength="2000" placeholder="补充会展信息或纠错依据">'+v(c.summary,2000)+'</textarea></label>'
 +'<button class="primary" type="submit">提交投稿</button></form><div id="convSubmissionResult"></div></div>'
 +'<div class="accSec"><div class="accHead"><h3>认领主办方</h3></div><form id="convClaimForm" autocomplete="off">'
 +'<div class="admFormRow"><label>会展 ID <em>*</em><input name="conventionId" required pattern="[0-9]+" maxlength="20" value="'+v(c.id,20)+'" placeholder="例如 12"></label><label>官方平台 <em>*</em><input name="officialPlatform" required maxlength="40" placeholder="例如 X / 微博 / 官网"></label></div>'
 +'<label>官方主页链接 <em>*</em><input name="officialProfileUrl" required maxlength="500" placeholder="必须为 https:// 官方主页或公告链接"></label>'
 +'<button class="primary" type="submit">获取认领挑战码</button></form><div id="convClaimResult"></div>'
 +'<form id="convClaimSubmitForm" autocomplete="off"><label>认领申请 ID <em>*</em><input name="claimId" required pattern="[0-9]+" maxlength="20" placeholder="获取挑战码后自动填入"></label><button class="primary" type="submit">提交认领审核</button></form><div id="convClaimSubmitResult"></div></div>'
 +'</section>')
 dlg.classList.add('fullDlg')
}
async function submitConvSubmission(f){
 const g=n=>f.elements[n]?.value.trim()||''
 const submissionType=g('submissionType'),targetRaw=g('targetConventionId'),slug=g('slug'),name=g('name'),sourceProofUrl=g('sourceProofUrl')
 if(!name)return notice('请填写会展名称')
 if((submissionType==='CORRECTION'||!submissionType)&&!targetRaw)return notice('纠错投稿需要填写目标会展 ID')
 if(targetRaw&&!/^\d+$/.test(targetRaw))return notice('目标会展 ID 必须是纯数字')
 if(submissionType==='NEW_CONVENTION'){
  if(!/^[a-z0-9][a-z0-9-]{1,62}$/.test(slug))return notice('新建投稿的 slug 需为 2–63 位小写字母、数字或短横线')
 }
 let proof;try{proof=new URL(sourceProofUrl)}catch(e){return notice('官方来源证明链接格式不正确')}
 if(proof.protocol!=='https:')return notice('官方来源证明链接必须使用 HTTPS')
 const websiteUrl=g('websiteUrl');if(websiteUrl){let u;try{u=new URL(websiteUrl)}catch(e){return notice('官网链接格式不正确')}if(!['http:','https:'].includes(u.protocol))return notice('官网链接只支持 http/https')}
 const startDate=g('startDate'),endDate=g('endDate')
 if(startDate&&endDate&&endDate<startDate)return notice('结束日期不能早于开始日期')
 const body={submissionType:submissionType||'NEW_CONVENTION',name,sourceProofUrl}
 if(targetRaw)body.targetConventionId=targetRaw
 if(slug)body.slug=slug
 if(g('city'))body.city=g('city')
 if(g('venue'))body.venue=g('venue')
 if(startDate)body.startDate=startDate
 if(endDate)body.endDate=endDate
 if(websiteUrl)body.websiteUrl=websiteUrl
 if(g('description'))body.description=g('description')
 const btnEl=f.querySelector('button.primary');if(btnEl)btnEl.disabled=true
 try{
  const d=await api('conventions/community/submissions','post',body)||{}
  const box=$('#convSubmissionResult')
  if(box)box.innerHTML='<div class="accSec"><h3>投稿已提交</h3><p>投稿编号：<b>'+esc(String(d.id??'—'))+'</b>，当前状态：'+esc(d.status||'PENDING')+'。审核通过后会更新或创建会展词条。</p></div>'
  notice('投稿已提交，等待审核',true)
 }catch(e){notice(userErrText(e,'投稿提交失败'))}
 finally{if(btnEl)btnEl.disabled=false}
}
async function submitConvClaim(f){
 const g=n=>f.elements[n]?.value.trim()||''
 const id=g('conventionId'),platform=g('officialPlatform'),profileUrl=g('officialProfileUrl')
 if(!/^\d+$/.test(id))return notice('会展 ID 必须是纯数字')
 if(!platform)return notice('请填写官方平台')
 let u;try{u=new URL(profileUrl)}catch(e){return notice('官方主页链接格式不正确')}
 if(u.protocol!=='https:')return notice('官方主页链接必须使用 HTTPS')
 const btnEl=f.querySelector('button.primary');if(btnEl)btnEl.disabled=true
 try{
  const d=await api('conventions/community/'+encodeURIComponent(id)+'/claims','post',{officialPlatform:platform,officialProfileUrl:profileUrl})||{}
  const box=$('#convClaimResult')
  if(box)box.innerHTML='<div class="accSec"><h3>认领挑战码已生成</h3><p>认领申请编号：<b>'+esc(String(d.id??'—'))+'</b></p><p>挑战码：<code>'+esc(d.challengeCode||'—')+'</code></p><p>有效期至：'+esc(accWhen(d.challengeExpiresAt))+'，状态：'+esc(d.status||'CHALLENGE_ISSUED')+'。</p><small>请先把挑战码发布到你的官方主页或简介中，再点击下方「提交认领审核」。</small></div>'
  const input=document.querySelector('#convClaimSubmitForm input[name="claimId"]');if(input&&d.id!=null)input.value=String(d.id)
  notice('认领挑战码已生成',true)
 }catch(e){notice(userErrText(e,'认领申请创建失败'))}
 finally{if(btnEl)btnEl.disabled=false}
}
async function submitConvClaimFinal(f){
 const claimId=f.elements.claimId?.value.trim()||''
 if(!/^\d+$/.test(claimId))return notice('认领申请 ID 必须是纯数字')
 const btnEl=f.querySelector('button.primary');if(btnEl)btnEl.disabled=true
 try{
  const d=await api('conventions/community/claims/'+encodeURIComponent(claimId)+'/submit','post',{})||{}
  const box=$('#convClaimSubmitResult')
  if(box)box.innerHTML='<div class="accSec"><h3>认领申请已提交审核</h3><p>认领申请编号：<b>'+esc(String(d.id??claimId))+'</b>，当前状态：'+esc(d.status||'PENDING_REVIEW')+'。</p></div>'
  notice('认领申请已提交审核',true)
 }catch(e){notice(userErrText(e,'认领提交失败'))}
 finally{if(btnEl)btnEl.disabled=false}
}

function userErrText(e,fallback){
 const m=String(e?.message||'')
 const map={
  'Copyright claim not found':'未找到对应的版权投诉',
  'originalWorkUrl must be an http(s) URL':'原创作品链接必须是 http/https 链接',
  'Only pending claims can accept counter notices':'只有待处理的版权投诉才能提交反通知',
  'Convention not found':'未找到对应的会展词条',
  'Target convention not found':'未找到目标会展词条，请检查会展 ID',
  'Organizer claim not found':'未找到对应的认领申请',
  'Convention submissions are disabled':'会展投稿功能当前未启用',
  'Convention organizer claims are disabled':'主办方认领功能当前未启用',
  'targetConventionId is required for CORRECTION submissions':'纠错投稿需要填写目标会展 ID',
  'Invalid convention slug':'会展 slug 格式不正确',
  'Convention name is required':'请填写会展名称',
  'Claim challenge code has expired':'认领挑战码已过期，请重新获取',
  'Claim cannot be submitted in status':'当前认领申请状态不允许提交审核',
  'Convention slug already exists':'该会展 slug 已被使用，请换一个',
  'Slug already exists':'该会展 slug 已被使用，请换一个',
  'Submission type is required':'请选择投稿类型',
  'Invalid submission type':'投稿类型不正确',
  'Source proof url is required':'请填写官方来源证明链接',
  'Source proof url must be https':'官方来源证明链接必须使用 HTTPS',
  'Only pending submissions can be reviewed':'只有待审核的投稿才能审核',
  'Only pending claims can be reviewed':'只有待审核的认领申请才能审核',
  'Official platform is required':'请填写官方平台',
  'Official profile url is required':'请填写官方主页链接',
  'Official profile url must be https':'官方主页链接必须使用 HTTPS',
  'Only challenge-issued claims can be submitted':'只有已获取挑战码的认领申请才能提交审核',
  'Counter-notice is only allowed after takedown is applied':'只有已下架的内容才能提交反通知',
  'Copyright takedown workflow is disabled':'版权投诉流程当前未启用'
 }
 if(map[m])return map[m]
 if(e?.status===403)return '当前账号没有执行这个操作的权限'
 if(e?.status===429)return '操作过于频繁，请稍后再试'
 return m||fallback
}
