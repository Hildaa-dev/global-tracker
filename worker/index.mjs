// The build inlines only explicit, local static assets. No user data is bundled.
const assets = /*BUILD_ASSETS*/ {};
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
function validStrokes(strokes){
 return Array.isArray(strokes)&&strokes.length<=400&&strokes.every(s=>s&&["pen","high","erase"].includes(s.tool)&&typeof s.color==="string"&&/^#[a-f0-9]{6}$/i.test(s.color)&&Number.isFinite(s.width)&&s.width>=1&&s.width<=32&&Array.isArray(s.points)&&s.points.length>0&&s.points.length<=1800&&s.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(x=>Number.isInteger(x)&&x>=-100&&x<=10000)));
}
async function ink(request,env,url,page){
 // The entire Worker is protected below. This portable version serves one owner.
 const uid="owner";
 if(!env.DB)return json({error:"Database unavailable"},503);
 if(!/^[a-z0-9-]{1,100}$/.test(page))return json({error:"Invalid key"},400);
 if(request.method==="GET"){
   const row=await env.DB.prepare("SELECT rev, strokes FROM worksheet_ink WHERE user_id = ? AND page_id = ?").bind(uid,page).first();
   return json(row?{rev:row.rev,strokes:JSON.parse(row.strokes)}:{rev:0,strokes:[]});
 }
 if(request.method!=="PUT")return json({error:"Method not allowed"},405);
 const origin=request.headers.get("Origin");
 if(origin&&origin!==url.origin)return json({error:"Origin not allowed"},403);
 if(!request.headers.get("Content-Type")?.includes("application/json"))return json({error:"JSON required"},415);
 const text=await request.text();
 if(text.length>750000)return json({error:"Worksheet too large"},413);
 let body;try{body=JSON.parse(text)}catch{return json({error:"Invalid JSON"},400)}
 if(!body||!Number.isSafeInteger(body.rev)||body.rev<0||!validStrokes(body.strokes))return json({error:"Invalid ink payload"},400);
 const encoded=JSON.stringify(body.strokes);
 if(body.rev===0){
   const result=await env.DB.prepare("INSERT OR IGNORE INTO worksheet_ink (user_id,page_id,rev,strokes) VALUES (?,?,1,?)").bind(uid,page,encoded).run();
   return result.meta.changes===1?json({rev:1}):json({error:"Conflict"},409);
 }
 const result=await env.DB.prepare("UPDATE worksheet_ink SET rev=rev+1, strokes=? WHERE user_id=? AND page_id=? AND rev=?").bind(encoded,uid,page,body.rev).run();
 return result.meta.changes===1?json({rev:body.rev+1}):json({error:"Conflict"},409);
}
// Portable single-owner authentication. Never trust a client-supplied identity header.
async function digest(value){return new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value)))}
function loginPage(error){
 return new Response(`<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Masuk · Global Track</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;padding:22px;color:#173737;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:radial-gradient(ellipse at 14% 8%,#bcece1,transparent 52%),radial-gradient(ellipse at 95% 88%,#d2dafa,transparent 62%),#f1faf9}
main{width:min(100%,420px);padding:clamp(24px,6vw,40px);border-radius:30px;background:#ffffffc9;box-shadow:0 24px 65px #17534915,inset 0 0 0 1px white}
header{display:flex;align-items:center;gap:11px;font-size:19px;font-weight:750;letter-spacing:-.6px;color:#20584f}b{background:linear-gradient(150deg,#effefa,#aae0d4);border-radius:13px;display:flex;justify-content:center;align-items:center;width:44px;height:44px;font-size:30px;letter-spacing:-2px;padding-bottom:5px}span{color:#af682e}
h1{font-size:29px;letter-spacing:-1px;margin:34px 0 4px;line-height:1.2}p,footer{margin:0;color:#536d71;font-size:14px}label{display:block;margin:20px 0 6px;font-weight:600;font-size:14px}input,button{width:100%;border-radius:14px;padding:13px 15px;font:inherit}input{background:#fff;border:1px solid #cbdedc;color:inherit}button{cursor:pointer;background:linear-gradient(#207c70,#106359);color:white;border:0;margin:24px 0 16px;font-weight:650;box-shadow:0 6px 15px #10635921}button:hover{filter:brightness(.94)}:focus-visible{outline:3px solid #258878;outline-offset:3px}footer{text-align:center;font-size:13px}[role=alert]{color:#962e25;margin-top:14px}
</style><main><header><b>g<span>.</span></b>global track</header><h1>Selamat datang lagi</h1><p>Masuk untuk melanjutkan rencana minggu ini.</p>
<form method="post" action="/login"><label for="u">Username</label><input id="u" name="username" autocomplete="username" required placeholder="Username lo"><label for="p">Password</label><input type="password" id="p" name="password" required autocomplete="current-password" placeholder="Masukkan password">${error?'<p role="alert">Username atau password salah. Coba lagi, ya.</p>':''}<button>Masuk</button></form><footer>Sesi pribadi berlaku 12 jam.</footer></main></html>`,{status:error?401:200,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"}})
}
async function sessionGate(request,env,url){
 const enc=s=>new TextEncoder().encode(s),user=env.APP_USERNAME||'owner',pw=env.APP_PASSWORD
 const name='__Host-gtSession',age=43200,now=Math.floor(Date.now()/1000)
 const key=await crypto.subtle.importKey('raw',enc(pw),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])
 const data=t=>enc(JSON.stringify(['gt-login-v1',url.origin,user,t]))
 const redirect=(dest,value,ttl)=>new Response(null,{status:303,headers:{Location:dest,'Cache-Control':'no-store','Set-Cookie':name+'='+value+'; Max-Age='+ttl+'; Path=/; Secure; HttpOnly; SameSite=Lax'}})
 const path=url.pathname,post=request.method==='POST'
 if(path==='/logout'||path==='/login'&&post){
  if(!post||request.headers.get('Origin')!==url.origin)return json({error:'Permintaan ditolak'},403)
  if(path==='/logout')return redirect('/login','',0)
  if(request.headers.get('Content-Type')?.split(';')[0]!=='application/x-www-form-urlencoded'||Number(request.headers.get('Content-Length'))>16384)return json({error:'Form tidak valid'},400)
  const form=new URLSearchParams(await request.text())
  const credentials=(u,p)=>enc(JSON.stringify(['gt-credentials',u,p]))
  const expected=await crypto.subtle.sign('HMAC',key,credentials(user,pw))
  if(!await crypto.subtle.verify('HMAC',key,expected,credentials(form.get('username'),form.get('password'))))return loginPage(true)
  const exp=String(now+age),sig=await crypto.subtle.sign('HMAC',key,data(exp))
  return redirect('/',exp+'.'+btoa(String.fromCharCode(...new Uint8Array(sig))),age)
 }
 const token=(request.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1)||''
 if(/^\d{10}\.[a-zA-Z0-9+/]{43}=$/.test(token)){
  const [exp,sig]=token.split('.')
  if(+exp>now&&+exp<=now+age&&await crypto.subtle.verify('HMAC',key,Uint8Array.from(atob(sig),c=>c.charCodeAt(0)),data(exp)))return path==='/login'?Response.redirect(url.origin+'/',303):null
 }
 if(request.method==='GET'&&['/','/login','/index.html'].includes(path))return loginPage(false)
 return json({error:'Sesi berakhir. Masuk lagi.'},401)
}
export default {async fetch(request,env){
 if(typeof env.APP_PASSWORD!=="string"||env.APP_PASSWORD.length<20)return new Response("Set a private APP_PASSWORD secret (20+ characters) before use.",{status:503,headers:{"Cache-Control":"no-store"}});
 const authResult=await sessionGate(request,env,new URL(request.url));if(authResult)return authResult;
 const url=new URL(request.url);
 if(url.pathname.startsWith("/api/ink/")){
  try{return await ink(request,env,url,url.pathname.slice(9))}catch(e){console.error("Ink storage unavailable:",String(e?.message||e));return json({error:"Storage unavailable"},503)}
 }
 const path=url.pathname==="/"?"index.html":url.pathname.slice(1);
 const a=Object.hasOwn(assets,path)?assets[path]:null;
 if(!a)return new Response("Not found",{status:404});
 if(!["HEAD","GET"].includes(request.method))return new Response("Method not allowed",{status:405});
 return new Response(request.method==="HEAD"?null:a.body,{headers:{"Content-Type":a.type,"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}};
