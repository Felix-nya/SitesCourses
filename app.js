const $=s=>document.querySelector(s),edit=$('textarea')
const catalog={linq:campaign,types:typeCampaign}
const db=Progress.connect({linq:campaign.quests.length,types:typeCampaign.quests.length})
const profile=db.profile
let id=location.hash==='#types'?'types':'linq',state,quests,chapters,env,types
let report=null,pass=false,show=false,audio,feedback
const tr=(a,b)=>profile.en?b:a
const title=k=>k==='linq'?'LINQ Quest':tr('Алхимия типов','Type Alchemy')
const key=()=>state.index+'-'+state.syntax
const save=()=>{if(!db.save())$('#profile').textContent=tr('Нет сохранения','Not saved')}
const sceneActions=document.createElement('div')
sceneActions.id='sceneActions'
const repeat=document.createElement('button'),advance=document.createElement('button')
sceneActions.append(repeat,advance)
$('#mentor').after(sceneActions)
repeat.onclick=()=>playScene()
advance.onclick=()=>$('#run').click()
function start(k){
 id=k;types=id==='types';state=profile[id];quests=catalog[id].quests;chapters=catalog[id].chapters
 if(types)state.syntax=0
 $('#battle').hidden=types;$('#alchemy').hidden=!types
 $('#model').hidden=types;$('#stats').hidden=types
 $('#method').hidden=$('#query').hidden=types
 $('#panel').close()
 load(state.index)
 window.scrollTo(0,0)
}
function load(i){
 if(!Progress.open(state,i)){renderMap();return}
 state.index=i;show=false;pass=false;report=null
 edit.value=state.draft[key()]||''
 $('#reference').open=false
 env=types?null:campaign.data(Math.max(0,i))
 resetStage();render();highlight()
}
function resetStage(){
 if(types)Workshop.reset(state.index)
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
 $('#prev').disabled=state.index<0
 $('#next').disabled=!Progress.open(state,state.index+1)
 $('#prev').title=tr('Назад','Previous')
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
 $('#model summary').textContent=tr('Модель данных на C#','C# data model')+'  /  '+(env.guilds?'Hero, Guild':'Hero')
 $('#model pre').textContent=source
}


function render(){
 const i=state.index,intro=i<0,q=quests[Math.max(i,0)],lesson=types?q:lessons[q.topic]
 document.body.classList.toggle('prologue',intro)
 document.documentElement.lang=profile.en?'en':'ru'
 $('h1').textContent=title(id)
 document.title=title(id)+' | ZileCode'
 $('#lang').textContent=tr('EN','RU')
 $('#sound').textContent=profile.sound?'♫':'♫ ×'
 $('#sound').title=tr('Звук','Sound')
 $('#sound').setAttribute('aria-pressed',profile.sound)
 $('#courses').textContent=tr('Курсы','Courses')
 $('#profile').textContent=tr('Профиль','Profile')
 renderMap()
 $('.bar code').textContent=types?'C#': 'IEnumerable<Hero> heroes'
 $('#number').textContent=intro?tr('ПРОЛОГ  /  C#','PROLOGUE  /  C#'):tr('УРОВЕНЬ ','LEVEL ')+(i+1)+' / '+quests.length+'   '+q.topic
 $('h2').textContent=intro?(types?tr('Основы типов C#','C# type basics'):tr('Что такое LINQ?','What is LINQ?')):tr(...q.title)
 $('#intro').hidden=!intro
 $('#intro').innerHTML=types?tr('<p>Добро пожаловать в мастерскую! Счётчик принимает целые числа, горелка — логические значения, а этикетка — текст. В C# тип определяет, какие значения хранит переменная и как с ними можно работать.</p><p>Для каждого прибора напиши одно объявление переменной с начальным значением. Подробности и примеры найдёшь под заданием.</p>','<p>Welcome to the workshop! The counter takes integers, the burner takes a Boolean and the label takes text. In C# a type determines what a variable can hold and how you can use it.</p><p>Write one initialized variable declaration per device. Examples are below the exercise.</p>'):
 tr('<p>LINQ (Language Integrated Query) позволяет писать запросы к данным прямо в C#. С его помощью можно найти заказы клиента в базе или собрать отряд героев.</p><p>В коллекции <b>heroes</b> каждая запись — объект <b>Hero</b>. Имя и класс героя хранятся как строки, уровень — как целое число.</p><p>Пиши одно выражение в стиле Method или Query. Справочник под игрой меняется с каждым заданием.</p>','<p>LINQ (Language Integrated Query) lets you query data in C#. You can look up customer orders or assemble a party of heroes.</p><p>Each row of <b>heroes</b> represents a <b>Hero</b>. Names and classes are strings. Levels are integers.</p><p>Enter one Method or Query expression. See the reference below each task.</p>')
 $('#lesson').textContent=tr(...lesson.brief)
 $('#lesson').hidden=$('.editor').hidden=$('#task > p').hidden=intro
 $('#task > p').textContent=tr(...q.story)
 $('#method').setAttribute('aria-pressed',state.syntax===0)
 $('#query').setAttribute('aria-pressed',state.syntax===1)
 $('#reset').title=tr('Очистить черновик','Clear draft')
 edit.placeholder=types?tr('Объяви переменную','Declare a variable'):tr('Напиши запрос к данным отряда','Write a query for the party')
 edit.setAttribute('aria-label',types?'C#':'LINQ')
 $('#hint').hidden=intro||pass
 $('#hint').textContent=show?tr('Скрыть','Hide'):tr('Подсказка','Hint')
 $('#run').textContent=intro?tr('Начать приключение →','Start adventure →'):pass?(i===quests.length-1?tr('Моя награда','My award'):tr('Дальше →','Next →')):tr('▶ Выполнить','▶ Run')
 $('#tip').hidden=!show||pass||intro
 $('#tip').textContent=tr(...q.tip)
 $('#reference summary').textContent=(intro?tr('Как начать','Getting started'):q.topic)+tr(' — подробнее и примеры',' — details and examples')
 $('#guide').textContent=tr(...lesson.detail)
 $('#examples').textContent=lesson.example
 if(!types&&state.syntax===1&&!lesson.example.includes('from '))
  $('#guide').textContent+=tr(' В Query заключи запрос в скобки и вызови метод после него.',' Wrap your query in parentheses before calling this method.')
 if(!types&&[1,5,6].includes(i))$('#examples').textContent=[
 'items.Where(x => x.Price < 20 && x.Id > 2)\nfrom x in items where x.Price < 20 && x.Id > 2 select x',
 'items.Where(x => x.Price > 5 && x.ShopId == 3).Select(x => x.Title)\nfrom x in items where x.Price > 5 && x.ShopId == 3 select x.Title',
 'items.Where(x => x.Id == 1 || x.Id == 5).Select(x => x.Title)\nfrom x in items where x.Id == 1 || x.Id == 5 select x.Title'
 ][[1,5,6].indexOf(i)]
 if(!types&&i===2)$('#examples').textContent='items.Select(x => x.Title)\nfrom x in items select x.Title'
 feedback=types?{
  animate:report&&report.status!=='syntax',
  text:pass?tr('Прибор настроен!','Device ready!'):report?tr(...report.problem):'',
  example:report?.status==='syntax'?lesson.example:''
 }:Mentor.response(q,i,env,report,state.syntax,profile.en)
 if(!types){
  stage.selected=feedback.chosen
  stage.value=report?.result
  renderData()
 }
 $('#felix').textContent=tr('Феликс','Felix')
 Pixel.avatar($('#cat'),pass?'joy':report?'sad':'happy')
 $('#speech').textContent=feedback.text||(intro?tr('Я Феликс, твой наставник. Решай задания по порядку, и в конце я вручу тебе карточку мастера.','I’m Felix, your guide. Complete all challenges in order to earn a mastery card.'):tr('Если застрянешь, нажми «Подсказка».','Try a hint if you get stuck.'))
 $('#pattern').hidden=!feedback.example
 $('#pattern').textContent=feedback.example||''
 $('#feedback').hidden=intro
 $('#feedback').className=pass?'success':report?'error':''
 $('#feedback').textContent=report?(feedback.animate&&!types&&!pass?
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
 const c=types?$('#alchemy'):$('#battle')
 const rect=c.getBoundingClientRect()
 if(rect.top<0||rect.bottom>innerHeight)c.scrollIntoView({block:'start'})
 if(types)Workshop.play(report)
 else stage.play(pass?null:feedback)
}
function check(){
 if(!Progress.open(state,state.index)||state.index<0)return
 resetStage();state.attempts++
 try{report=types?Declarations.evaluate(quests[state.index],edit.value):grade(state.index,edit.value,campaign,Linq)}
 catch(error){report={status:'syntax',error}}
 pass=report.status==='ok'
 if(pass)Progress.complete(state,state.index)
 render()
 tone(pass?[523,659,784]:[275,220])
 if(feedback.animate)playScene()
 else $('#feedback').scrollIntoView({block:'nearest'})
}
edit.oninput=()=>{
 state.draft[key()]=edit.value
 if(report){report=null;pass=false;resetStage();render()}
 save();highlight()
}
edit.onscroll=()=>{$('#code pre').scrollTop=edit.scrollTop;$('#code pre').scrollLeft=edit.scrollLeft}
edit.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();check()}}
$('#lang').onclick=()=>{profile.en=!profile.en;render()}
$('#sound').onclick=()=>{profile.sound=!profile.sound;tone([523,784]);render()}
$('#reset').onclick=()=>{delete state.draft[key()];load(state.index)}
$('#replay').onclick=playScene
$('#run').onclick=()=>{
 if(!pass&&state.index>=0)return check()
 if(state.index===quests.length-1)return openPanel('profile')
 load(state.index+1)
 $(matchMedia('(max-width:900px)').matches?'#task':'#world').scrollIntoView({block:'start'})
}
$('#hint').onclick=()=>{show=!show;render();if(show)$('#tip').scrollIntoView({block:'nearest'})}
$('#map').onchange=e=>load(Number(e.target.value))
$('#prev').onclick=()=>load(state.index-1)
$('#next').onclick=()=>load(state.index+1)
;['#method','#query'].forEach((selector,j)=>$(selector).onclick=()=>{if(!types&&state.syntax!==j){state.syntax=j;load(state.index)}})
if(matchMedia('(max-width:900px)').matches)$('#model').open=false
function award(k){
 const card=document.createElement('canvas')
 card.width=960;card.height=500;card.className='award'
 const g=card.getContext('2d')
 const item=profile[k],n=item.done.length
 g.fillStyle=k==='linq'?'#272044':'#153e44';g.fillRect(0,0,960,500)
 g.strokeStyle='#ffce62';g.lineWidth=5;g.strokeRect(17,17,926,466)
 for(let j=0;j<68;j++){
  g.fillStyle=j%3?'#ffffff30':'#ffce6255';g.fillRect(35+j*113%890,32+j*79%425,6,6)
 }
 Pixel.cat(g,70,128,9,'joy')
 Pixel.gem(g,132,65,8,'#a885ff')
 function line(text,y,size,c='#fff6df'){
  g.font='bold '+size+'px Segoe UI, sans-serif';g.fillStyle=c;g.fillText(text,340,y,560)
 }
 line('ZileCode   /   C#',90,29,'#ffc962')
 line(title(k),170,53)
 line(profile.name||tr('Искатель','Adventurer'),250,42,'#94f4d0')
 line(tr('Пройдено уровней: ','Levels completed: ')+n+' / '+n,318,28)
 line(tr('Попыток: ','Attempts: ')+item.attempts,362,26)
 if(item.finished)line(new Date(item.finished).toLocaleDateString(profile.en?'en-GB':'ru-RU'),424,25,'#ffc962')
 card.setAttribute('aria-label',title(k)+' '+n+'/'+n)
 return card
}
function openPanel(section){
 const content=$('#contents'),isProfile=section==='profile'
 content.replaceChildren()
 function add(el,text,parent=content){
  const node=document.createElement(el)
  node.textContent=text;parent.append(node);return node
 }
 add('h2',isProfile?tr('Мой профиль','My profile'):tr('Курсы C#','C# courses'))
 if(isProfile){
  const name=add('input','')
  name.maxLength=24;name.value=profile.name;name.placeholder=tr('Твой никнейм','Your nickname')
  name.setAttribute('aria-label',name.placeholder)
  const update=add('button',tr('Сохранить','Save'))
  update.onclick=()=>{profile.name=name.value.trim();save();openPanel(section)}
  add('p',tr('Прогресс и награды хранятся в этом браузере.','Progress and awards are stored in this browser.'))
 }
 for(const k of Object.keys(catalog)){
  const item=profile[k],n=item.done.length,done=Progress.frontier(item)
  const row=add('section','')
  add('h3',title(k)+'   '+done+' / '+n,row)
  if(!isProfile)add('p',k==='linq'?tr('Управляй гильдией с помощью запросов LINQ.','Command your guild with LINQ queries.'):tr('Помоги Феликсу сварить зелье, изучая типы C#.','Learn C# types by brewing potions with Felix.'),row)
  const bar=add('progress','',row);bar.max=n;bar.value=done
  if(done===n&&isProfile){
   const card=award(k);row.append(card)
   add('button',tr('Скачать PNG','Save PNG'),row).onclick=()=>{
    const a=document.createElement('a');a.download='ZileCode-'+k+'.png';a.href=card.toDataURL();a.click()
   }
  }
  const go=add('button',done===n?tr('Повторить','Review'):done?tr('Продолжить','Continue'):tr('Открыть','Open'),row)
  go.onclick=()=>{
   if(done)item.index=Math.min(n-1,done)
   if(location.hash!=='#'+k)location.hash=k
   start(k)
  }
 }
 if(!$('#panel').open)$('#panel').showModal()
}
$('#close').onclick=()=>$('#panel').close()
$('#courses').onclick=()=>openPanel('courses')
$('#profile').onclick=()=>openPanel('profile')
window.addEventListener('hashchange',()=>start(location.hash==='#types'?'types':'linq'))
window.addEventListener('storage',e=>{if(e.key===Progress.key){db.sync();render()}})
start(id)
