// Interpreter for a bounded set of LINQ-to-Objects expressions. No eval or executable input.
const Linq=(()=>{
 const commands={
  Where:'f',Select:'f',OrderBy:'f',OrderByDescending:'f',ThenBy:'f',ThenByDescending:'f',
  Reverse:'',GroupBy:'f',Join:'sffp',Count:'?',LongCount:'?',Min:'?',Max:'?',Sum:'?',Average:'?',
  Any:'?',All:'f',Contains:'v',Skip:'n',Take:'n',SkipWhile:'f',TakeWhile:'f',
  First:'?',FirstOrDefault:'?',Last:'?',LastOrDefault:'?',Single:'?',SingleOrDefault:'?',
  ElementAt:'n',ElementAtOrDefault:'n',Distinct:'',Union:'s',Intersect:'s',Except:'s',ToList:'',ToArray:'',AsEnumerable:''
 }
 function fail(ru,en){const e=new Error(ru);e.en=en;throw e}
 const checkBool=x=>{
  if(typeof x!=='boolean')fail('Условие должно вернуть bool.','The condition must return bool.')
  return x
 }
 const own=(a,k)=>a!=null&&Object.prototype.hasOwnProperty.call(a,k)
 function prop(a,k){
  if(k==='Length'&&typeof a==='string')return a.length
  if(!own(a,k)||Array.isArray(a)&&k!=='Key')fail('Нет свойства '+k+'. Проверь модель данных.','Unknown property '+k+'. Check the model.')
  return a[k]
 }
 function compare(x,op,y){
  if(typeof x!==typeof y&&x!==null&&y!==null)fail('Сравниваются разные типы.','Operands have different types.')
  if(op==='==')return x===y
  if(op==='!=')return x!==y
  if(typeof x!=='number')fail('Здесь нужны числа.','Numbers required here.')
  return {'>':x>y,'<':x<y,'>=':x>=y,'<=':x<=y}[op]
 }
 function execute(data,steps,trace){
  let a=data,ordering=[],numeric=false
  for(const [m,...args] of steps){
   if(!Array.isArray(a))fail('После скалярного результата цепочка закончена.','Cannot chain a sequence operator after a scalar.')
   const [f,g,h,p]=args
   const test=x=>checkBool(f(x))
   if(!/^(OrderBy|ThenBy)/.test(m))ordering=[]
   switch(m){
    case 'ToList':case 'ToArray':case 'AsEnumerable':break
    case 'Where':a=a.filter(test);break
    case 'Select':a=a.map(x=>f(x));numeric=f.numeric;break
    case 'OrderBy':case 'OrderByDescending':case 'ThenBy':case 'ThenByDescending':{
     if(m.startsWith('Order'))ordering=[]
     else if(!ordering.length)fail('Перед ThenBy нужен OrderBy.','Use OrderBy before ThenBy.')
     ordering.push([f,m.endsWith('Descending')?-1:1])
     a=a.slice().sort((x,y)=>{
      for(const [key,d] of ordering){
       const l=key(x),r=key(y)
       if(l!==r)return d*(l<r?-1:1)
      }
      return 0
     })
     break
    }
    case 'Reverse':a=a.slice().reverse();break
    case 'GroupBy':{
     const groups=new Map()
     for(const v of a){
      const k=f(v)
      if(!groups.has(k))groups.set(k,Object.assign([],{Key:k}))
      groups.get(k).push(v)
     }
     a=[...groups.values()];numeric=false;break
    }
    case 'Join':{
     const rows=[]
     for(const x of a)for(const y of f){
      if(g(x)===h(y))rows.push(p(x,y))
      if(rows.length>500)fail('Слишком много пар.','Too many pairs.')
     }
     a=rows;numeric=p.numeric;break
    }
    case 'Count':case 'LongCount':a=f?a.filter(test).length:a.length;break
    case 'Sum':case 'Average':case 'Min':case 'Max':{
     const values=f?a.map(x=>f(x)):a
     if(!values.length&&m!=='Sum')fail('Пустая последовательность.','Empty sequence.')
     if(values.some(v=>typeof v!=='number'))fail('Выбери числовое свойство.','Select a numeric property.')
     const sum=values.reduce((s,n)=>s+n,0)
     a=m==='Sum'?sum:m==='Average'?sum/values.length:m==='Max'?Math.max(...values):Math.min(...values)
     break
    }
    case 'Any':a=f?a.some(test):a.length>0;break
    case 'All':a=a.every(test);break
    case 'Contains':a=a.includes(f);break
    case 'Skip':a=a.slice(f);break
    case 'Take':a=a.slice(0,f);break
    case 'SkipWhile':case 'TakeWhile':{
     const i=a.findIndex(v=>!test(v)),n=i<0?a.length:i
     a=m==='TakeWhile'?a.slice(0,n):a.slice(n);break
    }
    case 'Distinct':a=[...new Set(a)];break
    case 'Union':a=[...new Set([...a,...f])];break
    case 'Intersect':case 'Except':a=[...new Set(a.filter(x=>f.includes(x)===(m==='Intersect')))];break
    default:{
     const indexed=m.startsWith('ElementAt')
     const rows=!indexed&&f?a.filter(test):a
     if(m.startsWith('Single')&&rows.length>1)fail('Нашлось несколько элементов. Single требует не больше одного.','Multiple matches. Single expects at most one.')
     const idx=indexed?f:m.startsWith('Last')?rows.length-1:0
     if(idx<0||idx>=rows.length){
      if(!m.endsWith('OrDefault'))fail('Элемент не найден.','No such element.')
      a=numeric?0:null
     }else a=rows[idx]
    }
   }
   trace?.(m,a)
  }
  return a
 }
 function compile(input){
  if(!input.trim())fail('Напиши запрос к коллекции из блока данных.','Write a query using the data panel.')
  const ts=input.match(/"[^"\r\n]*"|\d+|[a-zA-Z_]\w*|=>|>=|<=|==|!=|&&|\|\||\S/g)||[]
  if(ts.length>240)fail('Слишком длинное выражение.','Expression too long.')
  let i=0
  const peek=()=>ts[i],pop=()=>ts[i++],take=t=>peek()===t&&(i++,true)
  const need=t=>{if(!take(t))fail('Ожидается '+t+' (позиция '+(i+1)+').','Expected '+t+' at token '+(i+1)+'.')}
  function name(){
   if(!/^[a-zA-Z_]\w*$/.test(peek()||''))fail('Ожидается имя переменной.','Expected a variable name.')
   return pop()
  }
  function literal(){
   const value=pop()||''
   if(/^\d+$/.test(value))return Number(value)
   if(/^".*"$/.test(value))return value.slice(1,-1)
   if(value==='true'||value==='false')return value==='true'
   if(value==='null')return null
   fail('Нужно число, строка в двойных кавычках или bool.','Expected a number, double-quoted string or bool.')
  }
  function expression(vars){
   function atom(){
    if(take('!')){const f=atom();return (...a)=>!checkBool(f(...a))}
    if(take('(')){const f=or();need(')');return f}
    const idx=vars.indexOf(peek())
    if(idx<0){const value=literal();return ()=>value}
    pop()
    if(!take('.'))return (...a)=>a[idx]
    const key=name()
    if(['Count','LongCount','Sum','Min','Max','Average','Any'].includes(key)&&take('(')){
     const selector=peek()===')'?null:lambda()
     need(')')
     ops.push(key)
     return (...a)=>execute(a[idx],[[key,selector]])
    }
    const length=peek()==='.'&&ts[i+1]==='Length'
    if(length)i+=2
    const f=(...a)=>length?prop(prop(a[idx],key),'Length'):prop(a[idx],key)
    f.numeric=length||['Level','Power','Mana','GuildId','Id'].includes(key)
    return f
   }
   function condition(){
    const left=atom()
    if(!['==','!=','>','>=','<','<='].includes(peek()))return left
    const op=pop(),right=atom()
    return (...a)=>compare(left(...a),op,right(...a))
   }
   function and(){
    const fs=[condition()]
    while(take('&&'))fs.push(condition())
    return fs.length===1?fs[0]:(...a)=>fs.every(f=>checkBool(f(...a)))
   }
   function or(){
    const fs=[and()]
    while(take('||'))fs.push(and())
    return fs.length===1?fs[0]:(...a)=>fs.some(f=>checkBool(f(...a)))
   }
   return or()
  }
  function lambda(pair=false){
   const paren=take('('),vars=[name()]
   if(pair){need(',');vars.push(name());if(vars[0]===vars[1])fail('Параметрам нужны разные имена.','Use distinct parameter names.')}
   if(paren)need(')')
   else if(pair)fail('Параметры пары запиши в скобках.','Use parentheses for the pair.')
   need('=>');return expression(vars)
  }
  const ops=[]
  function sequence(){
   const grouped=take('('),query=take('from')
   const v=query?name():null
   if(query)need('in')
   const source=name(),steps=[]
   function add(m,...args){steps.push([m,...args]);ops.push(m)}
   if(query){
    let join=null
    while(take('where'))add('Where',expression([v]))
    if(take('join')){
     const other=name();if(other===v)fail('Дай переменным разные имена.','Use distinct range variables.');need('in');const table=name();need('on')
     const outer=expression([v]);need('equals')
     join=[env=>prop(env,table),outer,expression([other]),other]
    }
    while(take('where'))add('Where',expression([v]))
    if(take('orderby')){
     let first=true
     do{
      const selector=expression([v]),desc=take('descending')
      if(!desc)take('ascending')
      add((first?'OrderBy':'ThenBy')+(desc?'Descending':''),selector);first=false
     }while(take(','))
    }
    if(!join&&take('group')){
     need(v);need('by');add('GroupBy',expression([v]))
     if(take('into')){const group=name();need('select');add('Select',expression([group]))}
    }else{
     need('select')
     if(join){const other=join.pop();add('Join',...join,expression([v,other]))}
     else add('Select',expression([v]))
    }
   }
   if(grouped)need(')')
   if(query&&!grouped&&peek()==='.')fail('Оберни запрос в скобки перед вызовом метода.','Parenthesize the query before a method call.')
   while(take('.')){
    const m=name()
    if(!own(commands,m))fail('Неизвестный метод '+m+'.','Unsupported method '+m+'.')
    need('(')
    const args=[]
    for(const kind of commands[m]){
     if(kind==='?'&&peek()===')')break
     if(args.length)need(',')
     if(kind==='s')args.push(sequence())
     else if(kind==='n'||kind==='v'){
      const value=literal()
      if(kind==='n'&&(!Number.isInteger(value)||value>2147483647))fail('Нужен целый индекс или размер.','Expected an integer index or size.')
      args.push(value)
     }else args.push(lambda(kind==='p'))
    }
    need(')');add(m,...args)
   }
   return (env,trace)=>{
    const data=prop(env,source)
    if(!Array.isArray(data))fail('Нужна коллекция.','Expected a collection.')
    trace?.(source,data)
    return execute(data,steps.map(([m,...args])=>{
     if(commands[m].startsWith('s'))args[0]=args[0](env)
     return [m,...args]
    }),trace)
   }
  }
  const run=sequence()
  take(';')
  if(peek())fail('Лишний фрагмент: '+peek(),'Unexpected token: '+peek())
  return Object.assign(run,{ops})
 }
 return {compile,commands}
})()
if(typeof module!=='undefined')module.exports=Linq
