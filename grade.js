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
 const env=data(index),result=run(env),target=expected(env)
 const required=q.topic.split(' + ')
 const missing=required.find(m=>!run.ops.includes(m))
 if(missing)return {result,status:'required',missing}
 if(!sameResult(result,target))return {result,target,status:'mismatch'}
 for(let seed=1;seed<=16;seed++){
  const alt=data(index,seed),reference=expected(alt)
  let actual
  try{
   actual=run(alt)
   if(sameResult(actual,reference))continue
  }catch(error){
   return {result,status:'other',failure:{env:alt,error}}
  }
  return {result,status:'other',failure:{env:alt,actual,reference}}
 }
 return {result,status:'ok'}
}
if(typeof module!=='undefined')module.exports=grade
