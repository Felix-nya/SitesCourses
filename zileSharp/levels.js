// Lesson fields: topic, scene, reference expression, title, objective, hint.
const campaign=(()=>{
 const chapters=[
 ['Отбор и проекция','Filtering and projection'],['Порядок','Ordering'],['Группы и связи','Groups and joins'],
 ['Итоги','Aggregates'],['Проверки','Quantifiers'],['Части отряда','Partitioning'],['Один герой','One hero'],['Множества','Sets']
 ]
 const quests=[]
 let chapter=0
 function mission(topic,scene,solution,title,story,tip){
  quests.push({chapter,topic,scene,solution,title:title.split('|'),story:story.split('|'),tip:tip.split('|')})
 }
 mission('Where','duel','heroes.Where(h => h.Class == "Warrior")',
 'Засада на тракте|Roadside ambush',
 'Разбойник перекрыл дорогу. Отправь в бой всех воинов класса Warrior из heroes. Верни самих героев в исходном порядке. Сегодня воин один, завтра их может быть несколько.|A bandit blocks the road. Send all Warrior heroes from heroes into battle. Return whole heroes in their original order, even if the party changes.',
 'Сравни поле Class каждого героя с названием нужного класса. Возвращай героев целиком.|Compare the Class property of each hero with the requested class name in double quotes. Return whole heroes.')
 mission('Where','magic','heroes.Where(h => h.Class == "Mage" && h.Level >= 7)',
 'Урок звёздной магии|Starlight lesson',
 'К древней книге допускают только магов класса Mage, достигших 7-го уровня. Верни всех подходящих героев по порядку, включая магов ровно 7-го уровня.|Only Mage heroes of level 7 or higher may open the ancient book. Return the qualifying heroes in their original order, including level 7.',
 'Проверь два условия для одного героя. Он должен быть магом и иметь уровень не ниже 7. Объедини условия через &&.|Use && to check Class and Level on the same hero. Include level 7 in the comparison.')
 mission('Select','gate','heroes.Select(h => h.Name)',
 'Список у ворот|At the gate',
 'Стражник записывает имена всех прибывших. Преврати heroes в последовательность имён в порядке прибытия. Никого не пропускай.|The guard records every arrival. Turn heroes into a sequence of names in arrival order. Leave nobody out.',
 'В Select выбери поле Name. На каждого героя в результате должно приходиться одно имя.|Use Select to read Name once for each hero. The result should contain strings.')
 mission('Select','energy','heroes.Select(h => h.Power)',
 'Калибровка кристаллов|Calibrating crystals',
 'Каждому герою выдали кристалл. Для настройки верни значения силы Power всех героев в исходном порядке. Сохрани повторы.|Each hero received a crystal. Return every Power value in party order for calibration. Keep repeated values.',
 'В Select выбери Power каждого героя. Даже если силы совпадают, сохрани оба числа.|Select Power for each hero, keeping both values if two heroes are equally strong.')
 mission('Where + Select','beacon','heroes.Where(h => h.Level >= 10).Select(h => h.Name)',
 'Огни на перевале|Mountain beacons',
 'Зажечь маяки могут герои с уровнем от 10 включительно. Передай смотрителю только их имена в исходном порядке.|Heroes at level 10 or higher can light the beacons. Send the keeper just their names in the original order.',
 'Сначала отфильтруй героев по Level. Только после этого выбери их имена через Select.|At what point do you still have access to the hero’s level?')
 mission('Where + Select','energy','heroes.Where(h => h.Class == "Mage" && h.Mana < 40).Select(h => h.Name)',
 'Запас зелий|Potion reserve',
 'Выдай зелья магам Mage, у которых меньше 40 единиц маны. Верни их имена по порядку. При запасе ровно 40 зелье не нужно.|Give potions to Mage heroes with less than 40 Mana. Return their names in order. A reserve of exactly 40 is sufficient.',
 'В Where проверь одновременно класс и запас маны. Маг с ровно 40 единицами маны не подходит. Затем выбери имена.|Use && to check Class and Mana. Only values below 40 qualify. Select names only after filtering.')
 mission('Where + Select','gate','heroes.Where(h => h.Class == "Archer" || h.Class == "Warrior").Select(h => h.Power)',
 'Ремонт оружия|Weapon repairs',
 'Кузнец обслуживает лучников Archer и воинов Warrior. Верни силу Power каждого клиента в порядке очереди. Остальные классы пропусти.|The smith serves Archer and Warrior heroes. Return each customer’s Power in queue order. Ignore other classes.',
 'Сравни Class с каждым из двух классов отдельно. Достаточно одного совпадения, поэтому используй оператор «или». Затем выбери Power.|Compare Class with each allowed class separately. Combine the two checks with the OR operator, then select Power.')
 chapter++
 mission('OrderBy','march','heroes.OrderBy(h => h.Level)',
 'Дозор на рассвете|Dawn patrol',
 'Новички выходят первыми. Построй всех героев по возрастанию уровня и верни объекты Hero. При равенстве сохрани прежний порядок.|New recruits march first. Return all Hero objects in ascending level order. Keep the original order for ties.',
 'Передай в OrderBy поле Level. Сортировка сама вернёт целых героев в новом порядке.|OrderBy takes Level as the sorting key and returns whole heroes.')
 mission('OrderByDescending','march','heroes.OrderByDescending(h => h.Power).Select(h => h.Name)',
 'Силовая проба|Trial of strength',
 'Внеси в летопись имена всех участников от самого сильного до самого слабого по Power. При равенстве сохрани порядок регистрации.|Record all names from highest to lowest Power. Break ties by registration order.',
 'Сначала отсортируй героев по убыванию Power. Затем выбери имена через Select.|Sort by Power in descending order before selecting names.')
 mission('ThenBy','march','heroes.OrderByDescending(h => h.Level).ThenBy(h => h.Name)',
 'Старший патруль|Senior patrol',
 'Верни героев от старших уровней к младшим. Внутри одного уровня поставь имена в алфавитном порядке.|Return heroes from highest to lowest level. Within each level, order names alphabetically.',
 'Сначала расставь героев по убыванию уровня. Для героев одного уровня используй ThenBy по имени.|Sort by descending Level first. Break ties with ThenBy on Name.')
 mission('ThenByDescending','march','heroes.OrderBy(h => h.Class).ThenByDescending(h => h.Power)',
 'Три знамени|Three banners',
 'Построй героев по названию класса в алфавитном порядке. В каждом классе сильнейший по Power идёт первым. Верни героев целиком.|Arrange heroes alphabetically by Class. Within each class, put the highest Power first. Return complete heroes.',
 'Сначала отсортируй героев по Class с помощью OrderBy. Внутри каждого класса поставь самых сильных первыми через ThenByDescending.|Order by Class, then use ThenByDescending on Power within each class.')
 mission('Reverse','march','heroes.Reverse()',
 'Отступление|Retreat',
 'Мост закрыт. Разверни всю колонну heroes так, чтобы последний стал первым. Верни героев, ничего не сортируя по характеристикам.|The bridge is blocked. Turn the whole column around so the last hero is first. Return heroes without sorting by attributes.',
 'Вызови Reverse у исходной коллекции. В скобках ничего писать не нужно.|Call Reverse on the original sequence with empty parentheses.')
 chapter++
 mission('GroupBy','groups','heroes.GroupBy(h => h.Class)',
 'Лагерь у реки|Riverside camp',
 'Разбей героев на группы по классу. Верни сами группы с ключом Class и всеми участниками. Сохрани порядок первого появления классов.|Group the heroes by class. Return the groups themselves with Class as the key and all their members. Preserve first appearance order.',
 'Передай в GroupBy свойство Class. Тогда все маги окажутся вместе, даже если у них разные уровни. Верни сами группы.|Group by Class so all mages stay together regardless of level. Return the groups themselves.')
 mission('GroupBy + Count','groups','heroes.GroupBy(h => h.Level).Select(g => g.Count())',
 'Палатки для учеников|Apprentice tents',
 'Для каждого уровня подготовь отдельную палатку. Верни число жильцов каждой палатки по порядку первого появления уровней. Пустые палатки не нужны.|Prepare a tent for each level. Return the number of occupants per tent, ordered by the first appearance of each level. Skip empty tents.',
 'Сгруппируй героев по Level. Затем в Select вызови g.Count() для каждой группы g. В Query дай группе имя через into g и напиши select g.Count().|Group heroes by Level. Inside Select call g.Count() for each group g. In Query, name the group with into g and use select g.Count().')
 mission('Join','links','heroes.Join(guilds, h => h.GuildId, g => g.Id, (h,g) => g.Name)',
 'Печати гильдий|Guild seals',
 'Сопоставь GuildId героя с Id гильдии из guilds. Для каждого совпадения выдай название гильдии в порядке героев. Пропусти героев без пары и сохрани повторы.|Match each hero’s GuildId to Id in guilds. Return a guild name per match in hero order. Skip unmatched heroes and keep duplicates.',
 'Сравни h.GuildId героя с g.Id гильдии. Когда номера совпадут, выбери g.Name. У героя тоже есть Name, поэтому проверь, у кого берёшь имя.|Match h.GuildId with g.Id. For each match return g.Name. Both objects have a Name, so check which one you use.')
 mission('Join + Where','links','heroes.Where(h => h.Level >= 10).Join(guilds, h => h.GuildId, g => g.Id, (h,g) => h.Name)',
 'Послы совета|Council delegates',
 'Совет принимает героев уровня 10 и выше только из зарегистрированных гильдий. Свяжи GuildId с Id из guilds и верни имена героев по порядку совпадений.|The council accepts level 10+ heroes from registered guilds only. Match GuildId to Id in guilds and return heroes’ names in match order.',
 'Сначала оставь героев уровня 10 и выше. Затем свяжи h.GuildId с g.Id. Из каждой пары возьми имя героя h.Name.|Filter to level 10 or higher, then match h.GuildId with g.Id. Take h.Name from each pair.')
 chapter++
 mission('Count','energy','heroes.Count(h => h.Class == "Archer")',
 'Связки стрел|Arrow bundles',
 'Каждому лучнику Archer нужна одна связка стрел. Верни одно число — сколько связок выдать всему отряду.|Each Archer needs one bundle of arrows. Return a single count of bundles for this party.',
 'Передай в Count условие, которое проверяет класс героя. Счётчик учтёт только лучников.|Give Count a condition on Class so only archers contribute to the total.')
 mission('LongCount','energy','heroes.LongCount()',
 'Перепись королевства|Kingdom census',
 'Перепись может охватить миллиарды записей. Посчитай всех героев в heroes и верни число типа long.|The census may grow to billions of records. Count every hero in heroes and return a long.',
 'Нужно посчитать весь отряд. Вызови LongCount без условия, чтобы получить число типа long.|The counter type matters even when today’s party is small.')
 mission('Min','energy','heroes.Min(h => h.Mana)',
 'Последняя искра|Last spark',
 'Узнай самый маленький запас маны во всём отряде. Нужна величина, а не герой.|Find the lowest Mana reserve in the whole party. Return the value itself.',
 'Внутри Min укажи, какое свойство сравнивать. Здесь нужен запас маны.|Inside Min choose Mana as the property to compare.')
 mission('Max','energy','heroes.Where(h => h.Class == "Warrior").Max(h => h.Power)',
 'Рекорд арены|Arena record',
 'Определи наибольшую силу Power среди воинов Warrior. Верни одно число. На арену всегда приходит хотя бы один воин.|Find the highest Power among Warrior heroes. Return one number. At least one warrior always attends.',
 'Сначала через Where оставь только воинов. Затем найди максимальное значение Power среди них.|Filter out everyone except warriors before taking the maximum Power.')
 mission('Sum','energy','heroes.Sum(h => h.Power)',
 'Таран|Battering ram',
 'Каждый герой вкладывает всю силу Power в удар тарана. Верни суммарную силу одного удара всего отряда.|Every hero adds their full Power to the ram. Return the total strength of one strike.',
 'Укажи в Sum свойство Power. Сила каждого героя должна войти в сумму.|Select Power inside Sum. Two heroes with equal power should both contribute.')
 mission('Average','energy','heroes.Average(h => h.Level)',
 'Баланс испытания|Balancing the trial',
 'Хранитель подбирает сложность по среднему арифметическому уровней всех героев. Верни значение без округления.|The keeper scales difficulty by the arithmetic mean of all hero levels. Return it without rounding.',
 'Укажи в Average поле Level. Метод сам сложит уровни и разделит сумму на число героев.|Pass Level to Average. The method handles the division for you.')
 chapter++
 mission('Any','signal','heroes.Any(h => h.Class == "Mage" && h.Mana >= 70)',
 'Аварийный портал|Emergency portal',
 'Можно ли открыть портал? Верни bool. Достаточно одного мага Mage с запасом маны не ниже 70.|Can the portal open? Return a bool. One Mage with at least 70 Mana is enough.',
 'Внутри Any объедини проверку класса и запаса маны через &&. Обе проверки должен пройти один и тот же герой.|Check both Class and Mana inside Any using && so one hero meets both requirements.')
 mission('All','signal','heroes.All(h => h.Level >= 8)',
 'Ледяная переправа|Ice crossing',
 'Отряд допускают на лёд, только если каждый достиг уровня 8. Верни bool для всего отряда.|The party may cross only if everyone is at least level 8. Return one bool for the entire party.',
 'Внутри All запиши условие для одного героя. Если хотя бы один герой ниже нужного уровня, получится false.|Give All a condition on one hero. A single hero below the threshold makes it false.')
 mission('Contains','signal','heroes.Select(h => h.Name).Contains("Mira")',
 'Поиск разведчицы|Missing scout',
 'Проверь, встречается ли имя Mira среди имён героев. Используй проверку принадлежности значения и верни bool.|Check whether Mira occurs among the heroes’ names. Use value membership and return a bool.',
 'Сначала получи имена через Select. Теперь Contains сможет искать строку в списке строк.|Select names before calling Contains so you can search a sequence of strings.')
 chapter++
 mission('Skip','gate','heroes.Skip(2)',
 'Смена караула|Changing the guard',
 'Первые два героя уже отдежурили. Верни оставшуюся часть очереди heroes целиком и в прежнем порядке.|The first two heroes have already served. Return the remaining heroes in the same order.',
 'Передай в Skip количество героев, которых нужно пропустить в начале списка.|Pass Skip the number of heroes to drop from the front.')
 mission('Take','podium','heroes.OrderByDescending(h => h.Level).Take(2)',
 'Два чемпиона|Two champions',
 'Верни двух героев самого высокого уровня, начиная с лидера. При равенстве выше тот, кто раньше стоял в списке.|Return the two highest-level heroes, leader first. Earlier arrivals win ties.',
 'Сначала поставь героев с самым высоким уровнем в начало списка. Затем возьми нужное количество через Take.|Order by Level descending, then use Take to keep the required number.')
 mission('Skip + Take','march','heroes.Skip(2).Take(3)',
 'Второй экипаж|Second crew',
 'В первой лодке уже сидят два героя. Верни следующий экипаж из трёх героев, начиная с третьей позиции. Сохрани порядок.|Two heroes boarded the first boat. Return the next three heroes starting at the third position. Keep their order.',
 'Сначала вызови Skip, чтобы пропустить первых героев. Затем передай в Take размер команды.|Use Skip to reach the start of the group, then pass the group size to Take.')
 mission('SkipWhile','gate','heroes.SkipWhile(h => h.Level < 10)',
 'Следопыт|Trailblazer',
 'До первого героя уровня 10 или выше все ждут у реки. Верни этого героя и весь хвост очереди, даже если дальше идут новички.|Everyone before the first level 10+ hero stays behind. Return that hero and the entire remaining queue, including later novices.',
 'В SkipWhile укажи условие для тех, кого нужно пропускать. Как только оно нарушится, этот герой и все следующие попадут в результат.|In SkipWhile test which heroes to skip. The first hero who fails that test and everyone after them stay.')
 mission('TakeWhile','gate','heroes.TakeWhile(h => h.Mana >= 30)',
 'Непрерывная цепь|Unbroken chain',
 'Верни героев с начала очереди до первого, у кого меньше 30 маны. Нарушителя и всех за ним оставь на месте.|Return heroes from the front until the first one with less than 30 Mana. Leave that hero and everyone behind them in place.',
 'В TakeWhile укажи, сколько маны нужно для участия. На первом герое с недостатком маны отбор закончится.|In TakeWhile check for enough Mana. The first failure ends the selection even if a later hero qualifies.')
 chapter++
 mission('First','podium','heroes.First(h => h.Class == "Archer")',
 'Передовой дозор|Advance scout',
 'Найди первого лучника Archer в очереди. Нужен один объект Hero. Лучник гарантированно есть.|Find the first Archer in line. Return one Hero object. An archer is guaranteed.',
 'В First проверь класс героя. Метод вернёт первого подходящего лучника целиком.|Give First a condition on Class to return the first archer as a whole hero.')
 mission('FirstOrDefault','podium','heroes.FirstOrDefault(h => h.Level >= 18)',
 'Запасной вожак|Reserve leader',
 'Верни первого героя уровня 18 и выше. Если подходящих нет, верни null вместо ошибки.|Return the first hero at level 18 or above. If there is no match, return null without throwing.',
 'Передай в FirstOrDefault условие по Level. Если никто не подойдёт, метод вернёт null.|Pass a Level condition to FirstOrDefault. If nobody qualifies, it returns null.')
 mission('Last','podium','heroes.Last(h => h.Class == "Mage")',
 'Замыкающий маг|Rear mage',
 'Последний маг Mage в очереди ставит защитный барьер. Верни этого героя. Хотя бы один маг есть.|The last Mage in the queue casts a shield. Return that hero. There is at least one mage.',
 'В Last проверь, что герой — маг. Сортировать отряд не нужно.|Check for a mage inside Last. Keep the current order.')
 mission('LastOrDefault','podium','heroes.LastOrDefault(h => h.Mana > 85)',
 'Последний резерв|Final reserve',
 'Найди последнего героя, у которого больше 85 маны. Верни его целиком или null, если резерв исчерпан.|Find the last hero with more than 85 Mana. Return that hero or null if no reserve remains.',
 'В LastOrDefault сравни Mana с порогом. Если подходящих героев несколько, вернётся последний.|Compare Mana with the threshold inside LastOrDefault. The final match wins.')
 mission('Single','podium','heroes.Single(h => h.Name == "Mira")',
 'Хранитель ключа|Key keeper',
 'Найди единственную героиню с именем Mira. Верни Hero. Выбери метод, который обнаружил бы дубликат как ошибку.|Find the unique hero named Mira. Return a Hero using a method that would treat a duplicate as an error.',
 'В Single сравни Name с искомым именем. Этот метод проверит, что совпадение ровно одно.|Check Name inside Single. The method verifies that exactly one hero matches.')
 mission('SingleOrDefault','podium','heroes.SingleOrDefault(h => h.Name == "Orin")',
 'Тайный агент|Secret agent',
 'В реестре может быть один Orin или ни одного. Верни героя или null. Дубликат должен считаться ошибкой.|The roster may contain one Orin or none. Return that hero or null. A duplicate must count as an error.',
 'Передай условие по имени в SingleOrDefault. При нуле совпадений получишь null, а при двух — ошибку.|Give SingleOrDefault a condition on Name. No match returns null, but duplicates cause an error.')
 mission('ElementAt','podium','heroes.ElementAt(3)',
 'Четвёртый гонец|Fourth messenger',
 'Передай письмо четвёртому герою в исходном строю. Верни героя по индексу. В строю не меньше четырёх героев.|Deliver the letter to the fourth hero in formation. Return that hero by index. There are at least four heroes.',
 'У первого героя индекс 0. Чтобы получить индекс, вычти единицу из номера места.|Indices start at zero. Subtract one from the seat number.')
 mission('ElementAtOrDefault','podium','heroes.ElementAtOrDefault(7)',
 'Восьмое кресло|Eighth seat',
 'Верни восьмого героя очереди по индексу. Если героев меньше восьми, верни null.|Return the eighth hero by index. If there are fewer than eight heroes, return null.',
 'Вычти единицу из номера места. Передай индекс в ElementAtOrDefault, чтобы при отсутствии героя получить null.|Subtract one from the seat number and use ElementAtOrDefault so a missing hero returns null.')
 chapter++
 mission('Distinct','groups','heroes.Select(h => h.Class).Distinct()',
 'Знаки профессий|Class insignia',
 'Для каждого представленного класса нужна одна эмблема. Верни названия классов без повторов в порядке первого появления.|Each represented class needs one emblem. Return unique class names in order of first appearance.',
 'Сначала выбери Class у каждого героя, затем удали повторы с помощью Distinct.|Select Class before calling Distinct to remove repeated class names.')
 mission('Union','links','heroes.Select(h => h.Name).Union(reserve)',
 'Общий сбор|Joint muster',
 'Объедини имена героев и список запасных reserve. Верни каждое имя один раз. Сначала идут имена из heroes, затем новые из reserve.|Combine hero names with the reserve list. Return each name once, keeping hero names first and then new names from reserve.',
 'Получи имена героев через Select. Передай reserve в Union, чтобы собрать имена из обоих списков без повторов.|Select names and pass reserve to Union to combine the lists without duplicates.')
 mission('Intersect','links','heroes.Select(h => h.Name).Intersect(reserve)',
 'Двойная запись|Double booking',
 'Какие имена есть и в отряде, и в reserve? Верни совпадения без повторов в порядке heroes.|Which names occur both in the party and in reserve? Return unique matches in heroes order.',
 'Сначала выбери имена героев. Затем используй Intersect, чтобы оставить только те, которые есть и в reserve.|Select hero names, then call Intersect with reserve to keep names in both lists.')
 mission('Except','links','heroes.Select(h => h.Name).Except(reserve)',
 'Свободный отряд|Available party',
 'Героев из reserve уже вызвали на службу. Верни имена остальных из heroes без повторов, сохранив исходный порядок.|Names in reserve are already on duty. Return the other names from heroes without duplicates, preserving order.',
 'Сначала выбери имена героев. Передай reserve в Except, чтобы убрать из результата всех резервистов.|Select hero names, then pass reserve to Except to remove reservists.')
 mission('Where + OrderByDescending + ThenBy + Take + Select','march','heroes.Where(h => h.Level >= 8).OrderByDescending(h => h.Power).ThenBy(h => h.Name).Take(3).Select(h => h.Name)',
 'Финал. Королевская стража|Finale. Royal guard',
 'Набери до трёх героев уровня 8 и выше. Сначала идут сильнейшие по Power, при равенстве решает имя по алфавиту. Верни только имена в порядке отбора.|Recruit up to three heroes at level 8 or higher. Highest Power first, breaking ties alphabetically by name. Return only names in selection order.',
 'Начни с фильтра по уровню. Отсортируй по убыванию силы, при равенстве — по имени. Возьми первых трёх и только потом выбери имена.|Filter by Level, sort by descending Power and break ties by Name. Take the top three before selecting names.')

 // All visible and alternate rosters are deterministic. Keep exercise invariants across variants.
 const names='Mira Rolf Iris Sora Edan Finn Vera Lux Kira Leon Ada Bram Luna Kai Tara Uma Nell Boris Orin Pax Nico Ren Aria Dax Finnick'.split(' ')
 function data(i,seed=0){
  const q=quests[i],topic=q.topic
  const n=seed===16?12:seed?5+seed%4:Math.min(8,5+Math.floor(i/9))
  const heroes=Array.from({length:n},(_,j)=>{
   const k=i*7+j*3+seed*11
   const h={Name:names[k%names.length],Class:['Archer','Mage','Warrior'][(i+j+seed)%3],Level:3+(k*7+seed*j)%16}
   if(i>=3)h.Power=12+((k*5+seed)%13)*4
   if(i>=5)h.Mana=(k*7+seed*5)%20*5
   if(i>=14)h.GuildId=1+(k+seed)%4
   return h
  })
  if(!seed){
   if(i===1)heroes.forEach((h,j)=>{h.Class=['Mage','Warrior','Mage','Archer','Mage'][j];h.Level=[7,16,3,9,12][j]})
   if(i===4)heroes.forEach((h,j)=>h.Level=[10,4,14,9,12][j])
   if(i===5)heroes.forEach((h,j)=>{h.Class=['Mage','Mage','Archer','Warrior','Mage'][j];h.Mana=[15,40,5,55,30][j]})
   if([7,9,13].includes(i))heroes[0].Level=heroes[3].Level=12
   if(i===8||i===42)heroes[0].Power=heroes[3].Power=60
   if(i===42)heroes[0].Level=heroes[3].Level=12
   if(i===22)heroes.find(h=>h.Class==='Mage').Mana=75
   if(i===28)heroes.forEach((h,j)=>h.Level=[3,9,10,5,8,12,4,15][j])
   if(i===29)heroes.forEach((h,j)=>h.Mana=[60,30,40,25,80,10,90,35][j])
  }
  if(i===23&&seed===1)heroes.forEach(h=>h.Level=Math.max(h.Level,8))
  // Deliberate edge cases: equal primary keys, inclusive limits and weak leaders.
  if(i===1&&seed===6)heroes.forEach((h,j)=>{h.Class='Mage';h.Level=j===0?7:6})
  if(i===4&&seed===3)heroes.forEach((h,j)=>h.Level=j+8)
  if(i===5&&seed===4)heroes.forEach((h,j)=>{h.Class='Mage';h.Mana=38+j})
  if(i===42&&seed===5)heroes.forEach((h,j)=>{h.Level=j<2?8:7;h.Power=30})
  if(i===22&&seed===2)heroes.forEach(h=>h.Mana=10)
  if(i===31&&seed===1)heroes.forEach(h=>h.Level=4)
  if(i===33&&seed===1)heroes[0].Mana=90
  if(['Contains','Single','SingleOrDefault'].includes(topic)){
   const target=topic==='SingleOrDefault'?'Orin':'Mira'
   heroes.forEach(h=>{if(h.Name===target)h.Name='Zoe'})
   if(topic==='Single'||(topic==='Contains'?seed%2===0:seed%2===1))heroes[(seed+2)%n].Name=target
  }
  if(topic==='LastOrDefault'&&seed%2===0)heroes.forEach(h=>h.Mana=Math.min(h.Mana,85))
  const env={heroes}
  if(q.chapter===2&&topic.startsWith('Join'))env.guilds=[{Id:2,Name:'Oak'},{Id:1,Name:'Moon'},{Id:3,Name:'Fox'}]
  if(['Union','Intersect','Except'].includes(topic))env.reserve=[heroes[n-1].Name,'Nova',heroes[1].Name,'Nova','Rune']
  return env
 }
 return {quests,chapters,data}
})()
if(typeof module!=='undefined')module.exports=campaign
