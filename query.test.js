const assert=require('node:assert/strict')
const {compile}=require('./query')
const {quests,data}=require('./levels')
const lessons=require('./lessons')
const alternatives=[
 'from h in heroes where h.Class == "Warrior" select h',
 'from h in heroes where h.Level > 6 && h.Class == "Mage" select h',
 'from x in heroes select x.Name',
 'from h in heroes select h.Power',
 'from h in heroes where h.Level > 9 select h.Name',
 'from h in heroes where h.Mana < 40 where h.Class == "Mage" select h.Name',
 'from h in heroes where h.Class == "Warrior" || h.Class == "Archer" select h.Power',
 'from h in heroes orderby h.Level ascending select h',
 'from h in heroes orderby h.Power descending select h.Name',
 'from h in heroes orderby h.Level descending,h.Name select h',
 'from h in heroes orderby h.Class,h.Power descending select h',
 '(from h in heroes select h).Reverse()',
 'from h in heroes group h by h.Class',
 'from h in heroes group h by h.Level into g select g.Count()',
 'from h in heroes join g in guilds on h.GuildId equals g.Id select g.Name',
 'from h in heroes where h.Level>=10 join g in guilds on h.GuildId equals g.Id select h.Name',
 '(from h in heroes where h.Class=="Archer" select h).Count()',
 '(from h in heroes select h).LongCount()',
 '(from h in heroes select h.Mana).Min()',
 '(from h in heroes where h.Class=="Warrior" select h.Power).Max()',
 '(from h in heroes select h.Power).Sum()',
 '(from h in heroes select h.Level).Average()',
 '(from h in heroes where h.Class=="Mage" && h.Mana>=70 select h).Any()',
 '(from h in heroes select h.Level).All(x=>x>=8)',
 '(from h in heroes select h.Name).Contains("Mira")',
 '(from h in heroes select h).Skip(2)',
 '(from h in heroes orderby h.Level descending select h).Take(2)',
 '(from h in heroes select h).Skip(2).Take(3)',
 '(from h in heroes select h).SkipWhile(h=>h.Level<10)',
 '(from h in heroes select h).TakeWhile(h=>h.Mana>=30)',
 '(from h in heroes where h.Class=="Archer" select h).First()',
 '(from h in heroes where h.Level>=18 select h).FirstOrDefault()',
 '(from h in heroes where h.Class=="Mage" select h).Last()',
 '(from h in heroes where h.Mana>85 select h).LastOrDefault()',
 '(from h in heroes where h.Name=="Mira" select h).Single()',
 '(from h in heroes where h.Name=="Orin" select h).SingleOrDefault()',
 '(from h in heroes select h).ElementAt(3)',
 '(from h in heroes select h).ElementAtOrDefault(7)',
 '(from h in heroes select h.Class).Distinct()',
 '(from h in heroes select h.Name).Union(reserve)',
 '(from h in heroes select h.Name).Intersect(reserve)',
 '(from h in heroes select h.Name).Except(reserve)',
 '(from h in heroes where h.Level >= 8 orderby h.Power descending,h.Name select h.Name).Take(3)'
]
assert.equal(quests.length,alternatives.length)
const cases=[]
quests.forEach((q,i)=>{
 const f=compile(q.solution),alt=compile(alternatives[i])
 for(const field of [q.title,q.story,q.tip,lessons[q.topic].brief,lessons[q.topic].detail])assert.ok(field.length===2&&field.every(Boolean))
 for(let seed=0;seed<=16;seed++){
  const env=data(i,seed)
  const expected=f(env)
  assert.deepEqual(alt(env),expected,q.title[0]+' '+seed)
  cases.push({i,env,expected})
 }
})
for(const s of ['heroes.Select(h => h.)','from x in heroes where x.Level > 0','heroes.Where(h => h.Name = "Art")','from h in heroes select x.Name','heroes.Delete()','heroes.ThenBy(x=>x.Level)','heroes.SingleOrDefault()','heroes.Where(x=>x.Level)','heroes.ElementAt(10)','heroes.Select(x=>x.NotFound)'])assert.throws(()=>compile(s)(data(0)))
assert.equal(compile('heroes.All(h=>h.Level>1)')({heroes:[]}),true)
assert.equal(compile('heroes.Select(h=>h.Level).ElementAtOrDefault(10)')(data(0)),0)
console.log(cases.length,'pairs passed plus negative and boundary checks')
module.exports={cases,alternatives}
const grade=require('./grade')
function status(i,s){return grade(i,s,require('./levels'),require('./query')).status}
quests.forEach((q,i)=>{
 for(const input of [q.solution,alternatives[i]])assert.equal(status(i,input),'ok',q.title[0]+' '+input)
})
assert.equal(status(0,'heroes.Where(h=>h.Name=="Vera")'),'other')
assert.equal(status(17,'heroes.Count()'),'required')
assert.equal(status(1,'heroes.Where(h=>h.Class=="Mage")'),'mismatch')
console.log('86 answers accepted, 3 incorrect solutions rejected')

quests.forEach((q,i)=>{
 const [ru,en]=[false,true].map(lang=>lessons.queryHint(i,q,lang))
 assert.match(ru,/[а-я]/i)
 assert.doesNotMatch(en,/[а-я]/i)
 const [m,query]=lessons.lessonExamples(i,lessons[q.topic])
 assert.match(query,/^\(?from /)
 assert.ok(m&&!m.includes('from '))
})
assert.match(lessons.queryHint(13,quests[13],false),/into g.*g\.Count\(\)/)
assert.match(lessons.queryHint(14,quests[14],true),/equals/)
