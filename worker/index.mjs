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
async function verifyOwner(request,env){
 const password=env.APP_PASSWORD;
 if(typeof password!=="string"||password.length<20)return false;
 const auth=request.headers.get("Authorization")||"";
 if(!auth.startsWith("Basic ")||auth.length>4096)return false;
 let value;try{value=new TextDecoder().decode(Uint8Array.from(atob(auth.slice(6)),c=>c.charCodeAt(0)))}catch{return false}
 const [a,b]=await Promise.all([digest(value),digest((env.APP_USERNAME||"owner")+":"+password)]);
 let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0;
}
export default {async fetch(request,env){
 if(typeof env.APP_PASSWORD!=="string"||env.APP_PASSWORD.length<20)return new Response("Set a private APP_PASSWORD secret (20+ characters) before use.",{status:503,headers:{"Cache-Control":"no-store"}});
 if(!await verifyOwner(request,env))return new Response("Sign in required",{status:401,headers:{"WWW-Authenticate":'Basic realm="Global Track", charset="UTF-8"',"Cache-Control":"no-store"}});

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
