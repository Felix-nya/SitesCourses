// Compare token streams against the supported teaching forms. Never evaluate player code.
const AdvancedCheck=(()=>{
 function tokenize(source){
  return source.match(/"(?:\\.|[^"\\\n])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\/|[a-zA-Z_]\w*|\d+|=>|\+\+|--|\+=|-=|\?\.|==|!=|\S/g)?.filter(s=>!s.startsWith('//')&&!s.startsWith('/*'))||[]
 }
 function forms(q){
  const variants=new Set([q.solution,...q.variants])
  const alternate=(a,b)=>variants.add(q.solution.replace(a,b))
  switch(q.topic){
   case 'try / catch':
    for(const name of ['ex','error','exception','e'])alternate('InvalidOperationException)','InvalidOperationException '+name+')')
    break
   case 'GetValue':alternate('relic)','relic, null)');break
   case 'SetValue':alternate('12)','12, null)');break
   case 'Invoke':
    for(const args of ['new object[0]','new object[] { }','Array.Empty<object?>()'])alternate('null',args)
    break
   case 'AttributeUsage':alternate('AttributeUsage','AttributeUsageAttribute');break
   case 'GetCustomAttribute':
    alternate('()','(false)')
    alternate('()','(inherit: false)')
    break
   case 'Activator / Invoke':alternate('new object[]','new object?[]');break
   case 'Thread':alternate('(Load)','(new ThreadStart(Load))');break
   case 'lock':
    for(const add of ['sold++;','++sold;'])for(const sub of ['left--;','--left;']){
     variants.add('lock (gate) { '+add+' '+sub+' }')
     variants.add('lock (gate) { '+sub+' '+add+' }')
    }
    break
   case 'Task.WhenAny':alternate('red, blue','new[] { red, blue }');break
   case 'WhenAll / await':
    for(const red of ['var','Task<int>'])for(const blue of ['var','Task<int>']){
     const code=q.solution.replace('var red',red+' red').replace('var blue',blue+' blue')
     variants.add(code)
     variants.add(code.replace('red, blue','new[] { red, blue }'))
    }
    break
  }
  for(const initial of [...variants]){
   for(const name of initial.matchAll(/(?:^|\n)([A-Za-z]+(?:<int>|\[\])?\??) (\w+) = /g)){
    const [full,type,id]=name
    if(q.topic==='typeof'||type==='var'||initial.includes('= new('))continue
    for(const src of [...variants]){
     if(src.includes('= new('))continue
     const decl=type+' '+id+' = '
     variants.add(src.replace(decl,'var '+id+' = '))
     if(type.endsWith('?'))variants.add(src.replace(decl,type.slice(0,-1)+' '+id+' = '))
    }
   }
  }
  for(const src of [...variants]){
   const named=src.replace(/"(Power|Wake)"/g,'nameof(Relic.$1)')
   variants.add(named)
   if(q.topic==='GetProperty'||q.topic==='GetMethod'){
    variants.add(named.replace(/\);$/,')!;'))
    variants.add(src.replace(/\);$/,')!;'))
   }
  }
  return [...variants]
 }
 function evaluate(q,source){
  const tokens=tokenize(source)
  const bad=(ru,en,status='syntax')=>({status,problem:[ru,en]})
  if(!tokens.length)return bad('Заполни пропуск в коде задания.','Fill in the gap in the mission code.')
  let closest,match=-1
  for(const src of forms(q)){
   const target=tokenize(src)
   let i=0
   while(i<tokens.length&&target[i]===tokens[i])i++
   if(i===tokens.length&&i===target.length)return {status:'ok'}
   if(i>match){closest=target;match=i}
  }
  const got=tokens[match]||'',want=closest[match]
  const code=tokens.join(' ')
  if(q.topic==='Task.WhenAll'&&code.includes('WhenAll ( blue , red'))
   return bad('Первым в loads попадёт груз синего поезда. WhenAll сохраняет порядок аргументов. Переставь задачи местами.','The blue cargo would come first. WhenAll preserves argument order. Swap the tasks.','mismatch')
  if(q.topic==='Task.WhenAny'&&code.includes('await await'))
   return bad('После второго await останется число. Сохрани задачу, ведь ниже уже написано await first.','The second await produces a number. Keep the task for the await first line below.','mismatch')
  if(q.topic==='await'&&code.includes('trip . Result'))
   return bad('Чтение Result может заблокировать поток. Дождись trip через await, чтобы освободить поток на время ожидания.','Reading Result may block the thread. Await trip to release the thread while waiting.')
  if(q.topic==='Start / Join'&&code.startsWith('driver . Join'))
   return bad('Join вызван до запуска потока. Сначала запусти driver и только потом жди завершения.','Join cannot wait for an unstarted thread. Start driver before waiting for it.','mismatch')
  if(q.topic==='Interlocked'&&code.includes('++'))
   return bad('Два потока могут прочитать одно и то же значение count и записать одинаковый результат. Используй атомарный Increment с ref.','Both threads could read the same count and write back the same result. Use atomic Increment with ref.','mismatch')
  if(q.topic==='lock'&&got==='}'&&tokens.includes('lock'))
   return bad('Блок lock закрыт слишком рано. Изменения sold и left должны выполняться под одной блокировкой.','The lock ends too soon. Update sold and left inside the same lock.','mismatch')
  if(q.topic==='OperationCanceledException'&&got===')'&&want===',')
   return bad('Delay не получил сигнал отмены. Передай token вторым аргументом после времени.','Delay cannot observe cancellation here. Pass token as the second argument after the duration.','mismatch')
  if(q.topic==='GetType'&&got==='typeof')
   return bad('typeof описывает указанный в коде тип. Чтобы узнать, что лежит в parcel во время выполнения, вызови метод самого объекта.','typeof describes a type named in code. Call the method on parcel to discover its runtime type.')
  if(q.topic==='IsDefined'&&got==='true')
   return bad('С true поиск захватывает базовые классы. Проверь только собственную метку класса.','With true the search includes base classes. Look only at attributes declared on this class.','mismatch')
  if(q.topic==='GetValue'&&got==='type'&&want==='relic')
   return bad('type описывает класс. Значение Power хранится в конкретной реликвии. Передай её в GetValue.','type describes the class. Pass the relic instance that holds the Power value to GetValue.','mismatch')
  if(!want)return bad('После нужного фрагмента есть лишний код. Введи только содержимое пропуска.','There is extra code after the fragment. Enter only the missing part.')
  if(got&&got.toLowerCase()===want.toLowerCase())return bad('Проверь регистр букв в '+got+'. C# различает строчные и заглавные буквы.','Check capitalization in '+got+'. C# is case sensitive.')
  if(!got&&want===';')return bad('В конце строки не хватает точки с запятой (;).','Add a semicolon (;) at the end of the statement.')
  if(got===';'&&want===')'||want===';'||want==='}'||!got&&/[)\]]/.test(want))
   return bad('Проверь знак '+want+' после '+(tokens[match-1]||'выражения')+'.','Check for '+want+' after '+(tokens[match-1]||'the expression')+'.')
  if(got==='WhenAny'&&want==='WhenAll')return bad('WhenAny ждёт только первое завершение. Здесь нужны результаты обоих поездов.','WhenAny waits for the first completion. You need both results.','mismatch')
  if(got==='WhenAll'&&want==='WhenAny')return bad('WhenAll ждёт оба поезда. Здесь нужно узнать, кто прибыл первым.','WhenAll waits for both trains. You only need the first completion.','mismatch')
  if(got==='await'&&want==='RideAsync')return bad('Сейчас await сразу выдаст число. Сохрани задачу, чтобы дождаться её позже.','Awaiting here gives a number. Keep the task so you can await it later.')
  if(q.solution.includes('Task.Delay')&&tokens.join(' ').includes('Thread . Sleep'))return bad('Thread.Sleep занял бы весь поток. Используй асинхронную паузу Task.Delay.','Thread.Sleep blocks the thread. Use Task.Delay for an asynchronous wait.')
  if(want==='await')return bad('Здесь важно дождаться операции. Поставь await перед задачей.','Wait for the operation by putting await before the task.')
  if(got==='GetField'&&want==='GetProperty')return bad('Power объявлен со свойствами get и set. Ищи свойство через GetProperty.','Power has get and set accessors. Use GetProperty to find it.','mismatch')
  if(got==='GetType'&&want==='PropertyType')return bad('GetType() опишет сам объект prop. Прочитай у него свойство PropertyType.','GetType() describes prop itself. Read its PropertyType instead.','mismatch')
  if(want==='ref')return bad('Передай переменную по ссылке. Поставь ref перед её именем.','Pass the variable by reference. Place ref before its name.')
  if(/^\d+$/.test(want)&&/^\d+$/.test(got))return bad('В вызов передано число '+got+'. Сверь его с условием задания.','You passed '+got+'. Check the number in the mission.','mismatch')
  if(want.startsWith('"')&&got.startsWith('"'))return bad('Получено '+got+'. Проверь точное имя или цвет в задании.','Got '+got+'. Check the requested name or color.','mismatch')
  if(want==='finally')return bad('Разрешение нужно вернуть и при ошибке. Поставь блок finally после try.','Return the permit even on failure. Follow try with finally.')
  if(want==='null')return bad('Метод не принимает аргументов. Передай null вместо списка параметров.','This method has no arguments. Use null for its argument list.')
  if(closest[match+1]==='='&&/^\w+$/.test(want))return bad('В этом фрагменте переменная должна называться '+want+'.','The variable here must be named '+want+'.')
  const near=match?' '+tokens.slice(Math.max(0,match-3),match).join(' '):''
  return bad((near?'Проверь код после'+near+'. ':'Проверь начало фрагмента. ')+q.tip[0],
   (near?'Check the code after'+near+'. ':'Check the start of the fragment. ')+q.tip[1])
 }
 return {forms,evaluate,tokenize}
})()
if(typeof module!=='undefined')module.exports=AdvancedCheck
