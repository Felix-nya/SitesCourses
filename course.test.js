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
