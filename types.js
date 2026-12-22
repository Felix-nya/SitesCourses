// An independent C# foundations campaign. Only literal declarations are interpreted.
const typeCampaign=(()=>{
 const chapters=[
  ['Первые приборы','First instruments'],
  ['Целые числа','Whole numbers'],
  ['Точность','Precision'],
  ['Типы в работе','Putting types to work']
 ]
 const quests=[]
 let chapter=0
 function task(topic,station,solution,title,lesson,story,tip,detail,example){
  const pair=s=>s.split('|')
  quests.push({chapter,topic,station,solution,title:pair(title),brief:pair(lesson),story:pair(story),tip:pair(tip),detail:pair(detail),example})
 }
 task('int','bottle','int drops = 12;',
  'Двенадцать капель|Twelve drops',
  'Переменная хранит значение. В C# сначала пишут тип, затем имя, знак присваивания и значение. Завершает объявление точка с запятой.|A variable stores a value. In C# write its type, name, an equals sign and a value, then a semicolon.',
  'В первом котле не хватает воды. Объяви переменную drops типа int и запиши в неё число 12. Напиши объявление целиком.|The cauldron needs water. Declare an int variable named drops and set it to 12. Write the entire declaration.',
  'Слева от = напиши тип и имя через пробел. Справа поставь число без кавычек. Заверши строку знаком ;|Write the type and name separated by a space before =. Put the number without quotes after it. End with a semicolon.',
  'int хранит целое число со знаком в диапазоне от −2 147 483 648 до 2 147 483 647. Имена различают регистр. При присваивании справа записывают значение, слева — имя.|An int is a signed whole number from −2,147,483,648 to 2,147,483,647. Names are case sensitive. An assignment puts a value on the right and a name on the left.',
  'int apples = 5;')
 task('bool','burner','bool isLit = true;',
  'Горелка|The burner',
  'bool хранит одно из двух логических значений. Их записывают строчными буквами без кавычек.|A bool stores one of two logical values. Both are lowercase and unquoted.',
  'Под котлом холодно. Объяви флаг isLit типа bool со значением, которое означает, что огонь горит.|The cauldron is cold. Declare a bool flag named isLit with the value meaning the flame is on.',
  'Флаг должен быть истинным. В C# единица не заменяет логическое значение.|The flag must be true. In C#, the number one is not a Boolean.',
  'Литералы true и false обозначают истину и ложь. Значение в двойных кавычках — уже строка.|The literals true and false represent truth and falsehood. Double quotes would create a string.',
  'bool isFrozen = false;')
 task('string','label','string potion = "Moon Dew";',
  'Этикетка|The label',
  'string хранит текст. Обычный строковый литерал окружают двойными кавычками.|A string stores text. An ordinary string literal uses double quotes.',
  'Дай зелью название Moon Dew. Объяви строку potion с точным названием, сохрани заглавные буквы и пробел.|Name the potion Moon Dew. Declare a string named potion with that exact spelling and spacing.',
  'Имя переменной оставь без кавычек. Справа от = оберни оба слова вместе с пробелом в двойные кавычки.|Leave the variable name unquoted. Wrap both words and the space between them in one pair of double quotes.',
  'Строка может содержать пробелы, цифры и знаки препинания. Содержимое строк неизменяемо. Переменной можно присвоить другую строку.|A string may contain spaces, digits and punctuation. Its contents are immutable. The variable can be assigned a different string.',
  'string town = "Gold Hill";')
 task('char','label',"char rune = 'R';",
  'Одна руна|One rune',
  'char хранит одну кодовую единицу UTF-16. Для её записи используют одинарные кавычки.|A char stores one UTF-16 code unit. Character literals use single quotes.',
  'Поставь на пробку руну R. Объяви переменную rune типа char и запиши заглавную латинскую R.|Stamp the cork with R. Declare a char variable named rune containing the uppercase Latin letter R.',
  'Для char нужны одинарные кавычки с одним символом внутри. Двойные создают строку.|Use single quotes around one character for char. Double quotes create a string.',
  'Латинская буква помещается в char. Некоторые символы, например многие эмодзи, занимают две кодовые единицы и требуют строки.|A Latin letter fits in one char. Some symbols, including many emoji, take two code units and need a string.',
  "char rank = 'A';")
 chapter++
 task('byte','meter','byte light = 255;',
  'Верхняя граница|Upper limit',
  'byte занимает 8 бит и хранит целые от 0 до 255 включительно.|A byte holds an unsigned eight-bit integer from 0 to 255 inclusive.',
  'Настрой свет кристалла на максимум. Объяви переменную light типа byte и запиши самое большое допустимое число.|Set the crystal to maximum brightness. Declare a byte named light with its largest possible value.',
  'У byte есть 256 значений, начиная с нуля. Вычти единицу из 256, чтобы найти последнее.|A byte holds 256 values starting at zero. Subtract one from 256 to get the largest.',
  'Для целочисленной константы компилятор проверяет, попадает ли число в диапазон. Значение 256 в byte уже не помещается.|For an integer constant, the compiler checks the range. The value 256 will not fit in a byte.',
  'byte shade = 128;')
 task('sbyte','meter','sbyte shift = -8;',
  'Морозная поправка|Frost offset',
  'sbyte — знаковое восьмибитное целое от −128 до 127.|An sbyte is a signed eight-bit integer from −128 to 127.',
  'Охладитель просит поправку минус восемь. Объяви shift типа sbyte с этим значением.|The cooler needs an offset of minus eight. Declare an sbyte named shift with that value.',
  'Знак минус пишется перед числом. Отрицательному значению нужен знаковый тип.|Put the minus sign before the magnitude. A negative value needs a signed type.',
  'У byte и sbyte одинаковая разрядность. Различается расположение диапазона относительно нуля.|byte and sbyte use the same number of bits, but cover different ranges around zero.',
  'sbyte delta = -3;')
 task('short','meter','short pressure = -1200;',
  'Вакуумный насос|Vacuum pump',
  'short хранит 16-битное целое со знаком. Его диапазон от −32 768 до 32 767.|A short stores a signed 16-bit integer from −32,768 to 32,767.',
  'Для датчика насоса требуется знаковое 16-битное число. Объяви pressure и задай поправку −1200.|The pump needs a signed 16-bit reading. Declare pressure with an offset of -1200.',
  'Воспользуйся именем типа из заголовка. В редакторе для отрицательного числа нужен обычный дефис.|Use the type keyword in the heading. Type a normal minus sign for negative numbers.',
  'short удобен, когда внешнее устройство ожидает ровно 16 бит. Арифметика двух short в C# обычно даёт int.|Use short when a device expects 16 bits. Arithmetic on two short values normally yields int in C#.',
  'short altitude = 950;')
 task('ushort','meter','ushort capacity = 60000;',
  'Большой резервуар|Storage tank',
  'ushort хранит 16-битное число без знака, от 0 до 65 535.|A ushort is an unsigned 16-bit number from 0 through 65,535.',
  'Бак вмещает 60 000 капель. Объяви capacity как беззнаковое 16-битное число с этой вместимостью.|The tank holds 60,000 drops. Declare capacity as an unsigned 16-bit integer containing the tank size.',
  'Число больше 32 767, но меньше 65 536. Для такого диапазона подойдёт 16-битный тип без знака с буквой u в начале.|The number lies between 32,767 and 65,536. Use the unsigned 16-bit type starting with u.',
  'Буква u в имени ushort означает unsigned. Для десятичной записи достаточно цифр.|The u in ushort stands for unsigned. Decimal digits alone suffice.',
  'ushort cells = 40_000;')
 task('uint','meter','uint sparks = 3000000000U;',
  'Счётчик искр|Spark counter',
  'uint — 32-битное целое без знака. Максимум равен 4 294 967 295.|A uint is an unsigned 32-bit integer with a maximum of 4,294,967,295.',
  'Счётчик накопил три миллиарда искр. Объяви беззнаковую 32-битную переменную sparks с этим значением.|The counter recorded three billion sparks. Declare an unsigned 32-bit variable named sparks storing the count.',
  'Перепроверь количество нулей. Для беззнакового литерала можно использовать суффикс U.|Check the number of zeros. The suffix U can mark an unsigned literal.',
  'Литерал без суффикса получает первый подходящий тип среди int, uint, long и ulong. Суффикс U ограничивает выбор беззнаковыми типами.|An unsuffixed integer literal takes the first fitting type among int, uint, long and ulong. The suffix U restricts it to unsigned types.',
  'uint grains = 2_500_000_000U;')
 task('long','meter','long ticks = 9000000000L;',
  'Часы алхимика|Alchemy clock',
  'long хранит знаковое 64-битное целое. Его диапазон шире, чем у int и uint.|A long is a signed 64-bit integer with a wider range than int or uint.',
  'Сохрани девять миллиардов тактов в переменной ticks типа long.|Store nine billion ticks in a long named ticks.',
  'Суффикс L делает тип большого целого заметным при чтении.|The L suffix makes the type stand out to a reader.',
  'Прописную L легко отличить от цифры один. Знаковый 64-битный счётчик может хранить и отрицательные значения.|Uppercase L is easier to distinguish from the digit one. A signed 64-bit counter can also hold negative values.',
  'long distance = 6_000_000_000L;')
 task('ulong','meter','ulong stars = 10000000000000000000UL;',
  'Звёздный архив|Star archive',
  'ulong хранит целые от нуля до 18 446 744 073 709 551 615.|A ulong stores integers from zero to 18,446,744,073,709,551,615.',
  'Архив содержит 10 000 000 000 000 000 000 звёзд. Объяви stars как 64-битное целое без знака и сохрани число точно.|The archive contains 10,000,000,000,000,000,000 stars. Store that exact number in an unsigned 64-bit integer named stars.',
  'Разбей число на группы по три цифры справа налево. Между группами можно поставить _, а в конце числа дописать UL.|Count groups of three digits from the right. Separate groups with underscores if needed and append UL for ulong.',
  'Сочетание UL задаёт тип ulong. У этого типа нет отрицательных значений.|The UL suffix specifies ulong. Negative numbers cannot be represented.',
  'ulong atoms = 12_000_000_000_000_000_000UL;')
 chapter++
 task('float','bottle','float dose = 1.5f;',
  'Половина меры|Half measure',
  'float хранит числа с плавающей точкой одинарной точности. Литералу нужна пометка f или F.|A float stores single-precision floating-point numbers. Use the suffix f or F on a fractional literal.',
  'Отмерь полторы меры сиропа. Объяви переменную dose типа float со значением 1,5.|Measure one and a half doses of syrup. Declare a float named dose with the value 1.5.',
  'Отдели дробную часть точкой. Сразу после последней цифры добавь f, как в 2.5f. Без неё получится double.|Use a decimal point. Add f after the last digit, as in 2.5f. Without it the number is a double.',
  'float обычно даёт около 6–9 значащих цифр. Значения хранятся в двоичной форме, поэтому не все десятичные дроби представимы точно.|A float provides about 6–9 significant digits. Binary representation cannot store every decimal fraction exactly.',
  'float radius = 2.75f;')
 task('double','burner','double temperature = 36.625;',
  'Точный нагрев|Precision heat',
  'double — число двойной точности. C# использует этот тип по умолчанию для дробного литерала без суффикса.|A double has double precision. It is the default type of an unsuffixed fractional literal.',
  'Нагрей раствор до 36,625 градуса. Сохрани значение в переменной temperature типа double.|Heat the solution to 36.625 degrees. Store the reading in a double named temperature.',
  'Если ставишь суффикс, выбирай D. Для этого литерала он необязателен.|D is the optional suffix for this literal.',
  'У double около 15–17 значащих цифр. Он часто используется для научных расчётов, где допускаются погрешности.|A double has about 15–17 significant digits. It is often used for scientific work that tolerates rounding.',
  'double height = 12.125;')
 task('decimal','label','decimal price = 19.95m;',
  'Цена эликсира|Elixir price',
  'decimal хранит десятичные значения и подходит для денежных сумм. Суффикс литерала — m или M.|A decimal stores base-ten values and suits monetary amounts. Its literal suffix is m or M.',
  'Назначь цену 19,95 монеты. Объяви переменную price типа decimal с этой суммой.|Set the price to 19.95 coins. Declare a decimal named price with that amount.',
  'Для цены поставь точку между целой и дробной частью. Добавь m сразу после последней цифры, как в 3.75m.|Use a decimal point in the price. Add m after the last digit, as in 3.75m.',
  'Десятичная запись позволяет точно представить многие денежные суммы. Диапазон и точность decimal тоже ограничены.|Decimal representation captures many monetary amounts exactly. Its range and precision are still finite.',
  'decimal tax = 0.25m;')
 chapter++
 task('var','label','var codename = "Ember";',
  'Секретное имя|Code name',
  'var просит компилятор вывести тип локальной переменной из начального значения.|var asks the compiler to infer a local variable’s type from its initial value.',
  'Используй var для переменной codename и задай текст Ember. Компилятор должен вывести тип string.|Use var for codename and assign the text Ember. The compiler should infer string.',
  'Поставь var на место типа. Чтобы компилятор выбрал string, заключи текст справа от = в двойные кавычки.|Use var in place of the type. Put the text after = in double quotes so the compiler infers string.',
  'После вывода типа переменная остаётся строго типизированной. Нельзя объявить var без начального значения или вывести тип только из null.|Inferred locals are still statically typed. You cannot omit the initializer or infer a type from null alone.',
  'var message = "Hello";')
 task('int?','meter','int? reading = null;',
  'Потерянный сигнал|Missing reading',
  'Знак ? после значимого типа позволяет хранить отсутствие значения с помощью null.|A question mark after a value type lets it represent a missing value with null.',
  'Датчик ещё ничего не передал. Объяви reading как целое int с возможностью отсутствия значения и отметь отсутствие показаний.|The sensor has sent no data. Declare reading as a nullable int and represent a missing reading.',
  'Поставь ? сразу после int. Значение 0 означало бы, что датчик измерил ноль. Отсутствие показаний обозначают словом null.|Put ? immediately after int. A zero means the sensor measured zero. Use null for a missing reading.',
  'int? — короткая запись Nullable<int>. Можно проверить наличие числа через HasValue или использовать ?? для запасного значения.|int? is shorthand for Nullable<int>. HasValue tests presence and ?? supplies a fallback.',
  'int? score = null;')
 task('int[]','bottle','int[] recipe = { 2, 5, 3 };',
  'Рецепт по шагам|Recipe steps',
  'Массив хранит несколько элементов одного типа. Порядок задаётся при инициализации.|An array stores several elements of one type. Initialization defines the order.',
  'Объяви массив целых int с именем recipe. В нём должны быть три дозы в порядке приготовления — 2, 5 и 3. Используй фигурные скобки.|Declare an int array named recipe containing the doses 2, 5 and 3 in that order. Use braces.',
  'После int поставь []. Справа от = перечисли числа через запятую внутри фигурных скобок в порядке рецепта.|Put [] after int. After = list the numbers in recipe order, separated by commas inside braces.',
  'Массив — ссылочный тип. Длина задаётся при создании. Первый элемент находится по индексу 0.|An array is a reference type. Its length is fixed when created. The first element is at index zero.',
  'int[] route = { 8, 1, 4 };')
 task('var + decimal','seal','var total = 42.50m;',
  'Печать мастера|Master seal',
  'В последнем испытании важно и значение, и тип, который компилятор выведет из литерала.|The final test checks both the value and the type inferred from the literal.',
  'Собери заказ на 42,50 монеты. Объяви локальную переменную total через var так, чтобы её тип был decimal. Сумму запиши одним литералом.|Prepare an order worth 42.50 coins. Declare total with var so its inferred type is decimal. Write the sum as one literal.',
  'При var компилятор смотрит на число справа. Суффикс m задаёт decimal, а без него дробное число станет double.|With var the number on the right decides the type. The m suffix makes it decimal. Otherwise a fractional number is double.',
  'Число с точкой без суффикса даёт double. Литералы для decimal и float имеют свои суффиксы. Важно, какой тип вывел компилятор, даже если на экране числа выглядят одинаково.|A decimal point alone yields double. Decimal and float literals have distinct suffixes. Identical displayed values can have different inferred types.',
  'var ratio = 0.5f;\nvar fee = 1.25m;')
 return {quests,chapters}
})()
if(typeof module!=='undefined')module.exports=typeCampaign
