// Executable examples live in trusted .NET fixtures only. The site parses a small grammar.
const signalCampaign=(()=>{
 const chapters=[
  ['Вызов по имени','Calling by name'],['Сигнатуры и лямбды','Signatures and lambdas'],
  ['Цепочка вызовов','Invocation lists'],['События башни','Tower events']
 ]
 const quests=[]
 const pair=text=>text.split('|')
 const zero='void Ring() { /* bell */ }\nvoid Flash() { /* light */ }'
 const methods='void Light(int n) { /* light */ }\nvoid Sound(int n) { /* bell */ }\nvoid Log(int n) { /* archive */ }'
 const tower='class Tower {\n    public event Action<int>? Pulse;\n    public void Send(int power) {\n        Pulse?.Invoke(power);\n    }\n}'
 const client=methods+'\nvar tower = new Tower();'
 const intro=[
  '<p>Один маяк отправляет сигнал, другой зажигает огонь, третий звонит в колокол. Как переключать получателей, не переписывая отправителя?</p><p>Делегат хранит ссылку на метод с подходящими параметрами и результатом. Событие позволяет другим объектам подписаться на уведомления.</p><p>Вставляй код на место пропуска. После запуска посмотри, кто получил сигнал и в каком порядке.</p>',
  '<p>One tower sends a signal. Another lights a fire and a third rings a bell. How can we change receivers without rewriting the sender?</p><p>A delegate refers to a method with matching parameters and return type. An event lets other objects subscribe to notifications.</p><p>Fill the gap in the code. Run it to see which towers respond and in what order.</p>'
 ]
 function task(chapter,kind,topic,solution,context,title,brief,story,tip,detail,example,extra={}){
  quests.push({chapter,kind,topic,solution,context,title:pair(title),brief:pair(brief),
   story:pair(story),tip:pair(tip),detail:pair(detail),example,...extra})
 }
 task(0,'bind','Action','Action bell = Ring;',zero+'\n$\nbell();',
  'Колокол на скале|Clifftop bell',
  'Action хранит ссылку на метод без параметров и возвращаемого значения. При присваивании укажи имя метода без скобок.|Action holds a method without parameters or a return value. Assign the method name without parentheses.',
  'Объяви делегат bell типа Action и свяжи его с колоколом Ring. Вызов уже написан ниже.|Declare an Action named bell and connect it to Ring. The call is already written below.',
  'Справа от = поставь имя метода без (). Со скобками он сработал бы сразу, ещё до команды позвонить.|Put the method name after = without (). Parentheses would ring the bell immediately.',
  'Делегат можно передать в другой метод или сохранить в поле. Пока ты только присваиваешь метод, его тело не выполняется.|Pass a delegate to another method or store it in a field. Assignment alone does not run the method.',
  'void Save() { }\nAction onExit = Save;\nonExit();',{options:['Ring','Flash']})
 task(0,'call','Invoke','bell();',zero+'\nAction bell = Ring;\n$',
  'Утренний звон|Morning chime',
  'Переменную делегата можно вызвать как метод или через Invoke.|Call a delegate like a method or use Invoke.',
  'Дежурный выбрал колокол. Вызови bell ровно один раз через переменную делегата.|The guard has selected a bell. Call it once through the delegate variable bell.',
  'Вызови переменную, в которой лежит метод. Поставь после её имени пустые скобки, как при обычном вызове без аргументов.|Call the variable holding the method. Put empty parentheses after its name just as you would for a method with no arguments.',
  'Обе формы вызова передают аргументы всем обработчикам в списке. Здесь список содержит один метод.|Both forms pass arguments to each handler in the invocation list. Here the list contains a single method.',
  'Action beep = Beep;\nbeep.Invoke();',{receivers:['Ring']})
 task(0,'bind','Action<int>','Action<int> beam = Light;',methods+'\n$\nbeam(4);',
  'Мощность луча|Beam power',
  'В Action<T> параметр T задаёт тип единственного аргумента. Метод по-прежнему возвращает void.|In Action<T>, T is the type of the single argument. The method still returns void.',
  'Для маяка объяви beam типа Action<int>. Подключи Light, чтобы передавать ему мощность луча.|Declare beam as Action<int>. Connect Light so it can receive the beam power.',
  'У Light один целочисленный параметр. Укажи его тип в угловых скобках.|Light takes one integer. Use its type inside angle brackets.',
  'Action может иметь несколько параметров. Их типы указываются в том же порядке, что и у метода.|Action can take multiple arguments. List their types in the order used by the method.',
  'void Draw(int x, int y) { }\nAction<int, int> paint = Draw;\npaint(2, 8);',{options:['Light','Sound','Log'],power:4})
 task(0,'call','Invoke','beam(7);',methods+'\nAction<int> beam = Light;\n$',
  'Седьмая отметка|Seventh mark',
  'При вызове делегата передай значения его параметров в круглых скобках.|Pass argument values in parentheses when invoking a delegate.',
  'Вызови beam с мощностью 7. Маяк ждёт целое число, вызов Light напрямую пропустит пульт.|Invoke beam with power 7. The tower takes an integer. Calling Light directly bypasses the controller.',
  'Вызывай beam как обычный метод. Передай нужную мощность числом внутри круглых скобок.|Call beam like a method. Pass the power as a number inside parentheses.',
  'Если сигнатура требует int, строка с цифрами не подходит. Вызов делегата проверяется так же, как вызов метода.|If a signature requires int, a string of digits will not work. Delegate calls follow the same checks as method calls.',
  'Action<int> zoom = SetScale;\nzoom.Invoke(3);',{receivers:['Light'],power:7})
 task(1,'delegate','delegate','delegate void Signal(int power);','class Port {\n    $\n    static void Light(int n) { }\n    static Signal beam = Light;\n}',
  'Свой протокол|Custom protocol',
  'Ключевое слово delegate объявляет новый тип делегата. После него укажи возвращаемый тип, имя и параметры.|The delegate keyword declares a new delegate type. Follow it with the return type, name and parameters.',
  'Внутри Port объяви тип делегата Signal. Он должен принимать одно целое число int и ничего не возвращать.|Inside Port, declare a delegate type named Signal. It takes one int and returns nothing.',
  'Начни с delegate. Затем напиши, что возвращает метод, как зовут делегат и какой параметр он принимает. Вместо тела поставь точку с запятой.|Start with delegate. Add the return type, delegate name and parameter list. End with a semicolon in place of a body.',
  'Здесь создаётся тип. Переменную этого типа можно объявить позже. Имя параметра выбираешь сам, тело метода не требуется.|This creates a type. You can declare a variable of that type later. Choose your parameter name. No method body is needed.',
  'delegate bool Check(string text);')
 task(1,'bind','Func<int, int>','Func<int, int> amplify = Double;',
  'int Double(int n) => n * 2;\nint Half(int n) => n / 2;\n$\nint output = amplify(6);',
  'Усилитель|Amplifier',
  'Func принимает аргументы и возвращает значение. Последний тип в угловых скобках задаёт результат.|Func takes arguments and returns a value. The last type in angle brackets is the result.',
  'Объяви amplify типа Func<int, int> и подключи метод Double. На вход подадут 6 единиц энергии.|Declare amplify as Func<int, int> and connect Double. It will receive 6 energy units.',
  'В Func первый int описывает вход, второй — результат. После = поставь имя готового метода без скобок.|In Func the first int describes the input and the second describes the result. Put the existing method name after = without parentheses.',
  'Func<int> не принимает аргументов и возвращает int. У Func<string, int> один строковый параметр и целочисленный результат.|Func<int> takes no parameters and returns int. Func<string, int> takes one string and returns an integer.',
  'int Length(string s) => s.Length;\nFunc<string, int> measure = Length;', {options:['Double','Half'],power:6})
 task(1,'offset','Func / =>','Func<int, int> boost = n => n + 3;','$\nint output = boost(4);',
  'Запас энергии|Power reserve',
  'Лямбда создаёт функцию прямо в выражении. Слева от => стоит параметр, справа выражение результата.|A lambda defines a function inline. The parameter goes before => and the result expression follows it.',
  'Объяви Func<int, int> с именем boost. Напиши лямбду, которая прибавляет 3 к любой входной мощности.|Declare a Func<int, int> named boost. Write a lambda that adds 3 to any incoming power.',
  'Слева от => придумай имя входного числа. Справа прибавь к этому же числу нужную величину, чтобы правило работало при любой мощности.|Name the input to the left of =>. On the right add the requested amount to that same input so any power works.',
  'Тренажёр принимает короткие лямбды с одним параметром, одним знаком +, - или * и целым числом. Имя параметра в обеих частях должно совпадать.|Here you can use a short lambda with one parameter, one +, - or * and an integer. Use the same parameter name on both sides.',
  'Func<int, int> triple = x => x * 3;',{power:4})
 task(1,'gate','Predicate<int>','Predicate<int> ready = n => n >= 6;','$\nbool open = ready(6);',
  'Порог срабатывания|Trigger threshold',
  'Predicate<T> получает одно значение T и возвращает bool.|Predicate<T> receives a single T and returns bool.',
  'Объяви Predicate<int> с именем ready. Лямбда должна разрешать сигнал при мощности 6 и выше.|Declare a Predicate<int> named ready. Allow signals with power 6 or higher.',
  'Слева от => назови параметр, справа сравни его с порогом. При 5 нужен false, а при 6 уже true. Выбери между > и >=.|Name the input before => and compare it with the threshold afterwards. Return false for 5 and true for 6. Choose between > and >=.',
  'Сравнение уже возвращает bool. Здесь достаточно одного сравнения параметра с целым числом. Predicate<int> и Func<int, bool> имеют одинаковую сигнатуру, но это разные типы делегатов.|A comparison returns bool. Use one comparison of the parameter with an integer. Predicate<int> and Func<int, bool> have the same signature but are different delegate types.',
  'Predicate<int> frozen = t => t < 0;',{power:6})

 task(2,'wire','+=','beam += Sound;',methods+'\nAction<int> beam = Light;\n$\nbeam(5);',
  'Двойной сигнал|Double signal',
  'Оператор += добавляет метод в конец списка вызовов делегата.|Use += to append a method to a delegate’s invocation list.',
  'Добавь Sound к beam, сохранив Light. Один вызов должен зажечь огонь, затем включить звонок.|Add Sound to beam while keeping Light. One call must light the fire, then ring the bell.',
  'Оператор = заменит прежний метод. Чтобы свет продолжал работать, добавь звук через += и укажи имя метода без скобок.|Using = would replace the previous method. Keep the light on by adding the sound with += and a method name without parentheses.',
  'При обычном синхронном вызове обработчики запускаются по порядку. Повторное добавление того же метода вызовет его дважды.|A synchronous call runs handlers in order. Adding the same method twice makes it run twice.',
  'Action notify = Save;\nnotify += Refresh;\nnotify();',{receivers:['Light'],power:5})
 task(2,'wire','-=','beam -= Sound;',methods+'\nAction<int>? beam = Light;\nbeam += Sound;\nbeam += Log;\n$\nbeam?.Invoke(3);',
  'Тихая смена|Night watch',
  'Оператор -= удаляет последнее совпадение обработчика. Если список пустеет, делегат становится null.|Use -= to remove the last matching handler. An empty invocation list becomes null.',
  'Отключи Sound от beam. Оставь огонь Light и запись в архив Log в прежнем порядке.|Disconnect Sound from beam. Keep Light and Log in their original order.',
  'Найди строку, где добавили звук. Сохрани имена с обеих сторон и замени += на -=, чтобы убрать только этот обработчик.|Find the line that added sound. Keep both names and change += to -= to remove just that handler.',
  'Удаление отсутствующего обработчика оставляет список прежним. Для вызова потенциально пустого делегата используй ?.Invoke.|Removing an absent handler leaves the list unchanged. Use ?.Invoke when a delegate may be null.',
  'notify -= Refresh;\nnotify?.Invoke();',{receivers:['Light','Sound','Log'],power:3})
 task(3,'event','event','public event Action<int>? Pulse;','class Tower {\n    $\n    public void Send(int power) {\n        Pulse?.Invoke(power);\n    }\n}',
  'Диспетчерская|Dispatch room',
  'Событие разрешает внешним объектам добавлять и удалять обработчики. Вызывать такое событие может сам объявивший его класс.|An event lets outside code add and remove handlers. Only the declaring class can raise this field-like event.',
  'Внутри Tower объяви открытое событие Pulse типа Action<int> с пометкой ?, ведь подписчиков может не быть.|Inside Tower declare a public event Pulse of type Action<int> with the ? annotation because it can have no subscribers.',
  'После public напиши event. Затем укажи тип обработчика с одним параметром int, знак ? и имя события.|Write event after public. Follow it with the handler type taking one int, a question mark and the event name.',
  'У публичного поля делегата внешний код может заменить весь список через =. У события снаружи доступны только подписка и отписка. В примерах включён режим nullable.|Outside code can overwrite a public delegate field with =. Events only expose subscription and removal. The examples use nullable annotations.',
  'public event Action<string>? Message;')
 task(3,'wire','event +=','tower.Pulse += Light;',client+'\n$\ntower.Send(9);\n\n'+tower,
  'Первый слушатель|First listener',
  'Подписка связывает обработчик с событием конкретного объекта.|Subscription connects a handler to an event on a specific object.',
  'Подпиши метод Light на событие Pulse объекта tower. Отправка сигнала уже есть в коде.|Subscribe Light to the Pulse event on tower. The send call is already in place.',
  'Обратись к событию через точку. Подписывай сам метод без скобок.|Use a dot to access the event. Subscribe the method without parentheses.',
  'У каждого экземпляра Tower собственный список слушателей. Подписка на одну башню не влияет на соседние.|Each Tower has its own listeners. Subscribing to one tower leaves others untouched.',
  'radio.Message += Print;', {receivers:[],power:9})
 task(3,'raise','?.Invoke','Pulse?.Invoke(power);','class Tower {\n    public event Action<int>? Pulse;\n    public void Send(int power) {\n        $\n    }\n}',
  'Безопасная отправка|Safe dispatch',
  'Оператор ?. пропускает вызов, когда слева null.|The ?. operator skips the call when its receiver is null.',
  'Внутри Send вызови Pulse через ?.Invoke. Передай параметр power без изменений. Проверь случай без подписчиков.|Inside Send, raise Pulse with ?.Invoke. Forward power unchanged and handle the case of no subscribers.',
  'Внутри Send обратись к событию через ?.Invoke. Передай параметр метода в скобках, чтобы слушатели получили текущую мощность.|Inside Send use ?.Invoke on the event. Pass the method parameter in parentheses so listeners receive the current power.',
  'Если никто не подписался, вызов пропускается. Если подписчики есть, аргумент получает каждый из них. В игре тестовый отправитель передаст 8.|With no subscriptions the call is skipped. Otherwise each handler receives the argument. The test sender uses 8.',
  'Message?.Invoke(text);',{receivers:['Light','Sound'],power:8})
 task(3,'wire','event -=','tower.Pulse -= Sound;',client+'\ntower.Pulse += Log;\ntower.Pulse += Sound;\n$\ntower.Send(2);\n\n'+tower,
  'Отбой тревоги|All clear',
  'Отписка от события снимает конкретный обработчик с конкретного источника.|Unsubscribing removes a specific handler from a particular event source.',
  'Отпиши Sound от tower.Pulse. Архив Log должен продолжить работу.|Unsubscribe Sound from tower.Pulse. Keep the Log handler active.',
  'Сохрани левую и правую части подписки на звук. Измени операцию между ними.|Keep the two sides of the sound subscription. Change the operator between them.',
  'Долгоживущий источник события может удерживать объекты подписчиков в памяти. Снимай подписку, когда она больше не нужна.|A long-lived publisher can keep subscribers alive. Unsubscribe when the connection is no longer needed.',
  'radio.Message -= Print;', {receivers:['Log','Sound'],power:2})
 task(3,'final','event / Send','tower.Pulse -= Sound;\ntower.Pulse += Log;\ntower.Send(12);',
  client+'\ntower.Pulse += Light;\ntower.Pulse += Sound;\n$\n\n'+tower,
  'Связь восстановлена|Connection restored',
  'Подписки действуют на момент отправки. Изменить уже доставленный сигнал нельзя.|The active subscriptions at send time determine who receives a signal. A delivered message cannot be changed.',
  'Напиши три инструкции. Отпиши Sound, подпиши Log и отправь через tower.Send мощность 12. Сначала должен вспыхнуть Light, затем ответить Log.|Write three statements. Unsubscribe Sound, subscribe Log and send power 12 through tower.Send. Light must respond first, then Log.',
  'Нужны три строки. Сначала отключи звук через -=, затем добавь журнал через +=. В конце вызови Send на объекте башни и передай мощность.|Use three lines. Remove sound with -=, then add logging with +=. Finally call Send on the tower with the requested power.',
  'Издатель вызывает событие внутри своего метода. Подписчики выбирают, на какие события реагировать. Такой подход используют кнопки интерфейса и игровые объекты.|A publisher raises an event inside its method. Subscribers choose which events to handle. UI buttons and game objects use this pattern.',
  'radio.Message -= Print;\nradio.Message += Store;\nradio.Publish("ready");',{receivers:['Light','Sound'],power:12})
 return {chapters,quests,intro}
})()
if(typeof module!=='undefined')module.exports=signalCampaign
