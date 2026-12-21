// Generate a .NET cross-check from repository fixtures only. No UI or external input.
const signals=require('./signals'),D=require('./dispatch')
const types=require('./types'),declarations=require('./declarations')
function signalCode(q,i){
 const report=D.evaluate(q,q.solution)
 const {calls,samples}=report.result
 let src=q.context.replace('$',q.solution)
 const start=src.search(/class (Tower|Port) /)
 let definitions=''
 if(start>=0){definitions=src.slice(start);src=src.slice(0,start)}
 // Replace the illustrative method bodies with a recording implementation.
 for(const name of ['Ring','Flash','Sound','Light','Log']){
  const zero=name==='Ring'||name==='Flash'
  const signature='void '+name+'('+(zero?'':'int n')+')'
  const prefix=signature+' { /*'
  if(src.includes(prefix)){
   const tail=src.indexOf('*/ }',src.indexOf(prefix))
   src=src.slice(0,src.indexOf(prefix))+signature+' { seen.Add("'+name+'(" + '+(zero?'""':'n')+' + ")"); }'+src.slice(tail+4)
  }
 }
 if(q.kind==='raise')src+='var t = new Tower(); t.Send(1); t.Pulse += n => seen.Add("Light(" + n + ")"); t.Pulse += n => seen.Add("Sound(" + n + ")"); t.Send('+q.power+');'
 if(samples.length){
  const name=q.kind==='gate'?'ready':q.kind==='offset'?'boost':'amplify'
  for(const sample of samples)src+='\nif ('+name+'('+sample.x+') != '+sample.y+') throw new Exception("Test '+i+'");'
  src+=q.kind==='gate'?'\nif (open) seen.Add("Light('+q.power+')");':'\nseen.Add("Light(" + output + ")");'
 }
 const expected=calls.map(c=>c.name+'('+(c.power??'')+')').join(',')
 return 'class SignalTest'+i+' { '+definitions+'\npublic static void Run(){ var seen=new List<string>();\n'+src+'\nif(string.Join(",",seen)!="'+expected+'")throw new Exception("Dispatch '+i+'");\n} }'
}
function typeCode(q){
 const {name,inferred,value}=declarations.parse(q.solution)
 if(value===null)return '{ '+q.solution+' if('+name+'.HasValue)throw new Exception("Expected null"); }'
 const check=inferred==='int[]'?'string.Join(", ",'+name+') != "'+value+'"':
  inferred==='string'||inferred==='char'?name+'.ToString() != '+JSON.stringify(value):
  inferred==='bool'?name+' != '+value:'(decimal)'+name+' != '+value+'m'
 return '{ '+q.solution+' if(typeof('+inferred+') != '+name+'.GetType() || '+check+')throw new Exception("'+name+'"); }'
}
exports.statements=[...types.quests.map(typeCode),...signals.quests.map((q,i)=>'SignalTest'+i+'.Run();')].join('\n')
exports.classes=signals.quests.map(signalCode).join('\n')
