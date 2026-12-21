// The same grading rules are exercised by the browser and the regression suite.
function grade(index,source,course,engine){
 const {data,quests}=course
 const q=quests[index],run=engine.compile(source),expected=engine.compile(q.solution)
 const env=data(index),result=run(env)
 const required=q.topic.split(' + ').filter(m=>m!=='Count'||q.topic==='Count')
 const missing=required.find(m=>!run.ops.includes(m))
 function same(a,b){
  if(Array.isArray(a)&&Array.isArray(b)){
   return a.Key===b.Key&&a.length===b.length&&a.every((v,i)=>same(v,b[i]))
  }
  return a===b
 }
 if(!same(result,expected(env)))return {result,status:'mismatch'}
 if(missing)return {result,status:'required',missing}
 for(let seed=1;seed<=16;seed++){
  const alt=data(index,seed),reference=expected(alt)
  try{
   if(same(run(alt),reference))continue
  }catch{}
  return {result,status:'other'}
 }
 return {result,status:'ok'}
}
if(typeof module!=='undefined')module.exports=grade
