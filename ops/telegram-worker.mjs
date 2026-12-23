// Set BOT_TOKEN as a Cloudflare secret. Do not paste credentials into this file.
export default {
 async fetch(request, env) {
  const reply=(status,ok=false)=>Response.json({ok},{status,headers:{"Cache-Control":"no-store"}})
  const path=new URL(request.url).pathname
  if(request.method!=="POST"||path!=="/notify")return reply(404)
  if(!env.BOT_TOKEN)return reply(503)
  const stamp=request.headers.get("X-Time")
  const sig=request.headers.get("X-Signature")
  if(!/^\d{10}$/.test(stamp)||Math.abs(Date.now()/1000-Number(stamp))>90||
     !/^[a-f0-9]{64}$/i.test(sig))return reply(403)
  const size=Number(request.headers.get("Content-Length"))
  if(!size||size>4096)return reply(413)
  try {
   const raw=await request.text()
   const bytes=s=>new TextEncoder().encode(s)
   const key=await crypto.subtle.importKey("raw",bytes(env.BOT_TOKEN),{name:"HMAC",hash:"SHA-256"},false,["verify"])
   const signature=Uint8Array.from(sig.match(/../g),v=>parseInt(v,16))
   if(!await crypto.subtle.verify("HMAC",key,signature,bytes("zilecode-v1\n"+stamp+"\n"+raw)))return reply(403)
   const {chat_id,text,check}=JSON.parse(raw)
   if(check!==true&&(!Number.isSafeInteger(chat_id)||chat_id<=0||typeof text!=="string"||!text.length||text.length>500))return reply(400)
   const method=check===true?"getMe":"sendMessage"
   const result=await fetch("https://api.telegram.org/bot"+env.BOT_TOKEN+"/"+method,{
    method:"POST",redirect:"error",headers:{"Content-Type":"application/json"},
    body:JSON.stringify(check===true?{}:{chat_id,text,link_preview_options:{is_disabled:true}})
   })
   if(result.ok&&(await result.json()).ok===true)return reply(200,true)
  }catch{}
  return reply(502)
 }
}
