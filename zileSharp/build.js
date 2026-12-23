// Static release. Run node build.js [https://example.org] from the repository root.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const crypto=require('node:crypto')
const assert=require('node:assert/strict')
const advanced=require('./advanced')
const catalog={types:require('./types'),linq:require('./levels'),signals:require('./signals'),...advanced}
const lessons=require('./lessons')
const {pages,guide,esc:escape}=require('./pages')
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
 for(const name of ['privacy.html','terms.html'])add(name,read(name))
 const verification=['yandex_ec7433dde268d8e1.html','google949475eaf2679a4f.html']
 if(origin==='https://zilesharp.ru')for(const name of verification)add(name,read(name))
 const ids=Object.keys(catalog)
 const routes=['home',...ids]
 const href=id=>id==='home'?'/':'/'+id+'/'
 for(const id of routes){
  const home=id==='home',prefix=home?'':'../'
  const heading=pages[id].name[0],description=pages[id].desc[0]
  const summary=home?ids.map(k=>'<h2><a href="'+k+'/">'+escape(pages[k].name[0])+'</a></h2><p>'+escape(pages[k].desc[0])+'</p>').join('\n'):''
  const fallback='<main id="prelude"><h1>'+escape(heading)+'</h1><p>'+escape(description)+'</p><noscript>Для запуска игр включи JavaScript.</noscript>'+summary+'</main>'
  const meta=['<title>'+escape(heading+' | ZileSharp')+'</title>',
   '<meta name="description" content="'+escape(description)+'">',
   '<meta property="og:type" content="website">',
   '<meta property="og:title" content="'+escape(heading)+'">',
   '<meta property="og:description" content="'+escape(description)+'">',
   '<meta property="og:site_name" content="ZileSharp">']
  if(origin)meta.push('<link rel="canonical" href="'+origin+href(id)+'">','<meta property="og:url" content="'+origin+href(id)+'">')
  const schema={'@context':'https://schema.org','@type':home?'WebSite':'Course',name:home?'ZileSharp':heading,
   description,inLanguage:['ru','en'],isAccessibleForFree:true}
  if(origin)schema.url=origin+href(id)
  if(!home){
   schema.provider={'@type':'Organization',name:'ZileSharp'}
   if(origin)schema.provider.url=origin+'/'
   schema.teaches=catalog[id].chapters.map(c=>c[0])
  }
  meta.push('<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>')
  const page=template.replace('<html lang="ru">','<html lang="ru" data-entry="'+id+'">')
   .replace(/<title>.*?<\/title>\n<meta name="description".*?>/,()=>meta.join('\n'))
   .replace('<section id="courseGuide" hidden></section>',()=>home?'<section id="courseGuide" hidden></section>':'<section id="courseGuide" data-course="'+id+'">'+guide(id,catalog,lessons)+'</section>')
   .replace('href="style.css"','href="'+prefix+'style.css?v='+stamp+'"')
   .replace('href="favicon.svg"','href="'+prefix+'favicon.svg"')
   .replace('href="#home"','href="'+(prefix||'./')+'"')
   .replaceAll('href="privacy.html"','href="'+prefix+'privacy.html"')
   .replaceAll('href="terms.html"','href="'+prefix+'terms.html"')
   .replace('<main id="home"',()=>fallback+'\n<main id="home"')
   .replace(/(?:<script src="[\w-]+\.js"><\/script>\s*)+/g,'<script src="'+prefix+'zilesharp.js?v='+stamp+'"></script>')
  assert.equal(page.match(/<script src=/g).length,1)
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
  assert(!stat.isSymbolicLink()&&(stat.isDirectory()?ids.includes(rel):files.has(rel)||rel==='sitemap.xml'||verification.includes(rel)),'Unexpected dist entry: '+name)
 }
 for(const name of ['sitemap.xml',...verification]){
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
