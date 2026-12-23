// A deliberately small C# expression grammar. Nothing here executes source text.
const Dispatch=(()=>{
 const syntax=(ru,en)=>{throw Object.assign(new Error(ru),{en})}
 const names=['Light','Sound','Log']
 const handlers=(receivers,power)=>receivers.map(name=>({name,power}))
 const expected=(q,src)=>src.replace(/\s+/g,'')===q.solution.replace(/\s+/g,'')
 function change(list,op,name){
  if(op==='=')return [name]
  if(op==='+=')list.push(name)
  if(op==='-='&&list.includes(name))list.splice(list.lastIndexOf(name),1)
  return list
 }
 function wire(q,code,miss){
  let list=q.receivers.slice(),sent=false
  const actions=code.split(';').slice(0,-1).map(s=>s.trim())
  const calls=[]
  const event=q.chapter===3
  const count=q.kind==='final'?3:1
  if(actions.length!==count)syntax('Нужно инструкций: '+count+'.','Expected '+count+' statement(s).')
  for(const statement of actions){
   const send=/^tower\s*\.\s*Send\s*\(\s*(\d+)\s*\)$/.exec(statement)
   if(send&&count===3){
    if(Number(send[1])>2147483647)syntax('Мощность должна помещаться в int.','Power must fit in an int.')
    if(sent)syntax('Нужна только одна отправка.','Send only once.')
    sent=true
    calls.push(...handlers(list,Number(send[1])))
    continue
   }
   const m=/^(tower\s*\.\s*Pulse|beam)\s*(\+=|-=|=)\s*(\w+)$/.exec(statement)
   if(!m)syntax('Укажи источник, операцию подписки или отписки и имя метода.','Use a source, a subscription or removal operator and a method name.')
   const [,src,op,name]=m
   if((src!=='beam')!==event)syntax('Проверь, как называется источник в коде задания.','Check the source name in the surrounding code.')
   if(!names.includes(name))syntax('Метода '+name+' нет в этом фрагменте.','There is no '+name+' method in this snippet.')
   if(event&&op==='=')syntax('Заменить событие снаружи через = нельзя. Используй подписку или отписку.','You cannot overwrite an event from outside. Subscribe or unsubscribe.')
   list=change(list,op,name)
  }
  if(count===1)calls.push(...handlers(list,q.power))
  if(count===3&&!sent)miss('Подписки настроены, но отправки нет.','Subscriptions changed, but no signal was sent.')
  else if(calls.some(c=>c.power!==q.power))miss('Сигнал дошёл с другой мощностью. Проверь аргумент Send.','The wrong power arrived. Check the Send argument.')
  else if(count===3&&!actions.at(-1).replace(/\s/g,'').startsWith('tower.Send('))miss('Ты отправил сигнал до завершения настройки.','The signal went out before setup was complete.')
  else if(count===1&&!expected(q,code)){
   if(actions[0].includes('=')&&!/[+-]=/.test(code))miss('Присваивание заменило список. Предыдущая связь потеряна.','Assignment replaced the list. The earlier connection was lost.')
   else if(new Set(list).size!==list.length)miss('Один метод получил сигнал дважды. Проверь знак операции.','One method received the signal twice. Check the operator.')
   else miss('Проверь, какой метод нужно добавить или убрать. Сравни список вызовов с заданием.','Check which method to add or remove. Compare the call list with the mission.')
  }else if(count===3&&list.join()!=='Light,Log')miss('Проверь получателей. Свет и архив должны получить по одному сигналу.','Check the receivers. Light and Log should respond once each.')
  return calls
 }
 function lambda(q,code,miss){
  const gate=q.kind==='gate'
  const m=/^(Func\s*<\s*int\s*,\s*int\s*>|Predicate\s*<\s*int\s*>)\s+(\w+)\s*=\s*(?:\(\s*(?:int\s+)?([a-zA-Z_]\w*)\s*\)|([a-zA-Z_]\w*))\s*=>\s*(\w+)\s*(>=|<=|==|!=|>|<|\+|-|\*)\s*(\d+)\s*;$/.exec(code)
  if(!m)syntax('Нужна короткая лямбда с одним параметром и числом. Проверь стрелку =>.','Use a short lambda with one parameter and an integer. Check the => arrow.')
  const [,type,name,p1,p2,ref,op,number]=m
  const n=Number(number)
  if(n>2147483647)syntax('Здесь нужен литерал int.','Use an int literal here.')
  if((p1||p2)!==ref)syntax('Имя параметра справа должно совпадать с именем слева от =>.','Use the same parameter name on both sides of =>.')
  if(name!==(gate?'ready':'boost')||type.startsWith('Predicate')!==gate)
   syntax('Проверь имя и тип переменной делегата.','Check the delegate variable name and type.')
  const arithmetic={'+':x=>x+n,'-':x=>x-n,'*':x=>Math.imul(x,n)}
  const conditions={'>=':x=>x>=n,'>':x=>x>n,'<=':x=>x<=n,'<':x=>x<n,'==':x=>x===n,'!=':x=>x!==n}
  const fn=(gate?conditions:arithmetic)[op]
  if(!fn)syntax('Проверь возвращаемый тип лямбды. Сравнение даёт bool, вычисление — число.','Check the lambda return type. Comparisons give bool, arithmetic gives numbers.')
  const samples=(gate?[5,6,7,10]:[0,4,9]).map(x=>({x,y:fn(x)}))
  const wrong=samples.find(({x,y})=>y!==(gate?x>=6:x+3))
  if(wrong)miss('Для входа '+wrong.x+' получилось '+wrong.y+'. '+(gate?'Проверь границу сравнения.':'Проверь изменение мощности.'),
   'Input '+wrong.x+' produced '+wrong.y+'. '+(gate?'Check the boundary.':'Check the power change.'))
  const y=fn(q.power)
  return {calls:y===false?[]:handlers(['Light'],gate?q.power:y),samples}
 }
 function evaluate(q,source){
  let problem=null,calls=[],samples=[]
  function miss(ru,en){problem=[ru,en]}
  try{
   const code=source.trim()
   if(!code.endsWith(';'))syntax('Заверши инструкцию точкой с запятой.','End the statement with a semicolon.')
   switch(q.kind){
    case 'bind':{
     const m=/^(?:System\s*\.\s*)?(Action|Action\s*<\s*int\s*>|Func\s*<\s*int\s*,\s*int\s*>)\s+(\w+)\s*=\s*(\w+)\s*;$/.exec(code)
     if(!m)syntax('Запиши тип, имя и ссылку на метод. Круглые скобки сразу вызывают метод.','Use a type, a variable name and a method reference. Parentheses call the method now.')
     const [,type,name,method]=m
     const [t,id]=q.solution.split(' = ')[0].split(/ (?=\w+$)/)
     if(type.replace(/\s/g,'')!==t.replace(/\s/g,''))syntax('Сверь число параметров и возвращаемый тип.','Check the parameter count and return type.')
     if(name!==id)syntax('В коде ниже используется переменная '+id+'.','The code below uses '+id+'.')
     if(!q.options.includes(method))syntax('Выбери метод из кода задания с подходящей сигнатурой.','Pick a method with a matching signature from the snippet.')
     if(method!==q.options[0])miss('Подключён метод '+method+'. Проверь, какой прибор нужен.','You connected '+method+'. Check which device is needed.')
     if(method==='Double'||method==='Half'){
      const y=method==='Double'?q.power*2:q.power/2
      samples=[{x:q.power,y}]
      calls=handlers(['Light'],y)
     }else calls=handlers([method],q.power)
     break
    }
    case 'call':{
     const m=/^(\w+)\s*(?:(?:\?\.|\.)\s*Invoke\s*)?\(\s*(\d*)\s*\)\s*;$/.exec(code)
     if(!m||m[1]!==q.solution.split('(')[0])syntax('Вызови переменную делегата, указанную в задании.','Call the delegate variable from the mission.')
     if(Boolean(m[2])!==(q.power!==undefined)||Number(m[2])>2147483647)syntax('Сверь параметры делегата и аргументы вызова.','Match the arguments to the delegate parameters.')
     const n=m[2]?Number(m[2]):undefined
     calls=handlers(q.receivers,n)
     if(n!==q.power)miss('Маяк получил мощность '+n+'. Сверь её с заданием.','The beacon received '+n+'. Check the required power.')
     break
    }
    case 'delegate':
     if(!/^(?:(?:public|private|internal)\s+)?delegate\s+void\s+Signal\s*\(\s*int\s+[a-zA-Z_]\w*\s*\)\s*;$/.test(code))
      syntax('Сверь имя типа, void и единственный параметр с именем.','Check the type name, void and the single named parameter.')
     break
    case 'event':
     if(!/^public\s+event\s+(?:System\s*\.\s*)?Action\s*<\s*int\s*>\s*\?\s*Pulse\s*;$/.test(code))
      syntax('Проверь доступ public, ключевое слово event и знак ? после типа делегата.','Check public access, the event keyword and ? after the delegate type.')
     break
    case 'raise':{
     const m=/^(?:this\s*\.\s*)?Pulse\s*\?\.\s*Invoke\s*\(\s*(power|\d+)\s*\)\s*;$/.exec(code)
     if(!m)syntax('Событие может быть пустым. Нужен безопасный вызов через ?.Invoke.','This event may be null. Invoke it safely with ?.Invoke.')
     if(m[1]!=='power'&&Number(m[1])>2147483647)syntax('Мощность должна помещаться в int.','Power must fit in an int.')
     if(m[1]!=='power')miss('Сейчас передаётся константа. Отправитель может выбрать другую мощность.','You used a constant. The sender may choose a different power.')
     calls=handlers(q.receivers,problem?Number(m[1]):q.power)
     break
    }
    case 'wire':case 'final':calls=wire(q,code,miss);break
    case 'gate':case 'offset':({calls,samples}=lambda(q,code,miss));break
    default:throw new Error('Unsupported mission')
   }
   return {status:problem?'mismatch':'ok',problem,result:{calls,samples}}
  }catch(e){if(!e.en)throw e;return {status:'syntax',problem:[e.message,e.en]}}
 }
 return {evaluate,change}
})()
if(typeof module!=='undefined')module.exports=Dispatch
