// Shared by the static HTML builder and the bilingual game.
const CoursePages=(()=>{
 const pages={
  home:{
   name:['Тренажёр C# онлайн — 109 задач в пяти играх','Learn C# online with 109 challenges in five games'],
   desc:['Бесплатные курсы C# с практикой в браузере. Начни с переменных, пиши запросы LINQ и попробуй делегаты, рефлексию и async/await. Без регистрации и установки IDE.','Free C# practice in the browser. Start with variables, write LINQ queries and try delegates, reflection and async/await. No signup or IDE required.']
  },
  types:{
   name:['Типы данных в C# — 18 задач для начинающих','C# data types — 18 beginner exercises'],
   desc:['Выбери типы для ингредиентов и свари зелье. Потренируй int, bool, string, char, decimal, var, nullable и массивы в бесплатном тренажёре C# с проверкой кода.','Brew a potion and practice int, bool, string, char, decimal, var, nullable types and arrays with instant feedback.'],
   question:['Как выбрать между int, decimal и double в C#?','When should I use int, decimal or double in C#?'],
   lead:['Счётчик флаконов хранит целое число, а цена может включать копейки. Для расчёта стоимости умножим количество типа int на цену типа decimal.','A bottle count is a whole number, but a price can include cents. Multiply an int count by a decimal price to calculate the total.'],
   code:'int bottles = 3;\ndecimal price = 1.25m;\nvar total = bottles * price;\nConsole.WriteLine(total == 3.75m);',
   output:'True',
   note:['Суффикс m задаёт тип decimal. Компилятор выводит для total тот же тип. Без m число 1.25 имело бы тип double, и присвоить его переменной decimal без преобразования не получится. Для приближённых измерений, например расстояния, часто используют double.','The m suffix makes the price a decimal. The compiler infers decimal for total too. Without m, 1.25 is a double and cannot be assigned directly to a decimal. A double is often useful for approximate measurements such as distances.'],
   next:['linq','signals']
  },
  linq:{
   name:['Тренажёр LINQ в C# — 43 задачи с проверкой','C# LINQ practice — 43 interactive exercises'],
   desc:['Пиши запросы LINQ онлайн в синтаксисе Method и Query. Отбирай героев через Where, выбирай поля через Select и разбирай GroupBy, Join и сортировку по шагам.','Practice LINQ in Method and Query syntax. Filter heroes with Where, project fields with Select and explore GroupBy, Join and sorting step by step.'],
   question:['Чем отличаются Where и Select в LINQ?','How do Where and Select differ in LINQ?'],
   lead:['Where решает, какие элементы оставить. Select определяет, что получить из каждого оставшегося элемента. Найдём имена длиной от четырёх символов и вернём длину каждого.','Where decides which elements to keep. Select decides what to return for each remaining element. Keep names with at least four characters and return their lengths.'],
   code:'string[] names = { "Ada", "Mira", "Felix" };\nvar sizes = names.Where(n => n.Length >= 4)\n                 .Select(n => n.Length);\nConsole.WriteLine(string.Join(", ", sizes));',
   output:'4, 5',
   note:['После Where остаются строки Mira и Felix. После Select получаются числа 4 и 5. Если сначала выбрать длины, дальше придётся сравнивать сами числа. Свойства Length у int нет.','Where leaves the strings Mira and Felix. Select produces the numbers 4 and 5. If you select lengths first, compare the numbers directly. An int has no Length property.'],
   other:'var sizes = from n in names\n            where n.Length >= 4\n            select n.Length;',
   next:['types','signals']
  },
  signals:{
   name:['Делегаты и события в C# — 15 задач с примерами','Delegates and events in C# — 15 exercises'],
   desc:['Управляй маяками в игре на C#. Разбери Action, Func, Predicate и лямбда-выражения. Подпишись на событие, проверь порядок вызовов и отключи обработчик.','Control a lighthouse using Action, Func, Predicate and lambdas. Subscribe to events, check invocation order and remove handlers.'],
   question:['Как работают подписка и отписка от события в C#?','How do event subscriptions work in C#?'],
   lead:['Пусть башня передаёт мощность сигнала всем подписчикам. Подключим обработчик на один сигнал, затем отключим его и отправим ещё один.','A tower broadcasts signal strength to all listeners. Subscribe a handler for one signal, remove it and send another signal.'],
   code:'var tower = new Tower();\nvoid Ring(int power) => Console.WriteLine(power);\ntower.Pulse += Ring;\ntower.Send(7);\ntower.Pulse -= Ring;\ntower.Send(9);\n\nclass Tower\n{\n    public event Action<int>? Pulse;\n    public void Send(int n) => Pulse?.Invoke(n);\n}',
   output:'7',
   note:['Оператор += добавляет метод Ring в список обработчиков. После -= список пуст, и ?.Invoke пропускает вызов. Передавай имя метода без скобок, чтобы сохранить его для следующего сигнала.','The += operator adds Ring to the invocation list. After -= the list is empty, so ?.Invoke skips the call. Use the method name without parentheses to register it for a future signal.'],
   next:['async','reflection']
  },
  reflection:{
   name:['Рефлексия и атрибуты в C# — 16 задач онлайн','C# reflection and attributes — 16 exercises'],
   desc:['Исследуй объекты во время выполнения через System.Reflection. Получай типы, читай свойства с GetValue, вызывай методы через Invoke и создавай свои атрибуты.','Explore objects at runtime with System.Reflection. Read properties using GetValue, invoke methods and create custom attributes.'],
   question:['Как получить значение свойства по имени в C#?','How do I read a C# property by name?'],
   lead:['Когда название свойства приходит строкой, GetProperty помогает найти его описание. Для чтения значения понадобится ещё и сам объект.','When the property name is a string, GetProperty finds its metadata. Reading the value also requires the object instance.'],
   code:'object item = new { Color = "Amber" };\nvar property = item.GetType().GetProperty("Color");\nConsole.WriteLine(property?.GetValue(item));',
   output:'Amber',
   note:['GetType() возвращает фактический тип объекта. Если написать color со строчной буквы, поиск по умолчанию вернёт null. Оператор ?. пропустит GetValue, и на экране будет пустая строка.','GetType() returns the runtime type. With lowercase color the default lookup returns null. The ?. operator skips GetValue and you get a blank line.'],
   next:['types','async']
  },
  async:{
   name:['Многопоточность и async/await в C# — 17 задач','C# threads and async/await — 17 exercises'],
   desc:['Управляй поездами, пока изучаешь асинхронность в C#. Сравни Task.WhenAll и WhenAny, синхронизируй потоки через lock и отменяй задачи с CancellationToken.','Compare Task.WhenAll with WhenAny, synchronize threads with lock and cancel operations with CancellationToken while running a railway.'],
   question:['В каком порядке Task.WhenAll возвращает результаты?','In what order does Task.WhenAll return results?'],
   lead:['Запустим две поездки. У синего поезда задержка меньше. Посмотрим, какой цвет окажется первым в массиве после await.','Start two journeys. The blue train has a shorter delay. Which color comes first in the array after await?'],
   code:'async Task<string> Ride(string color, int delay)\n{\n    await Task.Delay(delay);\n    return color;\n}\nvar red = Ride("Red", 50);\nvar blue = Ride("Blue", 10);\nvar result = await Task.WhenAll(red, blue);\nConsole.WriteLine(string.Join(", ", result));',
   output:'Red, Blue',
   note:['WhenAll ждёт завершения обеих задач и сохраняет порядок аргументов даже при более раннем прибытии второго поезда. Если важен первый завершившийся рейс, используй WhenAny. Остальные задачи продолжат работу, пока не завершатся или не будут отменены.','WhenAll waits for both tasks and preserves argument order even if the second train arrives sooner. Use WhenAny to find the first completed trip. Other tasks can keep running until they finish or are cancelled.'],
   next:['signals','linq']
  }
 }
 const esc=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 function guide(id,catalog,lessons,en=false,base='../'){
  const page=pages[id],t=a=>esc(a[en?1:0]),course=catalog[id]
  let first=1
  const chapters=course.chapters.map((chapter,i)=>{
   const levels=course.quests.filter(q=>q.chapter===i)
   const start=first
   first+=levels.length
   const rows=levels.map(q=>{
    const lesson=id==='linq'?lessons[q.topic]:q
    return '<li><b>'+esc(q.topic)+'</b> '+t(q.title)+'<p>'+t(lesson.brief)+'</p></li>'
   }).join('')
   return '<details><summary>'+start+'–'+(first-1)+' / '+t(chapter)+'</summary><ol start="'+start+'">'+rows+'</ol></details>'
  }).join('')
  const sample=s=>'<pre tabindex="0"><code>'+esc(s)+'</code></pre>'
  const related=page.next.map(k=>'<a href="'+base+k+(base==='#'?'':'/')+'">'+t(pages[k].name)+'</a>').join('')
  return '<div class="explanation"><h2>'+t(page.question)+'</h2><p>'+t(page.lead)+'</p>'+sample(page.code)+
   '<p><b>'+t(['Вывод','Output'])+'</b> <samp>'+esc(page.output)+'</samp></p><p>'+t(page.note)+'</p>'+
   (page.other?'<h3>'+t(['Тот же запрос в синтаксисе Query','The same expression in Query syntax'])+'</h3>'+sample(page.other):'')+
   '</div><div class="syllabus"><h2>'+t(['Программа курса','Course outline'])+'</h2>'+chapters+
   '<h3>'+t(['Другие тренажёры C#','More C# exercises'])+'</h3>'+related+'</div>'
 }
 return {pages,guide,esc}
})()
if(typeof module!=='undefined')module.exports=CoursePages
