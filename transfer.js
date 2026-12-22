// File transfer is local. Show a preview and require confirmation before merging.
function addTransfer(root,db,add,refresh){
 const panel=add('details','',root)
 panel.id='transfer'
 add('summary',tr('Перенести прогресс','Transfer progress'),panel)
 add('p',tr('Файл содержит твой никнейм, прогресс и код из редактора. Загружай его только на своём устройстве. Существующие черновики и награды сохранятся.','The file contains your nickname, progress and code drafts. Use it only on your own devices. Existing drafts and awards are kept.'),panel)
 const download=add('button',tr('Сохранить JSON','Save JSON'),panel)
 download.onclick=()=>{
  const link=document.createElement('a')
  link.download='ZileSharp-progress.json'
  const url=URL.createObjectURL(new Blob([db.backup()],{type:'application/json'}))
  link.href=url;link.click()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 const choose=add('button',tr('Открыть файл','Open file'),panel)
 const file=add('input','',panel)
 file.type='file';file.accept='.json,application/json';file.hidden=true
 const message=add('p','',panel)
 message.setAttribute('role','status')
 const apply=add('button',tr('Объединить прогресс','Merge progress'),panel)
 apply.hidden=true
 choose.onclick=()=>{file.value='';file.click()}
 file.onchange=async()=>{
  const item=file.files[0]
  if(!item)return
  apply.hidden=true
  choose.disabled=true
  try{
   if(item.size>2000000)throw new Error('size')
   const next=db.preview(await item.text())
   message.textContent=tr('Новых уровней: ','Additional levels: ')+next.lessons+tr('. Новых черновиков: ','. Additional drafts: ')+next.drafts+'.'
   apply.hidden=false
   apply.onclick=()=>{
    if(next.apply())refresh()
    else message.textContent=tr('Не удалось сохранить данные. Проверь доступ к хранилищу браузера.','Could not save. Check browser storage access.')
   }
  }catch{
   message.textContent=tr('Не удалось прочитать сохранение. Выбери JSON, скачанный из профиля ZileSharp.','Could not read the backup. Select a JSON file exported from your ZileSharp profile.')
  }finally{choose.disabled=false}
 }
}
