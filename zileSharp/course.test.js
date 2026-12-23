const assert=require('node:assert/strict')
const P=require('./progress'),T=require('./types'),D=require('./declarations')
const L=require('./levels'),G=require('./grade'),Q=require('./query'),F=require('./mentor')
const cache=new Map()
const store={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)}
store.setItem(P.legacyKey,JSON.stringify({done:[true,false,true],index:20,draft:{'1-0':'heroes'}}))
const lengths={linq:L.quests.length,types:T.quests.length}
const db=P.connect(lengths,store)
assert.equal(db.profile.linq.index,1)
assert.equal(db.profile.linq.draft['1-0'],'heroes')
assert.equal(P.open(db.profile.linq,3),false)
assert.equal(P.complete(db.profile.linq,42),false)
assert.equal(P.open(db.profile.linq,42),false)
for(const [id,n] of Object.entries(lengths)){
 const state=db.profile[id]
 for(let j=0;j<n;j++){
  assert.ok(P.open(state,j))
  assert.equal(P.complete(state,j,100),j===n-1)
 }
 assert.equal(P.complete(state,n-1,200),false)
 assert.ok(db.save())
 assert.equal(P.connect(lengths,store).profile[id].finished,100)
}
for(const q of T.quests)assert.equal(D.evaluate(q,q.solution).status,'ok')
for(const [i,s] of [[4,'byte light = 256;'],[11,'float dose = 1.5;'],[2,"string potion = 'Moon Dew';"],[17,'var total = 42.5;'],[0,'int count = 12;'],[0,'int drops = 13;']])assert.notEqual(D.evaluate(T.quests[i],s).status,'ok')
const r=G(0,'heroes.Where(h=>h.Class=="Mage")',L,Q)
const help=F.response(L.quests[0],0,L.data(0),r,false,false)
assert.match(help.text,/маг/)
assert.deepEqual(help.extra,[1,4])
assert.equal(G(2,'heroes.Select(h=>h.Name).Take(8)',L,Q).status,'other')
console.log('Progress, awards, feedback and 18 declarations passed')

// A trace is for the outer query. It must not be polluted by the join source or hidden fixtures.
for(const [i,q] of L.quests.entries()){
 const r=G(i,q.solution,L,Q)
 assert.equal(r.status,'ok')
 assert.deepEqual(r.trace.at(-1).value,r.result)
 assert.equal(r.trace[0].method,'heroes')
 assert.deepEqual(r.trace[0].value,L.data(i).heroes)
}
assert.deepEqual(G(4,L.quests[4].solution,L,Q).trace.map(t=>t.method),['heroes','Where','Select'])
assert.deepEqual(G(14,L.quests[14].solution,L,Q).trace.map(t=>t.method),['heroes','Join'])
const hidden=G(2,'heroes.Select(h=>h.Name).Take(8)',L,Q)
assert.deepEqual(hidden.failure.trace.at(-1).value,hidden.failure.actual)
assert.throws(()=>D.parse('int? bad = 4294967296;'))
assert.throws(()=>D.parse('var bad = new[] {};'))
assert.equal(D.parse("char line = '\\n';").value,'\n')
for(const [i,code,word] of [[0,'int drops = 10;',/меньше/],[2,'string potion = "moon dew";',/заглавные/],[15,'int? reading = 0;',/отсутствие/],[16,'int[] recipe = {2,3,5};',/\[1\]/]]){
 const report=D.evaluate(T.quests[i],code)
 assert.equal(report.status,'mismatch')
 assert.match(report.problem[0],word)
}
console.log('All 43 traces, alternate roster and workshop diagnostics passed')

// Separate browser tabs may finish different courses before either gets a storage event.
const isolated=new Map()
const memory={getItem:k=>isolated.get(k),setItem:(k,v)=>isolated.set(k,v)}
const sizes={...lengths,signals:15}
const tabA=P.connect(sizes,memory),tabB=P.connect(sizes,memory)
tabA.profile.types.draft['0-0']='int drops = 12;'
P.complete(tabA.profile.types,0)
tabA.profile.last='types'
assert.ok(tabA.save())
tabB.profile.signals.draft['0-0']='Action bell = Ring;'
tabB.profile.last='signals'
P.complete(tabB.profile.signals,0)
assert.ok(tabB.save())
tabA.sync()
assert.equal(tabA.profile.last,'signals')
assert.equal(P.frontier(tabA.profile.signals),1)
assert.equal(P.frontier(tabA.profile.types),1)
assert.equal(tabA.profile.types.draft['0-0'],'int drops = 12;')
assert.equal(tabA.profile.signals.draft['0-0'],'Action bell = Ring;')
assert.equal(P.restore({last:'missing'},null,sizes).last,null)
assert.equal(P.connect(sizes,{getItem(){throw Error()},setItem(){throw Error()}}).save(),false)
for(const [type,[min,max]] of Object.entries(D.limits)){
 for(const value of [min,max])assert.equal(D.parse(type+' sample = '+value+';').value,String(value))
 for(const value of [min-1n,max+1n])assert.throws(()=>D.parse(type+' sample = '+value+';'))
}
assert.throws(()=>D.parse('float huge = '+'9'.repeat(60)+'F;'))
console.log('Concurrent saves, denied storage and integer boundaries passed')

{
 const memory=new Map()
 const dest=P.connect({types:3},{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)})
 const src=P.connect({types:3},{getItem:()=>null})
 const local=dest.profile.types
 dest.profile.name='Felix'
 local.draft['0-0']='local'
 dest.save()
 Object.assign(src.profile.types,{index:2,done:[true,false,true],draft:{'0-0':'old','1-0':'new','2-0':'locked'}})
 const preview=dest.preview(src.backup())
 assert.deepEqual([preview.lessons,preview.drafts],[1,1])
 assert.equal(P.frontier(local),0)
 assert.ok(preview.apply())
 assert.equal(P.frontier(local),1)
 assert.equal(local.index,1)
 assert.deepEqual(local.draft,{'0-0':'local','1-0':'new'})
 assert.equal(dest.profile.name,'Felix')
 assert.equal(dest.preview(src.backup()).lessons,0)
 src.profile.types.done.fill(true)
 src.profile.types.finished=123
 assert.ok(dest.preview(src.backup()).apply())
 assert.equal(local.finished,123)
 assert.equal(P.frontier(local),3)
 for(const bad of ['{','{}','x'.repeat(2000001),src.backup().replace('true,true,true','1,true,true')])assert.throws(()=>dest.preview(bad))
 const denied=P.connect({types:3},{getItem:()=>null,setItem(){throw Error('quota')}})
 const before=denied.backup()
 assert.equal(denied.preview(src.backup()).apply(),false)
 assert.equal(denied.backup(),before)
 console.log('Portable profiles, gaps, draft conflicts and rollback passed')
}
