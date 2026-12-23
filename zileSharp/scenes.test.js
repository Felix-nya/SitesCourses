// Smoke-test the animation timelines without a browser or external dependencies.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const course=require('./levels'),types=require('./types'),D=require('./declarations')
const Q=require('./query'),F=require('./mentor'),G=require('./grade')
function harness(files,exportName){
 let now=0,tick=null,depth=0,draws=0
 const check=(...args)=>{
  draws++
  for(const a of args)if(typeof a==='number'&&!Number.isFinite(a))throw new Error('Bad drawing coordinate '+args)
 }
 const g={fillRect:check,strokeRect:check,clearRect:check,drawImage:check,fillText:check,
  measureText:t=>({width:String(t).length*5}),scale:check,translate:check,rotate:check,
  save:()=>depth++,restore:()=>{depth--;assert.ok(depth>=0)}}
 const canvas=()=>({closest:()=>false,getContext:()=>g})
 const context=vm.createContext({
  document:{querySelector:canvas,createElement:canvas},performance:{now:()=>now},
  matchMedia:()=>({matches:false}),requestAnimationFrame:f=>tick=f,tone:()=>{},
  Advanced:require('./advanced'),typeCampaign:types,quests:course.quests,env:null
 })
 for(const file of ['pixel',...files])vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,file+'.js'),'utf8'),context,{filename:file+'.js'})
 const api=vm.runInContext(exportName,context)
 function timeline(){
  const initial=draws
  for(const t of [40,355,670,950,1250,1430,1670,2020,2320,2840,3750,5320]){
   tick(now+t)
   assert.equal(depth,0)
  }
  now+=6000
  assert.ok(draws>initial)
 }
 return {api,context,timeline}
}
const battle=harness(['scene'],'stage')
course.quests.forEach((q,i)=>{
 const env=battle.context.env=course.data(i)
 const r=G(i,q.solution,course,Q)
 const stage=battle.api
 stage.reset(i,env.heroes)
 stage.selected=stage.contributors(i,env.heroes)??F.ids(r.result,env)
 stage.value=r.result
 stage.play()
 battle.timeline()
 stage.reset(i,env.heroes)
 stage.selected=[1]
 stage.play({extra:[1],missing:[0]})
 battle.timeline()
})
const lab=harness(['workshop'],'Workshop')
types.quests.forEach((q,i)=>{
 const report=D.evaluate(q,q.solution)
 lab.api.reset(i)
 lab.api.play(report)
 lab.timeline()
 lab.api.reset(i)
 lab.api.play({...report,status:'mismatch'})
 lab.timeline()
})
console.log('61 animation timelines passed for success and failure')
const signals=require('./signals'),Dsp=require('./dispatch')
const tower=harness(['tower'],'TowerScene')
for(const q of signals.quests){
 const r=Dsp.evaluate(q,q.solution)
 tower.api.reset()
 tower.api.play(r)
 tower.timeline()
 tower.api.reset()
 tower.api.play({...r,status:'mismatch'})
 tower.timeline()
}
console.log('15 signal timelines passed for success and failure')
const games=harness(['journeys'],'Journeys')
for(const [id,c] of Object.entries(require('./advanced'))){
 for(let i=-1;i<c.quests.length;i++){
  games.api.reset(id,i)
  games.timeline()
  for(const status of ['ok','mismatch']){
   games.api.play({status})
   games.timeline()
  }
 }
}
console.log('Archive and railway timelines passed')
