// No tag, tracking pixel or queued events before an explicit opt-in.
function createMetrics(win){
 const counter=115281059,key='zilesharp.analytics.v1'
 const courses=['types','linq','signals','reflection','async']
 const names=['course_start','level_complete','level_error','hint_open','course_complete','certificate_download','language_change']
 const live=win.location.origin==='https://zilesharp.ru'
 let active=false,script=null,choice='',stub=null
 function read(){
  try{return win.localStorage.getItem(key)||''}catch{return ''}
 }
 function call(...args){
  try{win.ym(counter,...args)}catch{} // An extension may block Metrika.
 }
 function start(){
  if(!live||active||choice!=='yes')return
  active=true
  try{
   const doc=win.document
   const init=()=>{
    if(!active)return
    let referrer=''
    try{
     const ref=new URL(doc.referrer)
     if(['https:','http:'].includes(ref.protocol))referrer=ref.origin+'/'
    }catch{}
    const path=win.location.pathname
    const url=win.location.origin+(courses.some(id=>path==='/'+id+'/')?path:'/')
    call('init',{url,referrer,webvisor:false,clickmap:false,ecommerce:false,trackLinks:false,
     accurateTrackBounce:true,trackHash:false,disableYtm:true})
   }
   if(typeof win.ym==='function'){init();return}
   // Use the official command queue so quick actions follow init in order.
   stub=function(){if(stub.a.length<31)stub.a.push(arguments)}
   stub.a=[]
   stub.l=Date.now()
   win.ym=stub
   script=doc.createElement('script')
   script.async=true
   script.referrerPolicy='origin'
   script.src='https://mc.yandex.ru/metrika/tag.js?id='+counter
   script.onerror=()=>{if(win.ym===stub){delete win.ym;active=false}}
   init()
   doc.head.append(script)
  }catch{active=false}
 }
 function choose(value,persist=true){
  choice=value==='yes'||value==='no'?value:''
  if(persist)try{win.localStorage.setItem(key,choice)}catch{}
  if(choice==='yes')start()
  else if(active){
   active=false
   if(script){script.onerror=null;script.remove();script=null}
   if(stub&&win.ym===stub){stub.a=[];delete win.ym}
   else if(typeof win.ym==='function')call('destruct')
  }
 }
 function goal(name,course,level,en){
  if(!active||!names.includes(name))return
  const params={language:en?'en':'ru'}
  if(name!=='language_change'){
   if(!courses.includes(course))return
   params.course=course
   if(['level_complete','level_error','hint_open'].includes(name)){
    if(!Number.isInteger(level)||level<1||level>43)return
    params.level=level
   }
  }
  call('reachGoal',name,params)
 }
 function mount(){
  if(!live)return
  const doc=win.document
  const node=(parent,tag)=>{
   const el=doc.createElement(tag);parent.append(el);return el
  }
  const bar=doc.createElement('dialog')
  bar.id='metricsChoice'
  bar.setAttribute('aria-labelledby','metricsTitle')
  bar.setAttribute('aria-describedby','metricsIntro')
  doc.querySelector('header').after(bar)
  const info=node(bar,'div'),caption=node(info,'b'),text=node(info,'p')
  caption.id='metricsTitle'
  text.id='metricsIntro'
  caption.tabIndex=-1
  caption.autofocus=true
  if(typeof Pixel!=='undefined'){
   const cat=doc.createElement('canvas')
   cat.width=24;cat.height=19
   cat.setAttribute('aria-hidden','true')
   Pixel.avatar(cat,'happy')
   info.prepend(cat)
  }
  const privacy=node(info,'a')
  privacy.target='_blank';privacy.rel='noopener noreferrer'
  const more=node(info,'details'),summary=node(more,'summary'),detail=node(more,'p')
  const link=node(more,'a')
  link.href='https://yandex.ru/legal/confidential/'
  link.target='_blank';link.rel='noopener noreferrer'
  const controls=node(bar,'div'),decline=node(controls,'button'),accept=node(controls,'button')
  const close=node(bar,'button')
  close.textContent='×'
  close.className='metricsClose'
  const settings=node(doc.body,'button')
  settings.id='metricsSettings'
  settings.setAttribute('aria-controls',bar.id)
  let editing=false
  function render(){
   const t=(ru,en)=>doc.documentElement.lang==='en'?en:ru
   bar.hidden=!!choice&&!editing
   privacy.href='/privacy.html'+t('','#en')
   privacy.textContent=t('Политика конфиденциальности','Privacy policy')
   caption.textContent=t('Разрешить аналитику?','Allow analytics?')
   close.setAttribute('aria-label',choice?t('Закрыть','Close'):t('Закрыть без аналитики','Close without analytics'))
   text.textContent=t('С твоего согласия Яндекс Метрика использует cookie, чтобы показать, какие уроки проходят и где нужны подсказки. Все курсы доступны и без аналитики.','With your permission, Yandex Metrica uses cookies to show which lessons people finish and where they need hints. All courses work without analytics.')
   summary.textContent=t('Какие данные собираются','What data is collected')
   detail.textContent=t('Яндекс получает технические данные браузера и устройства, IP-адрес, посещённые страницы и события обучения. В события входят язык, курс, номер уровня и действие. Мы не передаём в них никнейм, код и текст ошибок. Вебвизор выключен. Выбор сохраняется в этом браузере. Изменить его можно внизу страницы.','Yandex receives browser and device information, IP address, page views and learning events. Events include language, course, level number and action. They exclude your nickname, code and error messages. Session Replay is off. Your choice is saved in this browser. You can change it at the bottom of the page.')
   link.textContent=t('Политика конфиденциальности Яндекса','Yandex privacy policy')
   decline.textContent=t('Отказаться','Decline')
   accept.textContent=t('Разрешить','Allow')
   settings.textContent=t('Аналитика','Analytics')+' — '+(choice==='yes'?t('разрешена','allowed'):choice==='no'?t('отключена','off'):t('настроить','settings'))
   settings.setAttribute('aria-expanded',String(!bar.hidden))
   if(bar.hidden&&bar.open)bar.close()
   if(!bar.hidden&&!bar.open)bar.showModal()
  }
  settings.onclick=()=>{editing=true;render()}
  function select(value){
   editing=false;more.open=false;choose(value);render()
  }
  decline.onclick=()=>select('no')
  accept.onclick=()=>select('yes')
  close.onclick=()=>select(choice||'no')
  bar.oncancel=e=>{e.preventDefault();close.onclick()}
  function sync(){
   const next=read()
   if(next!==choice){editing=false;choose(next,false);render()}
  }
  win.addEventListener('storage',e=>{if(e.key===key||e.key===null)sync()})
  win.addEventListener('pageshow',e=>{if(e.persisted)sync()})
  new win.MutationObserver(render).observe(doc.documentElement,{attributes:true,attributeFilter:['lang']})
  choose(read(),false);render()
 }
 return {mount,goal,choose}
}
if(typeof module!=='undefined')module.exports=createMetrics
