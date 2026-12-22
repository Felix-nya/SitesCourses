// Optional cross-check of trusted test fixtures only. Never pass player input to the compiler.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const {cases,alternatives}=require('./query.test')
const {quests}=require('./levels')
const fixtures=require('./fixtures')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'linq-check-'))
const sdk=execFileSync('dotnet',['--list-sdks'],{encoding:'utf8'}).trim().split(/\r?\n/).pop().split(' [')[0]
const target='net'+sdk.split('.')[0]+'.0'
fs.writeFileSync(path.join(dir,'check.csproj'),'<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>'+target+'</TargetFramework><NuGetAudit>false</NuGetAudit></PropertyGroup></Project>')
const methods=quests.flatMap((q,i)=>[q.solution,alternatives[i]])
const lessons=require('./lessons')
const pairs=quests.map((q,i)=>lessons.lessonExamples(i,lessons[q.topic]))
const samples=Object.values(require('./pages').pages).filter(p=>p.code)
const examples=samples.flatMap(p=>p.other?[p,{...p,code:p.code.replace(/var sizes[^;]+;/,p.other)}]:[p])
const demoClasses=examples.map(({code,output},i)=>{
 const [body,types]=code.split('\n\nclass ')
 return `class Guide${i} {
 ${types?'class '+types:''}
 public static async System.Threading.Tasks.Task Run(){
  using var capture = new System.IO.StringWriter();
  var saved = Console.Out;
  Console.SetOut(capture);
  try { ${body} } finally { Console.SetOut(saved); }
  if(capture.ToString().Trim() != ${JSON.stringify(output)}) throw new Exception("Guide ${i}");
 }
 }`
})
const cs=`#pragma warning disable CS8321, CS0067, CS8632, CS0219, CS0162
using System;
using System.Linq;
using System.Collections.Generic;
using System.Text.Json;
using System.Threading.Tasks;
${examples.map((_,i)=>'await Guide'+i+'.Run();').join('\n')}
Console.WriteLine("All six guide examples matched the published output");
{
 var items=new[]{
  new {Id=12,Price=7,Title="Pear",ShopId=3},
  new {Id=5,Price=12,Title="Tea",ShopId=1},
  new {Id=1,Price=7,Title="Apple",ShopId=3}
 };
 var shops=new[]{new {Id=3,City="Rome"},new {Id=1,City="Berlin"}};
 int[] prices={7,12,7}, otherPrices={12,20};
 ${pairs.map(([m,q],i)=>'if(JsonSerializer.Serialize('+m+') != JsonSerializer.Serialize('+q+')) throw new Exception("Example '+(i+1)+'");').join('\n')}
 Console.WriteLine("43 Method/Query reference pairs matched");
}
var cases=JsonSerializer.Deserialize<Case[]>(System.IO.File.ReadAllText("data.json"));
var results=new List<object>();
foreach(var test in cases){
 IEnumerable<Hero> heroes=test.heroes;
 var guilds=test.guilds;
 var reserve=test.reserve;
 for(int k=0;k<2;k++){
  object result=(test.i*2+k) switch {
   ${methods.map((s,i)=>i+' => ('+s+'),').join('\n')}
   _=>null
  };
  results.Add(result);
 }
}
System.IO.File.WriteAllText("results.json",JsonSerializer.Serialize(results,new JsonSerializerOptions{DefaultIgnoreCondition=System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull}));
${fixtures.statements}
${fixtures.classes}
record Hero(string Name,string Class,int Level,int? Power,int? Mana,int? GuildId);
record Guild(int Id,string Name);
record Case(int i,Hero[] heroes,Guild[] guilds,string[] reserve);
#pragma warning disable CS1998
${demoClasses.join('\n')}`
fs.writeFileSync(path.join(dir,'Program.cs'),cs)
fs.writeFileSync(path.join(dir,'data.json'),JSON.stringify(cases.map(({i,env})=>({i,...env}))))
execFileSync('dotnet',['run','--project','check.csproj','--disable-build-servers','-p:UseSharedCompilation=false'],{cwd:dir,stdio:'inherit',env:{...process.env,DOTNET_CLI_USE_MSBUILD_SERVER:'0',DOTNET_CLI_HOME:dir,DOTNET_NOLOGO:'1',DOTNET_CLI_TELEMETRY_OPTOUT:'1'}})
const results=JSON.parse(fs.readFileSync(path.join(dir,'results.json')))
assert.equal(results.length,cases.length*2)
results.forEach((v,j)=>assert.deepEqual(v,JSON.parse(JSON.stringify(cases[Math.floor(j/2)].expected))))
console.log(results.length,'LINQ results, 18 declarations and 15 delegate/event fixtures matched .NET')
