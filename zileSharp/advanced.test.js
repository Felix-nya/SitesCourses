const assert=require('node:assert/strict')
const course=require('./advanced'),checker=require('./advanced-check')
const fixtures=[],all=Object.values(course).flatMap(c=>c.quests)
for(const [id,c] of Object.entries(course)){
 const model=c.model.replace(/^using .*;$/gm,'')
 for(const [i,q] of c.quests.entries()){
  assert.equal(q.context.split('$').length,2)
  for(const field of [q.title,q.story,q.tip,q.detail,q.brief,q.outcome]){
   assert.equal(field.length,2)
   assert.ok(field.every(Boolean))
   assert.doesNotMatch(field[1],/[а-яё]/i)
  }
  for(const other of all)if(q!==other)assert.notEqual(checker.evaluate(q,other.solution).status,'ok')
  for(const code of ['',q.solution+' unexpected();',q.solution.slice(0,-1),'<script>'])assert.notEqual(checker.evaluate(q,code).status,'ok',q.title[0])
  for(const form of checker.forms(q)){
   assert.equal(checker.evaluate(q,form).status,'ok')
   assert.equal(checker.evaluate(q,'// test\n'+form.replaceAll(' = ','=')).status,'ok')
   const code=q.context.replace('$',()=>form)
   const top=id==='reflection'&&q.context.includes('public class ')
   const name='Trial'+fixtures.length
   fixtures.push({name,source:'class '+name+' {\n'+model+'\n'+(top?code:'')+'\npublic static async Task Test(){\n'+(top?'':code)+'\nif (!('+q.check+')) throw new Exception("'+name+'");\n}\n}'})
  }
 }
}
console.log(all.length+' advanced missions and '+fixtures.length+' supported answer forms passed')
if(process.argv.includes('--dotnet')){
 const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
 const {execFileSync}=require('node:child_process')
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'zilesharp-'))
 const sdk=execFileSync('dotnet',['--list-sdks'],{encoding:'utf8'}).trim().split(/\r?\n/).pop().split('.')[0]
 fs.writeFileSync(path.join(dir,'verify.csproj'),'<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net'+sdk+'.0</TargetFramework><NuGetAudit>false</NuGetAudit></PropertyGroup></Project>')
 const cs=['#pragma warning disable CS1998, CS8632, CS8600, CS8602','using System; using System.Reflection; using System.Threading; using System.Threading.Tasks;',
  ...fixtures.map(f=>'await '+f.name+'.Test();'),...fixtures.map(f=>f.source)].join('\n')
 fs.writeFileSync(path.join(dir,'Program.cs'),cs)
 execFileSync('dotnet',['run','--project','verify.csproj','--disable-build-servers','-p:UseSharedCompilation=false'],{cwd:dir,timeout:60000,stdio:'inherit',env:{...process.env,DOTNET_CLI_HOME:dir,DOTNET_NOLOGO:'1',DOTNET_CLI_TELEMETRY_OPTOUT:'1'}})
 console.log('All advanced fixtures compiled and ran on .NET')
}

for(const [topic,input,evidence] of [
 ['Task.WhenAll','var loads = await Task.WhenAll(blue, red);','порядок аргументов'],
 ['Task.WhenAny','var first = await await Task.WhenAny(red,blue);','второго await'],
 ['await','int cargo = trip.Result;','заблокировать'],
 ['Start / Join','driver.Join(); driver.Start();','до запуска'],
 ['Interlocked','count++;','Два потока'],
 ['lock','lock(gate){sold++;}left--;','слишком рано'],
 ['OperationCanceledException','await Task.Delay(100);','вторым аргументом'],
 ['GetType','var actual = typeof(object);','parcel'],
 ['IsDefined','var hasSeal = type.IsDefined(typeof(SealAttribute), true);','базовые классы'],
 ['GetValue','var raw = prop.GetValue(type);','реликвии']
]){
 const report=checker.evaluate(all.find(q=>q.topic===topic),input)
 assert.ok(report.problem[0].includes(evidence),topic)
 assert.ok(report.problem[1])
}
console.log('10 targeted diagnoses passed')
