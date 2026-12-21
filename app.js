const $=s=>document.querySelector(s),edit=$('textarea')
const state={en:false,sound:true,index:-1,syntax:0,done:[],draft:{}}
try{Object.assign(state,JSON.parse(localStorage.sharpQuestCampaignV1))}catch{}
const tr=(a,b)=>state.en?b:a
const {quests,chapters,data}=campaign
let env
const quest=()=>quests[Math.max(0,state.index)]
const sceneActions=document.createElement('div')
sceneActions.id='sceneActions'
const repeat=document.createElement('button'),advance=document.createElement('button')
sceneActions.append(repeat,advance)
$('canvas').after(sceneActions)
function playScene(){
 edit.blur()
 const rect=$('canvas').getBoundingClientRect()
 if(rect.top<0||rect.bottom>innerHeight)$('canvas').scrollIntoView({block:'start'})
 stage.play()
}
repeat.onclick=playScene
advance.onclick=()=>$('#run').click()
const key=()=>state.index+'-'+state.syntax
const save=()=>{try{localStorage.sharpQuestCampaignV1=JSON.stringify(state)}catch{}}
let pass=false,show=false,outcome='',answer='',audio
function tone(notes){
 if(!state.sound||!window.AudioContext)return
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
 const parts=edit.value.split(/("[^"\n]*"|\b(?:from|in|where|select|join|on|equals|group|by|into|orderby|descending|ascending|[A-Z][A-Za-z]*|\d+)\b)/g)
 for(const [i,part] of parts.entries()){
  const span=document.createElement('span')
  span.textContent=part
  if(i%2)span.style.color=/^["\d]/.test(part)?'#ffce84':/^(Class|Name|Level|Power|GuildId|Mana|Id)$/.test(part)?'#8cebd1':'#ceaeff'
  pre.append(span)
 }
 pre.append('\n')
 pre.scrollTop=edit.scrollTop
 pre.scrollLeft=edit.scrollLeft
}

if(!Number.isInteger(state.index)||state.index< -1||state.index>=quests.length)state.index=-1
function resetResult(){
 pass=false;outcome='';answer=''
 stage.reset(state.index,env.heroes)
}
function load(index){
 state.index=index;show=false
 env=data(Math.max(0,index))
 edit.value=state.draft[key()]??''
 $('#reference').open=false
 resetResult();render();highlight()
}
function renderMap(){
 const map=$('#map')
 map.replaceChildren(new Option(tr('Введение','Introduction'),'-1'))
 chapters.forEach((titles,c)=>{
  const group=document.createElement('optgroup')
  group.label=(c+1)+'. '+tr(...titles)
  quests.forEach((q,i)=>{
   if(q.chapter===c)group.append(new Option((state.done[i]?'✓ ':'')+String(i+1).padStart(2,'0')+'  '+tr(...q.title)+' / '+q.topic,i))
  })
  map.append(group)
 })
 map.value=String(state.index)
 map.setAttribute('aria-label',tr('Выбрать задание','Choose a quest'))
 $('#prev').disabled=state.index<0
 $('#next').disabled=state.index===quests.length-1
 $('#prev').title=tr('Назад','Previous')
 $('#next').title=tr('Вперёд','Next')
}
function renderData(){

 const model=(name,rows)=>'class '+name+' {\n'+Object.entries(rows[0]).map(([field,v])=>'    public '+(typeof v==='string'?'string':'int')+' '+field+' { get; set; }').join('\n')+'\n}'
 const table=rows=>'<table><thead><tr>'+Object.keys(rows[0]).map(k=>'<th>'+k+'</th>').join('')+'</tr></thead><tbody>'+rows.map((h,j)=>'<tr class="'+(rows===env.heroes&&stage.selected.includes(j)?'chosen':'')+'">'+Object.values(h).map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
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
 $('#model summary').textContent=tr('Модель данных на C#','C# data model')+'  /  '+(env.guilds?'Hero, Guild':'Hero')
 $('#model pre').textContent=source
}
function render(){
 const i=state.index,q=quest(),intro=i<0,lesson=lessons[q.topic]
 document.body.classList.toggle('prologue',intro)
 document.documentElement.lang=tr('ru','en')
 $('#lang').textContent=tr('EN','RU')
 $('#sound').textContent=state.sound?'♫':'♫ ×'
 $('#sound').title=tr('Звук','Sound')
 $('#sound').setAttribute('aria-pressed',state.sound)
 renderMap()
 $('#party').textContent=intro?tr('Гильдия героев','Heroes’ guild'):tr(...chapters[q.chapter])
 renderData()
 $('#number').textContent=intro?tr('ПРОЛОГ  /  C#','PROLOGUE  /  C#'):tr('УРОВЕНЬ ','LEVEL ')+(i+1)+' / '+quests.length+'   '+q.topic
 $('h2').textContent=intro?tr('Что такое LINQ?','What is LINQ?'):tr(...q.title)
 $('#intro').hidden=!intro
 $('#intro').innerHTML=tr('<p>LINQ (Language Integrated Query) позволяет писать запросы к данным прямо в C#. С его помощью можно найти заказы клиента в базе или составить отряд героев для миссии.</p><p>Тебе доступна коллекция <b>heroes</b>. Каждая строка таблицы — один объект <b>Hero</b>. Имя и класс героя хранятся как строки, уровень — как целое число.</p><p>Напиши одно выражение на вкладке Method или Query. Обе записи можно использовать в любом редакторе. Справочник под игрой меняется с каждым заданием.</p>','<p>LINQ (Language Integrated Query) lets you query data in C#. You can look up customer orders in a database or assemble a party of heroes for a mission.</p><p>Your collection is called <b>heroes</b>. Each table row represents one <b>Hero</b>. Names and classes are strings. Levels are integers.</p><p>Write one expression in the Method or Query tab. Both editors accept either syntax. The reference below the game changes with each quest.</p>')
 $('#lesson').textContent=tr(...lesson.brief)
 $('#lesson').hidden=$('.editor').hidden=$('#task > p').hidden=intro
 $('#task > p').textContent=tr(...q.story)
 $('#method').setAttribute('aria-pressed',state.syntax===0)
 $('#query').setAttribute('aria-pressed',state.syntax===1)
 $('#reset').title=tr('Очистить черновик','Clear draft')
 edit.placeholder=tr('Напиши запрос к данным отряда','Write a query for the party')
 $('#hint').hidden=intro||pass
 $('#replay').hidden=!pass
 $('#replay').textContent=tr('↻ Сцена','↻ Replay')
 $('#hint').textContent=show?tr('Скрыть','Hide'):tr('Подсказка','Hint')
 $('#run').textContent=intro?tr('Начать приключение →','Start adventure →'):pass?(i===quests.length-1?tr('К началу','Back to intro'):tr('Дальше →','Next →')):tr('▶ Выполнить','▶ Run')
 sceneActions.hidden=!pass
 repeat.textContent=$('#replay').textContent
 advance.textContent=$('#run').textContent
 $('#tip').hidden=!show||pass||intro
 $('#tip').textContent=tr(...q.tip)
 $('#feedback').hidden=intro
 $('#feedback').className=pass?'success':outcome?'error':''
 const messages={
  ok:state.done.filter(Boolean).length===quests.length?tr('✓ Все уровни пройдены!','✓ All levels cleared!'):tr('✓ Верно!','✓ Correct!'),
  mismatch:tr('Проверь тип, порядок и состав результата. Получилось','Check the type, order and contents. You got'),
  other:tr('На другом отряде ответ неверен. Здесь получилось','Fails on another party. Here you got'),
  required:tr('Для этого задания используй','Practice this operator here:'),
  syntax:''
 }
 $('#feedback').textContent=outcome?messages[outcome]+' '+answer:tr('Ctrl + Enter — выполнить запрос','Ctrl + Enter to run')
 $('#reference summary').textContent=intro?tr('Как устроены запросы LINQ','How LINQ queries work'):q.topic+tr(' — подробнее и примеры',' — details and examples')
 $('#guide').textContent=intro?tr('В Method методы вызываются через точку. В Query выражение начинается с from. Для методов без отдельного ключевого слова можно заключить запрос в скобки и вызвать метод после него. В примерах items — товары с ценой Price. Тренажёр понимает учебную часть LINQ, вводить программу целиком не нужно.','Method syntax chains calls with dots. Query syntax starts with from. Wrap the query in parentheses to apply additional methods. In examples items are products with a Price. This trainer supports a LINQ subset. Enter only the expression.'):tr(...lesson.detail)
 const examples=[
  'items.Where(x => x.Price < 20)\nfrom x in items where x.Price < 20 select x',
  'items.Where(x => x.Price < 20 && x.Id > 2)\nfrom x in items where x.Price < 20 && x.Id > 2 select x',
  'items.Select(x => x.Title)\nfrom x in items select x.Title',
  lesson.example,
  lesson.example,
  'items.Where(x => x.Price > 5 && x.ShopId == 3)\n     .Select(x => x.Title)\n\nfrom x in items where x.Price > 5 && x.ShopId == 3 select x.Title',
  'items.Where(x => x.Id == 1 || x.Id == 5)\n     .Select(x => x.Title)\n\nfrom x in items where x.Id == 1 || x.Id == 5 select x.Title'
 ]
 $('#examples').textContent=intro?lessons.Where.example:examples[i]??lesson.example
 if(!intro&&state.syntax===1&&!lesson.example.includes('from ')){
  $('#guide').textContent+=tr(' В Query заключи запрос в скобки и вызови нужный метод после него.',' In Query, wrap the query in parentheses and call the method afterwards.')
 }
 save()
}
function describe(value){
 if(Array.isArray(value)){
  const rows=value.map(describe).join(', ')
  return value.Key!==undefined?value.Key+' → ['+rows+']':'['+rows+']'
 }
 if(value?.Name)return 'Hero('+value.Name+')'
 return JSON.stringify(value)
}
function check(){
 resetResult()
 try{
  const {result,status,missing}=grade(state.index,edit.value,campaign,Linq)
  answer=missing||describe(result)
  outcome=status
  pass=outcome==='ok'
  if(pass)state.done[state.index]=true
  const rows=Array.isArray(result)?result.flat():[result]
  stage.selected=rows.map(v=>env.heroes.findIndex(h=>h.Name===(v?.Name??v))).filter(j=>j>=0)
  stage.value=result
 }catch(e){outcome='syntax';answer=state.en&&e.en?e.en:e.message}
 render()
 tone(pass?[523,659,784]:[275,220])
 if(pass)playScene()
}
edit.oninput=()=>{
 state.draft[key()]=edit.value
 if(outcome){resetResult();render()}
 save();highlight()
}
edit.onscroll=()=>{$('#code pre').scrollTop=edit.scrollTop;$('#code pre').scrollLeft=edit.scrollLeft}
edit.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();check()}}
$('#lang').onclick=()=>{state.en=!state.en;if(outcome==='syntax')resetResult();render()}
$('#sound').onclick=()=>{state.sound=!state.sound;tone([523,784]);render()}
$('#reset').onclick=()=>{delete state.draft[key()];load(state.index)}
$('#replay').onclick=playScene
$('#run').onclick=()=>{
 if(!pass&&state.index>=0)return check()
 load(state.index===quests.length-1?-1:state.index+1)
 $(matchMedia('(max-width:900px)').matches?'#task':'#world').scrollIntoView({block:'start'})
}
$('#hint').onclick=()=>{show=!show;render()}
$('#map').onchange=e=>load(Number(e.target.value))
$('#prev').onclick=()=>load(state.index-1)
$('#next').onclick=()=>load(state.index+1)
;['#method','#query'].forEach((id,j)=>$(id).onclick=()=>{if(state.syntax!==j){state.syntax=j;load(state.index)}})
if(matchMedia('(max-width:900px)').matches)$('#model').open=false
load(state.index)



