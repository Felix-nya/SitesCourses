// Show actual intermediate values, never the hidden reference query.
const Inspector=(()=>{
 function add(parent,tag,text='',cls=''){
  const el=document.createElement(tag)
  el.textContent=text
  if(cls)el.className=cls
  parent.append(el)
  return el
 }
 function button(parent,text,action){
  const el=add(parent,'button',text)
  el.onclick=action
  return el
 }
 function trace(parent,report){
  const head=add(parent,'div','','traceHead')
  add(head,'b',tr('Запрос по шагам','Query steps'))
  const steps=add(parent,'div','','traceSteps')
  const output=add(parent,'div','','traceOutput')
  output.setAttribute('aria-live','polite')
  const alt=add(parent,'div','','testData')
  let other=false
  function display(){
   const list=other?report.failure.trace:report.trace
   steps.replaceChildren()
   alt.replaceChildren()
   if(other){
    add(alt,'b',tr('Проверочный отряд','Test party'))
    for(const rows of [report.failure.env.heroes,report.failure.env.guilds].filter(Boolean)){
     const table=add(alt,'table'),header=add(table,'tr')
     for(const key of Object.keys(rows[0]))add(header,'th',key)
     for(const row of rows){
      const tr=add(table,'tr')
      for(const field of Object.values(row))add(tr,'td',field)
     }
    }
    if(report.failure.env.reserve)add(alt,'code','reserve = '+Mentor.resultText(report.failure.env.reserve))
   }
   function pick(j){
    const value=list[j].value,prev=list[j-1]?.value
    for(const [i,el] of [...steps.children].entries())el.setAttribute('aria-pressed',j===i)
    output.replaceChildren()
    const count=x=>Array.isArray(x)?x.length:tr('значение','value')
    add(output,'b',(j?count(prev)+' → ':'')+count(value))
    add(output,'code',Mentor.resultText(value))
    if(other&&j===list.length-1&&report.failure.error){
     const error=report.failure.error
     add(output,'span',profile.en?error.en||error.message:error.message)
    }
   }
   list.forEach(({method},j)=>button(steps,method,()=>pick(j)))
   if(list.length)pick(list.length-1)
   else output.textContent=tr('Ошибка при чтении данных.','Could not read the data.')
  }
  if(report.failure){
   const swap=button(head,tr('Другой отряд','Test party'),()=>{
    other=!other
    swap.textContent=other?tr('Исходный отряд','Original party'):tr('Другой отряд','Test party')
    display()
   })
  }
  display()
 }
 function variable(parent,result){
  const {name,inferred,value,type}=result
  const actual=type==='var'?inferred:type
  const fmt=inferred==='string'?JSON.stringify(value):inferred==='char'?"'"+value+"'":value
  add(parent,'b',tr('Твоя переменная','Your variable'))
  const preview=add(parent,'div','','traceOutput')
  add(preview,'b',type==='var'?'var → '+inferred:type)
  add(preview,'code',name+' = '+(actual==='int[]'&&value!==null?'['+value+']':String(fmt)))
  if(Object.hasOwn(Declarations.limits,actual)){
   const [min,max]=Declarations.limits[actual]
   const width=(max-min).toString(2).length
   const bits=BigInt.asUintN(width,BigInt(value)).toString(2).padStart(width,'0')
   add(parent,'div',tr('Двоичная запись','Binary representation')+' / '+width+tr(' бит',' bits'),'bitTitle')
   const cells=add(parent,'div','','bitCells')
   for(const chunk of bits.match(/.{4}/g))add(cells,'code',chunk)
   add(parent,'div',tr('Диапазон','Range')+'  '+min+' … '+max,'bounds')
  }else if(actual==='int[]'&&value!==null){
   const cells=add(parent,'div','','bitCells')
   const items=value?value.split(', '):[]
   items.slice(0,12).forEach((v,i)=>add(cells,'code','['+i+'] → '+v))
   if(items.length>12)add(cells,'span','…')
  }else if(actual==='string'&&value!==null){
   add(parent,'code',name+'.Length = '+value.length)
  }else if(actual==='char'){
   add(parent,'code','U+'+value.charCodeAt(0).toString(16).padStart(4,'0').toUpperCase())
  }else if(actual==='int?'){
   add(parent,'code',name+'.HasValue = '+(value!==null))
  }else if(actual==='bool'){
   add(parent,'code','!'+name+' = '+(value!=='true'))
  }
 }
 function explain(parent,q,answer){
  const details=add(parent,'details','','resultCheck')
  add(details,'summary',tr('Как проверить результат в C#','How to check the result in C#'))
  add(details,'p',tr('В этом примере условие должно дать true. Попробуй изменить входные данные и предсказать, что изменится.','This condition should be true for the example. Try changing the inputs and predicting the result.'))
  const output=add(details,'div','','traceOutput')
  add(output,'code',q.check)
  add(output,'b','→ true')
  add(details,'p',tr('Код задания с твоим решением','Mission code with your solution'))
  const indent=q.context.split('$')[0].match(/[ \t]*$/)[0]
  add(details,'pre',q.context.replace('$',()=>answer.trim().replaceAll('\n','\n'+indent)))
 }
 function render(k,r,q,answer){
  const root=$('#inspect')
  root.replaceChildren()
  root.hidden=true
  if((k==='async'||k==='reflection')&&r?.status==='ok')explain(root,q,answer)
  else if(k==='linq'&&r?.trace?.length>1)trace(root,r)
  else if(k==='types'&&r?.result)variable(root,r.result)
  else if(k==='signals'&&r?.result){
   const {calls,samples}=r.result
   if(samples.length){
    add(root,'b',tr('Вход и результат','Input and result'))
    const grid=add(root,'div','','bitCells')
    for(const {x,y} of samples)add(grid,'code',x+' → '+y)
   }
   const area=add(root,'div','','traceOutput')
   add(area,'b',tr('Вызовы','Calls'))
   add(area,'code',calls.map(c=>c.name+'('+(c.power??'')+')').join(' → ')||tr('Вызовов нет','No calls'))
  }
  else return
  root.hidden=false
 }
 return {render}
})()
