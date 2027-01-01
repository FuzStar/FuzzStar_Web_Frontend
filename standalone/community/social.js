/* 星绒社区 3007 · 发布、点赞收藏评论、关注、通知、展会详情 */
let unreadCount = 0
const likedArts = new Set()
const markedArts = new Set()
const followedUsers = new Set()
let ownIdPromise = null
function ownId(){return ownIdPromise ??= api('users/me').then(v => String(v?.id || v?.userId || '')).catch(() => '')}

/* ---------- 发布作品 ---------- */
function publishArtwork(){
  if(!user)return account(0)
  modal('发布作品',
    '<form id="publishArtwork" enctype="multipart/form-data">'
    +'<label>作品图片<input type="file" name="image" accept="image/png,image/jpeg,image/webp" required></label>'
    +'<div class="pubPreview" id="pubPreview" hidden></div>'
    +field('title',{maxLength:120},true)
    +field('description',{type:'object',maxLength:2000})
    +'<label>标签<input name="tags" maxlength="120" placeholder="用逗号分隔，例如：插画, 兽装"></label>'
    +'<label>类型<select name="kind"><option value="ARTWORK">绘画</option><option value="FURSUIT_PHOTO">兽装摄影</option></select></label>'
    +'<label>可见范围<select name="visibility"><option value="PUBLIC">公开</option><option value="FOLLOWERS_ONLY">仅关注者</option><option value="PRIVATE">仅自己</option></select></label>'
    +'<label class="checkRow"><input type="checkbox" name="noAiTraining" checked> 禁止 AI 训练</label>'
    +'<label class="checkRow"><input type="checkbox" name="humanCreated" required> 我确认这是人工原创作品</label>'
    +'<label>发布方式<select name="publishStatus"><option value="PUBLISHED">立即发布</option><option value="DRAFT">保存为草稿</option></select></label><button class="primary">提交</button></form>')
  const file = dlg.querySelector('[name=image]')
  file.onchange = () => {
    const f = file.files[0], box = $('#pubPreview')
    if(!f || !box) return
    box.hidden = false
    box.innerHTML = '<img alt="" src="' + URL.createObjectURL(f) + '">'
  }
}
async function publishSubmit(f){
  const file = f.elements.image.files[0]
  if(!file) throw Error('请选择一张图片')
  if(!f.elements.humanCreated.checked) throw Error('请确认作品为人工原创')
  const title = f.elements.title.value.trim()
  if(!title) throw Error('请填写标题')
  notice('正在上传图片…', true)
  const fd = new FormData()
  fd.append('file', file)
  const media = await api('media/upload', 'post', fd)
  const mediaId = media?.id ?? media?.mediaId
  if(!mediaId) throw Error('图片上传失败，请重试')
  const body = {
    title,
    description: f.elements.description.value.trim(),
    kind: f.elements.kind.value,
    visibility: f.elements.visibility.value,
    humanCreatedDeclared: true,
    noAiTraining: f.elements.noAiTraining.checked,
    publishStatus: f.elements.publishStatus.value,
    mediaIds: [String(mediaId)],
    tags: f.elements.tags.value.split(/[,，]/).map(s => s.trim()).filter(Boolean).slice(0, 10)
  }
  await api('artworks', 'post', body)
  dlg.close()
  notice(body.publishStatus==='DRAFT'?'草稿已保存':'作品已提交')
  load()
}

/* ---------- 作品详情：点赞 / 收藏 / 评论 / 关注 ---------- */
async function artworkView(i,x=items[i]){
  if(!x) return
  modal(title(x), '<div id="artBody" class="meEmpty">' + icon('refresh') + '<span>加载中</span></div>')
  const box = $('#artBody')
  let d = null
  try { d = await api('artworks/' + x.id) } catch(e) {
    const el = box
    if(el) el.innerHTML = '<div class="meEmpty">' + icon('alert') + '<span>' + esc(e.message) + '</span></div>'
    return
  }
  const a = d?.artwork || (d?.id?d:x)
  const meId = user?await ownId():''
  if(!box?.isConnected || !dlg.open) return
  rememberActivity('history',a.id,a.title||'作品')
  box.className = ''
  const liked = likedArts.has(String(a.id))
  const marked = markedArts.has(String(a.id))
  box.innerHTML = '<div class="artCover" id="artCover"></div>'
    + '<h3 class="artTitle">' + esc(a.title || '作品') + '</h3>'
    + '<div class="artBy"><span>' + esc(a.authorNickname || a.authorUsername || '星绒用户') + '</span>'
    + (String(a.authorUserId) === meId ? '' : btn('af:' + a.authorUserId, '关注', 'followBtn' + (followedUsers.has(String(a.authorUserId)) ? ' on' : ''))) + '</div>'
    + '<div class="credits" hidden></div><div class="artTools">'
    + (String(a.authorUserId) === meId ? '' : btn('dm:' + a.authorUserId, '私信', 'miniBtn') + btn('block:' + a.authorUserId, '拉黑', 'miniBtn ghost'))
    + btn('report:ARTWORK:' + a.id, '举报', 'miniBtn ghost') + '</div>'    + (a.description ? '<p class="artDesc">' + esc(a.description) + '</p>' : '')
    + '<div class="artActions">'
    + btn('al:' + a.id, icon('heart') + '<b>' + (a.likeCount || 0) + '</b>', 'artAct' + (liked ? ' on' : ''))
    + btn('ab:' + a.id, icon('bookmark') + '<b>' + (a.bookmarkCount || 0) + '</b>', 'artAct' + (marked ? ' on' : ''))
    + '</div>'
    + '<div class="artComments"><div class="artCommentsHead">评论 <b>' + (a.commentCount || 0) + '</b></div><div id="artComments" class="meEmpty">' + icon('refresh') + '<span>加载中</span></div>'
    + '<form id="addComment" data-art="' + esc(a.id) + '"><input name="content" maxlength="500" placeholder="说点什么…" required><button class="primary">发送</button></form></div>'
  artworkControls(box,a,!!meId&&String(a.authorUserId)===String(meId))
  box.querySelector('#addComment').hidden=!!a.commentsDisabled
  showCredits(box.querySelector('.credits'),a.id)
  const mediaId = (d?.mediaIds && d.mediaIds[0]) || (a.mediaIds && a.mediaIds[0])
  if(mediaId) mediaImage(mediaId).then(src => {
    const el = box.querySelector('#artCover')
    if(src && el) el.innerHTML = '<img alt="" src="' + esc(src) + '">'
  })
  if(user)loadComments(a.id);else $('#artComments').innerHTML=btn('a0','登录后查看评论','link')
}
async function loadComments(id){
  const box = $('#artComments')
  if(!box) return
  try {
    const v = await api('social/artworks/' + id + '/comments')
    const arr = Array.isArray(v) ? v : v?.items || []
    if(!box.isConnected) return
    box.className = arr.length ? 'artCommentsList' : 'meEmpty'
    box.innerHTML = arr.length
      ? arr.map(c => '<article><b>' + esc(c.authorNickname || c.nickname || '星绒用户') + '</b><small>' + esc((c.createdAt || '').slice(0, 10)) + '</small><p>' + esc(c.content || '') + '</p></article>').join('')
      : icon('comment') + '<span>还没有评论，来说第一句</span>'
  } catch(e) { box.innerHTML = '<span>' + esc(e.message) + '</span>' }
}
async function likeToggle(id, node){
  if(!user) return account(0)
  const key = String(id), on = likedArts.has(key)
  const r = await api('social/artworks/' + id + '/like', on ? 'delete' : 'post')
  on ? likedArts.delete(key) : likedArts.add(key)
  const b = node.querySelector('b')
  const n = Number(b?.textContent || 0) + (on ? -1 : 1)
  if(b) b.textContent = Math.max(0, n)
  node.classList.toggle('on', !on)
  void r
}
async function bookmarkToggle(id, node){
  if(!user) return account(0)
  const key = String(id), on = markedArts.has(key)
  await api('social/artworks/' + id + '/bookmark', on ? 'delete' : 'post')
  on ? markedArts.delete(key) : markedArts.add(key)
  const b = node.querySelector('b')
  const n = Number(b?.textContent || 0) + (on ? -1 : 1)
  if(b) b.textContent = Math.max(0, n)
  node.classList.toggle('on', !on)
}
async function addCommentSubmit(f){
  if(!user) return account(0)
  const id = f.dataset.art
  const content = f.elements.content.value.trim()
  if(!content) return
  await api('social/artworks/' + id + '/comments', 'post', { content })
  rememberActivity('comments',id,$('.artTitle')?.textContent||'作品',content)
  f.elements.content.value = ''
  loadComments(id)
  notice('评论已发送')
}
async function followToggle(userId, node){
  if(!user) return account(0)
  const key = String(userId), on = followedUsers.has(key)
  try { await api('social/follows/' + userId, on ? 'delete' : 'post') } catch(e) { notice(e.message); return }
  on ? followedUsers.delete(key) : followedUsers.add(key)
  node.classList.toggle('on', !on)
  node.textContent = on ? '关注' : '已关注'
  notice(on ? '已取消关注' : '已关注')
}

/* ---------- 通知 ---------- */
const notifText = {
  NEW_DEVICE_LOGIN: '新设备登录提醒',
  FOLLOW: '有人关注了你',
  LIKE: '有人点赞了你的作品',
  COMMENT: '有人评论了你的作品',
  MENTION: '有人在帖子里提到了你',
  SYSTEM: '系统通知',
  ANNOUNCEMENT: '社区公告'
}
async function refreshUnread(){
  if(!user) { unreadCount = 0; bar(); return }
  try {
    const v = await api('notifications/unread-count')
    const n = v?.unreadCount ?? v?.count ?? 0
    const changed = n !== unreadCount
    unreadCount = Number(n) || 0
    if(changed) bar()
  } catch {}
}
async function openNotifications(){
  if(!user) return account(0)
  modal('通知', '<div id="notifList" class="meEmpty">' + icon('refresh') + '<span>加载中</span></div>' + '<div class="notifFoot"><button type="button" class="link" data-go="readAll">全部标为已读</button></div>')
  loadNotifications()
}
async function loadNotifications(){
  const box = $('#notifList')
  if(!box) return
  try {
    const v = await api('notifications?limit=20')
    const arr = Array.isArray(v) ? v : v?.items || []
    if(!box.isConnected) return
    box.className = arr.length ? 'notifList' : 'meEmpty'
    box.innerHTML = arr.length
      ? arr.map(n => btn('ar:' + n.id, '<i>' + icon('bell') + '</i><span><b>' + esc(n.title || notifText[n.type] || n.type || '通知') + '</b><small>' + esc((n.body || n.content || '') + ' · ' + (n.createdAt || '').slice(0, 10)) + '</small></span>' + (n.isRead ? '' : '<em class="dotMark"></em>'), 'notifRow' + (n.isRead ? '' : ' unread'))).join('')
      : icon('bell') + '<span>暂时没有通知</span>'
  } catch(e) { box.innerHTML = '<span>' + esc(e.message) + '</span>' }
}
async function readAll(){
  await api('notifications/read-all', 'post')
  unreadCount = 0
  bar()
  loadNotifications()
}
async function readOne(id, node){
  try { await api('notifications/' + id + '/read', 'post') } catch {}
  if(node) node.classList.remove('unread')
  refreshUnread()
}

/* ---------- 展会详情 ---------- */
async function conventionView(i){
  const x = items[i]
  if(!x) return
  modal(title(x), '<div id="convBody" class="meEmpty">' + icon('refresh') + '<span>加载中</span></div>')
  const box = $('#convBody')
  let c = x
  try { c = await api('conventions/' + encodeURIComponent(x.slug || x.id)) } catch {}
  if(!box || !box.isConnected) return
  box.className = ''
  const rows = [
    ['时间', [c.startDate, c.endDate].filter(Boolean).join(' — ')],
    ['城市', c.city || c.region],
    ['场馆', c.venue || c.location],
    ['主办', c.organizer || c.host]
  ].filter(([, v]) => v)
  box.innerHTML = (c.bannerMediaId ? '<div class="convBanner" id="convBanner"></div>' : '')
    + '<h3 class="artTitle">' + esc(c.name || c.title || '展会') + '</h3>'
    + (c.description ? '<p class="artDesc">' + esc(c.description) + '</p>' : '')
    + (rows.length ? '<div class="readerFacts">' + rows.map(([k, v]) => '<span>' + esc(k) + '：' + esc(String(v)) + '</span>').join('') + '</div>' : '')
    + '<div class="artCommentsHead">日程</div><div id="convSchedules" class="meEmpty">' + icon('calendar') + '<span>暂无公开日程</span></div>'
  if(c.slug)conventionExtras(box,c)
  if(c.bannerMediaId) mediaImage(c.bannerMediaId).then(src => {
    const el = box.querySelector('#convBanner')
    if(src && el) el.innerHTML = '<img alt="" src="' + esc(src) + '">'
  })
  try {
    const list = await api('conventions/' + (c.id || x.id) + '/schedules')
    const arr = Array.isArray(list) ? list : list?.items || []
    const el = box.querySelector('#convSchedules')
    if(el && arr.length) {
      el.className = 'artCommentsList'
      el.innerHTML = arr.map(s => '<article><b>' + esc(s.title || s.name || '日程') + '</b><small>' + esc([dmTime(s.startAt),dmTime(s.endAt),s.stageLocation].filter(Boolean).join(' · ')) + '</small><p>' + esc(s.description || '') + '</p></article>').join('')
      scheduleButtons(el,arr)
    }
  } catch {box.querySelector('#convSchedules').textContent='日程加载失败'}
}


async function showCredits(el,id){
  if(!el||!/^\d+$/.test(id))return
  const active=()=>el.isConnected&&dlg.open
  el.hidden=true
  try{
    const rows=asList(await readOnce('artworks/'+id+'/coauthors')).filter(c=>c.status==='APPROVED'&&/^\d+$/.test(c.userId))
    if(!active()||!rows.length)return
    const ids=[...new Set(rows.map(c=>String(c.userId)))],names=new Map()
    for(let i=0;i<ids.length&&active();i+=50){
      const profiles=await api('users/lookup','post',{ids:ids.slice(i,i+50)}).catch(()=>[])
      for(const p of asList(profiles))names.set(String(p.id),p.nickname||p.username)
    }
    if(!active())return
    el.innerHTML='<b>共同作者</b><div>'+rows.map(c=>{
      const name=names.get(String(c.userId))||'用户 '+c.userId
      return '<span>'+esc(name)+(c.roleLabel?'<small>'+esc(c.roleLabel)+'</small>':'')+'</span>'
    }).join('')+'</div>'
    el.hidden=false
  }catch{
    if(!active())return
    el.hidden=false
    el.innerHTML='<small>共同作者暂时无法加载</small><button type="button" class="link">重试</button>'
    el.querySelector('button').onclick=()=>showCredits(el,id)
  }
}
