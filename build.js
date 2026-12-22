// Static release. Run node build.js [https://example.org] from the repository root.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const crypto=require('node:crypto')
const assert=require('node:assert/strict')
const advanced=require('./advanced')
const catalog={types:require('./types'),linq:require('./levels'),signals:require('./signals'),...advanced}
const lessons=require('./lessons')
const metadata={
 types:['Алхимия типов C#','Научись объявлять переменные, выбирать числовые типы, работать со строками, массивами и nullable в C#.'],
 linq:['LINQ Quest','Практикуй LINQ в C# на игровых данных. Изучи Where, Select, сортировку, GroupBy, Join и агрегаты в синтаксисе Method и Query.'],
 signals:['Башня сигналов','Научись работать с делегатами и событиями C#. Подключай Action, Func и Predicate, пиши лямбды и управляй подписками.'],
 reflection:['Рефлексия и атрибуты C#','Исследуй типы с помощью System.Reflection. Читай и изменяй свойства, вызывай методы и создавай собственные атрибуты.'],
 async:['Многопоточность и асинхронность C#','Изучи async и await, Task.WhenAll, потоки, блокировки и отмену задач на примере железной дороги.']
}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function build(origin='',write=true){
 if(origin){
  const url=new URL(origin)
  assert(url.protocol==='https:'&&url.pathname==='/'&&!url.search&&!url.hash&&!url.username&&!url.password,'Use a bare HTTPS site origin')
  origin=url.origin
 }
 const root=__dirname,dist=path.join(root,'dist')
 const read=file=>fs.readFileSync(path.join(root,file),'utf8').replace(/\r\n/g,'\n')
 const template=read('index.html')
 const files=new Map()
 const add=(name,body)=>files.set(name,body)
 const scripts=[...template.matchAll(/<script src="([\w-]+\.js)"><\/script>/g)].map(m=>m[1])
 assert(scripts.length>0&&scripts.at(-1)==='app.js')
 const js=scripts.map(name=>'// '+name+'\n'+read(name)).join('\n;\n')
 new vm.Script(js)
 const css=read('style.css')
 const stamp=crypto.createHash('sha256').update(js).update(css).digest('hex').slice(0,12)
 add('zilesharp.js',js)
 add('style.css',css)
 add('favicon.svg',read('favicon.svg'))
 const verification='yandex_ec7433dde268d8e1.html'
 if(origin==='https://zilesharp.ru')add(verification,read(verification))
 const ids=Object.keys(catalog)
 const routes=['home',...ids]
 const href=id=>id==='home'?'/':'/'+id+'/'
 for(const id of routes){
  const home=id==='home',prefix=home?'':'../'
  const heading=home?'ZileSharp — изучай C# играя':metadata[id][0]
  const description=home?'Бесплатные интерактивные курсы C# с Феликсом. Пиши код в браузере, проходи игровые задания и получай подсказки на русском и английском языках.':metadata[id][1]
  const summary=home?ids.map(k=>'<h2><a href="'+k+'/">'+escape(metadata[k][0])+'</a></h2><p>'+escape(metadata[k][1])+'</p>').join('\n'):
   catalog[id].chapters.map(([chapter],i)=>{
    const rows=catalog[id].quests.filter(q=>q.chapter===i).map(q=>{
     const lesson=id==='linq'?lessons[q.topic]:q
     return '<li><b>'+escape(q.title[0])+'</b> — '+escape(lesson.brief[0])+'</li>'
    }).join('\n')
    return '<h2>'+escape(chapter)+'</h2><ul>'+rows+'</ul>'
   }).join('\n')
  const fallback='<main id="prelude"><h1>'+escape(heading)+'</h1><p>'+escape(description)+'</p><noscript>Для запуска игр включи JavaScript.</noscript>'+summary+'</main>'
  const meta=['<title>'+escape(home?heading:heading+' | ZileSharp')+'</title>',
   '<meta name="description" content="'+escape(description)+'">',
   '<meta property="og:type" content="website">',
   '<meta property="og:title" content="'+escape(heading)+'">',
   '<meta property="og:description" content="'+escape(description)+'">',
   '<meta property="og:site_name" content="ZileSharp">']
  if(origin)meta.push('<link rel="canonical" href="'+origin+href(id)+'">','<meta property="og:url" content="'+origin+href(id)+'">')
  const page=template.replace('<html lang="ru">','<html lang="ru" data-entry="'+id+'">')
   .replace(/<title>.*?<\/title>\n<meta name="description".*?>/,()=>meta.join('\n'))
   .replace('href="style.css"','href="'+prefix+'style.css?v='+stamp+'"')
   .replace('href="favicon.svg"','href="'+prefix+'favicon.svg"')
   .replace('href="#home"','href="'+(prefix||'./')+'"')
   .replace('<main id="home"',()=>fallback+'\n<main id="home"')
   .replace(/(?:<script src="[\w-]+\.js"><\/script>\s*)+/g,'<script src="'+prefix+'zilesharp.js?v='+stamp+'"></script>')
  assert.equal(page.match(/<script /g).length,1)
  add(href(id).slice(1)+'index.html',page)
 }
 add('robots.txt','User-agent: *\nAllow: /\n'+(origin?'Sitemap: '+origin+'/sitemap.xml\n':''))
 if(origin)add('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+routes.map(k=>'  <url><loc>'+origin+href(k)+'</loc></url>').join('\n')+'\n</urlset>\n')
 add('404.html','<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>404 | ZileSharp</title><link rel="stylesheet" href="/style.css"><main id="prelude"><h1>404</h1><p>Феликс не нашёл эту страницу.</p><a href="/">Вернуться к курсам</a></main></html>')
 if(!write)return files
 // Stop instead of packaging an unrelated file in an existing output directory.
 fs.mkdirSync(dist,{recursive:true})
 assert(!fs.lstatSync(dist).isSymbolicLink())
 for(const name of fs.readdirSync(dist,{recursive:true})){
  const stat=fs.lstatSync(path.join(dist,name)),rel=name.replaceAll('\\','/')
  assert(!stat.isSymbolicLink()&&(stat.isDirectory()?ids.includes(rel):files.has(rel)||rel==='sitemap.xml'||rel===verification),'Unexpected dist entry: '+name)
 }
 for(const name of ['sitemap.xml',verification]){
  if(!files.has(name)&&fs.existsSync(path.join(dist,name)))fs.unlinkSync(path.join(dist,name))
 }
 for(const [name,body] of files){
  const target=path.join(dist,name)
  fs.mkdirSync(path.dirname(target),{recursive:true})
  fs.writeFileSync(target,body)
 }
 console.log('ZileSharp '+stamp+' | '+files.size+' files | '+(origin||'domain-neutral build'))
 return files
}
if(require.main===module)build(process.argv[2])
module.exports=build
