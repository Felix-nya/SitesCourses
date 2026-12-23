function renderFeedbackButton(){
 const trigger=$('#writeUs')
 const label=tr('Оставить отзыв','Send feedback')
 trigger.title=label
 trigger.setAttribute('aria-label',label)
 trigger.innerHTML='<svg width="17" height="17" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M1 1h14v11H8l-5 4v-4H1zM3 3v7h2v2l2-2h6V3zM5 5h6v1H5zm0 2h4v1H5z"/></svg><b>'+tr('Отзыв','Feedback')+'</b>'
 trigger.onclick=openFeedback
}
function openFeedback(){
 const course=id||null, level=course&&state.index>=0?state.index+1:null
 const code=level?edit.value:''
 const dialog=document.createElement('dialog')
 dialog.id='mailbox'
 dialog.className='ym-hide-content ym-disable-keys'
 dialog.setAttribute('aria-labelledby','mailTitle')
 dialog.innerHTML=`
 <button type="button" class="dismiss" aria-label="${tr('Закрыть','Close')}">×</button>
 <div class="mailHead"><canvas width="24" height="19" aria-hidden="true"></canvas>
 <div><h2 id="mailTitle">${tr('Письмо Феликсу','Write to Felix')}</h2>
 <div>${course?title(course):tr('Главная','Home')}${level?', '+tr('уровень ','level ')+level:''}</div></div></div>
 <form>
 <div class="mailKinds">${[['review','Отзыв','Review'],['bug','Ошибка','Bug'],['idea','Идея','Idea']].map(([key,ru,en])=>
 '<label><input type="radio" name="kind" value="'+key+'" '+(key==='review'?'checked':'')+'><span>'+tr(ru,en)+'</span></label>').join('')}</div>
 <div class="score" role="group" aria-label="${tr('Оценка','Rating')}">
 ${[1,2,3,4,5].map(n=>'<button type="button" aria-pressed="false" aria-label="'+n+tr(' из 5',' of 5')+'">★</button>').join('')}
 <output>${tr('Без оценки','No rating')}</output></div>
 <label for="mailText"></label>
 <textarea id="mailText" rows="4" maxlength="2000" class="ym-disable-keys"></textarea>
 <div class="attach" hidden><label><input type="checkbox"> ${tr('Приложить код из редактора','Attach code from editor')}</label><pre hidden></pre></div>
 <p>${tr('Не указывай личные данные, пароли и ключи. В Telegram через Cloudflare уходит только номер и категория.','Leave out personal data, passwords and keys. Only the ticket number and category go to Telegram via Cloudflare.')}</p>
 <label class="mailConsent"><input type="checkbox" required name="consent"><span>${tr('Даю владельцу сайта ZileSharp согласие на обработку отзыва, данных урока и выбранного вложения для разбора обращения и улучшения курсов на срок до 12 месяцев.','I consent to the owner of ZileSharp processing my feedback, lesson details and any selected attachment to review my report and improve courses for up to 12 months.')}</span></label>
 <p><a href="${rootURL}privacy.html${tr('','#en')}" target="_blank" rel="noopener noreferrer">${tr('Политика и отзыв согласия','Privacy and withdrawal of consent')}</a></p>
 <div role="status"></div>
 <button class="send">${tr('Отправить','Send')}</button>
 </form>`
 document.body.append(dialog)
 const find=s=>dialog.querySelector(s)
 const form=find('form'),box=find('textarea'),check=find('[type=checkbox]'),status=find('[role=status]')
 let rating=null,previous,nonce
 const stars=[...dialog.querySelectorAll('.score button')]
 stars.forEach((star,i)=>star.onclick=()=>{
  rating=rating===i+1?null:i+1
  stars.forEach((s,j)=>{
   s.classList.toggle('filled',j<rating)
   s.setAttribute('aria-pressed',j+1===rating)
  })
  find('output').textContent=rating?rating+' / 5':tr('Без оценки','No rating')
 })
 const update=()=>{
  const kind=form.elements.kind.value
  find('[for=mailText]').textContent=kind==='bug'?tr('Что ты сделал и что пошло не так?','What did you do and what went wrong?'):
   kind==='idea'?tr('Что стоит добавить или изменить?','What should we add or change?'):tr('Что понравилось или было непонятно?','What did you like or find confusing?')
  find('.attach').hidden=kind!=='bug'||!code.trim()
  check.checked=false
  check.disabled=code.length>8000
  if(check.disabled) check.parentElement.lastChild.textContent=tr('Код длиннее 8000 символов. Скопируй нужный фрагмент в сообщение.','Code exceeds 8000 characters. Paste a snippet in the message.')
  find('pre').hidden=true
 }
 form.querySelectorAll('[name=kind]').forEach(r=>r.onchange=update)
 check.onchange=()=>{find('pre').textContent=check.checked?code:'';find('pre').hidden=!check.checked}
 update()
 find('.dismiss').onclick=()=>dialog.close()
 dialog.onclose=()=>dialog.remove()
 Pixel.avatar(find('canvas'),'happy')
 dialog.showModal()
 form.onsubmit=async e=>{
  e.preventDefault()
  const kind=form.elements.kind.value,message=box.value.trim()
  if(!message&&(kind!=='review'||!rating)){
   status.textContent=kind==='review'?tr('Поставь оценку или напиши пару слов.','Choose a rating or write a message.'):tr('Добавь описание.','Add a description.')
   box.focus()
   return
  }
  const attach=kind==='bug'&&check.checked
  if(!form.elements.consent.checked)return
  const payload={kind,rating,message,course,level,language:profile.en?'en':'ru',attach,code:attach?code:null,consent:'2026-12-23'}
  const signature=JSON.stringify(payload)
  form.inert=true
  status.textContent=tr('Отправляем…','Sending…')
  try{
   if(signature!==previous){nonce=crypto.randomUUID();previous=signature}
   const res=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({...payload,id:nonce}),signal:AbortSignal.timeout(15000)})
   if(res.status===429){status.textContent=tr('Слишком много сообщений. Попробуй через 5 минут.','Too many messages. Try again in 5 minutes.');return}
   if(res.status!==204)throw Error()
   Pixel.avatar(find('canvas'),'joy')
   form.replaceChildren(status,find('.send'))
   status.textContent=tr('Спасибо! Письмо получено.','Thanks! Your message has arrived.')
   const done=find('.send')
   done.type='button'
   done.textContent=tr('Закрыть','Close')
   done.onclick=()=>dialog.close()
  }catch{
   status.textContent=tr('Не удалось подтвердить отправку. Попробуй ещё раз.','Could not confirm delivery. Try again.')
  }finally{form.inert=false}
 }
}
