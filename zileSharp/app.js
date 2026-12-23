const $=s=>document.querySelector(s),edit=$('textarea')
const catalog={types:typeCampaign,linq:campaign,signals:signalCampaign,...Advanced}
const db=Progress.connect(Object.fromEntries(Object.entries(catalog).map(([k,v])=>[k,v.quests.length])))
const profile=db.profile
const metrics=createMetrics(window)
function eventGoal(name,course=id){
 metrics.goal(name,course,state?.index+1,profile.en)
}
let id,state,quests,chapters,env,types,signals,advanced,review
let report=null,pass=false,show=false,audio,feedback
const tr=(a,b)=>profile.en?b:a
const title=k=>Advanced[k]?tr(...Advanced[k].name):k==='linq'?'LINQ Quest':k==='signals'?tr('Башня сигналов','Signal Tower'):tr('Алхимия типов','Type Alchemy')
const key=()=>state.index+'-'+state.syntax
const save=()=>{if(!db.save())$('#profile').textContent=tr('Нет сохранения','Not saved')}
const sceneActions=document.createElement('div')
sceneActions.id='sceneActions'
const repeat=document.createElement('button'),advance=document.createElement('button')
sceneActions.append(repeat,advance)
$('#mentor').after(sceneActions)
repeat.onclick=()=>playScene()
advance.onclick=()=>$('#run').click()
// The source tree works with Live Server. Release pages also support direct course URLs.
const entry=document.documentElement.dataset.entry
const headingNode=$('#prelude h1')||document.createElement('h1')
const courseGuide=$('#courseGuide')
function renderPage(){
 const page=CoursePages.pages[id||'home']
 const heading=tr(...page.name)
 document.title=heading+' | ZileSharp'
 $('meta[name="description"]').content=tr(...page.desc)
 const host=id?$('#player .line'):$('.welcome')
 if(headingNode.parentElement!==host)host.prepend(headingNode)
 courseGuide.hidden=!id
 if(!id)return
 const subject=document.createElement('span')
 subject.textContent=heading.split(' — ')[0]
 headingNode.replaceChildren(subject,title(id))
 const lang=profile.en?'en':'ru'
 if(courseGuide.dataset.course===id&&(courseGuide.dataset.lang||'ru')===lang)return
 courseGuide.innerHTML=CoursePages.guide(id,catalog,lessons,profile.en,entry?rootURL:'#')
 courseGuide.dataset.course=id
 courseGuide.dataset.lang=lang
}
const rootURL=entry&&entry!=='home'?'../':'./'
function courseURL(k,review=false){
 if(entry)return rootURL+k+'/'+(review?'#review':'')
 return '#'+k+(review?'/review':'')
}
if(entry)$('#brand').href=rootURL
function route(){
 let [k,mode]=location.hash.slice(1).split('/')
 if(entry&&(!k||k==='review')){
  mode=k
  k=entry
 }
 const playing=Object.hasOwn(catalog,k)
 $('#panel').close()
 $('#player').hidden=!playing
 $('#home').hidden=playing
 if(playing)start(k,mode==='review'&&Progress.frontier(profile[k])===profile[k].done.length)
 else {
  id=null;render()
  if(k==='awards')openProfile()
  else if(k==='library')$('#library').scrollIntoView()
  else window.scrollTo(0,0)
 }
}
function resume(k){
 const item=profile[k],front=Progress.frontier(item)
 const target=front===item.done.length?k+'/review':k
 if(target===k)item.index=front||Math.min(0,item.index)
 if(entry){
  save()
  const url=courseURL(k,front===item.done.length)
  if(new URL(url,location.href).href===location.href)route()
  else location.assign(url)
  return
 }
 if(location.hash==='#'+target)route()
 else location.hash=target
}
function start(k,practice){
 review=practice
 if(!review)profile.last=k
 id=k;advanced=Advanced[k];types=id==='types';signals=id==='signals';state=profile[id];quests=catalog[id].quests;chapters=catalog[id].chapters
 if(review)state={...state,done:[...state.done],draft:{},index:-1}
 if(id!=='linq')state.syntax=0
 $('#journey').hidden=!advanced
 $('#battle').hidden=id!=='linq';$('#alchemy').hidden=!types;$('#harbor').hidden=!signals
 $('#model').hidden=id!=='linq';$('#stats').hidden=id!=='linq'
 $('#method').hidden=$('#query').hidden=id!=='linq'
 $('#panel').close()
 load(state.index)
 window.scrollTo(0,0)
}
function load(i){
 if(!Progress.open(state,i)){renderMap();return}
 state.index=i;show=false;pass=false;report=null
 edit.value=state.draft[key()]||''
 $('#reference').open=false
 $('#lab').open=false
 $('#context').open=true
 $('#definitions').open=false
 env=id!=='linq'?null:campaign.data(Math.max(0,i))
 resetStage();render();highlight()
}
function resetStage(){
 if(advanced)Journeys.reset(id,state.index)
 else if(signals)TowerScene.reset(state.index)
 else if(types)Workshop.reset(state.index)
 else stage.reset(state.index,env.heroes)
}
function renderMap(){
 const map=$('#map'),front=Progress.frontier(state)
 map.replaceChildren(new Option(tr('Введение','Introduction'),'-1'))
 chapters.forEach((titles,c)=>{
  const group=document.createElement('optgroup')
  group.label=(c+1)+'. '+tr(...titles)
  quests.forEach((q,i)=>{
   if(q.chapter!==c)return
   const locked=!Progress.open(state,i)
   const option=new Option((locked?'🔒 ':state.done[i]?'✓ ':'')+String(i+1).padStart(2,'0')+'  '+tr(...q.title)+' / '+q.topic,i)
   option.disabled=locked;group.append(option)
  })
  map.append(group)
 })
 map.value=String(state.index)
 map.setAttribute('aria-label',tr('Выбрать задание','Choose a quest'))
 $('#atlas').textContent=tr('Карта','Map')
 $('#atlas').title=tr('Карта курса','Course map')
 $('#prev').disabled=state.index<0
 $('#next').disabled=!Progress.open(state,state.index+1)
 $('#prev').ariaLabel=$('#prev').title=tr('Назад','Previous')
 $('#next').ariaLabel=tr('Вперёд','Next')
 $('#next').title=$('#next').disabled?tr('Сначала пройди текущее задание','Complete this quest first'):tr('Вперёд','Next')
 $('#party').textContent=(state.index<0?tr('Введение','Introduction'):tr(...chapters[quests[state.index].chapter]))+'  '+front+'/'+quests.length
}
function tone(notes){
 if(!profile.sound||!window.AudioContext)return
 audio??=new AudioContext()
 audio.resume()
 notes.forEach((freq,i)=>{
  const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.105
  osc.type='triangle';osc.frequency.value=freq;gain.gain.setValueAtTime(.11,t)
  gain.gain.exponentialRampToValueAtTime(.001,t+.2)
  osc.connect(gain).connect(audio.destination)
  osc.start(t);osc.stop(t+.21)
 })
}
function highlight(){
 const pre=$('#code pre')
 pre.replaceChildren()
 $('#lines').textContent=edit.value.split('\n').map((_,i)=>i+1).join('\n')
 $('#lines').scrollTop=edit.scrollTop
 const parts=edit.value.split(/("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|\b(?:await|async|using|ref|typeof|nameof|lock|try|finally|catch|class|static|return|var|int|uint|long|ulong|short|ushort|byte|sbyte|float|double|decimal|char|bool|string|true|false|null|new|event|delegate|void|public|private|from|in|where|select|join|on|equals|group|by|into|orderby|descending|ascending|[A-Z][A-Za-z]*|\d[\d_]*(?:\.\d+)?[uUlLfFdDmM]*)\b)/g)
 for(const [i,part] of parts.entries()){
  const span=document.createElement('span')
  span.textContent=part
  if(i%2)span.style.color=/^["'\d]/.test(part)?'#ffce84':/^(Class|Name|Level|Power|GuildId|Mana|Id)$/.test(part)?'#8cebd1':'#ceaeff'
  pre.append(span)
 }
 pre.append('\n')
 pre.scrollTop=edit.scrollTop
 pre.scrollLeft=edit.scrollLeft
}



function renderData(){

 const model=(name,rows)=>'class '+name+' {\n'+Object.entries(rows[0]).map(([field,v])=>'    public '+(typeof v==='string'?'string':'int')+' '+field+' { get; set; }').join('\n')+'\n}'
 function rowClass(rows,j){
  if(rows!==env.heroes)return ''
  if(feedback.extra.includes(j))return 'incorrect'
  if(feedback.missing.includes(j))return 'omitted'
  return stage.selected.includes(j)?'chosen':''
 }
 const table=rows=>'<table><thead><tr>'+Object.keys(rows[0]).map(k=>'<th>'+k+'</th>').join('')+'</tr></thead><tbody>'+rows.map((h,j)=>'<tr class="'+rowClass(rows,j)+'">'+Object.values(h).map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 let source=model('Hero',env.heroes)
 let display=table(env.heroes)
 if(env.guilds){
  display+='<code>IEnumerable&lt;Guild&gt; guilds</code>'+table(env.guilds)
  source+='\n\n'+model('Guild',env.guilds)
 }
 if(env.reserve){
  display+='<code>string[] reserve = { '+env.reserve.map(x=>'"'+x+'"').join(', ')+' };</code>'
  source+='\n\nstring[] reserve = { '+env.reserve.map(x=>'"'+x+'"').join(', ')+' };'
 }
 $('#stats').innerHTML=display
 $('#stats table tbody').querySelectorAll('tr').forEach((row,j)=>{
  row.tabIndex=0
  row.onfocus=row.onpointerenter=()=>stage.inspect(j)
  row.onblur=row.onpointerleave=()=>stage.inspect(-1)
 })
 $('#model summary').textContent=tr('Модель данных на C#','C# data model')+'  /  '+(env.guilds?'Hero, Guild':'Hero')
 $('#model pre').textContent=source
}


function render(){
 renderFeedbackButton()
 $('#ownerContact').textContent=tr('Написать владельцу','Contact the owner')
 for(const [doc,label] of [['privacy',tr('Политика конфиденциальности','Privacy policy')],['terms',tr('Пользовательское соглашение','Terms of use')]]){
  const link=$('#legal-'+doc)
  link.textContent=label
  link.href=rootURL+doc+'.html'+tr('','#en')
 }
 document.body.classList.toggle('prologue',!!id&&state.index<0)
 document.documentElement.lang=profile.en?'en':'ru'
 renderPage()

 $('#lang').textContent=tr('EN','RU')
 $('#sound').textContent=profile.sound?'♫':'♫ ×'
 $('#sound').ariaLabel=$('#sound').title=tr('Звук','Sound')
 $('#sound').setAttribute('aria-pressed',profile.sound)
 $('#courses').textContent=tr('Курсы','Courses')
 $('#profile').textContent=tr('Профиль','Profile')
 $('#brand').ariaLabel=tr('ZileSharp, главная','ZileSharp home')
 $('#lang').ariaLabel=$('#lang').title=tr('Switch to English','Переключить на русский')
 if(!id){Home.render();save();return}
 const i=state.index,intro=i<0,q=quests[Math.max(i,0)],lesson=id==='linq'?lessons[q.topic]:q
 renderMap()
 $('.bar code').textContent=advanced?(id==='reflection'?'System.Reflection':'System.Threading'):signals?'C# / System':types?'C#':'IEnumerable<Hero> heroes'
 $('#reviewMode').hidden=!review
 if(review){
  $('#reviewMode span').textContent=tr('Повторение. Новые попытки и код не сохраняются.','Review mode. Attempts and new drafts are temporary.')
  $('#compare').hidden=intro
  $('#compare').textContent=tr('Мой старый код','My saved code')
  $('#regular').textContent=tr('Выйти из повторения','Exit review')
  $('#regular').href=courseURL(id)
 }
 $('#jump').hidden=intro
 $('#toWorld').textContent=tr('Сцена','Scene')
 $('#toData').textContent=tr('Данные','Data')
 $('#toData').hidden=id!=='linq'
 $('#toTask').textContent=tr('Задание','Mission')
 $('#toCode').textContent=tr('Код','Code')
 $('#number').textContent=intro?tr('ПРОЛОГ  /  C#','PROLOGUE  /  C#'):tr('УРОВЕНЬ ','LEVEL ')+(i+1)+' / '+quests.length+'   '+q.topic
 $('#task h2').textContent=intro?(advanced?tr(...advanced.subject):signals?tr('Делегаты и события','Delegates and events'):types?tr('Основы типов C#','C# type basics'):tr('Что такое LINQ?','What is LINQ?')):tr(...q.title)
 $('#intro').hidden=!intro
 $('#intro').innerHTML=advanced?'<p>'+tr(...advanced.intro).replaceAll('\n\n','</p><p>')+'</p>':signals?'<p>'+tr(...signalCampaign.intro)+'</p>':types?tr('<p>Добро пожаловать в мастерскую! Счётчик принимает целые числа, горелка — логические значения, а этикетка — текст. В C# тип определяет, какие значения хранит переменная и как с ними можно работать.</p><p>Для каждого прибора напиши одно объявление переменной с начальным значением. Подробности и примеры найдёшь под заданием.</p>','<p>Welcome to the workshop! The counter takes integers, the burner takes a Boolean and the label takes text. In C# a type determines what a variable can hold and how you can use it.</p><p>Write one initialized variable declaration per device. Examples are below the exercise.</p>'):
 tr('<p>LINQ (Language Integrated Query) позволяет писать запросы к данным прямо в C#. С его помощью можно найти заказы клиента в базе или собрать отряд героев.</p><p>В коллекции <b>heroes</b> каждая запись — объект <b>Hero</b>. Имя и класс героя хранятся как строки, уровень — как целое число.</p><p>Пиши одно выражение в стиле Method или Query. Справочник под игрой меняется с каждым заданием.</p>','<p>LINQ (Language Integrated Query) lets you query data in C#. You can look up customer orders or assemble a party of heroes.</p><p>Each row of <b>heroes</b> represents a <b>Hero</b>. Names and classes are strings. Levels are integers.</p><p>Enter one Method or Query expression. See the reference below each task.</p>')
 $('#lesson').textContent=tr(...lesson.brief)
 $('#lesson').hidden=$('.editor').hidden=$('#task > p').hidden=intro
 $('#task > p').textContent=tr(...q.story)
 $('#method').setAttribute('aria-pressed',state.syntax===0)
 $('#query').setAttribute('aria-pressed',state.syntax===1)
 $('#reset').ariaLabel=$('#reset').title=tr('Очистить черновик','Clear draft')
 $('#context').hidden=!(signals||advanced)||intro
 $('#definitions').hidden=!advanced||intro
 if(advanced){
  $('#definitions summary').textContent=tr('Доступные классы и методы','Available classes and methods')
  $('#definitions pre').textContent=advanced.model
 }
 if(signals||advanced){
  $('#context summary').textContent=tr('Код задания','Mission code')
  const [before,after]=q.context.split('$')
  const gap=document.createElement('mark')
  gap.textContent=tr('// твой код','// your code')
  $('#context pre').replaceChildren(before,gap,after)
 }
 edit.placeholder=signals||advanced?tr('Напиши код для пропуска','Fill the gap in the code'):types?tr('Объяви переменную','Declare a variable'):tr('Напиши запрос к данным отряда','Write a query for the party')
 edit.setAttribute('aria-label',id==='linq'?'LINQ':'C#')
 $('#dialect').hidden=id==='linq'
 const end=pass&&quests[i+1]?.chapter!==q.chapter
 $('#milestone').hidden=!end
 if(end)$('#milestone').textContent=(i===quests.length-1?tr('★ Курс пройден! Карточка уже в профиле.','★ Course complete! Your card is in your profile.'):tr('★ Глава пройдена! Дальше — ','★ Chapter complete! Up next — ')+tr(...chapters[quests[i+1].chapter]))
 $('#hint').hidden=intro||pass
 $('#hint').textContent=show?tr('Скрыть','Hide'):tr('Подсказка','Hint')
 $('#run').textContent=intro?tr('Начать приключение →','Start adventure →'):pass?(i===quests.length-1?tr('Моя награда','My award'):tr('Дальше →','Next →')):tr('▶ Выполнить','▶ Run')
 $('#tip').hidden=!show||pass||intro
 $('#hint').setAttribute('aria-expanded',String(!$('#tip').hidden))
 $('#tip span').textContent=id==='linq'&&state.syntax?queryHint(i,q,profile.en):tr(...q.tip)
 $('#toExample').textContent=tr('Разобрать пример','See an example')
 $('#backToEditor').textContent=tr('Вернуться к коду','Back to code')
 $('#backToEditor').hidden=intro
 $('#reference summary').textContent=(intro?tr('Как начать','Getting started'):q.topic)+tr(' — подробнее и примеры',' — details and examples')
 $('#guide').textContent=tr(...lesson.detail)
 $('#methodExampleLabel').hidden=id!=='linq'
 $('#examples').textContent=lesson.example
 $('#syntaxPair').hidden=id!=='linq'
 if(id==='linq'){
  const [method,query]=lessonExamples(i,lesson)
  $('#examples').textContent=method
  $('#queryExample').textContent=query
  if(query.startsWith('('))$('#guide').textContent+=tr('\n\nВ Query запрос в скобках создаёт последовательность. После скобок вызываем метод, для которого нет отдельного ключевого слова.','\n\nThe query in parentheses produces a sequence. Call a method after it for operations without a query keyword.')
 }
 feedback=advanced?{
  animate:!!report&&report.status!=='syntax',
  text:pass?tr(...q.outcome):report?tr(...report.problem):'',
  example:report?.status==='syntax'?lesson.example:''
 }:signals?{
  animate:!!report&&report.status!=='syntax',
  text:pass?(q.kind==='delegate'||q.kind==='event'?tr('Объявление готово. Пора подключать обработчики!','Declaration complete. Time to connect handlers!'):tr('Сигнал доставлен!','Signal delivered!')):report?tr(...report.problem):'',
  example:report?.status==='syntax'?lesson.example:''
 }:types?{
  animate:report&&report.status!=='syntax',
  text:pass?tr('Прибор настроен!','Device ready!'):report?tr(...report.problem):'',
  example:report?.status==='syntax'?lesson.example:''
 }:Mentor.response(q,i,env,report,state.syntax,profile.en)
 if(id==='linq'){
  stage.selected=pass?(stage.contributors(i,env.heroes)??feedback.chosen):feedback.chosen
  stage.value=report?.result
  renderData()
 }
 Inspector.render(id,report,q,edit.value)
 Experiments.render(id,i,edit)
 $('#felix').textContent=tr('Феликс','Felix')
 Pixel.avatar($('#cat'),pass?'joy':report?'sad':'happy')
 $('#speech').textContent=feedback.text||(intro?tr('Я Феликс, твой наставник. Решай задания по порядку, и в конце я вручу тебе карточку мастера.','I’m Felix, your guide. Complete all challenges in order to earn a mastery card.'):tr('Если застрянешь, нажми «Подсказка».','Try a hint if you get stuck.'))
 $('#pattern').hidden=!feedback.example
 $('#pattern').textContent=feedback.example||''
 $('#feedback').hidden=intro
 $('#feedback').className=pass?'success':report?'error':''
 $('#feedback').textContent=report?(feedback.animate&&id==='linq'&&!pass?
  tr('Твой результат: ','Your result: ')+Mentor.resultText(report.result):feedback.text):tr('Ctrl + Enter — выполнить','Ctrl + Enter to run')
 $('#inlineExample').hidden=!feedback.example
 $('#inlineExample').textContent=feedback.example||''
 $('#mentor').className=pass?'won':report?'miss':''
 $('#replay').hidden=!feedback.animate
 $('#replay').textContent=tr('↻ Сцена','↻ Replay')
 sceneActions.hidden=!feedback.animate
 repeat.textContent=$('#replay').textContent
 advance.textContent=pass?$('#run').textContent:tr('К коду','Edit code')
 advance.onclick=()=>pass?$('#run').click():edit.focus()
 save()
}
function playScene(){
 edit.blur()
 const c=advanced?$('#journey'):signals?$('#harbor'):types?$('#alchemy'):$('#battle')
 const rect=c.getBoundingClientRect()
 if(rect.top<(narrow.matches?55:0)||rect.bottom>innerHeight)c.scrollIntoView({block:'start'})
 if(advanced)Journeys.play(report)
 else if(signals)TowerScene.play(report)
 else if(types)Workshop.play(report)
 else stage.play(pass?null:feedback)
}
function check(){
 if(!Progress.open(state,state.index)||state.index<0)return
 if(!review&&state.index===0&&!state.attempts&&!state.done[0])eventGoal('course_start')
 resetStage();state.attempts++
 try{report=advanced?AdvancedCheck.evaluate(quests[state.index],edit.value):signals?Dispatch.evaluate(quests[state.index],edit.value):types?Declarations.evaluate(quests[state.index],edit.value):grade(state.index,edit.value,campaign,Linq)}
 catch(error){
  if(id!=='linq')console.error(error)
  report={status:'syntax',error,problem:['Не удалось разобрать код. Проверь синтаксис.','Unable to parse the code. Check the syntax.']}
 }
 pass=report.status==='ok'
 const fresh=!review&&!state.done[state.index]
 const finished=pass&&Progress.complete(state,state.index)
 if(fresh){
  eventGoal(pass?'level_complete':'level_error')
  if(finished)eventGoal('course_complete')
 }
 render()
 tone(pass?[523,659,784]:[275,220])
 if(feedback.animate)playScene()
 else $('#feedback').scrollIntoView({block:'nearest'})
}
edit.oninput=()=>{
 state.draft[key()]=edit.value
 if(pass){report=null;pass=false;resetStage();render()}
 save();highlight()
}
edit.onscroll=()=>{$('#lines').scrollTop=edit.scrollTop;$('#code pre').scrollTop=edit.scrollTop;$('#code pre').scrollLeft=edit.scrollLeft}
edit.onkeydown=e=>{
 if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){
  e.preventDefault()
  if(!e.repeat)$('#run').click()
 }
}
$('#toWorld').onclick=()=>$('#world').scrollIntoView()
$('#toData').onclick=()=>$('#stats').scrollIntoView()
$('#toTask').onclick=()=>$('#task').scrollIntoView()
$('#toCode').onclick=()=>{
 $('.editor').scrollIntoView()
 edit.focus({preventScroll:true})
}
$('#lang').onclick=()=>{profile.en=!profile.en;render();eventGoal('language_change')}
$('#sound').onclick=()=>{profile.sound=!profile.sound;tone([523,784]);render()}
$('#reset').onclick=()=>{delete state.draft[key()];edit.value='';if(pass)load(state.index);else{highlight();save()}edit.focus()}
$('#replay').onclick=playScene
$('#run').onclick=()=>{
 if(!pass&&state.index>=0)return check()
 if(state.index===quests.length-1)return openProfile(id)
 load(state.index+1)
 $(matchMedia('(max-width:900px)').matches?'#task':'#world').scrollIntoView({block:'start'})
}
$('#hint').onclick=()=>{
 show=!show;render()
 if(show){
  if(!review&&!state.done[state.index])eventGoal('hint_open')
  $('#tip').scrollIntoView({block:'nearest'})
 }
}
$('#hint').setAttribute('aria-controls','tip')
$('#toExample').onclick=()=>{
 $('#reference').open=true
 $('#reference summary').focus({preventScroll:true})
 $('#reference').scrollIntoView({block:'start'})
}
$('#backToEditor').onclick=()=>{
 edit.focus({preventScroll:true})
 $('.editor').scrollIntoView({block:'center'})
}
$('#map').onchange=e=>load(Number(e.target.value))
function openAtlas(){
 const content=$('#contents')
 content.replaceChildren()
 const heading=document.createElement('h2')
 heading.textContent=title(id)
 const guide=document.createElement('p')
 const front=Progress.frontier(state)
 guide.textContent=tr('Пройдено уровней  ','Completed levels  ')+front+' / '+quests.length
 content.append(heading,guide)
 const map=document.createElement('div')
 map.className='atlas'
 content.append(map)
 const go=(i)=>{
  if(!Progress.open(state,i))return
  $('#panel').close()
  if(state.index!==i)load(i)
  window.scrollTo(0,0)
 }
 const intro=document.createElement('button')
 intro.textContent=tr('Введение','Introduction')
 intro.onclick=()=>go(-1)
 map.append(intro)
 for(const [chapter,labels] of chapters.entries()){
  const group=document.createElement('details')
  const caption=document.createElement('summary')
  const levels=quests.map((q,j)=>({q,j})).filter(({q})=>q.chapter===chapter)
  const count=levels.filter(({j})=>j<front).length
  const badge=count===levels.length?'★ ':String(chapter+1)+'. '
  caption.textContent=badge+tr(...labels)+'  ('+count+'/'+levels.length+')'
  group.append(caption)
  group.open=chapter===(quests[state.index]?.chapter??0)
  for(const {q,j} of levels){
   const el=document.createElement('button')
   const num=document.createElement('b'),name=document.createElement('span'),topic=document.createElement('code')
   el.disabled=!Progress.open(state,j)
   el.className=j<front?'cleared':''
   num.textContent=String(j+1).padStart(2,'0')
   name.textContent=tr(...q.title)
   topic.textContent=q.topic
   if(el.disabled)num.title=tr('Сначала пройди предыдущие уровни','Finish the previous levels first')
   if(j===state.index)el.setAttribute('aria-current','step')
   el.append(num,name,topic)
   el.onclick=()=>go(j)
   group.append(el)
  }
  map.append(group)
 }
 $('#close').ariaLabel=tr('Закрыть','Close')
 $('#contents h2').id='dialogHeading'
 $('#panel').showModal()
 const current=map.querySelector('[aria-current]')
 if(current)current.scrollIntoView({block:'nearest'})
 else $('#panel').scrollTop=0
}
$('#compare').onclick=()=>{
 const content=$('#contents')
 content.replaceChildren()
 const heading=document.createElement('h2')
 heading.textContent=tr('Мой старый код','My saved code')
 content.append(heading)
 const saved=profile[id].draft
 const keys=id==='linq'?[0,1]:[0]
 for(const j of keys){
  const code=saved[state.index+'-'+j]
  if(!code)continue
  const label=document.createElement('b'),pre=document.createElement('pre')
  label.textContent=id==='linq'?['Method','Query'][j]:'C#'
  pre.textContent=code
  content.append(label,pre)
 }
 if(content.children.length===1){
  const empty=document.createElement('p')
  empty.textContent=tr('Для этого задания нет сохранённого черновика.','There is no saved draft for this mission.')
  content.append(empty)
 }
 $('#close').ariaLabel=tr('Закрыть','Close')
 $('#contents h2').id='dialogHeading'
 $('#panel').showModal()
 $('#panel').scrollTop=0
}
$('#atlas').onclick=openAtlas
$('#prev').onclick=()=>load(state.index-1)
$('#next').onclick=()=>load(state.index+1)
;['#method','#query'].forEach((selector,j)=>$(selector).onclick=()=>{if(id==='linq'&&state.syntax!==j){state.syntax=j;load(state.index)}})
const narrow=matchMedia('(max-width:900px)')
function placeSnippet(){
 if(narrow.matches)$('.editor').before($('#context'),$('#definitions'))
 else $('#world').append($('#context'),$('#definitions'))
}
placeSnippet()
narrow.addEventListener('change',placeSnippet)
if(narrow.matches)$('#model').open=false
function award(k){
 const card=document.createElement('canvas')
 card.width=960;card.height=500;card.className='award'
 const g=card.getContext('2d')
 const item=profile[k],n=item.done.length
 g.fillStyle=k==='reflection'?'#462652':k==='async'?'#173651':k==='linq'?'#272044':k==='signals'?'#342762':'#153e44';g.fillRect(0,0,960,500)
 g.strokeStyle='#ffce62';g.lineWidth=5;g.strokeRect(17,17,926,466)
 for(let j=0;j<68;j++){
  g.fillStyle=j%3?'#ffffff30':'#ffce6255';g.fillRect(35+j*113%890,32+j*79%425,6,6)
 }
 Pixel.cat(g,70,128,9,'joy')
 Pixel.gem(g,132,65,8,'#a885ff')
 function line(text,y,size,c='#fff6df'){
  g.font='bold '+size+'px Segoe UI, sans-serif';g.fillStyle=c;g.fillText(text,340,y,560)
 }
 line('ZileSharp   /   C#',90,29,'#ffc962')
 line(title(k),170,53)
 line(profile.name||tr('Искатель','Adventurer'),250,42,'#94f4d0')
 line(tr('Пройдено уровней: ','Levels completed: ')+n+' / '+n,318,28)
 line(tr('Попыток: ','Attempts: ')+item.attempts,362,26)
 if(item.finished)line(new Date(item.finished).toLocaleDateString(profile.en?'en-GB':'ru-RU'),424,25,'#ffc962')
 card.setAttribute('aria-label',title(k)+' '+n+'/'+n)
 return card
}
function openProfile(earned){
 const content=$('#contents')
 content.replaceChildren()
 function add(el,text,parent=content){
  const node=document.createElement(el)
  node.textContent=text;parent.append(node);return node
 }
 const heading=add('h2',earned?tr('Курс пройден!','Course complete!'):tr('Мой профиль','My profile'))
 heading.id='dialogHeading'
 $('#close').ariaLabel=tr('Закрыть','Close')
 {
  const name=add('input','')
  name.maxLength=24;name.value=profile.name;name.placeholder=tr('Твой никнейм','Your nickname')
  name.setAttribute('aria-label',name.placeholder)
  const update=add('button',tr('Сохранить','Save'))
  update.onclick=()=>{profile.name=name.value.trim();save();openProfile(earned)}
  add('p',tr('Прогресс и награды хранятся в этом браузере.','Progress and awards are stored in this browser.'))
 }
 addTransfer(content,db,add,()=>{
  if(id&&!review)load(state.index)
  else render()
  openProfile()
  const msg=document.createElement('p')
  msg.textContent=tr('Готово! Прогресс объединён.','Progress merged successfully.')
  msg.setAttribute('role','status')
  $('#dialogHeading').after(msg)
 })
 for(const k of Object.keys(catalog).sort((a,b)=>Number(b===earned)-Number(a===earned))){
  const item=profile[k],n=item.done.length,done=Progress.frontier(item)
  const row=add('section','')
  add('h3',title(k)+'   '+done+' / '+n,row)
  const bar=add('progress','',row);bar.max=n;bar.value=done
  if(done===n){
   const card=award(k);row.append(card)
   add('button',tr('Скачать PNG','Save PNG'),row).onclick=()=>{
    const a=document.createElement('a');a.download='ZileSharp-'+k+'.png';a.href=card.toDataURL();a.click()
    eventGoal('certificate_download',k)
   }
  }
  const go=add('button',done===n?tr('Повторить','Review'):done?tr('Продолжить','Continue'):tr('Открыть','Open'),row)
  go.onclick=()=>resume(k)
 }
 if(!$('#panel').open)$('#panel').showModal()
 $('#panel').scrollTop=0
}
$('#close').onclick=()=>$('#panel').close()
$('#courses').onclick=()=>{if(entry&&entry!=='home')location.assign(rootURL+'#library');else if(location.hash==='#library')$('#library').scrollIntoView();else location.hash='library'}
$('#profile').onclick=()=>openProfile()
window.addEventListener('pageshow',event=>{if(event.persisted){db.sync();route()}})
window.addEventListener('hashchange',route)
window.addEventListener('storage',e=>{if(e.key===Progress.key){db.sync();render()}})
route()
$('#prelude')?.remove()
metrics.mount()
