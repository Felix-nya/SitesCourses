const assert=require('node:assert/strict')
const create=require('./analytics')
function fixture(choice,origin='https://zilesharp.ru'){
 const scripts=[],calls=[],events={}
 const el=()=>({children:[],append(x){this.children.push(x)},after(x){this.next=x},remove(){this.removed=true},setAttribute(){},showModal(){this.open=true},close(){this.open=false}})
 const header=el(),body=el()
 const w={document:{head:{append:s=>scripts.push(s)},createElement:el,body,documentElement:{lang:'ru'},querySelector:()=>header,referrer:'https://example.org/private?token=hidden'},
  location:{origin,pathname:'/linq/',href:origin+'/linq/?secret=hidden#review'},
  localStorage:{getItem:()=>choice,setItem:(k,v)=>{choice=v}},
  addEventListener:(k,fn)=>events[k]=fn,MutationObserver:class{observe(){}}
 }
 const metrics=create(w)
 metrics.mount()
 function load(){
  const q=w.ym.a
  w.ym=(...args)=>calls.push(args)
  for(const args of q)w.ym(...args)
 }
 return {scripts,calls,w,events,metrics,load,body,bar:header.next,choice:()=>choice}
}
const f=fixture()
const dismissed=fixture()
assert.equal(dismissed.bar.open,true)
dismissed.bar.oncancel({preventDefault(){}})
assert.equal(dismissed.bar.open,false)
assert.equal(dismissed.choice(),'no')
assert.equal(dismissed.scripts.length,0)
const [no,yes]=f.bar.children[1].children
assert.equal(f.bar.hidden,false)
f.metrics.goal('level_error','linq',1)
no.onclick()
assert.equal(f.choice(),'no')
assert.equal(f.scripts.length,0)
assert.equal(f.w.ym,undefined)
assert.equal(f.bar.hidden,true)
f.body.children[0].onclick()
assert.equal(f.bar.hidden,false)
yes.onclick()
yes.onclick()
assert.equal(f.scripts.length,1)
assert.equal(f.scripts[0].src,'https://mc.yandex.ru/metrika/tag.js?id=115281059')
f.metrics.goal('course_start','linq',1)
f.load()
assert.equal(f.calls.length,2)
assert.deepEqual(f.calls[0].slice(0,2),[115281059,'init'])
const config=f.calls[0][2]
assert.equal(config.referrer,'https://example.org/')
assert.equal(config.url,'https://zilesharp.ru/linq/')
for(const key of ['webvisor','ecommerce','clickmap','trackLinks'])assert.equal(config[key],false)
for(const name of ['hint_open','level_error','level_complete','course_complete','certificate_download','language_change'])f.metrics.goal(name,'linq',14,true,'hidden')
assert.equal(f.calls.length,8)
assert.deepEqual(f.calls[2],[115281059,'reachGoal','hint_open',{language:'en',course:'linq',level:14}])
assert.deepEqual(f.calls[7][3],{language:'en'})
for(const args of [['other','linq',1],['level_error','hidden',2],['level_complete','linq','hidden']])f.metrics.goal(...args)
assert.doesNotMatch(JSON.stringify(f.calls),/hidden/)
assert.equal(f.calls.length,8)
no.onclick()
assert.deepEqual(f.calls.at(-1),[115281059,'destruct'])
f.metrics.goal('hint_open','types',1)
assert.equal(f.calls.length,9)
const early=fixture('yes')
const stub=early.w.ym
early.metrics.choose('no')
assert.equal(stub.a.length,0)
assert.ok(early.scripts[0].removed)
assert.equal(fixture('yes','http://localhost:8745').scripts.length,0)
assert.equal(fixture('no').scripts.length,0)
const block=fixture('yes')
block.scripts[0].onerror()
assert.doesNotThrow(()=>block.metrics.goal('level_error','types',1))
const sync=fixture('yes')
sync.load()
sync.w.localStorage.setItem('zilesharp.analytics.v1','no')
sync.events.storage({key:'zilesharp.analytics.v1'})
assert.equal(sync.calls.at(-1)[1],'destruct')
console.log('Opt-in, decline, revocation, storage sync, blocked tag, event allowlist and 7 goals passed')

{
 const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'app.js'),'utf8')
 const extract=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)))
 const goals=[]
 const ctx={id:'types',state:{index:0,attempts:0,done:[false,false]},review:false,profile:{en:false},metrics:{goal:(...args)=>goals.push(args[0])},
  Progress:require('./progress'),types:true,advanced:false,signals:false,quests:[{},{}],edit:{value:'never sent'},Declarations:{evaluate:()=>({status:ctx.outcome})},
  render(){},tone(){},resetStage(){},feedback:{animate:true},playScene(){}}
 require('node:vm').runInNewContext(extract('function eventGoal','let id,state')+extract('function check()','edit.oninput='),ctx)
 ctx.outcome='syntax';ctx.check()
 ctx.outcome='ok';ctx.check();ctx.check()
 ctx.state.index=1;ctx.check();ctx.check()
 ctx.review=true;ctx.state.index=0;ctx.state.done.fill(false);ctx.state.attempts=0;ctx.check()
 assert.deepEqual(goals,['course_start','level_error','level_complete','level_complete','course_complete'])
 console.log('Course attempts, deduplication and review mode passed')
}
