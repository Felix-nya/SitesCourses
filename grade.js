// Match data and sequence order, including the key of each grouping.
function sameResult(a,b){
 if(Array.isArray(a)&&Array.isArray(b)){
  return a.Key===b.Key&&a.length===b.length&&a.every((v,i)=>sameResult(v,b[i]))
 }
 return a===b
}
function grade(index,source,course,engine){
 const {data,quests}=course
 const q=quests[index],run=engine.compile(source),expected=engine.compile(q.solution)
 const trace=[]
 const env=data(index),result=run(env,(method,value)=>trace.push({method,value})),target=expected(env)
 const required=q.topic.split(' + ')
 const missing=required.find(m=>!run.ops.includes(m))
 if(missing)return {trace,result,status:'required',missing}
 if(!sameResult(result,target))return {trace,result,target,status:'mismatch'}
 for(let seed=1;seed<=16;seed++){
  const alt=data(index,seed),reference=expected(alt)
  const steps=[]
  let actual
  try{
   actual=run(alt,(method,value)=>steps.push({method,value}))
   if(sameResult(actual,reference))continue
  }catch(error){
   return {trace,result,status:'other',failure:{env:alt,trace:steps,error}}
  }
  return {trace,result,status:'other',failure:{env:alt,trace:steps,actual,reference}}
 }
 return {trace,result,status:'ok'}
}
if(typeof module!=='undefined')module.exports=grade
