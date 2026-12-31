const http=require('node:http'),https=require('node:https'),fs=require('node:fs'),crypto=require('node:crypto')
const routes=Object.entries(require('./spec.json').paths).map(([p,v])=>[new RegExp('^'+p.replace(/\{[^}]+\}/g,'[^/]+')+'$'),v])
const qrSessions=new Map()
const QR_TTL=180000
const SECURITY_HEADERS={
 'Cache-Control':'no-store',
 'Content-Security-Policy':"default-src 'self'; script-src 'self'; connect-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data: https: http://localhost:* http://127.0.0.1:*; font-src 'self'; media-src 'self' blob: https:; frame-src 'none'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'; worker-src 'none'; manifest-src 'self'",
 'X-Content-Type-Options':'nosniff',
 'X-Frame-Options':'DENY',
 'Referrer-Policy':'no-referrer',
 'Permissions-Policy':'camera=(self), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=()',
 'Cross-Origin-Opener-Policy':'same-origin',
 'Cross-Origin-Resource-Policy':'same-origin'
}
function fail(res,n){if(!res.headersSent)res.writeHead(n);res.end()}
function json(res,code,obj){res.writeHead(code,{'Content-Type':'application/json;charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(obj))}
function body(req){return new Promise((resolve,reject)=>{let d='';req.on('data',c=>{d+=c;if(d.length>200000){reject(Object.assign(Error('请求体过大'),{status:413}));req.destroy()}});req.on('end',()=>{try{resolve(d?JSON.parse(d):{})}catch(e){reject(e)}});req.on('error',reject)})}
function safeEqual(a,b){const x=Buffer.from(String(a??'')),y=Buffer.from(String(b??''));return x.length===y.length&&crypto.timingSafeEqual(x,y)}
function backendUser(token){
 return new Promise((resolve,reject)=>{
  const q=http.request({hostname:'127.0.0.1',port:8080,path:'/api/v1/users/me',method:'GET',headers:{Authorization:'Bearer '+token,'X-Station':'3007','Accept':'application/json'}},r=>{
   let d='';r.on('data',c=>d+=c);r.on('end',()=>{if(r.statusCode!==200)return reject(Object.assign(Error('会话无效'),{status:401}));try{const j=JSON.parse(d);resolve(j.data||j)}catch(e){reject(e)}})
  })
  q.on('error',reject);q.setTimeout(8000,()=>q.destroy());q.end()
 })
}
function cleanup(){
 const now=Date.now()
 for(const [id,s] of qrSessions)if(now>s.expires+60000)qrSessions.delete(id)
}
setInterval(cleanup,60000).unref()
http.createServer(async (req,res)=>{
 let host=req.headers.host,path=req.url.split('?')[0]
 for(const [k,v] of Object.entries(SECURITY_HEADERS))res.setHeader(k,v)
 if(!['localhost:3007','127.0.0.1:3007'].includes(host)||req.headers.origin&&req.headers.origin!=='http://'+host)return fail(res,403)
 try{
  if(path==='/qr'&&req.method==='GET')path='/index.html'
  if(path.startsWith('/qr/')){
   const action=path.slice(4)
   if(action==='create'&&req.method==='POST'){
    const id=crypto.randomBytes(9).toString('base64url'),secret=crypto.randomBytes(18).toString('base64url')
    const code=String(crypto.randomInt(100000,1000000))
    const expires=Date.now()+QR_TTL
    const payload='http://'+host+'/qr?id='+encodeURIComponent(id)+'&code='+encodeURIComponent(code)
    qrSessions.set(id,{id,secret,code,expires,user:null})
    return json(res,200,{id,secret,code,expires,payload})
   }
   if(action==='status'&&req.method==='GET'){
    const q=new URL(req.url,'http://'+host),s=qrSessions.get(q.searchParams.get('id'))
    if(!s||!safeEqual(s.secret,q.searchParams.get('secret')||''))return json(res,403,{error:'无效的登录码'})
    if(Date.now()>s.expires)return json(res,200,{state:'expired'})
    if(s.user)return json(res,200,{state:'user',user:s.user})
    return json(res,200,{state:'pending'})
   }
   if(action==='confirm'&&req.method==='POST'){
    const b=await body(req),s=qrSessions.get(b.id)
    if(!s||!safeEqual(s.code,b.code))return json(res,403,{error:'登录码无效或已过期'})
    if(Date.now()>s.expires)return json(res,410,{error:'登录码已过期'})
    if(s.user)return json(res,409,{error:'已被确认'})
    const session=b.session||{},token=session.accessToken||''
    if(!token)return json(res,401,{error:'请先登录'})
    const profile=await backendUser(token)
    if(s.user)return json(res,409,{error:'已被确认'})
    s.user={...session,profile}
    return json(res,200,{ok:true,profile})
   }
   if(action==='cancel'&&req.method==='POST'){
    const b=await body(req),s=qrSessions.get(b.id)
    if(s)qrSessions.delete(s.id)
    return json(res,200,{ok:true})
   }
   return json(res,404,{error:'Not found'})
  }
  if(['/','/community','/search','/messages','/notifications','/safety','/library','/admin'].includes(path)||path.startsWith('/u/'))path='/index.html'
  const platforms=['ios','android','windows','linux']
  if(path==='/app/releases'||platforms.some(k=>path==='/download/'+k)){
   if(!['GET','HEAD'].includes(req.method))return fail(res,405)
   let list={}
   try{list=JSON.parse(fs.readFileSync(__dirname+'/releases.json','utf8'))}catch{}
   const valid=k=>{try{const u=new URL(list[k]);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}}
   const platform=path.split('/').pop()
   if(platform==='releases'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(Object.fromEntries(platforms.map(k=>[k,!!valid(k)]))))}
   const url=valid(platform)
   if(url){res.writeHead(302,{Location:url});return res.end()}
   res.writeHead(404,{'Content-Type':'application/json;charset=utf-8'})
   return res.end(JSON.stringify({platform,available:false,message:'此平台暂未发布'}))
  }
  if(path==='/favicon.ico'){if(!['GET','HEAD'].includes(req.method))return fail(res,405);res.writeHead(204);return res.end()}
  if(path==='/Chiron.ttf'||path==='/ChillReunion_Round.otf'||path==='/WenKai.woff2')res.setHeader('Cache-Control','private, max-age=86400')
  let mime={'/Chiron.ttf':'font/ttf','/feed.js':'text/javascript','/feed.css':'text/css','/ChillReunion_Round.otf':'font/otf','/WenKai.woff2':'font/woff2','/OFL.txt':'text/plain;charset=utf-8','/index.html':'text/html','/app.js':'text/javascript','/art.js':'text/javascript','/style.css':'text/css','/site.css':'text/css','/panel.css':'text/css','/panel.js':'text/javascript','/social.js':'text/javascript','/features.js':'text/javascript','/features.css':'text/css','/qr.js':'text/javascript','/qr.css':'text/css','/jsQR.js':'text/javascript','/creator.js':'text/javascript','/profile.js':'text/javascript','/profile.css':'text/css','/admin.js':'text/javascript','/admin-user.js':'text/javascript','/admin-rule.js':'text/javascript','/admin-mgr.js':'text/javascript','/admin-extra.js':'text/javascript','/pinyin.js':'text/javascript','/admin.css':'text/css','/pc.css':'text/css','/spec.json':'application/json'}[path]
  if(mime){if(!['GET','HEAD'].includes(req.method))return fail(res,405);res.setHeader('Content-Type',mime+';charset=utf-8');return fs.createReadStream(__dirname+path).on('error',()=>fail(res,404)).pipe(res)}
  if(req.headers['x-station']!=='3007'||!routes.some(([r,v])=>r.test(path)&&v[req.method.toLowerCase()]))return fail(res,404)
  let headers={...req.headers,host:'localhost:8080','accept-encoding':'identity'}
  for(let k of ['origin','referer','cookie','x-station','connection'])delete headers[k]
  let q=http.request({hostname:'127.0.0.1',port:8080,path:req.url,method:req.method,headers},r=>{
   res.writeHead(r.statusCode,{'content-type':r.headers['content-type']||'application/json','x-content-type-options':'nosniff'});r.pipe(res)})
  q.on('error',()=>fail(res,502));q.setTimeout(45000,()=>q.destroy());res.on('close',()=>q.destroy());req.pipe(q)
 }catch(e){fail(res,e?.status||500)}
}).listen(3007,'127.0.0.1')
