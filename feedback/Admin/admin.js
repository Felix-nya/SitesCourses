const $=id=>document.getElementById(id)
const kinds={review:'Отзыв',bug:'Ошибка',idea:'Идея'}
const states={new:'Новый',working:'В работе',done:'Готово'}
const courses={types:'Типы',linq:'LINQ',signals:'Делегаты',reflection:'Рефлексия',async:'Асинхронность'}
const filters=$('filters').elements
function options(select,values){
 for(const [key,name] of Object.entries(values))select.add(new Option(name,key))
}
options(filters.kind,kinds)
options(filters.status,states)
options(filters.course,courses)
let token='',page=0,version=0
function logout(){
 token=''
 version++
 $('rows').replaceChildren()
 $('key').value=''
 $('inbox').hidden=$('exit').hidden=true
 $('login').hidden=false
}
async function request(path,method='GET'){
 const r=await fetch('/admin/'+path,{method,headers:{Authorization:'Bearer '+token}})
 if(r.status===401){logout();throw Error('Проверь ключ администратора.')}
 if(!r.ok)throw Error('Не удалось выполнить запрос.')
 return r
}
function showError(e){$('error').textContent=e.message}
function node(tag,text){
 const el=document.createElement(tag)
 el.textContent=text
 return el
}
function card(item){
 const el=node('article','')
 el.dataset.state=item.status
 const head=node('div','')
 const date=new Date(item.created.replace(' ','T')+'Z').toLocaleString('ru')
 const select=node('select','')
 select.setAttribute('aria-label','Статус #'+item.id)
 options(select,states)
 select.value=item.status
 select.onchange=async()=>{
  select.disabled=true
  try{await request(item.id+'/'+select.value,'PUT');await load()}
  catch(e){select.value=item.status;showError(e)}
  finally{select.disabled=false}
 }
 head.append(node('strong','#'+item.id+' '+kinds[item.kind]),node('small',item.site+' / '+date),select)
 el.append(head,node('p',[courses[item.course]||'Главная',item.level?'Уровень '+item.level:'',item.language.toUpperCase(),
  item.rating?'★ '+item.rating+'/5':'',item.notified?'Telegram ✓':'В очереди Telegram'].filter(Boolean).join(' / ')))
 if(item.message)el.append(node('p',item.message))
 if(item.code){
  const details=node('details','')
  details.append(node('summary','Код из редактора'),node('pre',item.code))
  el.append(details)
 }
 const remove=node('button','Удалить')
 remove.className='delete'
 remove.type='button'
 remove.setAttribute('aria-label','Удалить отзыв №'+item.id)
 remove.onclick=async()=>{
  if(!confirm('Удалить отзыв №'+item.id+' с '+item.site+'?\n\nОтзыв и вложение исчезнут из базы без возможности отмены. Отправленные сообщения останутся в Telegram.'))return
  remove.disabled=select.disabled=true
  try{
   await request(item.id,'DELETE')
   el.remove()
   await load()
  }catch(e){showError(e);remove.disabled=select.disabled=false}
 }
 el.append(remove)
 return el
}
async function load(reset=false){
 if(reset)page=0
 const current=++version
 $('error').textContent=''
 try{
  const args=new URLSearchParams(new FormData($('filters')))
  args.set('page',page)
  const data=await (await request('list?'+args)).json()
  if(version!==current)return
  const {total,average,rated}=data.stats
  if(page&&page*20>=total){page--;return load()}
  $('login').hidden=true
  $('key').value=''
  $('inbox').hidden=$('exit').hidden=false
  for(const {site} of data.sites)if(![...filters.site.options].some(o=>o.value===site))filters.site.add(new Option(site,site))
  $('summary').textContent='Найдено '+total+' / Оценок '+rated+(rated?' / Средняя ★ '+average:'')
  $('bot').textContent=(data.configured?'Telegram настроен':'Telegram не настроен')+' / В очереди '+data.pending
  $('rows').replaceChildren(...data.rows.map(card))
  if(!total)$('rows').append(node('p','Здесь пока нет отзывов.'))
  $('prev').disabled=!page
  $('next').disabled=(page+1)*20>=total
  $('page').textContent=page+1+' / '+Math.max(1,Math.ceil(total/20))
 }catch(e){showError(e)}
}
$('login').onsubmit=e=>{e.preventDefault();token=$('key').value.trim();load(true)}
$('filters').onsubmit=e=>{e.preventDefault();load(true)}
$('filters').onchange=e=>{if(e.target.tagName==='SELECT')load(true)}
$('refresh').onclick=()=>load()
$('exit').onclick=logout
$('prev').onclick=()=>{page--;load();window.scrollTo(0,0)}
$('next').onclick=()=>{page++;load();window.scrollTo(0,0)}
