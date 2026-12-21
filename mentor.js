// Felix responds to the actual query output. All explanations are plain text.
const Mentor=(()=>{
 const resultText=value=>{
  if(Array.isArray(value)){
   const content=value.slice(0,14).map(resultText).join(', ')+(value.length>14?', …':'')
   return (value.Key===undefined?'':value.Key+' → ')+'['+content+']'
  }
  if(value?.Name)return (value.Class?'Hero':'Guild')+'('+value.Name+')'
  return JSON.stringify(value)
 }
 function template(method,query){
  const special={
   Where:'data.Where(x => x.Property == "Value")',
   Select:'data.Select(x => x.Property)',
   OrderBy:'data.OrderBy(x => x.Key)',
   OrderByDescending:'data.OrderByDescending(x => x.Key)',
   ThenBy:'data.OrderBy(x => x.Key).ThenBy(x => x.SecondKey)',
   ThenByDescending:'data.OrderBy(x => x.Key).ThenByDescending(x => x.SecondKey)',
   GroupBy:'data.GroupBy(x => x.Key)',
   Join:'data.Join(other, a => a.Key, b => b.Id, (a, b) => b.Property)',
   SkipWhile:'data.SkipWhile(x => x.Value < limit)',
   TakeWhile:'data.TakeWhile(x => x.Value < limit)'
  }
  const keywords={
   Where:'from x in data\nwhere x.Property == "Value"\nselect x',
   Select:'from x in data select x.Property',
   OrderBy:'from x in data orderby x.Key select x',
   OrderByDescending:'from x in data orderby x.Key descending select x',
   ThenBy:'from x in data orderby x.Key, x.SecondKey select x',
   ThenByDescending:'from x in data orderby x.Key, x.SecondKey descending select x',
   GroupBy:'from x in data group x by x.Key',
   Join:'from a in data\njoin b in other on a.Key equals b.Id\nselect b.Property'
  }
  if(query&&keywords[method])return keywords[method]
  const receiver=query?'(from x in data select x)':'data'
  if(special[method])return special[method].replace(/^data/,receiver)
  let arg='x => x.Property == value'
  if(['Max','Min','Sum','Average'].includes(method))arg='x => x.Amount'
  if(['Union','Intersect','Except'].includes(method))arg='secondSequence'
  if(['Reverse','Distinct'].includes(method))arg=''
  if(['Skip','Take'].includes(method))arg='count'
  if(method.startsWith('ElementAt'))arg='index'
  if(method==='Contains')arg='value'
  return receiver+'.'+method+'('+arg+')'
 }
 function ids(result,env){
  const rows=Array.isArray(result)?result.flat():[result]
  return [...new Set(rows.map(v=>env.heroes.findIndex(h=>h.Name===(v?.Name??v))).filter(i=>i>=0))]
 }
 function diagnose(index,env,result,target,en){
  const tr=(ru,eng)=>en?eng:ru
  const chosen=ids(result,env),wanted=ids(target,env)
  const extra=chosen.filter(j=>!wanted.includes(j)),missing=wanted.filter(j=>!chosen.includes(j))
  const wrong=env.heroes[extra[0]],lost=env.heroes[missing[0]]
  const names=list=>list.map(i=>env.heroes[i].Name).join(', ')
  let text=''
  const list=Array.isArray(result),expectList=Array.isArray(target)
  const type=v=>Array.isArray(v)?'Group':v?.Class?'Hero':v?.Name?'Guild':typeof v==='string'?'string':typeof v==='number'?'number':typeof v==='boolean'?'bool':'null'
  if(list!==expectList){
   text=expectList?tr('Нужна последовательность. У тебя получилось одно значение.','The task needs a sequence. You returned a single value.'):tr('Запрос вернул коллекцию, а здесь нужен один результат.','This returned a collection. We need one result.')
  }else if(list&&result.length&&target.length&&type(result[0])!==type(target[0])){
   text=tr('Тип элемента сейчас '+type(result[0])+'. В задании нужен '+type(target[0])+'. Проверь, что возвращает последний шаг.',
    'Your element type is '+type(result[0])+'. The task asks for '+type(target[0])+'. Check what the last step returns.')
  }else if(index===0&&wrong){
   const role=wrong.Class==='Mage'?tr('маг','a mage'):tr('лучник','an archer')
   text=tr(wrong.Name+' — '+role+'. В ближнем бою разбойник заставил отряд отступить. Фильтр сработал, но проверь класс выбранных героев.',
    wrong.Name+' is '+role+'. The bandit drove the party back in close combat. The filter ran, but check the selected class.')
  }else if(index===0&&!chosen.length){
   text=tr('Никто не вышел на тракт. Проверь написание класса и регистр букв в строке.','Nobody stepped onto the trail. Check the spelling and case of the class name.')
  }else if(index===1&&wrong){
   text=wrong.Class!=='Mage'?tr(wrong.Name+' не владеет магией. Одного высокого уровня недостаточно.',wrong.Name+' cannot cast spells. A high level alone is not enough.'):
    tr(wrong.Name+' пока на уровне '+wrong.Level+'. До урока допускают только с седьмого.',wrong.Name+' is level '+wrong.Level+'. The lesson starts at level seven.')
  }else if(index===1&&lost?.Level===7){
   text=tr(lost.Name+' уже на седьмом уровне. Проверь, включил ли ты саму границу.',lost.Name+' is already level seven. Check if your comparison includes the boundary.')
  }else if(index===4&&(lost?.Level===10||wrong)){
   text=wrong?tr(wrong.Name+' на уровне '+wrong.Level+'. Для огня нужно не меньше десяти.',wrong.Name+' is level '+wrong.Level+'. Lighting a beacon requires at least ten.'):
   tr(lost.Name+' должен пройти ровно на десятом уровне. Проверь границу.',lost.Name+' qualifies at exactly level ten. Check the boundary.')
  }else if(index===5&&wrong){
   text=wrong.Class!=='Mage'?tr(wrong.Name+' не маг. Нехватка маны сама по себе не даёт права на зелье.',wrong.Name+' is not a mage. Low Mana on its own does not qualify.'):
   tr('У '+wrong.Name+' уже '+wrong.Mana+' маны. Этому магу зелье не нужно.',wrong.Name+' has '+wrong.Mana+' Mana. This mage does not need a potion.')
  }else if(list&&target.length&&result.length===0){
   text=tr('Получился пустой список. Проверь границы условий и точность написания строк.', 'The sequence is empty. Check boundary values and the spelling of strings.')
  }else if(list&&wanted.length&&chosen.length===wanted.length&&!extra.length&&!missing.length&&chosen.some((v,j)=>wanted[j]!==v)){
   const j=chosen.findIndex((v,k)=>v!==wanted[k])
   const a=env.heroes[chosen[j]],b=env.heroes[wanted[j]]
   const tie=index===9&&a.Level===b.Level||index===10&&a.Class===b.Class||index===42&&a.Power===b.Power
   text=tr('Состав верный. На позиции '+(j+1)+' сейчас '+a.Name+'. '+(tie?'У героев совпал основной ключ. Проверь второй критерий.':'Проверь направление и порядок сортировки.'),
    'Correct members. Position '+(j+1)+' currently holds '+a.Name+'. '+(tie?'Primary keys match. Check your secondary criterion.':'Check your sort direction and key priority.'))
  }else if(index===28||index===29){
   text=tr('Проверь момент первого нарушения условия. После этой границы остальные характеристики уже не влияют на отбор.',
    'Find the first failing item. Later attributes must not change the selection.')
  }else if(index===12||index===13){
   text=tr('Проверь ключ группировки. Сравни, какие записи должны лежать в одной группе, и что нужно вернуть для неё.',
    'Check your grouping key, the members sharing it, and the output for each group.')
  }else if(index===14||index===15){
   text=tr('Сравни GuildId героя с Id гильдии. Пропусти героев без совпадений. '+(index===14?'Из пары выбери название гильдии.':'Из пары выбери имя героя.'),
    'Check the two matching keys. A hero without a registered guild produces no row.')
  }else if([22,23,24].includes(index)){
   text=tr('Проверка дала '+resultText(result)+'. '+(index===23?'Даже один новичок может остановить весь отряд.':index===22?'Профессия и запас маны проверяются у одного героя.':'Сравниваем имена как строки с учётом регистра.'),
    'The test returned '+resultText(result)+'. '+(index===23?'Even one novice can stop the group.':index===22?'Check both the class and Mana on the same hero.':'Names are case sensitive.'))
  }else if(index>=16&&index<=21){
   text=tr('Получилось '+resultText(result)+'. Проверь, по какому столбцу ведётся расчёт и кто в него попадает.',
    'You got '+resultText(result)+'. Check the numeric column and which heroes contribute.')
  }else if(index===36||index===37){
   text=tr('Проверь смещение. Индекс первой позиции равен нулю, а номер места начинается с единицы.',
    'Check the offset. Indices start at zero while seat numbers start at one.')
  }else if(extra.length||missing.length){
   text=[extra.length?tr('Лишние в отряде: ','Extra party members: ')+names(extra)+'.':'',
    missing.length?tr('Не хватает: ','Missing: ')+names(missing)+'.':''].filter(Boolean).join(' ')
  }else if(list&&result.length!==target.length){
   text=tr('Получено '+result.length+' элементов. Проверь, '+(result.length>target.length?'не появились ли лишние записи.':'не пропали ли нужные записи.'),
    'Received '+result.length+' elements. Check for '+(result.length>target.length?'extra':'missing')+' records.')
  }else if(list){
   const pos=result.findIndex((a,k)=>resultText(a)!==resultText(target[k]))
   text=tr('Первое расхождение на позиции '+(pos+1)+'. Проверь выбранные значения и их порядок.',
    'The first difference is at position '+(pos+1)+'. Check the values and their order.')
  }else{
   text=tr('Получилось '+resultText(result)+'. Сверь условие поиска и место героя в исходном строю.',
    'You got '+resultText(result)+'. Check the condition and the hero’s place in the original line.')
  }
  return {text,chosen,extra,missing}
 }
 function response(q,index,env,report,query,en){
  const tr=(ru,eng)=>en?eng:ru
  const out={text:'',example:'',chosen:[],extra:[],missing:[],animate:false}
  if(!report)return out
  const {result,status,error,missing,failure}=report
  const method=missing||q.topic.split(' + ')[0]
  if(index===13&&status!=='ok'&&status!=='other'){
   out.text=(error?(en?error.en||error.message:error.message)+' ':'')+tr(
    'После GroupBy каждая группа g — это герои одного уровня. Вызови g.Count() внутри Select. Если вызвать Count() у всей коллекции групп, получится только количество уровней.',
    'After GroupBy, each group g holds heroes of one level. Call g.Count() inside Select. Calling Count() on the entire collection only counts levels.')
   out.example=query?'from x in items\ngroup x by x.Price into g\nselect g.Count()':'items.GroupBy(x => x.Price)\n     .Select(g => g.Count())'
   out.animate=status==='mismatch'
   out.chosen=ids(result,env)
   return out
  }
  if(status==='syntax'||status==='required'){
   const pattern=template(method,query)
   out.text=(error?(en?error.en||error.message:error.message):tr('На этом уровне потренируем '+method+'.','This level practices '+method+'.'))+' '+
    tr('Вот форма запроса на условных данных. Подставь свои имена и значения.','Here is the pattern on sample data. Use your own fields and values.')
   out.example=pattern
  }else if(status==='ok'){
   out.chosen=ids(result,env)
   out.animate=true
   out.text=tr('Получилось! ','Well done! ')+resultText(result)
  }else if(status==='mismatch'){
   Object.assign(out,diagnose(index,env,result,report.target,en))
   out.animate=true
  }else{
   const n=failure.env.heroes.length
   out.text=tr('С этим отрядом всё верно. На проверке с '+n+' героями ','This party works. With '+n+' heroes, ')
   if(failure.error)out.text+=tr('запрос завершился ошибкой. ','the query failed. ')+(en?failure.error.en:failure.error.message)
   else if(Array.isArray(failure.actual)&&Array.isArray(failure.reference)&&failure.actual.length!==failure.reference.length)
    out.text+=tr('получено '+failure.actual.length+' вместо '+failure.reference.length+'. ','you got '+failure.actual.length+' instead of '+failure.reference.length+'. ')
   else out.text+=tr('результат изменился. ','the answer no longer matched. ')
   out.text+=tr('Избегай привязки к конкретным именам, длине списка и позициям, если они не заданы условием.',
    'Avoid hard-coding names, list sizes or positions unless requested.')
  }
  return out
 }
 return {template,resultText,ids,diagnose,response}
})()
if(typeof module!=='undefined')module.exports=Mentor
