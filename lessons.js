// Each operator has a short concept, an expanded note and an example on other data.
const lessons={}
function teach(method,brief,detail,example){
 lessons[method]={brief:brief.split('|'),detail:detail.split(/(?<!\|)\|(?!\|)/),example}
}
teach('Where','Where оставляет элементы, для которых условие истинно. Порядок сохраняется.|Where keeps elements that pass a test, in their original order.',
 'Лямбда получает один элемент и возвращает bool. Знак => отделяет параметр от условия. Для сравнения используй ==, для совместных требований &&, для альтернатив ||.|A lambda takes one item and returns a bool. The => separates the parameter from the condition. Use == for equality, && for both tests and || for alternatives.',
 'items.Where(x => x.Price < 20)\nfrom x in items where x.Price < 20 select x')
teach('Select','Select преобразует каждый элемент в новое значение. Длина последовательности сохраняется.|Select transforms each item into a value, preserving the length.',
 'Параметр слева от => обозначает текущий объект. Выражение справа задаёт результат для него. Можно получить строку или число вместо целой записи.|The parameter before => represents one object. The expression after it chooses the output, such as a string or a number instead of the full record.',
 'items.Select(x => x.Price)\nfrom x in items select x.Price')
teach('Where + Select','Where выбирает подходящие записи, Select определяет, что вернуть для каждой из них.|Where filters records. Select chooses the output for each remaining record.',
 'Методы передают результат друг другу слева направо. После выбора одного свойства остальные поля исходного объекта уже недоступны. В Query фильтр ставится перед select.|Methods feed one another left to right. Once a property is projected, the original object’s other fields are no longer available. In Query put where before select.',
 'items.Where(x => x.Price > 5)\n     .Select(x => x.Title)\n\nfrom x in items\nwhere x.Price > 5\nselect x.Title')
teach('OrderBy','OrderBy сортирует по ключу от меньшего к большему.|OrderBy sorts by a key from lowest to highest.',
 'Ключ нужен для сравнения. Сам метод возвращает исходные элементы в новом порядке. Равные ключи сохраняют прежнюю очерёдность.|Keys drive comparisons. The original items are returned in a new order. Equal keys preserve their prior order.',
 'items.OrderBy(x => x.Price)\nfrom x in items orderby x.Price select x')
teach('OrderByDescending','OrderByDescending ставит большие ключи перед меньшими.|OrderByDescending puts larger keys first.',
 'Направление сортировки задаётся именем метода, а в Query — словом descending. После сортировки можно изменить форму результата.|The method name sets the direction. In Query use descending. You can project the sorted result afterwards.',
 'items.OrderByDescending(x => x.Price)\nfrom x in items orderby x.Price descending select x')
teach('ThenBy','ThenBy упорядочивает элементы с равными первичными ключами по возрастанию второго ключа.|ThenBy orders ties by a secondary key in ascending order.',
 'Повторный OrderBy назначил бы другой главный ключ. В Query перечисли ключи по приоритету через запятую.|A new OrderBy would replace the primary key. In Query separate keys with commas in priority order.',
 'items.OrderBy(x => x.Price).ThenBy(x => x.Title)\nfrom x in items orderby x.Price, x.Title select x')
teach('ThenByDescending','ThenByDescending разбирает совпадения по второму ключу от большего к меньшему.|ThenByDescending breaks ties by a descending secondary key.',
 'У каждого ключа своё направление. Можно последовательно добавлять критерии, пока порядок не определён.|Each key has its own direction. Add further criteria to resolve remaining ties.',
 'items.OrderBy(x => x.Price).ThenByDescending(x => x.Id)\nfrom x in items orderby x.Price, x.Id descending select x')
teach('Reverse','Reverse меняет порядок обхода на противоположный.|Reverse flips the traversal order.',
 'Здесь heroes имеет тип IEnumerable<Hero>. LINQ возвращает новую последовательность. У List<T> есть одноимённый метод, меняющий список на месте.|Here heroes is IEnumerable<Hero>. LINQ returns a sequence. List<T> has a different instance method with the same name that changes the list in place.',
 'items.Reverse()\n(from x in items select x).Reverse()')
teach('GroupBy','GroupBy собирает в одну группу всех, у кого совпадает выбранное свойство. Значение этого свойства называют ключом.|GroupBy puts items with the same property value into one group. That value is the key.',
 'Пусть цены товаров идут в порядке 10, 20, 10. Если сгруппировать товары по цене, получится две группы. В первой будут первый и третий товары, во второй — только второй. У первой группы g.Key равен 10, а g.Count() равен 2.\n\nВ Method укажи свойство после =>. В Query после group напиши, что складывать в группу, а после by — по какому свойству.|Suppose the prices are 10, 20, 10. Grouping by price puts the first and third items together and the second in its own group. For the first group, g.Key is 10 and g.Count() is 2. In Method, choose the key after =>. In Query, group specifies what to collect and by specifies the key.',
 'items.GroupBy(x => x.Price)\nfrom x in items\ngroup x by x.Price')
teach('GroupBy + Count','GroupBy создаёт группы. Затем Select берёт каждую группу g по очереди, а g.Count() внутри Select считает её участников.|GroupBy creates groups. Select visits each group g, and g.Count() inside Select counts its members.',
 'Допустим, цены товаров идут в порядке 10, 20, 10, 10. У трёх товаров цена 10, у одного — 20. Нужен список размеров групп [3, 1].\n\n1. GroupBy собирает товары с одинаковой ценой.\n2. В Select переменная g обозначает одну группу. Выражение g.Count() даёт одно число для этой группы. В Query имя группы задаёт into g.\n3. Если вызвать Count() сразу после GroupBy, получится одно число 2 — столько всего групп. А g.Key вернёт саму цену.|For prices 10, 20, 10, 10, three items cost 10 and one costs 20. The group sizes are [3, 1]. GroupBy collects items by price. In Select, g is one group and g.Count() returns its size. In Query, into g names the group. Calling Count() directly after GroupBy returns 2, the number of groups. g.Key gives the price.',
 'items.GroupBy(x => x.Price)\n     .Select(g => g.Count())\nfrom x in items\ngroup x by x.Price into g\nselect g.Count()')
teach('Join','Join находит для каждого элемента первой коллекции все совпадения во второй. Из каждой пары ты выбираешь, что вернуть.|Join finds all matches in the second collection for each item in the first. Choose what to return for each pair.',
 'Например, у товара ShopId равен 7. Ищем магазин, у которого Id равен 7, и берём его город. Если магазин не найден, товар пропускаем. Если два товара из одного магазина, город появится дважды.\n\nВ Method вызови Join у первой коллекции и передай четыре аргумента.\n1. shops — где искать совпадения.\n2. x => x.ShopId — номер магазина у товара.\n3. s => s.Id — номер самого магазина.\n4. (x, s) => s.City — что взять из найденной пары.\n\nВ Query ключи указывают по обе стороны от equals. В select доступны и товар x, и магазин s.|For an item with ShopId 7, find the shop with Id 7 and return its city. Missing shops produce no entry. Two items from one shop repeat the city. Method takes four arguments in order — the shops, the item key, the shop key and the result for each pair. Query compares the keys with equals. Both x and s are available in select.',
 'items.Join(shops,\n    x => x.ShopId,\n    s => s.Id,\n    (x, s) => s.City)\nfrom x in items\njoin s in shops on x.ShopId equals s.Id\nselect s.City')
teach('Join + Where','Сначала Where оставляет подходящие записи. Затем Join ищет для каждой из них пару во второй коллекции.|Where filters the records first. Join then finds a match in the second collection for each remaining record.',
 'В примере оставляем товары дороже 5. Для каждого товара сравниваем его ShopId с Id магазина. Если магазин найден, берём название товара из первой коллекции.\n\nУ Join четыре аргумента — вторая коллекция, свойство товара, свойство магазина и результат для пары. В Query фильтр where стоит перед join, а поле результата выбирается в select.|Keep items priced above 5. Match each ShopId with a shop Id. For each match, return the item title from the first collection. Join takes the other collection, the two keys and the result for each pair. In Query, put where before join and choose the result in select.',
 'items.Where(x => x.Price > 5)\n     .Join(shops, x => x.ShopId,\n           s => s.Id, (x, s) => x.Title)\nfrom x in items\nwhere x.Price > 5\njoin s in shops on x.ShopId equals s.Id\nselect x.Title')
teach('Count','Count возвращает число элементов типа int. Можно передать условие.|Count returns an int. An optional predicate narrows the count.',
 'Без аргументов учитывается вся последовательность. Предикат проверяет каждый элемент. При отсутствии совпадений результат равен нулю.|Without a predicate all items count. With a predicate each item is tested. No matches gives zero.',
 'items.Count(x => x.Price > 5)\n(from x in items where x.Price > 5 select x).Count()')
teach('LongCount','LongCount считает элементы и возвращает 64-битное целое long.|LongCount counts items and returns a 64-bit long.',
 'Предел int равен 2 147 483 647. Когда размер может быть больше, выбирают long. В тренажёре счётчик проверяется по имени оператора.|The int limit is 2,147,483,647. Choose long for larger counts. The trainer checks the operator name.',
 'items.LongCount(x => x.Price > 0)')
for(const [op,ru,en,extra,more] of [
 ['Min','минимум','the minimum','Для пустого набора int возникнет исключение.','An empty sequence of int throws.'],
 ['Max','максимум','the maximum','При равных значениях результат всё равно один.','Equal values still yield one result.'],
 ['Sum','сумму','the sum','Для пустой последовательности int результат равен нулю.','An empty sequence of int sums to zero.'],
 ['Average','среднее арифметическое','the arithmetic mean','Для последовательности int результат имеет тип double.','An int sequence returns a double.']
])teach(op,op+' вычисляет '+ru+' числовых значений.|'+op+' computes '+en+' of numeric values.',
 'Можно передать функцию выбора числа или заранее выбрать числа через Select. '+extra+'|Pass a numeric selector or project numbers with Select first. '+more,
 'items.'+op+'(x => x.Price)\n(from x in items select x.Price).'+op+'()')
teach('Any','Any проверяет, нашёлся ли хотя бы один подходящий элемент.|Any checks whether at least one match exists.',
 'Без аргументов проверяет непустоту. С условием останавливается на первом совпадении. Для пустого набора ответ false.|Without arguments it checks for a nonempty sequence. With a predicate it stops at the first match. Empty returns false.',
 'items.Any(x => x.Price < 5)')
teach('All','All проверяет выполнение условия для каждого элемента.|All checks a condition for every element.',
 'Проверка заканчивается при первом нарушении. В пустом наборе нарушителей нет, поэтому результат true.|Evaluation stops at the first failure. An empty set has no counterexample, so it returns true.',
 'items.All(x => x.Price > 0)')
teach('Contains','Contains проверяет наличие конкретного значения в последовательности.|Contains checks membership of a particular value.',
 'Аргументом служит искомое значение. В этих задачах строки различаются по регистру.|The argument is the value being sought. String comparisons here are case sensitive.',
 'items.Select(x => x.Price).Contains(12)')
teach('Skip','Skip пропускает заданное количество элементов в начале.|Skip omits a fixed number of leading items.',
 'Если пропустить больше элементов, чем есть, останется пустая последовательность. Считаются позиции в текущем порядке.|Skipping more items than exist gives an empty sequence. Positions refer to the current order.',
 'items.Skip(4)')
teach('Take','Take возвращает не больше указанного числа элементов с начала.|Take returns up to a specified number of leading items.',
 'Если элементов меньше, вернутся все. Для рейтинга сначала задай порядок.|If fewer items exist, all are returned. Define an order first for rankings.',
 'items.OrderBy(x => x.Price).Take(4)\n(from x in items orderby x.Price select x).Take(4)')
teach('Skip + Take','Skip задаёт смещение, Take ограничивает длину отрезка.|Skip sets an offset and Take limits the slice length.',
 'Так устроена разбивка на страницы. Для второй страницы по четыре записи сначала пропускают первую четвёрку.|This is how paging works. To read the second page of four, skip the first four.',
 'items.Skip(4).Take(4)')
for(const op of ['SkipWhile','TakeWhile'])teach(op,
 op==='SkipWhile'?'SkipWhile пропускает начало, пока условие истинно.|SkipWhile skips a prefix while its test holds.':'TakeWhile возвращает начало, пока условие истинно.|TakeWhile returns a prefix while its test holds.',
 'Первый false завершает проверку. TakeWhile отдаёт часть до границы, SkipWhile — от границы до конца. Where проверял бы каждый элемент.|The first false ends testing. TakeWhile returns the part before the boundary. SkipWhile keeps everything from it onward. Where tests every item.',
 'items.'+op+'(x => x.Price < 8)')
for(const [base,ru,en] of [['First','первый подходящий элемент','the first match'],['Last','последний подходящий элемент','the last match'],['Single','единственный подходящий элемент','the only match'],['ElementAt','элемент по индексу','an element by index']]){
 for(const optional of [false,true]){
  const m=base+(optional?'OrDefault':'')
  const index=base==='ElementAt'
  const note=index?'Отсчёт начинается с нуля.|Indexing starts at zero.':base==='Single'?'Несколько совпадений вызывают исключение даже у SingleOrDefault.|Multiple matches throw even for SingleOrDefault.':'Условие можно передать прямо в метод или предварительно применить Where.|Pass a predicate directly or filter with Where first.'
  teach(m,m+' возвращает '+ru+'.|'+m+' returns '+en+'.',
   note.split('|')[0]+(optional?' Если элемента нет, для Hero получится null, для int — 0.':' При отсутствии элемента возникнет исключение.')+'|'+note.split('|')[1]+(optional?' Missing values give null for Hero and 0 for int.':' A missing item throws.'),
   'items.'+m+'('+(index?'1':'x => x.Id == 12')+')')
 }
}
for(const [op,ru,en] of [
 ['Distinct','удаляет повторные значения','removes duplicate values'],
 ['Union','объединяет два набора без повторов','combines two sets without duplicates'],
 ['Intersect','возвращает общие значения без повторов','returns shared values without duplicates'],
 ['Except','оставляет уникальные значения первого набора, отсутствующие во втором','keeps unique values from the first set absent from the second']
])teach(op,op+' '+ru+'.|'+op+' '+en+'.',
 'Сначала определи тип сравниваемых значений. В задачах с именами учитывается регистр. Здесь выводим результат по первому появлению в источниках.|Choose the type of values to compare. Names are case sensitive. Here results follow first occurrence in the inputs.',
 'prices.'+op+'('+(op==='Distinct'?'':'otherPrices')+')')
teach('Where + OrderByDescending + ThenBy + Take + Select','Итоговый запрос объединяет фильтрацию, ранжирование, ограничение и проекцию.|Combine filtering, ranking, limiting and projection.',
 'После каждого шага мысленно проверяй тип элемента. Если запрос Query продолжает вызов метода, заключи запрос в скобки. В Query нет отдельного ключевого слова для Take.|Track the element type after each step. Wrap a query in parentheses before calling a method. Query has no dedicated Take keyword.',
 'items.Where(x => x.Price > 5)\n     .OrderByDescending(x => x.Price)\n     .ThenBy(x => x.Title)\n     .Take(4).Select(x => x.Title)\n(from x in items\n where x.Price > 5\n orderby x.Price descending, x.Title\n select x.Title).Take(4)')
function splitExample(example){
 const [method,query]=example.split(/\n+(?=\(?from )/)
 if(query)return [method,query]
 if(method.startsWith('items.Select'))return [method,'(from x in items select x.Price).Contains(12)']
 const match=/^items\.(LongCount|Any|First|FirstOrDefault|Last|LastOrDefault|Single|SingleOrDefault)\(x => (.+)\)$/.exec(method)
 if(match)return [method,'(from x in items\n where '+match[2]+'\n select x).'+match[1]+'()']
 return [method,method.replace(/^(\w+)\./,'(from x in $1 select x).')]
}
if(typeof module!=='undefined')module.exports=lessons
