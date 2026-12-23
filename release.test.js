const assert=require('node:assert/strict')
const build=require('./build')
const routes={home:0,types:18,linq:43,signals:15,reflection:16,async:17}
for(const bad of ['http://example.org','https://example.org/project','https://example.org/?test','https://me@example.org'])assert.throws(()=>build(bad,false))
for(const domain of ['','https://example.org','https://zilesharp.ru']){
 const pages=build(domain,false)
 const origin=domain||'https://example.test'
 const titles=new Set(),descriptions=new Set()
 const production=domain==='https://zilesharp.ru'
 const verification='yandex_ec7433dde268d8e1.html'
 const google='google949475eaf2679a4f.html'
 assert.equal(pages.size,production?16:domain?14:13)
 for(const doc of ['privacy.html','terms.html']){
  assert.ok(pages.get(doc).includes('id="en"') && pages.get(doc).includes('id="ru"'))
  assert.doesNotMatch(pages.get(doc),/<script/)
 }
 assert.equal(pages.has(google),production)
 if(production)assert.equal(pages.get(google).trim(),'google-site-verification: '+google)
 assert.equal(pages.has(verification),production)
 if(production)assert.ok(pages.get(verification).includes('<body>Verification: ec7433dde268d8e1</body>'))
 assert.equal(pages.has('sitemap.xml'),!!domain)
 assert.equal(pages.get('robots.txt').includes('Sitemap:'),!!domain)
 for(const [id,count] of Object.entries(routes)){
  const route=id==='home'?'/':'/'+id+'/'
  const url=origin+route
  const html=pages.get(route.slice(1)+'index.html')
  const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
  assert.equal(new Set(ids).size,ids.length)
  assert.ok(html.includes('data-entry="'+id+'"'))
  assert.equal((html.match(/<li>/g)||[]).length,count,id)
  assert.equal((html.match(/<script src=/g)||[]).length,1)
  assert.equal((html.match(/<h1>/g)||[]).length,1)
  const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
  assert.equal(schema['@type'],id==='home'?'WebSite':'Course')
  if(domain)assert.equal(schema.url,url)
  assert.ok(html.includes('name="description" content="'+schema.description+'"'))
  descriptions.add(schema.description)
  if(count){
   assert.ok(html.includes('<section id="courseGuide" data-course="'+id+'">'))
   assert.ok(html.includes('<h1>'+schema.name+'</h1>'))
   assert.equal((html.match(/<a href="\.\.\/[a-z]+\//g)||[]).length,2)
   assert.ok(html.includes('<samp>'))
  }
  assert.match(html,/zilesharp\.js\?v=[0-9a-f]{12}/)
  assert.doesNotMatch(html,/ZileCode|localhost|127\.0\.0\.1/)
  titles.add(html.match(/<title>(.+?)<\/title>/)[1])
  assert.equal(html.includes('rel="canonical"'),!!domain)
  if(domain){
   assert.ok(pages.get('sitemap.xml').includes('<loc>'+url+'</loc>'))
   assert.ok(html.includes('rel="canonical" href="'+url+'"'))
  }
  for(const [,value] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
   const address=new URL(value,url)
   if(value==='mailto:oleg.shardin2017@yandex.ru')continue
   assert.equal(address.origin,origin)
   const file=address.pathname.slice(1)+(address.pathname.endsWith('/')?'index.html':'')
   assert.ok(pages.has(file),url+' links to missing '+file)
  }
 }
 assert.equal(titles.size,6)
 assert.equal(descriptions.size,6)
}
console.log('Release checks passed for all pages with and without a domain')
