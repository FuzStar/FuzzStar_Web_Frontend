/* 星绒社区 3007 · 成为创作者（创作者认证，对齐后端 /api/v1/verification/creators/**） */
let cvTicket=null
const cvTypes=[['ARTIST','画师'],['FURSUIT_MAKER','兽装师'],['VIDEO_CREATOR','视频创作者'],['PHOTOGRAPHER','摄影师']]
const cvPlatforms=[['BILIBILI','哔哩哔哩'],['WEIBO','微博'],['XIAOHONGSHU','小红书'],['PIXIV','Pixiv'],['LOFTER','LOFTER'],['X','X'],['BLUESKY','Bluesky'],['YOUTUBE','YouTube'],['WEBSITE','个人网站']]
const cvOpts=(list,sel)=>list.map(([v,t])=>'<option value="'+v+'"'+(v===sel?' selected':'')+'>'+esc(t)+'</option>').join('')
function creatorApply(){
if(!user)return account(0)
if(cvTicket)return cvStep2()
modal('成为创作者','<p>选择创作者类型和外部平台，我们会发一串验证码，把它放到你的主页简介里就行。</p>'
+'<form id="cvForm1"><label>创作者类型</label><select name="creatorType">'+cvOpts(cvTypes,'ARTIST')+'</select>'
+'<label>验证平台</label><select name="externalPlatform">'+cvOpts(cvPlatforms,'BILIBILI')+'</select>'
+'<label>主页链接</label><input name="externalProfileUrl" type="url" placeholder="https://" required>'
+'<button class="primary">获取验证码</button></form>')
}
async function cvSubmit(f){
if(f.id==='cvForm1'){
const d=Object.fromEntries(new FormData(f))
d.externalProfileUrl=String(d.externalProfileUrl||'').trim()
if(!/^https?:\/\//i.test(d.externalProfileUrl))throw Error('主页链接需以 http:// 或 https:// 开头')
cvTicket=await api('verification/creators/challenge','post',d)
return cvStep2()
}
const d=Object.fromEntries(new FormData(f))
const ids=String(d.proofMediaIds||'').split(/[,\s，]+/).filter(Boolean)
if(!ids.length)throw Error('至少填 1 个作品素材编号')
if(ids.some(n=>!/^\d+$/.test(n)))throw Error('作品素材编号必须是数字，多个用逗号分隔')
const urls=String(d.portfolioUrls||'').split(/\n+/).map(x=>x.trim()).filter(Boolean)
const r=await api('verification/creators/'+cvTicket.id+'/submit','post',{proofMediaIds:ids,portfolioUrls:urls,note:String(d.note||'').trim()})
cvTicket=null
dlg.close()
notice('已提交，等待审核',true)
return r
}
function cvStep2(){
const t=cvTicket||{}
const plat=(cvPlatforms.find(([v])=>v===t.externalPlatform)||[t.externalPlatform,t.externalPlatform])[1]
modal('成为创作者','<p>把下面这串验证码放到你在 '+esc(plat||'外部平台')+' 的主页简介里，再回来提交材料。</p>'
+'<pre id="cvCode">'+esc(t.challengeCode||'')+'</pre>'
+'<form id="cvForm2"><label>作品素材编号（至少 1 个，多个用逗号分隔）</label><input name="proofMediaIds" required>'
+'<label>作品链接（可选，每行一个）</label><textarea name="portfolioUrls" rows="2"></textarea>'
+'<label>备注（可选）</label><textarea name="note" rows="2"></textarea>'
+'<button class="primary">提交审核</button></form>')
}
