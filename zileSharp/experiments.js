// Practice tools keep their own state. They never call the grading or progress APIs.
const Experiments=(()=>{
 function add(parent,tag,text='',cls=''){
  const el=document.createElement(tag)
  el.textContent=text
  if(cls)el.className=cls
  parent.append(el)
  return el
 }
 function action(parent,label,fn){
  const button=add(parent,'button',label)
  button.onclick=fn
  return button
 }
 function probe(raw){
  const literal=raw.trim()
  const value=Declarations.parse('var sample = '+literal+';')
  const fits=[]
  for(const name of Object.keys(Declarations.limits)){
   try{Declarations.parse(name+' sample = '+literal+';');fits.push(name)}catch{}
  }
  return {value,fits}
 }
 function makeTypes(root){
  add(root,'p',tr('Введи один литерал без точки с запятой. Узнай, какой тип выведет var. Попробуй изменить суффикс или перейти границу числа.','Enter one literal without a semicolon to see the type inferred by var. Try changing a suffix or crossing a boundary.'))
  const chips=add(root,'div','','labControls')
  const form=add(root,'form','','labControls')
  const input=add(form,'input')
  input.setAttribute('aria-label',tr('Литерал C#','C# literal'))
  input.maxLength=80;input.spellcheck=false;input.autocomplete='off'
  add(form,'button',tr('Проверить тип','Check type'))
  const out=add(root,'div')
  out.setAttribute('aria-live','polite')
  const inspect=()=>{
   out.replaceChildren()
   try{
    const {value,fits}=probe(input.value)
    add(out,'pre','var sample = '+input.value.trim()+';\n// '+value.inferred)
    if(fits.length){
     add(out,'p',tr('Это значение можно присвоить напрямую следующим целочисленным типам.','This literal can be assigned directly to these integer types.'))
     const list=add(out,'div','','bitCells')
     for(const name of fits)add(list,'code',name)
    }
   }catch(e){add(out,'p',profile.en?e.en||e.message:e.message,'labError')}
  }
  for(const literal of ['255','256','-1','1.5','1.5f','1.5m',"'A'",'"A"','true','null']){
   action(chips,literal,()=>{input.value=literal;inspect()})
  }
  form.onsubmit=e=>{e.preventDefault();inspect()}
  input.value='255'
  inspect()
  const bounds=add(root,'div','','labTable')
  const table=add(bounds,'table'),head=add(table,'tr')
  for(const title of [tr('Тип','Type'),tr('Минимум','Minimum'),tr('Максимум','Maximum')])add(head,'th',title)
  for(const [name,range] of Object.entries(Declarations.limits)){
   const row=add(table,'tr')
   add(row,'td',name)
   for(const n of range)add(row,'td',n.toLocaleString(profile.en?'en-US':'ru-RU'))
  }
 }
 function makeSignals(root){
  let list=[],history=[]
  add(root,'p',tr('Подключай и отключай обработчики. Попробуй дважды добавить один метод, затем убрать его один раз. Отправь сигнал и посмотри, кто ответит.','Connect and disconnect handlers. Try adding a method twice and removing it once. Send a pulse and see who responds.'))
  const controls=add(root,'div','','labControls')
  const code=add(root,'pre'),status=add(root,'p')
  const run=add(root,'div','','labControls')
  const out=add(root,'div','','bitCells')
  out.setAttribute('aria-live','polite')
  function refresh(){
   out.replaceChildren()
   code.textContent=['Action<int>? beam = null;',...history,'beam?.Invoke(5);'].join('\n')
   status.textContent=tr('Обработчиков в списке: ','Handlers in the list: ')+list.length+' / 8'
   for(const button of controls.children)button.disabled=history.length>=12||list.length>=8&&button.textContent.startsWith('+')
   if(history.length>=12)status.textContent+=tr('  Достигнут лимит эксперимента. Начни заново.','  Experiment limit reached. Reset to try again.')
  }
  for(const method of ['Light','Sound','Log']){
   for(const op of ['+=','-=']){
    action(controls,op+' '+method,()=>{
     list=Dispatch.change(list,op,method)
     history.push('beam '+op+' '+method+';')
     refresh()
    })
   }
  }
  action(run,tr('Отправить сигнал','Send pulse'),()=>{
   out.replaceChildren()
   if(!list.length)add(out,'span',tr('Список пуст. Вызов пропущен.','No handlers. The call was skipped.'))
   for(const [i,name] of list.entries()){
    const item=add(out,'code',(i+1)+'. '+name+'(5)')
    item.style.animationDelay=(i*105)+'ms'
   }
   tone(list.map(name=>({Light:523,Sound:784,Log:659})[name]))
  })
  action(run,tr('Начать заново','Reset'),()=>{history=[];list=[];refresh()})
  refresh()
 }
 function makeLinq(root,index,editor){
  add(root,'p',tr('Запусти свой черновик на другом отряде. Проверь, что меняется при другом числе героев, на границах и при равенстве ключей.','Run your draft on another party. Explore different party sizes, boundary values and ties.'))
  const controls=add(root,'div','','labControls')
  const source=add(controls,'select')
  source.setAttribute('aria-label',tr('Тестовый отряд','Test party'))
  for(let i=1;i<=16;i++)source.add(new Option(tr('Отряд ','Party ')+i+' ('+campaign.data(index,i).heroes.length+')',i))
  const result=add(root,'div')
  result.setAttribute('aria-live','polite')
  const data=add(root,'div','','labTable')
  const show=()=>{
   data.replaceChildren()
   const env=campaign.data(index,Number(source.value))
   for(const [name,rows] of Object.entries(env)){
    add(data,'code',name)
    if(name==='reserve'){add(data,'pre',Mentor.resultText(rows));continue}
    const table=add(data,'table'),header=add(table,'tr')
    for(const key of Object.keys(rows[0]))add(header,'th',key)
    for(const record of rows){
     const row=add(table,'tr')
     for(const value of Object.values(record))add(row,'td',value)
    }
   }
   result.replaceChildren()
   try{
    const value=Linq.compile(editor.value)(env)
    add(result,'pre',editor.value+'\n→ '+Mentor.resultText(value))
   }catch(e){add(result,'p',profile.en?e.en||e.message:e.message,'labError')}
  }
  action(controls,tr('Запустить черновик','Run draft'),show)
  action(controls,tr('К редактору','Edit draft'),()=>{editor.scrollIntoView({block:'center'});editor.focus({preventScroll:true})})
  source.onchange=show
  show()
 }
 function makeArchive(root){
  add(root,'p',tr('Выбери свойство или метод и измени значение заряда. Сравни описание класса и результат для конкретного экземпляра.','Choose a property or method and change the charge. Compare the class description with the result for this instance.'))
  const buttons=add(root,'div','','labControls')
  const controls=add(root,'div','','labControls')
  const input=add(controls,'input')
  input.type='range';input.min=0;input.max=20;input.value=7
  input.ariaLabel=tr('Заряд реликвии','Relic power')
  const power=add(controls,'b')
  const snippet=add(root,'pre'),note=add(root,'p')
  note.setAttribute('aria-live','polite')
  let member='Power'
  function render(){
   const n=Number(input.value)
   power.textContent='Power = '+n
   for(const btn of buttons.children)btn.setAttribute('aria-pressed',btn.textContent===member)
   const start='var relic = new Relic { Power = '+n+' };\nvar type = relic.GetType();\n'
   const intro='var p = type.GetProperty("'+member+'");\n'
   const m='var m = type.GetMethod("'+member+'");\n'
   let code,description
   if(member==='Power'||member==='Name'){
    const numeric=member==='Power'
    code=intro+'var kind = p?.PropertyType.Name; // '+(numeric?'Int32':'String')+'\nvar value = p?.GetValue(relic); // '+(numeric?n:'"Sun"')
    description=tr('PropertyType описывает данные свойства. GetValue читает значение у выбранной реликвии.','PropertyType describes the type. GetValue reads the value on the selected relic.')
   }else if(member==='Wake'||member==='Charge'){
    const charge=member==='Charge'
    code=m+'var kind = m?.ReturnType.Name; // '+(charge?'Int32':'String')+'\nvar value = m?.Invoke(relic, '+(charge?'new object[] { 5 }':'null')+'); // '+(charge?n+5:'"Sun!"')
    description=charge?tr('Charge прибавляет 5. При каждом изменении ползунка создаётся новый объект.','Charge adds 5. Moving the slider creates a new instance.'):tr('Wake не принимает аргументов. Поэтому второй параметр Invoke равен null.','Wake takes no arguments. Pass null as the second argument of Invoke.')
   }else if(member==='Seal'){
    code='var seal = type.GetCustomAttribute<SealAttribute>();\nvar color = seal?.Color; // "Amber"'
    description=tr('Метка задана для всего класса. Уровень заряда не влияет на её цвет.','This attribute is attached to the class. Charge does not affect its color.')
   }else{
    code=intro+'// p == null'
    description=tr('В классе есть Power с заглавной P. Поиск по имени по умолчанию учитывает регистр.','Power starts with an uppercase P. The default lookup is case sensitive.')
   }
   snippet.textContent=start+code
   note.textContent=description
  }
  for(const name of ['Power','power','Name','Wake','Charge','Seal'])action(buttons,name,()=>{member=name;render()})
  input.oninput=render;render()
 }
 function makeRail(root){
  add(root,'p',tr('Задай время двух поездок. Сравни два последовательных ожидания с одновременным запуском. Схема не учитывает задержки планировщика.','Choose two trip durations. Compare sequential waits with starting both together. This model ignores scheduling overhead.'))
  const sliders=['red','blue'].map((name,i)=>{
   const row=add(root,'label','','labControls')
   const text=add(row,'b'),input=add(row,'input')
   input.type='range';input.min=1;input.max=10;input.value=i?3:6
   input.oninput=draw
   return {name,text,input}
  })
  const output=add(root,'div')
  output.setAttribute('aria-live','polite')
  function draw(){
   const seconds=tr(' с',' s')
   const [a,b]=sliders.map(({name,text,input})=>{
    text.textContent=name+' = '+input.value+seconds
    return Number(input.value)
   })
   output.replaceChildren()
   const total=a+b
   for(const [label,start,finish] of [['await A(); await B();',a,total],['Task.WhenAll',0,Math.max(a,b)],['Task.WhenAny',0,Math.min(a,b)]]){
    add(output,'b',label+'  →  '+finish+seconds)
    const chart=add(output,'div','','railChart')
    for(const [i,duration] of [a,b].entries()){
     const bar=add(chart,'span',i?'B':'A')
     bar.style.marginLeft=(i?start/total*100:0)+'%'
     bar.style.width=duration/total*100+'%'
    }
    const marker=add(chart,'i')
    marker.style.left=finish/total*100+'%'
   }
   add(output,'p',tr('Линия показывает, когда завершится ожидание. После WhenAny вторая поездка не отменяется.','The line marks the end of the wait. WhenAny does not cancel the other trip.'))
   if(a===b)add(output,'p',tr('При равной длительности не полагайся на порядок прибытия.','With equal durations, do not rely on arrival order.'))
  }
  draw()
 }
 const labels={reflection:['Сканер реликвий','Relic scanner'],async:['Расписание поездов','Train timetable'],linq:['Проверка на другом отряде','Try another party'],types:['Лаборатория литералов','Literal lab'],signals:['Пульт делегатов','Delegate console']}
 let lastKey=''
 function render(k,i,editor){
  const lab=$('#lab'),key=k+'/'+i+'/'+profile.en
  lab.hidden=i<0||!labels[k]
  if(lastKey===key)return
  lastKey=key
  lab.open=false
  const root=$('#labBody')
  root.replaceChildren()
  if(lab.hidden)return
  $('#lab summary').textContent=tr(...labels[k])
  lab.ontoggle=()=>{
   if(!lab.open)return
   if(root.children.length&&k!=='linq')return
   root.replaceChildren()
   add(root,'small',tr('Тренировка без учёта попыток','Practice without counting attempts'))
   if(k==='types')makeTypes(root)
   else if(k==='signals')makeSignals(root)
   else if(k==='reflection')makeArchive(root)
   else if(k==='async')makeRail(root)
   else makeLinq(root,i,editor)
  }
 }
 return {render,probe}
})()
if(typeof module!=='undefined')module.exports=Experiments
