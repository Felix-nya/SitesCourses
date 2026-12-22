// Each exercise has an insertion point, accepted C# forms and a runnable assertion.
// Only the offline test suite compiles the trusted examples in this file.
const Advanced=(()=>{
 const pair=text=>text.split('|')
 function course(name,subject,desc,intro,chapters,model){
  const quests=[]
  function add(chapter,topic,title,brief,story,context,solution,tip,detail,example,check,outcome,variants=[]){
   quests.push({chapter,topic,title:pair(title),brief:pair(brief),story:pair(story),context,solution,
    tip:pair(tip),detail:pair(detail),example,check,outcome:pair(outcome),variants})
  }
  return {name:pair(name),subject:pair(subject),desc:pair(desc),intro:pair(intro),chapters:chapters.map(pair),model,quests,add}
 }
 const vault=course('Архив реликвий|Relic Archive','Рефлексия и атрибуты|Reflection and attributes',
  'Исследуй артефакты через Type, читай свойства и наноси метки с помощью атрибутов.|Inspect artifacts with Type, read properties and tag treasures with custom attributes.',
  'В архив поступили реликвии. У каждой есть свойства и методы. Иногда программа узнаёт, с каким типом работает, только во время выполнения. Рефлексия позволяет изучить этот тип и обратиться к его членам по имени.\n\nТы начнёшь с осмотра реликвии, затем научишься менять её свойства и читать атрибуты. Под сценой есть код с пропуском и определения классов. В редактор впиши только недостающий фрагмент.|Relics have arrived at the archive. Sometimes a program only discovers an object’s type at runtime. Reflection lets you inspect that type and access members by name.\n\nInspect a relic, change its properties and read custom attributes. Look for the gap in the mission code. Enter only the missing fragment. You can expand the class definitions for details.',
  ['Знакомство с Type|Exploring Type','Свойства и методы|Properties and methods','Атрибуты|Attributes','Каталог архива|Archive catalog'],
  `using System;
using System.Reflection;

[AttributeUsage(AttributeTargets.Class)]
public class SealAttribute : Attribute
{
    public string Color { get; }
    public SealAttribute(string color) => Color = color;
}

[Seal("Amber")]
public class Relic
{
    public string Name { get; set; } = "Sun";
    public int Power { get; set; } = 7;
    public string Wake() => Name + "!";
    public int Charge(int amount) => Power += amount;
}`)
 const v=vault.add
 const obj='var relic = new Relic();\n'
 const type='Type type = typeof(Relic);\n'
 const prop=obj+type+'var prop = type.GetProperty("Power")!;\n'
 v(0,'typeof','Паспорт реликвии|Relic passport',
 'Type описывает тип данных. Если имя класса уже известно при написании кода, его описание можно получить через typeof.|A Type describes a data type. Use typeof when you know the class name while writing the code.',
 'Объяви переменную type типа Type. Получи описание класса Relic без создания экземпляра.|Declare a Type variable named type. Get the description of Relic without creating an instance.',
 '$\nConsole.WriteLine(type.Name);','Type type = typeof(Relic);',
 'Внутри круглых скобок typeof напиши имя класса. Кавычки не нужны.|Put the class name inside the parentheses of typeof, without quotes.',
 'Например, typeof(string) описывает все строки. Через полученный объект Type можно узнать имя класса, посмотреть его свойства и методы. Оператор new здесь ничего не добавит.|For example, typeof(string) describes the string type. The returned Type gives you its name, properties and methods. No instance is required.',
 'Type kind = typeof(string);\nConsole.WriteLine(kind.Name); // String','type == typeof(Relic)','Получено описание Relic.|Relic type identified.')
 v(0,'GetType','Посылка без подписи|Unmarked parcel',
 'Метод GetType() возвращает фактический тип объекта во время выполнения.|GetType() returns the actual type of an object at runtime.',
 'Переменная parcel объявлена как object. Узнай тип хранящегося в ней объекта и сохрани его в переменную actual.|The parcel variable is declared as object. Store the runtime type of its contents in actual.',
 'object parcel = new Relic();\n$','Type actual = parcel.GetType();',
 'Вызови метод у самой переменной parcel. Скобки оставь пустыми.|Call the method on parcel itself. Leave its parentheses empty.',
 'У переменной может быть более общий тип, чем у объекта внутри неё. В примере ниже typeof(object) даёт Object, а value.GetType() даёт Int32. У null вызвать метод нельзя.|A variable can have a more general type than its value. Below, typeof(object) gives Object while value.GetType() gives Int32. Calling a method on null fails.',
 'object value = 42;\nType kind = value.GetType();','actual == typeof(Relic)','В посылке оказался объект Relic.|The parcel holds a Relic.')
 v(0,'Type.Name','Надпись на полке|Shelf label',
 'Свойство Name возвращает короткое имя типа. FullName включает и пространство имён, если оно есть.|Name gives the short type name. FullName includes the namespace when present.',
 'Объяви переменную label и получи из type короткое имя класса. Оно должно подставляться автоматически.|Declare label and read the short class name from type so it updates automatically.',
 type+'$','string label = type.Name;',
 'Имя уже хранится в свойстве объекта type. Свойство читают через точку без круглых скобок.|Read the property on type using a dot, without parentheses.',
 'GetType() или typeof дают объект Type. Его Name — обычная строка. У typeof(int) короткое имя Int32, потому что int — псевдоним System.Int32.|GetType() or typeof gives a Type. Its Name is a string. The short name of typeof(int) is Int32 because int is an alias for System.Int32.',
 'string label = typeof(int).Name; // Int32','label == "Relic"','На этикетке появилось имя Relic.|Label printed. Relic.')
 v(0,'GetProperties','Опись сокровища|Treasure inventory',
 'GetProperties() возвращает массив описаний общедоступных свойств. Каждое описание имеет тип PropertyInfo.|GetProperties() returns an array of public property descriptions. Each description is a PropertyInfo.',
 'Получи все публичные свойства через type. Объяви массив props и сохрани в него результат.|Get all public properties from type. Declare an array named props for the result.',
 type+'$\nConsole.WriteLine(props.Length);','PropertyInfo[] props = type.GetProperties();',
 'Нужно сразу несколько свойств. Выбери метод во множественном числе и вызови его без аргументов.|You need several properties. Use the plural method without arguments.',
 'PropertyInfo хранит имя свойства, тип значения и сведения о доступе. Само значение у каждого экземпляра своё. В этом задании ты пока изучаешь класс.|PropertyInfo stores a property name, value type and access information. Values belong to individual instances. Here you are inspecting the class.',
 'var fields = typeof(DateTime).GetProperties();','props.Length == 2','Найдены свойства Name и Power.|Found Name and Power.')
 v(1,'GetProperty','Поиск кристалла|Find the crystal',
 'GetProperty ищет одно публичное свойство по точному имени. Если его нет, результат равен null.|GetProperty looks up one public property by its exact name and returns null if it is missing.',
 'Найди в type свойство Power и сохрани его описание в переменную powerInfo.|Look up Power on type and store its description in powerInfo.',
 type+'$','PropertyInfo? powerInfo = type.GetProperty("Power");',
 'Передай строку с именем свойства. Важна заглавная P. Можно использовать nameof(Relic.Power).|Pass the property name with an uppercase P. nameof(Relic.Power) also works.',
 'GetProperty возвращает описание. Чтобы позже прочитать число, понадобится ещё и сам объект. Запись nameof проверяется компилятором и помогает при переименованиях.|GetProperty returns metadata. Reading a value later also requires an instance. nameof is checked by the compiler and helps when renaming members.',
 'var info = typeof(string).GetProperty("Length");','powerInfo?.Name == "Power"','Кристалл Power найден.|Found the Power crystal.')
 v(1,'PropertyType','Материал кристалла|Crystal material',
 'Свойство PropertyType сообщает, какой тип значения допускает найденное свойство.|PropertyType tells you which type of value the property accepts.',
 'У тебя уже есть описание prop. Объяви valueType и прочитай из prop тип хранимого значения.|You already have prop. Declare valueType and read the type of the stored value from prop.',
 type+'var prop = type.GetProperty("Power")!;\n$','Type valueType = prop.PropertyType;',
 'Вызов prop.GetType() расскажет про само описание. Нужен тип данных внутри свойства.|prop.GetType() describes the metadata object. Look for the type of value held by the property.',
 'Например, свойство Length у строки хранит int. Восклицательный знак после GetProperty сообщает компилятору, что мы уверены в наличии свойства. Проверку во время выполнения он не добавляет.|For example, string.Length holds an int. The exclamation mark tells the compiler we expect a non-null result. It adds no runtime check.',
 'var p = typeof(string).GetProperty("Length")!;\nType t = p.PropertyType;','valueType == typeof(int)','Power хранит Int32.|Power holds Int32.')
 v(1,'GetValue','Скрытый заряд|Hidden charge',
 'GetValue читает значение свойства у конкретного экземпляра. Тип результата — object?.|GetValue reads a property on a specific instance. Its return type is object?.',
 'Прочитай заряд реликвии через prop и сохрани результат в переменную raw без приведения к int.|Read the charge through prop and store it as raw without casting to int.',
 prop+'$','object? raw = prop.GetValue(relic);',
 'У prop вызови GetValue. В скобках укажи объект, у которого читаешь заряд.|Call GetValue on prop. Pass the object whose charge you want to read.',
 'Одно описание свойства подходит для разных экземпляров. Если взять две реликвии с разным зарядом, один и тот же вызов с разными аргументами вернёт разные числа.|The same property metadata works for many instances. Passing different relics to GetValue can yield different charges.',
 'var p = typeof(string).GetProperty("Length")!;\nobject? size = p.GetValue("Star"); // 4','Equals(raw,7)','Сканер показал 7 единиц заряда.|The scanner reads 7 charge units.')
 v(1,'SetValue','Подзарядка|Recharge',
 'SetValue меняет значение свойства. Первый аргумент — объект, второй — новое значение.|SetValue changes a property. Pass the object first and its new value second.',
 'Установи заряд relic равным 12 через описание prop. Переменную объявлять не нужно.|Use prop to set the charge of relic to 12. Do not declare another variable.',
 prop+'$','prop.SetValue(relic, 12);',
 'Передай число 12 без кавычек, ведь Power хранит int.|Pass 12 without quotes because Power stores an int.',
 'У свойства должен быть подходящий сеттер. Для неизвестных типов сначала полезно проверить CanWrite и PropertyType. SetValue возвращает void.|The property needs a suitable setter. For unknown types, check CanWrite and PropertyType first. SetValue returns void.',
 'var p = typeof(Book).GetProperty("Pages")!;\np.SetValue(book, 80);','relic.Power == 12','Заряд вырос с 7 до 12.|Charge rose from 7 to 12.')
 v(1,'GetMethod','Команда пробуждения|Wake command',
 'GetMethod ищет метод по имени и возвращает его описание MethodInfo. Сам метод пока не запускается.|GetMethod looks up a method and returns a MethodInfo. The method has not run yet.',
 'Объяви переменную wake и найди в type метод Wake по имени.|Declare wake and look up the Wake method on type by name.',
 type+'$','MethodInfo? wake = type.GetMethod("Wake");',
 'Передай только имя Wake. Скобки вызова не входят в название метода.|Pass the name Wake only. Call parentheses are not part of its name.',
 'Если есть несколько перегрузок, одного имени может быть недостаточно. Для метода без параметров можно дополнительно указать Type.EmptyTypes.|With overloads the name alone can be ambiguous. For a method without parameters you may also supply Type.EmptyTypes.',
 'var m = typeof(string).GetMethod("Trim", Type.EmptyTypes);','wake?.Name == "Wake"','Архив нашёл метод Wake.|Located the Wake method.',['MethodInfo? wake = type.GetMethod("Wake", Type.EmptyTypes);'])
 v(1,'Invoke','Голос солнца|Voice of the sun',
 'Invoke запускает найденный метод. Передай экземпляр и массив аргументов. Если у метода нет параметров, вместо массива можно передать null.|Invoke calls the method. Supply the instance and an argument array. Use null if no arguments are needed.',
 'Вызови wake для relic. Сохрани возвращённое значение как переменную answer типа object?.|Invoke wake on relic. Store the return value as an object? variable named answer.',
 obj+type+'var wake = type.GetMethod("Wake")!;\n$','object? answer = wake.Invoke(relic, null);',
 'Сначала укажи, кого будишь. Вторым аргументом передай null, потому что Wake не принимает параметров.|First supply the object to wake. Pass null second because Wake takes no arguments.',
 'Для обычного метода нужен объект. Для статического метода первым аргументом можно передать null. Возвращаемое значение упаковано в object, а для void результат Invoke равен null.|Instance methods need a target. For a static method the first argument can be null. Return values come back as object, or null for void.',
 'var m = typeof(string).GetMethod("Trim", Type.EmptyTypes)!;\nobject? text = m.Invoke(" Hi ", null);','Equals(answer,"Sun!")','Реликвия ответила «Sun!».|The relic answered “Sun!”.',['object? answer = wake.Invoke(relic, Array.Empty<object>());'])
 v(2,'Attribute','Собственная печать|Your own seal',
 'Атрибут прикрепляет к коду дополнительные сведения. Чтобы создать свой атрибут, объяви класс, унаследованный от Attribute.|Attributes attach extra information to code. Define a custom attribute by deriving a class from Attribute.',
 'Объяви открытый класс RareAttribute без полей и методов. Он должен наследоваться от Attribute.|Declare a public RareAttribute class with an empty body that derives from Attribute.',
 '$\n[Rare]\npublic class Crown { }','public class RareAttribute : Attribute { }',
 'После имени нового класса поставь двоеточие и укажи базовый класс. Затем добавь пустые фигурные скобки.|Follow the class name with a colon, then the base class and an empty pair of braces.',
 'Имя класса обычно заканчивается на Attribute. При нанесении метки этот суффикс можно опустить. Сам атрибут ничего не выполняет, его читает другой код.|By convention the name ends in Attribute. You can omit that suffix when applying the attribute. Other code reads the metadata.',
 'public class QuestAttribute : Attribute { }\n[Quest] public class Map { }','typeof(Crown).IsDefined(typeof(RareAttribute),false)','Создана печать Rare.|Rare seal created.',['public sealed class RareAttribute : Attribute { }'])
 v(2,'AttributeUsage','Правила архива|Archive rules',
 'AttributeUsage задаёт, куда можно наносить атрибут. Например, AttributeTargets.Method разрешает ставить метку на методы.|AttributeUsage specifies where an attribute is allowed. For example, AttributeTargets.Method permits methods.',
 'Добавь над VaultAttribute ограничение, разрешающее применять эту метку только к классам.|Restrict VaultAttribute to classes only by adding a declaration above it.',
 '$\npublic class VaultAttribute : Attribute { }','[AttributeUsage(AttributeTargets.Class)]',
 'В квадратных скобках вызови AttributeUsage. Выбери в AttributeTargets значение для класса.|Inside square brackets use AttributeUsage with the class member of AttributeTargets.',
 'Ограничение указывают на самом классе атрибута. Компилятор проверит, где затем используют эту метку. AllowMultiple отвечает за повторное применение, Inherited — за наследование.|Apply this rule to the attribute class itself. The compiler checks later uses. AllowMultiple controls repetition and Inherited controls inheritance.',
 '[AttributeUsage(AttributeTargets.Property)]\npublic class UnitAttribute : Attribute { }','typeof(VaultAttribute).GetCustomAttribute<AttributeUsageAttribute>()!.ValidOn == AttributeTargets.Class','Печать разрешена только на классах.|Only classes can carry the seal.')
 v(2,'[Seal]','Лазурная метка|Azure mark',
 'Атрибут пишут в квадратных скобках перед объявлением. Значение в круглых скобках передаётся конструктору атрибута.|Place an attribute in square brackets before a declaration. Parentheses supply constructor arguments.',
 'Пометь класс Compass атрибутом Seal с цветом "Azure". Определение SealAttribute есть в коде реликвии.|Mark Compass with a Seal of color "Azure". See SealAttribute in the class definitions.',
 '$\npublic class Compass { }','[Seal("Azure")]',
 'Имя атрибута можно сократить до Seal. Укажи цвет в двойных кавычках.|The short name Seal is enough. Put the color in double quotes.',
 'Аргумент атрибута здесь — строковая константа. Метка описывает класс, поэтому её можно прочитать даже без создания объекта Compass.|The argument is a string constant. This mark describes the class and can be inspected without creating a Compass instance.',
 '[Seal("Green")]\npublic class Leaf { }','typeof(Compass).GetCustomAttribute<SealAttribute>()?.Color == "Azure"','Компас получил лазурную печать.|The compass bears an azure seal.',['[SealAttribute("Azure")]'])
 v(2,'IsDefined','Контроль на входе|Gate check',
 'IsDefined отвечает на вопрос, есть ли атрибут. Результат — bool.|IsDefined reports whether an attribute exists. It returns a bool.',
 'Проверь, есть ли на type собственный SealAttribute. Сохрани ответ в hasSeal, не проверяя базовые классы.|Check type for its own SealAttribute and store the result in hasSeal. Ignore base classes.',
 type+'$','bool hasSeal = type.IsDefined(typeof(SealAttribute), false);',
 'Первый аргумент — описание типа атрибута через typeof. За поиск у предков отвечает второй аргумент inherit.|First use typeof to describe the attribute. The second parameter, inherit, controls searching ancestors.',
 'Этот способ удобен, когда содержимое метки пока не важно. Передай false, чтобы проверить только текущий класс.|Use this when only presence matters. Pass false to inspect the current class alone.',
 'bool old = t.IsDefined(typeof(ObsoleteAttribute), false);','hasSeal','Печать на реликвии подтверждена.|Relic seal verified.',['bool hasSeal = type.IsDefined(typeof(SealAttribute), inherit: false);'])
 v(3,'GetCustomAttribute','Цвет печати|Seal color',
 'GetCustomAttribute<T>() получает один атрибут указанного типа. Если метки нет, результат равен null.|GetCustomAttribute<T>() retrieves a single attribute of that type, or null when absent.',
 'Получи из type атрибут SealAttribute. Объяви переменную seal, чтобы следующая строка могла прочитать цвет.|Read the SealAttribute from type into a variable named seal so the next line can read its color.',
 type+'$\nConsole.WriteLine(seal?.Color);','SealAttribute? seal = type.GetCustomAttribute<SealAttribute>();',
 'Между < и > поставь полное имя типа атрибута. В конце метода нужны пустые круглые скобки.|Use the full attribute type between < and >. End the call with empty parentheses.',
 'Это расширение из System.Reflection. Внутри угловых скобок пишут настоящее имя класса с суффиксом Attribute. Для нескольких одинаковых меток есть GetCustomAttributes<T>().|This extension comes from System.Reflection. Use the actual class name including Attribute in angle brackets. GetCustomAttributes<T>() handles repeated attributes.',
 'var tag = t.GetCustomAttribute<ObsoleteAttribute>();\nConsole.WriteLine(tag?.Message);','seal?.Color == "Amber"','Под печатью обнаружен янтарь.|The seal is amber.')
 v(3,'Activator / Invoke','Второе солнце|Second sun',
 'Activator.CreateInstance создаёт объект по описанию типа. Вызов Invoke передаёт аргументы метода в массиве object[].|Activator.CreateInstance constructs an object from a Type. Invoke takes method arguments in an object array.',
 'Напиши две строки. Создай переменную copy через Activator.CreateInstance(type). Затем вызови метод charge у копии с аргументом 5 и сохрани результат в total.|Write two lines. Create copy with Activator.CreateInstance(type). Invoke charge on the copy with argument 5 and store the return value in total.',
 type+'var charge = type.GetMethod("Charge")!;\n$','object? copy = Activator.CreateInstance(type);\nobject? total = charge.Invoke(copy, new object[] { 5 });',
 'У Activator передай описание класса. У Invoke первым аргументом будет копия, вторым — массив из одного числа. Обе переменные можно объявить через var.|Pass the class description to Activator. Invoke takes the copy first, then an array with one number. You can declare both variables using var.',
 'У Relic есть открытый конструктор без параметров. В общем случае он бывает недоступен. Создавай объекты из известных типов. Charge изменяет Power и возвращает новый заряд.|Relic has a public parameterless constructor. Other types may not. Use known types. Charge updates Power and returns the new charge.',
 'var box = Activator.CreateInstance(boxType);\nvar size = resize.Invoke(box, new object[] { 3 });','copy is Relic && Equals(total,12)','Новая реликвия заряжена до 12. Архив открыт!|New relic charged to 12. Archive unlocked!')
 const rail=course('Экспресс задач|Task Express','Потоки и async/await|Threads and async/await',
  'Управляй поездами, жди завершения задач и защищай общий счётчик от гонок данных.|Dispatch trains, await tasks and protect a shared counter from races.',
  'На станции несколько поездов. Диспетчер может ждать прибытия одного поезда или отправить два и дождаться обоих.\n\nПоток выполняет код. Task представляет операцию, которая может ещё не закончиться. Асинхронное ожидание позволяет освободить поток на время ожидания. На схеме показан пример выполнения, реальное расписание потоков может отличаться.|Several trains share one station. The dispatcher can wait for one arrival or send two trains and await both.\n\nA thread executes code. A Task represents an operation that may still be in progress. Asynchronous waiting can free a thread while an operation is pending. Animations illustrate one possible schedule.',
  ['Задачи и ожидание|Tasks and waiting','Несколько поездов|Multiple trains','Потоки и общий доступ|Threads and shared state','Отмена и завершение|Cancellation and completion'],
  `using System;
using System.Threading;
using System.Threading.Tasks;

static async Task<int> RideAsync(int line)
{
    await Task.Delay(line == 1 ? 20 : 10);
    return line * 10;
}

static int CountCargo() => 24;
static Task FailAsync() =>
    Task.FromException(new InvalidOperationException());`)
 const r=rail.add
 const ride='Task<int> trip = RideAsync(1);\n'
 const both='var red = RideAsync(1);\nvar blue = RideAsync(2);\n'
 r(0,'Task<int>','Билет на поезд|Train ticket',
 'Task<int> представляет операцию, которая при успехе вернёт int. Вызов асинхронного метода может начать работу сразу.|A Task<int> represents an operation that produces an int on success. Calling an async method can start the work immediately.',
 'Вызови RideAsync для линии 1. Сохрани саму задачу в переменную trip, не дожидаясь результата.|Call RideAsync for line 1. Store the task itself in trip without waiting for the result.',
 '$\nint cargo = await trip;','Task<int> trip = RideAsync(1);',
 'Вызов RideAsync вернёт Task<int>. Сохрани задачу в переменной. Строка с await уже есть ниже.|You need the ticket to a future result. Leave await for the next line.',
 'Метод RideAsync возвращает Task<int>. Операция может завершиться ещё до того, как ты начнёшь её ждать. Создавать новый поток вручную не требуется.|RideAsync returns Task<int>. The operation might finish before you await it. No explicit thread is required.',
 'Task<string> page = ReadPageAsync();\nstring text = await page;','cargo == 10','Первый поезд отправлен.|Train one dispatched.')
 r(0,'await','Разгрузка|Unloading',
 'await получает результат задачи. Если задача ещё выполняется, метод приостанавливается, а поток может заняться другой работой.|await gets the result of a task. If it is incomplete the method pauses, freeing the thread for other work.',
 'Задача trip уже запущена. Дождись её через await и сохрани число ящиков в cargo.|The trip task has started. Await it and store the number of crates in cargo.',
 ride+'$','int cargo = await trip;',
 'Поставь await перед именем задачи. Результат имеет тип int. Повторно вызывать RideAsync не нужно.|Place await before the task name. The result is an int. Do not start another ride.',
 'Свойство Result может заблокировать текущий поток. await позволяет дождаться завершения без такой блокировки. Вставки в этом разделе выполняются внутри асинхронного метода.|Result can block the calling thread. await avoids that blocking. The snippets here run inside an async method.',
 'Task<int> pending = GetScoreAsync();\nint score = await pending;','cargo == 10','Выгружено 10 ящиков.|10 crates unloaded.')
 r(0,'Task.Delay','Пауза у семафора|Signal delay',
 'Task.Delay создаёт задачу, которая завершается через заданный промежуток времени. Целое число задаёт миллисекунды.|Task.Delay returns a task that completes after a delay. An integer specifies milliseconds.',
 'Подожди 100 миллисекунд через Task.Delay и await, затем диспетчер сам откроет путь.|Wait 100 milliseconds with Task.Delay and await. The dispatcher will then clear the track.',
 'bool open = false;\n$\nopen = true;','await Task.Delay(100);',
 'Вызови статический метод Delay у Task. Перед вызовом поставь await, иначе следующая строка пойдёт сразу.|Call the static Delay method on Task. Prefix the call with await or the next line may run immediately.',
 'Thread.Sleep блокирует поток. При await Task.Delay поток может выполнять другую работу. Точное время продолжения зависит от планировщика.|Thread.Sleep blocks a thread. With await Task.Delay that thread can do other work. Scheduling affects the actual resume time.',
 'await Task.Delay(250);','open','Семафор переключился на зелёный.|The signal turned green.')
 r(0,'async Task<int>','Свой маршрут|Custom route',
 'В методе с async можно использовать await. Внутри async Task<int> оператор return возвращает само число.|An async method can use await. Inside async Task<int>, return supplies the integer itself.',
 'Объяви локальную функцию DeliverAsync без параметров. Сделай её асинхронной с результатом Task<int>. В теле верни через await результат RideAsync для линии 2.|Declare a parameterless local function DeliverAsync as async Task<int>. Return the awaited result of RideAsync for line 2.',
 '$\nint boxes = await DeliverAsync();','async Task<int> DeliverAsync() { return await RideAsync(2); }',
 'Начни с async, затем укажи Task<int>, имя функции и пустые скобки. Внутри фигурных скобок напиши return await и вызов поездки.|Start with async, Task<int>, the function name and empty parentheses. Inside braces use return await followed by the ride call.',
 'Здесь мы тренируем синтаксис async. Когда метод просто передаёт задачу дальше без дополнительной работы, часто можно напрямую вернуть Task<int> без async и await.|This exercise practices async syntax. A method that merely forwards another task can often return Task<int> directly without async and await.',
 'async Task<string> ReadAsync() {\n    return await FetchAsync();\n}','boxes == 20','Второй маршрут доставил 20 ящиков.|The second route delivered 20 crates.',['async Task<int> DeliverAsync() => await RideAsync(2);'])
 r(1,'Task.WhenAll','Два перрона|Two platforms',
 'Task.WhenAll создаёт общую задачу, которая завершается после завершения всех переданных задач.|Task.WhenAll creates a task that completes once all supplied tasks are complete.',
 'Оба поезда уже выехали. Дождись red и blue одним await и сохрани массив результатов в loads в этом порядке.|Both trains have departed. Await red and blue together and store their results in an array named loads in that order.',
 both+'$','int[] loads = await Task.WhenAll(red, blue);',
 'Передай обе переменные через запятую в WhenAll. Каждая даёт int, поэтому вместе они дадут int[].|Pass both variables to WhenAll separated by a comma. Each produces an int, so together they yield int[].',
 'Задачи уже созданы вызовами RideAsync. WhenAll ждёт их и сохраняет порядок аргументов в массиве результатов. Даже если синий прибудет первым, loads[0] относится к красному.|The calls to RideAsync have already started the trips. WhenAll preserves argument order in the result array. Even if blue arrives first, loads[0] belongs to red.',
 'int[] scores = await Task.WhenAll(east, west);','loads.Length == 2 && loads[0] == 10 && loads[1] == 20','Оба поезда на станции. Груз по порядку — 10, 20.|Both trains arrived. Loads in order — 10, 20.',['int[] loads = await Task.WhenAll(new[] { red, blue });'])
 r(1,'Task.WhenAny','Первая платформа|First arrival',
 'await Task.WhenAny возвращает первую завершившуюся задачу. Её результат можно получить отдельным await.|await Task.WhenAny returns the first completed task. Await that task separately for its result.',
 'Дождись первого завершения среди red и blue. Сохрани саму завершившуюся задачу в first.|Wait for the first completion among red and blue. Store the completed task itself in first.',
 both+'$\nint boxes = await first;','Task<int> first = await Task.WhenAny(red, blue);',
 'Сейчас нужен Task<int>. Первый await выбирает задачу, второй в готовом коде получает число.|You need Task<int>. The first await selects the task. The next line retrieves its number.',
 'WhenAny не отменяет оставшиеся задачи. Если первая задача завершилась с ошибкой, эта ошибка проявится при ожидании самой задачи. Порядок прихода в реальной программе не гарантирован.|WhenAny does not cancel the other tasks. If the first one failed, awaiting that task surfaces the exception. Real completion order is not guaranteed.',
 'var done = await Task.WhenAny(east, west);\nint result = await done;','first.IsCompleted && (boxes == 10 || boxes == 20)','Получен результат одного рейса. Второй рейс не отменён.|First task selected. The other can continue.',['Task<int> first = await Task.WhenAny(blue, red);'])
 r(1,'Task.Run','Тяжёлый груз|Heavy cargo',
 'Task.Run ставит работу в очередь пула потоков. Подходит для вычислений, которые не хочется делать на текущем потоке.|Task.Run queues work to the thread pool. Use it for computation you want off the current thread.',
 'Передай метод CountCargo в Task.Run. Дождись результата и сохрани число в total.|Pass CountCargo to Task.Run. Await the result and save the count in total.',
 '$\nConsole.WriteLine(total);','int total = await Task.Run(CountCargo);',
 'Внутри Run укажи имя метода без скобок или лямбду без параметров. Вызов CountCargo() сам по себе сразу выполнил бы подсчёт.|Pass the method name without parentheses or a parameterless lambda. CountCargo() on its own runs immediately.',
 'Task.Run принимает делегат. Для асинхронного чтения файла или сетевого запроса обычно достаточно вызвать готовый асинхронный метод напрямую.|Task.Run takes a delegate. For asynchronous file or network operations, normally call the existing async API directly.',
 'int hash = await Task.Run(() => Calculate());','total == 24','Подсчёт завершён. 24 ящика.|Count complete. 24 crates.',['int total = await Task.Run(() => CountCargo());'])
 r(1,'WhenAll / await','Параллельная отправка|Overlapping journeys',
 'Если сразу ждать первый рейс, второй начнётся только после его завершения. Чтобы поездки перекрывались во времени, запусти обе до ожидания.|If you immediately await the first trip, the second starts after it finishes. Start both before waiting so they can overlap.',
 'Напиши три строки. Объяви задачи red и blue для линий 1 и 2. Затем дождись их через WhenAll и запиши массив результатов в loads в порядке red, blue.|Write three statements. Start red and blue for lines 1 and 2. Then await both with WhenAll and store loads in red, blue order.',
 '$\nint total = loads[0] + loads[1];',both+'int[] loads = await Task.WhenAll(red, blue);',
 'В первых двух строках сохрани результат вызова RideAsync без await. Ожидание нужно только в третьей строке.|Save each RideAsync task without await in the first two statements. Await only in the third.',
 'Ожидание нескольких операций может идти одновременно даже на одном потоке. Это особенно полезно для ввода и вывода. Одновременное выполнение вычислений на разных ядрах — отдельная задача.|Several waits can overlap on one thread. This is especially useful for I/O. Running computations on multiple cores is a separate concern.',
 'var a = ReadAsync(3);\nvar b = ReadAsync(4);\nvar data = await Task.WhenAll(a, b);','total == 30 && loads[0] == 10','Рейсы доставили 30 ящиков.|Trips delivered 30 crates.')
 const worker='int crates = 0;\nvoid Load() => crates = 5;\n'
 r(2,'Thread','Машинист|The driver',
 'Thread представляет отдельный поток. В конструктор передают метод, который должен выполниться после запуска.|Thread represents a dedicated thread. Pass its constructor the method that should run when started.',
 'Объяви поток driver, который будет выполнять Load. Код запуска и ожидания уже написан.|Declare a Thread called driver to run Load. Start and join are already written.',
 worker+'$\ndriver.Start();\ndriver.Join();','Thread driver = new Thread(Load);',
 'Создай Thread через new. Передай имя Load без круглых скобок, как при создании делегата.|Use new Thread. Pass Load without parentheses, just like a delegate.',
 'Создание объекта Thread не запускает работу. Поток стартует после вызова Start. Для коротких независимых задач обычно удобнее пул потоков.|Constructing Thread does not start the work. Start begins execution. For short independent tasks a thread pool is often more convenient.',
 'Thread worker = new Thread(Print);','crates == 5','Машинист загрузил пять ящиков.|The driver loaded five crates.',['Thread driver = new Thread(() => Load());','Thread driver = new(Load);'])
 r(2,'Start / Join','Дождаться машиниста|Wait for the driver',
 'Start запускает поток. Join блокирует вызывающий поток до завершения выбранного потока.|Start begins a thread. Join blocks the caller until that thread finishes.',
 'Запусти driver и следующей строкой дождись его завершения через Join. Диспетчер прочитает crates после этого.|Start driver, then join it on the next line. The dispatcher will read crates afterward.',
 worker+'Thread driver = new Thread(Load);\n$\nint loaded = crates;','driver.Start();\ndriver.Join();',
 'Оба метода вызови у driver без аргументов. До запуска ждать поток через Join нельзя.|Call both methods on driver without arguments. Joining before starting is invalid.',
 'В отличие от await, Join занимает текущий поток на время ожидания. В интерфейсе такая блокировка может остановить реакцию на нажатия.|Unlike await, Join occupies the caller while it waits. In a UI that can make the interface unresponsive.',
 'worker.Start();\nworker.Join();','loaded == 5','Данные прочитаны после загрузки.|Read the count after loading.')
 r(2,'Interlocked','Общий счётчик|Shared counter',
 'При одновременном выполнении обычного count++ два потока могут прочитать одно старое значение. Interlocked.Increment выполняет увеличение атомарно.|With count++, two threads can read the same old value. Interlocked.Increment increments atomically.',
 'Внутри функции Arrive увеличь общий счётчик count на один через Interlocked. Функцию вызовут дважды.|Inside Arrive, increment count once using Interlocked. Two trains will call the function.',
 'int count = 0;\nvoid Arrive() {\n    $\n}\nawait Task.WhenAll(Task.Run(Arrive), Task.Run(Arrive));','Interlocked.Increment(ref count);',
 'Методу Increment нужна ссылка на переменную. Перед её именем поставь ref.|Increment needs a reference to the variable. Put ref before its name.',
 'Атомарная операция делает чтение, изменение и запись одним неделимым шагом. Для согласованного изменения нескольких полей потребуется более широкий участок синхронизации.|An atomic operation combines read, modify and write into one indivisible step. Updating multiple related fields needs a wider synchronization boundary.',
 'Interlocked.Increment(ref visits);','count == 2','Оба прибытия учтены.|Both arrivals counted.')
 r(2,'lock','Одна касса|Single ticket office',
 'lock позволяет выполнять блок кода только одному потоку за раз, если все используют один объект блокировки.|lock allows one thread at a time into a block when all participants use the same lock object.',
 'Защити две операции общим объектом gate. Внутри lock увеличь sold на один и уменьши left на один. Используй ++ и --.|Use gate to protect two updates. Inside lock increment sold and decrement left using ++ and --.',
 'object gate = new object();\nint sold = 0, left = 2;\nvoid Sell() {\n    $\n}\nawait Task.WhenAll(Task.Run(Sell), Task.Run(Sell));','lock (gate) { sold++; left--; }',
 'Поставь gate в круглые скобки после lock. Обе операции должны находиться внутри одних фигурных скобок.|Place gate in parentheses after lock. Put both updates inside the same braces.',
 'Объект блокировки создают заранее и разделяют между потоками. Новый объект при каждом вызове не защитит данные. Внутри lock нельзя использовать await.|Create a common lock object ahead of time. A new one per call cannot protect shared data. You cannot await inside lock.',
 'lock (sync) {\n    balance--;\n    used++;\n}','sold == 2 && left == 0','Два билета проданы без потерь.|Two tickets sold correctly.',['lock (gate) { left--; sold++; }','lock (gate) { ++sold; --left; }'])
 const source='using var stop = new CancellationTokenSource();\n'
 r(3,'CancellationToken','Стоп-кран|Emergency brake',
 'CancellationTokenSource отправляет запрос отмены. Его свойство Token даёт сигнал, который можно передать операции.|CancellationTokenSource requests cancellation. Its Token property gives a signal to pass to an operation.',
 'Объяви token и возьми токен отмены из объекта stop.|Declare token and read the cancellation token from stop.',
 source+'$','CancellationToken token = stop.Token;',
 'Прочитай свойство Token через точку. Метод Cancel сейчас вызывать не нужно.|Read the Token property with a dot. Do not call Cancel yet.',
 'Источник управляет отменой, а операция получает токен и проверяет его. Здесь using var освобождает источник при выходе из области видимости.|The source controls cancellation. Operations receive and check a token. Here using var disposes the source at the end of scope.',
 'using var source = new CancellationTokenSource();\nvar signal = source.Token;','token == stop.Token','Стоп-кран подключён.|Brake connected.')
 r(3,'Cancel','Отмена рейса|Cancel the ride',
 'Cancel отправляет запрос отмены. Операция должна сама реагировать на этот запрос.|Cancel requests cancellation. The operation must cooperate.',
 'Попроси источник stop отменить поездку. Следующая строка проверит token.IsCancellationRequested.|Ask stop to cancel the trip. The next line checks token.IsCancellationRequested.',
 source+'var token = stop.Token;\n$\nbool stopped = token.IsCancellationRequested;','stop.Cancel();',
 'Отправлять команду может источник stop. Вызови его метод без аргументов.|The source stop sends the command. Call its method without arguments.',
 'Токен не завершает поток принудительно. Код может проверить флаг, вызвать ThrowIfCancellationRequested или передать токен методу с поддержкой отмены.|A token does not forcibly kill a thread. Check its flag, call ThrowIfCancellationRequested or pass it to a cancellable operation.',
 'source.Cancel();','stopped','Сигнал отмены получен.|Cancellation requested.')
 r(3,'OperationCanceledException','Отмена ожидания|Cancel a wait',
 'Если передать отменённый токен в Task.Delay, ожидание завершится отменой. При await её можно обработать через OperationCanceledException.|A canceled token cancels Task.Delay. Awaiting it lets you handle OperationCanceledException.',
 'Внутри try запиши асинхронное ожидание 100 миллисекунд и передай token вторым аргументом. Источник уже запросил отмену.|Inside try await a 100 millisecond delay with token as the second argument. Cancellation was already requested.',
 source+'var token = stop.Token;\nstop.Cancel();\nbool canceled = false;\ntry {\n    $\n} catch (OperationCanceledException) {\n    canceled = true;\n}','await Task.Delay(100, token);',
 'Используй ту же форму await Task.Delay, что на третьем уровне. После числа добавь запятую и имя токена.|Use the await Task.Delay form from level three. Follow the number with a comma and the token name.',
 'Отмена может быть ожидаемым исходом, например при закрытии окна. Лови конкретное исключение, чтобы случайно не скрыть другую ошибку.|Cancellation may be expected when a window closes. Catch the specific exception to avoid hiding unrelated failures.',
 'await Task.Delay(500, signal);','canceled','Ожидание отменено, диспетчер уведомлён.|Wait canceled and dispatcher notified.')
 r(3,'try / catch','Аварийный маршрут|Emergency route',
 'При await задачи с ошибкой исключение возникает в месте ожидания. Там его можно обработать через try и catch.|Awaiting a faulted task raises its exception at the await point. Handle it there with try and catch.',
 'Напиши блок try с await FailAsync(). В catch для InvalidOperationException присвой флагу rerouted значение true.|Write a try block that awaits FailAsync(). In a catch for InvalidOperationException set rerouted to true.',
 'bool rerouted = false;\n$','try { await FailAsync(); } catch (InvalidOperationException) { rerouted = true; }',
 'Внутри try дождись задачи. В скобках после catch укажи ровно тот тип ошибки, который создаёт FailAsync.|Await the task inside try. Put the exact exception type produced by FailAsync in parentheses after catch.',
 'Если не дождаться задачи, исключение можно пропустить. Лови только те ошибки, на которые умеешь реагировать.|If you forget to await a task you may miss its exception. Catch only errors you know how to handle.',
 'try { await ReadAsync(); }\ncatch (FormatException) { invalid = true; }','rerouted','Диспетчер перевёл состав на запасной путь.|The dispatcher rerouted the train.')
 r(3,'SemaphoreSlim','Последний тоннель|Last tunnel',
 'SemaphoreSlim ограничивает число одновременных операций. WaitAsync ждёт разрешения, а Release возвращает его.|SemaphoreSlim limits concurrent operations. WaitAsync waits for a permit and Release returns it.',
 'Напиши весь проход через тоннель. Дождись gate.WaitAsync(), в try выполни await RideAsync(1), а в finally верни разрешение через gate.Release().|Write the full crossing. Await gate.WaitAsync(), await RideAsync(1) inside try and return the permit with gate.Release() in finally.',
 'using var gate = new SemaphoreSlim(1, 1);\n$','await gate.WaitAsync();\ntry { await RideAsync(1); }\nfinally { gate.Release(); }',
 'Сначала получи разрешение до блока try. Тогда finally сработает после поездки даже при ошибке, но не вернёт разрешение, которое ты не получил.|Acquire the permit before try. This ensures finally releases it even on a failed trip, but never releases an unacquired permit.',
 'При лимите 1 второй поезд ждёт освобождения тоннеля. В отличие от lock, такой способ позволяет ждать операцию через await внутри защищённого участка.|With one permit the next train waits until the tunnel is clear. Unlike lock, this pattern permits await inside the protected section.',
 'await slot.WaitAsync();\ntry { await SaveAsync(); }\nfinally { slot.Release(); }','gate.CurrentCount == 1','Тоннель свободен. Все рейсы завершены!|Tunnel clear. All journeys complete!')
 return {reflection:vault,async:rail}
})()
if(typeof module!=='undefined')module.exports=Advanced
