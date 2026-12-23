import worker from "./telegram-worker.mjs"
import {createHmac} from "node:crypto"
import assert from "node:assert/strict"
const env={BOT_TOKEN:'123:test'}
let calls=0
globalThis.fetch=async (url,args)=>{
 calls++
 assert.equal(url,'https://api.telegram.org/bot123:test/'+(calls===1?'getMe':'sendMessage'))
 return Response.json({ok:calls!==3})
}
async function run(payload,secret=env.BOT_TOKEN,age=0){
 const body=JSON.stringify(payload)
 const stamp=Math.floor(Date.now()/1000)-age
 const sig=createHmac('sha256',secret).update('zilecode-v1\n'+stamp+'\n'+body).digest('hex')
 const req=new Request("https://example.org/notify",{method:"POST",body,headers:{"X-Time":String(stamp),"X-Signature":sig,"Content-Length":String(Buffer.byteLength(body))}})
 return (await worker.fetch(req,env)).status
}
assert.equal(await run({check:true},"wrong"),403)
assert.equal(await run({check:true},env.BOT_TOKEN,600),403)
assert.equal(await run({check:true}),200)
assert.equal(await run({chat_id:12,text:"Отзыв"}),200)
assert.equal(await run({chat_id:12,text:"Отзыв"}),502)
assert.equal(calls,3)
console.log("Worker mock OK")
