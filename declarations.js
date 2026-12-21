// Restricted literal parser for the workshop. No dynamic evaluation.
const Declarations=(()=>{
 const limits={
  byte:[0n,255n],sbyte:[-128n,127n],short:[-32768n,32767n],ushort:[0n,65535n],
  int:[-2147483648n,2147483647n],uint:[0n,4294967295n],
  long:[-9223372036854775808n,9223372036854775807n],ulong:[0n,18446744073709551615n]
 }
 const known=new Set([...Object.keys(limits),'char','string','bool','double','float','decimal','var','int?','int[]'])
 const fits=(n,type)=>limits[type]&&limits[type][0]<=n&&n<=limits[type][1]
 const fail=(ru,en)=>{throw Object.assign(new Error(ru),{en})}
 function integral(text){
  const m=/^(-?)([0-9](?:_?[0-9])*)(u|l|ul|lu)?$/i.exec(text)
  if(!m)fail('Нужен целочисленный литерал. Проверь разделители и суффикс.','Use an integer literal. Check digit separators and suffix.')
  const n=BigInt(m[1]+m[2].replaceAll('_',''))
  const suffix=(m[3]||'').toUpperCase()
  const candidates=suffix==='U'?['uint','ulong']:suffix==='L'?['long','ulong']:suffix?['ulong']:['int','uint','long','ulong']
  const inferred=candidates.find(t=>fits(n,t))
  if(!inferred||m[1]&&suffix.includes('U'))fail('Число выходит за допустимые границы литерала.','The integer literal is outside the supported range.')
  return {inferred,n}
 }
 function parse(source){
  const code=source.trim()
  if(!code.endsWith(';'))fail('Заверши объявление точкой с запятой.','End the declaration with a semicolon.')
  const decl=/^([A-Za-z]+(?:\s*\?|\s*\[\s*\])?)\s+([A-Za-z_]\w*)\s*=\s*([^=][\s\S]*?)\s*;$/.exec(code)
  if(!decl)fail('Напиши одно объявление. Укажи тип, имя, знак = и начальное значение.','Write one declaration with the type, name, = and an initial value.')
  const type=decl[1].replace(/\s/g,''),name=decl[2],raw=decl[3].trim()
  if(!known.has(type))fail('Не узнаю тип '+type+'. Проверь ключевое слово и регистр.','Unknown type '+type+'. Check spelling and case.')
  let inferred,value
  if(/^"(?:[^"\\\r\n]|\\["\\nt])*"$/.test(raw)){
   inferred='string';value=JSON.parse(raw)
  }else if(/^'(?:[^'\\\r\n]|\\['\\nt])'$/.test(raw)){
   inferred='char';value=raw.slice(1,-1)
  }else if(/^'.*'$/.test(raw)){
   fail('В char помещается только одна кодовая единица. Для текста используй двойные кавычки.','A char holds one code unit. Text uses double quotes.')
  }else if(['true','false'].includes(raw)){
   inferred='bool';value=raw
  }else if(raw==='null'){
   if(type==='var')fail('Из null нельзя вывести тип переменной.','Cannot infer a type from null.')
   inferred='null';value=null
  }else if(raw.includes('{')){
   const array=/^(new\s+int\s*\[\s*\]\s*|new\s*\[\s*\]\s*)?\{([^{}]*)\}$/.exec(raw)
   if(!array||(!array[1]&&type==='var'))fail('Проверь объявление массива и фигурные скобки.','Check the array declaration and braces.')
   const body=array[2].trim().replace(/,$/,'')
   const parts=body?body.split(','):[]
   const values=parts.map(part=>{
    const token=integral(part.trim())
    if(token.inferred!=='int')fail('Здесь в массиве нужны значения int.','Array items must be int values here.')
    return token.n.toString()
   })
   value=values.join(', ');inferred='int[]'
  }else if(/^-?\d(?:_?\d)*(?:\.\d(?:_?\d)*)?[fmd]?$/i.test(raw)&&(/[fmd]$/i.test(raw)||raw.includes('.'))){
   const suffix=raw.slice(-1).toLowerCase()
   inferred=suffix==='m'?'decimal':suffix==='f'?'float':'double'
   const number=raw.replace(/[fmd]$/i,'').replaceAll('_','')
   const [whole,fraction='']=number.split('.')
   const decimals=fraction.replace(/0+$/,'')
   value=BigInt(whole).toString()+(decimals?'.'+decimals:'')
   if(whole.startsWith('-')&&value[0]!=='-'&&decimals)value='-'+value
   if(inferred==='decimal'&&(decimals.length>28||BigInt(value.replace(/[.-]/g,''))>79228162514264337593543950335n)){
    fail('Значение слишком велико или слишком точное для этой задачи.','Value or precision exceeds this exercise’s decimal range.')
   }
  }else if(/^-?\d/.test(raw)){
   if(raw.includes(','))fail('В числовом литерале C# дробная часть отделяется точкой.','Use a decimal point in a C# literal.')
   const parsed=integral(raw)
   inferred=parsed.inferred;value=parsed.n.toString()
   if(Object.hasOwn(limits,type)){
    if(!fits(parsed.n,type))fail('Для '+type+' допустимы значения от '+limits[type][0]+' до '+limits[type][1]+'.',
     type+' values range from '+limits[type][0]+' to '+limits[type][1]+'.')
    if(inferred==='int'||inferred==='uint'&&['long','ulong'].includes(type)||inferred==='long'&&type==='ulong')inferred=type
   }else if(['float','double','decimal','int?'].includes(type))inferred=type
  }else{
   fail('Здесь нужно записать значение одним литералом. Для текста проверь кавычки.','Use a single literal here. Check quotation marks for text.')
  }
  if(inferred==='float'&&type==='double')inferred='double'
  if(type!=='var'&&inferred!==type&&!(inferred==='null'&&['int?','string','int[]'].includes(type))){
   fail('Справа значение типа '+inferred+'. Проверь, можно ли присвоить его '+type+'.',
    'The value on the right is '+inferred+'. Check its conversion to '+type+'.')
  }
  return {type,name,inferred,value}
 }
 function evaluate(q,source){
  try{
   const target=parse(q.solution),result=parse(source)
   let problem
   if(result.name!==target.name)problem=['Прибор ждёт переменную '+target.name+'. Проверь написание имени.',
    'The device expects the name '+target.name+'. Check spelling and case.']
   else if(result.type!==target.type)problem=['Объявлен тип '+result.type+'. Вспомни, какое объявление требует прибор.',
    'You declared '+result.type+'. Check the type requested by the device.']
   else if(result.inferred!==target.inferred)problem=['Компилятор выведет '+result.inferred+'. Проверь литерал и его суффикс.',
    'This infers '+result.inferred+'. Check the literal and its suffix.']
   else if(result.value!==target.value)problem=['Имя и тип верны. Проверь значение и его порядок записи.',
    'The name and type are right. Check the value and its order.']
   return {status:problem?'mismatch':'ok',problem,result}
  }catch(e){return {status:'syntax',problem:[e.message,e.en||e.message]}}
 }
 return {parse,evaluate}
})()
if(typeof module!=='undefined')module.exports=Declarations
