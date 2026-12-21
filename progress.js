// Ordered courses. Completion is computed, never trusted from a saved badge.
const Progress=(()=>{
 const key='zilecode.profile.v1'
 const legacyKey='sharpQuestCampaignV1'
 const isObject=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
 const dictionary=x=>isObject(x)?x:{}
 function normalize(raw={},total){
  const item=dictionary(raw)
  const done=Array.from({length:total},(_,i)=>item.done?.[i]===true)
  const first=done.indexOf(false)
  const ceiling=first<0?total-1:first
  const draft={}
  for(const [k,v] of Object.entries(dictionary(item.draft))){
   if(/^\d{1,3}-[01]$/.test(k)&&typeof v==='string')draft[k]=v.slice(0,1200)
  }
  return {
   done,draft,syntax:item.syntax===1?1:0,
   index:Number.isInteger(item.index)&&item.index>=-1?Math.min(item.index,ceiling):-1,
   attempts:Number.isSafeInteger(item.attempts)&&item.attempts>0?item.attempts:0,
   finished:first<0&&Number.isFinite(item.finished)&&item.finished>0?item.finished:null
  }
 }
 function frontier(record){const i=record.done.indexOf(false);return i===-1?record.done.length:i}
 function open(record,index){
  return Number.isInteger(index)&&index>=-1&&index<record.done.length&&index<=frontier(record)
 }
 function complete(record,index,date=Date.now()){
  if(index<0||!open(record,index))return false
  record.done[index]=true
  if(frontier(record)<record.done.length||record.finished)return false
  record.finished=date
  return true
 }
 function restore(raw,legacy,lengths){
  const root=dictionary(raw),old=dictionary(legacy)
  const profile={
   last:Object.hasOwn(lengths,root.last)?root.last:null,
   name:typeof root.name==='string'?root.name.trim().slice(0,24):'',
   en:(root.en??old.en)===true,sound:(root.sound??old.sound)!==false
  }
  for(const id of Object.keys(lengths))profile[id]=normalize(root[id]??(id==='linq'?old:{}),lengths[id])
  return profile
 }
 function read(storage,k){
  try{return JSON.parse(storage.getItem(k))}catch{return null}
 }
 function connect(lengths,storage){
  let available=true
  if(!storage){
   try{storage=window.localStorage}catch{available=false}
  }
  const profile=restore(read(storage,key),read(storage,legacyKey),lengths)
  // Limit writes to changed fields, so a second open tab cannot revert another course.
  let previous=JSON.stringify(profile)
  function save(){
   const updated=JSON.stringify(profile)
   if(available&&updated===previous&&read(storage,key))return true
   try{
    const before=JSON.parse(previous)
    const disk=restore(read(storage,key),read(storage,legacyKey),lengths)
    for(const k of ['name','sound','en','last'])if(profile[k]!==before[k])disk[k]=profile[k]
    for(const id of Object.keys(lengths)){
     const remote=disk[id],local=profile[id],old=before[id]
     for(const k of ['syntax','index'])if(local[k]!==old[k])remote[k]=local[k]
     remote.attempts+=Math.max(0,local.attempts-old.attempts)
     remote.done=local.done.map((b,j)=>b||remote.done[j])
     remote.finished=remote.finished||local.finished
     for(const k of new Set([...Object.keys(old.draft),...Object.keys(local.draft)])){
      if(old.draft[k]===local.draft[k])continue
      if(local.draft[k]===undefined)delete remote.draft[k]
      else remote.draft[k]=local.draft[k]
     }
    }
    storage.setItem(key,JSON.stringify(disk))
    previous=updated
    available=true
    return true
   }catch{available=false;return false}
  }
  function sync(){
   const raw=read(storage,key)
   if(!raw)return
   const other=restore(raw,null,lengths)
   for(const k of ['name','sound','en','last'])profile[k]=other[k]
   for(const id of Object.keys(lengths)){
    const local=profile[id],remote=other[id]
    local.done=local.done.map((v,i)=>v||remote.done[i])
    local.finished=local.finished||remote.finished
    local.attempts=Math.max(local.attempts,remote.attempts)
    local.draft=remote.draft
   }
   previous=JSON.stringify(profile)
  }
  return {profile,save,sync}
 }
 return {key,legacyKey,normalize,open,frontier,complete,restore,connect}
})()
if(typeof module!=='undefined')module.exports=Progress
