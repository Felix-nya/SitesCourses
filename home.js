// Pixel landscapes drawn on an integer grid. Only the foreground moves.
const Home=(()=>{
 const view=document.querySelector('#vista')
 const still=document.createElement('canvas')
 still.width=view.width;still.height=view.height
 const ink='#28243f',snow='#fffce8',gold='#ffd46c'
 function brush(g){
  return (x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h)}
 }
 function castle(b,x,y){
  function tower(dx,dy,w,h){
   const l=x+dx,t=y+dy
   b(l,t,w,h,'#676ba6');b(l+1,t,w-3,h,'#aca8db');b(l+1,t,w-6,h,'#f3dfe2')
   for(let j=5;j<h;j+=8)b(l+3,t+j,2,4,'#615683')
   b(l-1,t+1,w+2,2,'#7668a1')
   for(let i=0;i<w/2+2;i++){
    b(l-2+i,t-i*2,w+4-i*2,2,'#534881')
    b(l-1+i,t-i*2,(w>>1)+1-i,2,'#9166cd')
   }
   b(l+(w>>1),t-w-10,1,9,'#514c84')
   b(l+(w>>1)+1,t-w-10,7,4,'#eb6481');b(l+(w>>1)+8,t-w-9,3,3,'#c7446d')
  }
  tower(8,-13,13,35);tower(-7,1,10,26)
  b(x,y+7,35,18,'#726d9f');b(x,y+7,27,18,'#dccadf')
  for(let i=0;i<8;i++)b(x+4*i,y+4,2,4,'#ac99cc')
  tower(23,-2,10,27)
  b(x+9,y+14,6,11,'#645a92');b(x+10,y+13,4,1,'#645a92')
 }
 function pine(b,x,y,h,c,d){
  b(x-1,y-h,3,h,c)
  for(let j=0;j<3;j++){
   const Y=y-h+Math.floor(j*h*.22)
   for(let w=0;w<h*.15+j;w++){
    b(x-w,Y+2*w,2*w+1,2,c)
    b(x-w,Y+2*w,w,2,d)
   }
  }
 }
 function hill(b,width,base,amp,phase,color){
  for(let i=0;i<width;i+=2){
   const y=base+Math.floor(amp*(Math.sin(i/23+phase)+.35*Math.cos(i/11)+.13*Math.sin(i/4)))
   b(i,y,2,160,color)
  }
 }
 function valley(){
  const b=brush(still.getContext('2d'))
  ;['#9bddfb','#a9e3ff','#bdeafa','#d2f3ff','#fff3d4'].forEach((c,i)=>b(0,i*17,344,18,c))
  for(const [x,y] of [[58,29],[117,49],[169,24],[289,36],[242,60],[213,7]]){
   b(x,y,49,4,'#e1f7ff');b(x+3,y-2,44,4,snow);b(x+9,y-7,27,6,snow)
   b(x+12,y-11,13,6,snow);b(x+44,y+6,10,1,snow);b(x-7,y+1,7,1,snow)
  }
  hill(b,344,74,14,2,'#a0c6e8');hill(b,344,83,12,4,'#829fd6')
  castle(b,141,56)
  hill(b,344,86,8,1,'#5994aa')
  for(let i=0;i<49;i++)pine(b,i*8,98+6*Math.cos(i),9+Math.floor(9*Math.sin(i*42)**2),'#427f93','#509b93')
  hill(b,344,97,5,0,'#83bd79')
  b(0,101,344,25,'#78d2e8')
  for(let j=0;j<32;j++)b(j*79%344,101+j*37%24,3+j%19,1,j%2?'#b4f1ef':'#50afd5')
  for(const x of [51,69,87,104,121,298,317,339])pine(b,x,129,x%2?53:83,'#245677','#317787')
  hill(b,344,120,6,2,'#387375');hill(b,344,124,5,3,'#6bab65')
  for(let j=0;j<157;j++){
   const x=j*29%344,y=127+j*137%19
   b(x,y,3,1,j%2?'#a6d865':'#3b855c');b(x+1,y-2,1,2,'#529655')
   if(j%6===0){b(x-1,y-3,4,2,j%4?gold:snow);b(x,y-4,2,1,snow)}
  }
  b(187,137,104,3,'#39795d')
  // Timber desk and brass corners
  for(const [y,h,c] of [[119,26,ink],[121,3,'#ffd582'],[124,6,'#cc7650'],[132,12,'#8e4949']])b(175,y,132,h,c)
  for(const x of [178,291]){b(x,121,12,23,ink);b(x+2,122,8,22,'#bb6954');b(x+3,124,6,4,gold)}
 }
 valley()
 const g=view.getContext('2d'),b=brush(g)
 function frame(t){
  g.drawImage(still,0,0)
  for(let j=0;j<3;j++){
   const x=185+j*11+Math.sin(t*.23)*10,y=42-j*5+Math.sin(t+j)*2
   b(x,y,2,1,ink)
   for(const dx of [-2,2])b(x+dx,y+(Math.sin(t*5+j)>0?1:-1),2,1,ink)
  }
  Pixel.cat(g,210,41+Math.round(Math.sin(t*2)),3,celebrating?'joy':'happy',t%5>4.8)
  // Laptop
  b(201,93,64,26,ink);b(203,95,60,22,'#7161b7');b(204,96,58,18,'#a896ed')
  b(196,116,76,5,ink);b(198,117,72,2,'#ddd8ff')
  Pixel.gem(g,228,101,1,snow)
  b(280,104,13,16,ink);b(282,106,9,12,'#fa9363');b(293,107,4,8,ink);b(293,109,2,4,snow)
  for(let j=0;j<4;j++)b(284+2*Math.sin(t*3+j),101-j*3,3,2,'#fffce8ce')
  for(const [x,y] of [[194,66],[290,54],[276,30],[181,93],[306,78],[210,25]]){
   const r=2+Math.round(Math.sin(t*3+x))
   b(x-r,y,r*2+1,1,snow);b(x,y-r,1,2*r+1,snow);b(x-1,y-1,3,3,gold)
  }
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let running=false,last=-100,celebrating=false
 function animate(t){
  if(view.closest('[hidden]')||reduced.matches){running=false;return}
  if(t-last>65){frame(t/1000);last=t}
  requestAnimationFrame(animate)
 }
 function showArt(){
  frame(0)
  if(!running){running=true;requestAnimationFrame(animate)}
 }
 reduced.addEventListener('change',showArt)

 function cover(canvas,k){
  if(Advanced[k])return Journeys.cover(canvas,k)
  const g=canvas.getContext('2d'),b=brush(g)
  const isLab=k==='types',isQuest=k==='linq'
  b(0,0,200,70,isLab?'#283563':isQuest?'#ffbf81':'#392f73')
  if(isLab){
   for(let j=0;j<2;j++){
    const y=25+36*j
    b(0,y,200,6,'#171c41');b(0,y,200,2,'#766299')
    for(let i=0;i<20;i++){
     const x=10*i+1,h=10+i*13%9,c=['#76579d','#4b80a6','#a76289','#449498'][(i+j)%4]
     if((i+j)%4){
      b(x,y-h,8,h,ink);b(x+1,y-h+1,6,h-1,c);b(x+1,y-h+3,6,1,'#e1ac88')
     }else{
      b(x+2,y-14,4,10,'#7ecbde');b(x,y-8,8,8,'#94c9fd');b(x+1,y-6,6,5,c);b(x+2,y-15,4,3,'#c38b65')
     }
    }
   }
   for(const [x,y,c] of [[69,27,'#f77ec5'],[131,27,'#ffc253'],[100,16,'#59f3bc']]){
    b(x-8,y,16,19,ink);b(x-6,y,12,22,'#bbdaff');b(x-4,y,8,15,'#506597')
    for(let j=0;j<13;j++)b(x-7-j,y+11+j,14+2*j,20,ink)
    for(let j=0;j<11;j++)b(x-6-j,y+12+j,12+2*j,16,'#bbdaff')
    b(x-13,y+20,26,17,c);b(x-9,y+33,18,3,'#fff6b8');b(x-11,y+21,3,7,snow)
    b(x-10,y-4,20,8,ink);b(x-7,y-2,14,4,'#e8a361');b(x-9,y+5,18,2,snow)
    Pixel.gem(g,x-5,y+23,1,c)
   }
  }else if(isQuest){
   for(let r=17;r>0;r--)b(51-r,24-Math.floor(Math.sqrt(289-r*r)),2*r,35,snow)
   hill(b,200,35,8,2,'#da8080');hill(b,200,45,9,4,'#9565a1')
   castle(b,120,40)
   hill(b,200,60,8,3,'#534477')
   for(const x of [0,10,24,32,49,164,177,190,199])pine(b,x,70,15+x%46,'#27244a','#433967')
   // Enchanted sword stuck in stone
   b(85,10,8,46,ink);b(87,23,4,31,snow);b(89,23,2,31,'#82ccee')
   b(87,10,4,11,'#aa6064');b(84,6,10,7,ink);b(86,7,6,4,gold)
   b(72,18,34,8,ink);b(74,20,30,4,gold);Pixel.gem(g,84,18,1,'#e85885')
   for(let i=0;i<11;i++){b(79-i*2,50+2*i,20+i*4,2,ink);b(81-i*2,52+2*i,16+i*4,2,'#8878aa');b(81-i*2,52+2*i,12+i,2,'#d7aae1')}
  }else{
   hill(b,200,40,9,0,'#614ea0');hill(b,200,54,10,3,'#252651')
   for(const x of [26,100,174]){
    const y=x===100?18:37
    b(x-10,y,20,55,ink);b(x-7,y,14,55,'#847ab4');b(x-7,y,6,55,'#b09bdd')
    b(x-14,y,28,8,ink);b(x-12,y+2,24,4,gold)
    Pixel.gem(g,x-10,y-13,2,'#65f6f7')
   }
   for(let i=0;i<2;i++)for(let j=0;j<27;j++)b(37+74*i+j*2,23+(i?1:-1)*Math.floor((j-13)/1.4),2,2,'#8efaff')
  }
  for(const [x,y] of [[43,19],[58,34],[115,11],[151,22],[167,36],[23,9]]){
   b(x-2,y,5,1,snow);b(x,y-3,1,7,snow)
  }
 }
 function render(){
  document.title=tr('ZileSharp | Изучай C# играя','ZileSharp | Learn C# by playing')
  const ids=Object.keys(catalog)
  const data={
   types:[tr('Основы','Basics'),tr('Свари зелье вместе с Феликсом. Подбери типы для ингредиентов, от целых чисел до массивов.','Brew a potion with Felix. Pick the right types for ingredients, from integers to arrays.')],
   linq:[tr('Запросы','Queries'),tr('Собери гильдию героев. Фильтруй отряд, сортируй бойцов и объединяй данные с помощью LINQ.','Build a guild of heroes. Filter your party, rank fighters and combine data with LINQ.')],
   signals:[tr('Делегаты и события','Delegates and events'),tr('Зажги маяки. Свяжи методы с делегатами и настрой подписки на события.','Light the beacons. Bind methods to delegates and manage event subscriptions.')]
  }
  const done=k=>Progress.frontier(profile[k]),total=k=>profile[k].done.length
  const next=[profile.last,...ids].find(k=>k&&done(k)<total(k))||ids[0]
  const label=k=>done(k)===total(k)?tr('Повторить','Review'):done(k)||profile[k].index>=0?tr('Продолжить','Continue'):tr('Начать','Start')
  const link=(el,k,text)=>{
   el.href=courseURL(k,done(k)===total(k))
   el.textContent=text
   el.onclick=e=>{
    if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return
    e.preventDefault();resume(k)
   }
  }
  $('.welcome h1').innerHTML=tr('Изучай <em>C#</em><br>играя','Learn <em>C#</em><br>by playing')
  $('.welcome p').textContent=tr('Пиши код, проходи уровни и смотри, как твои решения меняют мир игры. Феликс подскажет, если застрянешь.','Write code, beat levels and watch your solutions change the game world. Felix will help if you get stuck.')
  celebrating=ids.every(k=>done(k)===total(k))
  if(celebrating){
   $('.welcome h1').innerHTML=tr('Все курсы<br><em>пройдены!</em>','All courses<br><em>complete!</em>')
   $('.welcome p').textContent=tr('Феликс сохранил твои карточки в профиле. Можешь скачать их или пройти любую игру заново.','Felix saved your cards in your profile. Download them or play any course again.')
   $('#begin').href='#awards'
   $('#begin').textContent=tr('Мои награды →','My awards →')
   $('#begin').onclick=e=>{e.preventDefault();openProfile()}
  }else link($('#begin'),next,label(next)+' → '+title(next))
  $('.shelf h2').textContent=tr('Курсы','Courses')
  $('.shelf span').textContent=tr('Пройдено уровней  ','Levels completed  ')+ids.reduce((n,k)=>n+done(k),0)+' / '+ids.reduce((n,k)=>n+total(k),0)
  $('#cards').replaceChildren()
  for(const k of ids){
   const el=document.createElement('article')
   el.innerHTML='<canvas width="200" height="70" aria-hidden="true"></canvas><div><small></small><h3></h3><p></p><div class="meter"><progress></progress><b></b></div><a></a></div>'
   cover(el.querySelector('canvas'),k)
   const [subject,desc]=Advanced[k]?[tr(...Advanced[k].subject),tr(...Advanced[k].desc)]:data[k]
   el.querySelector('small').textContent=subject
   el.querySelector('h3').textContent=title(k)
   el.querySelector('p').textContent=desc
   const bar=el.querySelector('progress')
   bar.max=total(k);bar.value=done(k);bar.ariaLabel=title(k)
   el.querySelector('b').textContent=done(k)+' / '+total(k)
   link(el.querySelector('a'),k,label(k)+' →')
   el.querySelector('a').ariaLabel=label(k)+' — '+title(k)
   $('#cards').append(el)
  }
  const faq=$('#faq')
  faq.replaceChildren()
  const heading=document.createElement('h2')
  heading.textContent=tr('Как здесь учиться','How it works')
  faq.append(heading)
  const topics=[
   [tr('С чего начать, если я впервые вижу C#?','I am new to C#. Where should I start?'),
    tr('Начни с «Алхимии типов». Затем попробуй LINQ и делегаты. Для рефлексии и асинхронности пригодится знакомство с классами и методами. Устанавливать среду разработки не нужно.','Start with Type Alchemy, then try LINQ and delegates. Knowing classes and methods helps with reflection and async. There is no IDE to install.')],
   [tr('Как проверяется код?','How is my code checked?'),
    tr('Тренажёр проверяет учебные конструкции C# в браузере. Пиши только запрошенный фрагмент. Некоторые решения из Visual Studio могут выходить за рамки задания. Разбор, примеры и тренировка находятся под редактором.','The browser checks a teaching subset of C#. Enter only the requested fragment. Some solutions accepted in Visual Studio are outside the scope of a lesson. Find examples and practice below the editor.')],
   [tr('Где хранятся мои данные?','Where is my progress stored?'),
    tr('Никнейм, черновики, настройки и результаты хранятся в localStorage этого браузера для текущего адреса сайта. Если разрешить аналитику, Яндекс Метрика получит события обучения с языком, курсом и номером уровня. Код и никнейм в них не входят. Если очистить данные сайта, прогресс исчезнет. Перед сменой устройства открой в профиле «Перенести прогресс» и сохрани JSON. На новом устройстве открой этот файл там же и подтверди объединение.','Your nickname, drafts, settings and results stay in localStorage in this browser for this site address. If you allow analytics, Yandex Metrica receives learning events with language, course and level. These events exclude your code and nickname. Clearing site data removes your progress. Before switching devices, use Transfer progress in your profile to save a JSON file. Open it in your new profile and confirm the merge.')]
  ]
  for(const [question,answer] of topics){
   const item=document.createElement('details'),caption=document.createElement('summary'),p=document.createElement('p')
   caption.textContent=question;p.textContent=answer;item.append(caption,p);faq.append(item)
  }
  $('#home footer').textContent=tr('Прогресс и награды сохраняются в этом браузере.','Your progress and awards are saved in this browser.')
  showArt()
 }
 return {render}
})()
