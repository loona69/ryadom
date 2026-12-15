/* «Рядом» — паспорт ребёнка. Вопросы, варианты и примеры живут здесь (NFR-43):
   формулировки правятся без переписывания кода. {name} — имя ребёнка, {Name} — с большой буквы.
   Вопросы построены так, чтобы имя стояло в именительном падеже: склонять не нужно. */

window.RY = window.RY || {};

/* Шкалы для разделов по желанию */
RY.SCALES = {
  self:  [['self', 'Сам'], ['help', 'С помощью'], ['notyet', 'Пока нет']],
  avoid: [['avoid', 'Избегает'], ['usual', 'Как все'], ['seek', 'Ищет']],
  pain:  [['low', 'Снижена'], ['usual', 'Как у всех'], ['high', 'Повышена']],
  motor: [['easy', 'Легко'], ['hard', 'С трудом']],
  freq:  [['often', 'Часто'], ['sometimes', 'Иногда'], ['rarely', 'Редко']],
  point: [['yes', 'Да'], ['sometimes', 'Иногда'], ['notyet', 'Пока нет']],
  know:  [['many', 'Многие'], ['some', 'Некоторые'], ['notyet', 'Пока нет']]
};

/* Ядро: 7 экранов, 10 обязательных ответов */
RY.CORE = [
  {
    id: 'child', nav: 'Ребёнок', title: 'Расскажите о ребёнке',
    lead: 'Начнём с главного. Подробности можно добавить позже.',
    questions: [
      { id: 'name', type: 'text', label: 'Как зовут ребёнка?', hint: 'Так, как зовут дома. Например: Миша', required: true, max: 40, short: 'Имя ребёнка' },
      { id: 'surname', type: 'text', label: 'Фамилия', hint: 'Пригодится, если центр просит ФИО', optional: true, max: 60 },
      { id: 'birth', type: 'monthyear', label: 'Месяц и год рождения', hint: 'Точная дата не нужна: специалисту важен возраст', required: true, short: 'Месяц и год рождения' },
      { id: 'photo', type: 'photo', label: 'Фото', hint: 'Специалисту будет проще узнать ребёнка при встрече', optional: true }
    ]
  },
  {
    id: 'contact', nav: 'Кто заполняет', title: 'Кто заполняет анкету?',
    lead: 'Специалист позвонит, если захочет что-то уточнить перед встречей.',
    questions: [
      { id: 'contact', type: 'contact', required: true, short: 'Кто заполняет и телефон' }
    ]
  },
  {
    id: 'request', nav: 'Заключение и запрос', title: 'Заключение и запрос',
    questions: [
      { id: 'diagnosis', type: 'single', label: 'Есть ли заключение специалиста?', hint: 'Можно не указывать: анкета всё равно поможет', required: true, short: 'Заключение', hideToggle: true,
        options: [['ras', 'РАС'], ['zpr', 'ЗПР'], ['zrr', 'ЗРР'], ['other', 'Другое', 'Какое заключение'], ['none', 'Пока нет заключения'], ['skip', 'Не хочу указывать']] },
      { id: 'goals', type: 'multi', max: 3, custom: true, label: 'С чем сейчас больше всего нужна помощь?', hint: 'Выберите до трёх: с этого специалист начнёт работу', required: true, short: 'С чем нужна помощь',
        options: [['speech', 'Речь и общение'], ['understand', 'Понимание речи'], ['behavior', 'Поведение и вспышки'], ['selfcare', 'Самообслуживание'], ['sleep', 'Сон'], ['food', 'Еда'], ['senses', 'Ощущения'], ['play', 'Игра с детьми'], ['school', 'Подготовка к саду или школе'], ['study', 'Учёба']] }
    ]
  },
  {
    id: 'communication', nav: 'Общение', title: 'Общение',
    questions: [
      { id: 'wants', type: 'multi', custom: true, label: 'Как {name} показывает, что чего-то хочет?', hint: 'Например: говорит «пить» или ведёт к холодильнику', required: true, short: 'Как показывает, что хочет',
        options: [['words', 'Словами'], ['phrases', 'Короткими фразами'], ['gestures', 'Жестами или ведёт за руку'], ['pecs', 'Карточками (PECS)'], ['aac', 'Планшетом (АДК)'], ['cry', 'Плачем или криком']] },
      { id: 'understands', type: 'single', optional: true, label: '{Name} понимает простые просьбы: «дай», «иди сюда»?',
        options: [['yes', 'Понимает'], ['gesture', 'С подсказкой жестом'], ['notyet', 'Пока почти нет'], ['dk', 'Не знаю']] }
    ]
  },
  {
    id: 'health', nav: 'Здоровье', title: 'Здоровье',
    lead: 'Это важно для безопасности на занятии: специалисты часто поощряют угощением.',
    questions: [
      { id: 'allergy', type: 'single', label: 'Есть продукты, которые {name} не переносит, или аллергия?', required: true, short: 'Аллергия',
        options: [['no', 'Нет'], ['yes', 'Да', 'Что именно'], ['dk', 'Не знаю']] },
      { id: 'meds', type: 'single', label: '{Name} принимает лекарства? Бывают приступы или другие состояния, о которых важно знать?', required: true, short: 'Лекарства и состояния',
        options: [['no', 'Нет'], ['yes', 'Да', 'Что именно и что делать, если это случится']] }
    ]
  },
  {
    id: 'likes', nav: 'Что любит', title: 'Что любит',
    questions: [
      { id: 'likes', type: 'multi', custom: true, label: 'Что {name} любит больше всего?', hint: 'Специалист поймёт, чем заинтересовать на занятии', required: true, short: 'Что любит',
        groups: [
          { label: 'Еда', options: [['cookie', 'Печенье'], ['fruit', 'Фрукты'], ['juice', 'Сок'], ['bagels', 'Сушки']] },
          { label: 'Игрушки', options: [['cars', 'Машинки'], ['bubbles', 'Мыльные пузыри'], ['blocks', 'Конструктор'], ['puzzles', 'Пазлы'], ['balls', 'Мячи']] },
          { label: 'Занятия', options: [['cartoons', 'Мультфильмы'], ['music', 'Музыка и песни'], ['drawing', 'Рисование'], ['books', 'Книжки'], ['water', 'Вода']] },
          { label: 'Движение и места', options: [['swing', 'Качели'], ['trampoline', 'Батут'], ['walks', 'Прогулки'], ['pool', 'Бассейн']] }
        ] },
      { id: 'calm', type: 'multi', custom: true, optional: true, label: 'Что помогает, когда {name} волнуется?',
        options: [['silence', 'Тишина'], ['hug', 'Крепко обнять'], ['notouch', 'Не трогать'], ['favthing', 'Любимая вещь'], ['cartoon', 'Мультфильм'], ['move', 'Движение'], ['quiet', 'Тихое место']] }
    ]
  },
  {
    id: 'hard', nav: 'Что тяжело', title: 'Что тяжело',
    questions: [
      { id: 'hard', type: 'multi', custom: true, label: 'От чего {name} может расстроиться или устать?', hint: 'Специалист постарается этого избежать на первой встрече', required: true, short: 'Что тяжело',
        options: [['loud', 'Громкие звуки'], ['kids', 'Крики детей'], ['crowd', 'Толпа'], ['light', 'Яркий или мерцающий свет'], ['touch', 'Прикосновения'], ['newplace', 'Новые места'], ['wait', 'Ожидание'], ['refusal', 'Отказ, слово «нет»'], ['switch', 'Смена занятия']] }
    ]
  }
];

RY.REACT = [['cry', 'Плачет'], ['shout', 'Кричит'], ['run', 'Уходит или убегает'], ['freeze', 'Замирает'], ['floor', 'Падает на пол'], ['hit', 'Может ударить'], ['selfharm', 'Может сделать себе больно'], ['calm', 'Справляется спокойно']];
RY.HELP = [['warn', 'Предупредить заранее'], ['schedule', 'Показать картинку или расписание'], ['time', 'Дать время'], ['distract', 'Отвлечь любимым'], ['hug', 'Крепко обнять'], ['quiet', 'Увести в тихое место'], ['wait', 'Не трогать и подождать']];

/* 9 разделов по желанию. Первые три — в MVP сразу: их шкалы через несколько месяцев покажут прогресс */
RY.SECTIONS = [
  { id: 'selfcare', title: 'Самообслуживание', lead: 'Отметьте, что {name} делает сам, а с чем пока нужна помощь.', ask: 'Что получается самому, а с чем нужна помощь',
    items: [
      { id: 'toilet', type: 'scale', scale: 'self', label: 'Туалет' },
      { id: 'hands', type: 'scale', scale: 'self', label: 'Мытьё рук' },
      { id: 'teeth', type: 'scale', scale: 'self', label: 'Чистка зубов' },
      { id: 'spoon', type: 'scale', scale: 'self', label: 'Ест ложкой' },
      { id: 'cup', type: 'scale', scale: 'self', label: 'Пьёт из кружки' },
      { id: 'dress', type: 'scale', scale: 'self', label: 'Одевается' },
      { id: 'shoes', type: 'scale', scale: 'self', label: 'Обувается' },
      { id: 'buttons', type: 'scale', scale: 'self', label: 'Застёжки и пуговицы' }
    ] },
  { id: 'senses', title: 'Ощущения и движение', lead: '«Избегает» — например, закрывает уши или уходит. «Ищет» — сам тянется к этому ощущению.', ask: 'Как реагирует на звуки, свет, прикосновения',
    items: [
      { id: 'sound', type: 'scale', scale: 'avoid', label: 'Звуки' },
      { id: 'light', type: 'scale', scale: 'avoid', label: 'Свет' },
      { id: 'touch', type: 'scale', scale: 'avoid', label: 'Прикосновения' },
      { id: 'clothes', type: 'scale', scale: 'avoid', label: 'Одежда, мокрое и липкое' },
      { id: 'smell', type: 'scale', scale: 'avoid', label: 'Запахи и вкусы' },
      { id: 'pain', type: 'scale', scale: 'pain', label: 'Чувствительность к боли' },
      { id: 'gross', type: 'scale', scale: 'motor', label: 'Бег, прыжки, лестница' },
      { id: 'fine', type: 'scale', scale: 'motor', label: 'Карандаш и мелкие предметы' }
    ] },
  { id: 'behavior', title: 'Если случилось…', specTitle: 'Поведение в ситуациях', lead: 'Как {name} обычно реагирует и что помогает. Отметьте только то, что бывает.', ask: 'Как реагирует на «нет», ожидание, новое место и что помогает',
    items: [
      { id: 'no', type: 'situation', label: 'Когда слышит «нет»' },
      { id: 'transition', type: 'situation', label: 'Переход от игры к занятию' },
      { id: 'wait', type: 'situation', label: 'Нужно подождать' },
      { id: 'crowd', type: 'situation', label: 'Много людей вокруг' },
      { id: 'newplace', type: 'situation', label: 'Новое место' },
      { id: 'dislike', type: 'situation', label: 'Когда что-то не понравилось' },
      { id: 'overload', type: 'situation', label: 'Когда очень тяжело, сильная перегрузка' },
      { id: 'safety', type: 'multi', custom: true, label: 'Что важно для безопасности',
        options: [['run', 'Может убежать на улице'], ['mouth', 'Тянет в рот несъедобное'], ['climb', 'Залезает высоко'], ['selfharm', 'Может сделать себе больно'], ['hit', 'Может ударить других'], ['none', 'Ничего такого нет']] },
      { id: 'repeat', type: 'multi', custom: true, label: 'Повторяющиеся движения и ритуалы: что важно не прерывать',
        options: [['rock', 'Раскачивается'], ['flap', 'Машет руками'], ['spin', 'Кружится'], ['line', 'Выстраивает предметы в ряд'], ['echo', 'Повторяет фразы'], ['route', 'Один и тот же маршрут или порядок']] }
    ] },
  { id: 'speech', title: 'Речь и понимание', ask: 'Как говорит и понимает речь',
    items: [
      { id: 'talks', type: 'single', label: 'Как говорит сейчас', options: [['none', 'Пока не говорит'], ['words', 'Отдельные слова'], ['phrases', 'Короткие фразы'], ['sentences', 'Предложениями']] },
      { id: 'echo', type: 'scale', scale: 'freq', label: 'Повторяет фразы из мультфильмов' },
      { id: 'point', type: 'scale', scale: 'point', label: 'Показывает пальцем' },
      { id: 'eyes', type: 'scale', scale: 'freq', label: 'Смотрит в глаза' },
      { id: 'twostep', type: 'scale', scale: 'self', label: 'Просьбы из двух шагов: «возьми и принеси»' },
      { id: 'clarity', type: 'single', label: 'Насколько понятна речь', options: [['all', 'Понятна всем'], ['close', 'Понятна близким'], ['notyet', 'Пока непонятна']] }
    ] },
  { id: 'play', title: 'Игра и общение', ask: 'Во что играет и как общается с детьми',
    items: [
      { id: 'games', type: 'multi', custom: true, label: 'Любимые игры', options: [['cars', 'Машинки'], ['blocks', 'Конструктор'], ['puzzles', 'Пазлы'], ['pretend', 'Сюжетные игры'], ['active', 'Подвижные игры'], ['sand', 'Вода и песок'], ['tablet', 'Планшет']] },
      { id: 'with', type: 'single', label: 'Как играет', options: [['alone', 'В одиночку'], ['near', 'Рядом с другими'], ['together', 'Вместе с другими']] },
      { id: 'adults', type: 'scale', scale: 'freq', label: 'Инициатива в общении со взрослыми' },
      { id: 'kids', type: 'scale', scale: 'freq', label: 'Инициатива в общении с детьми' },
      { id: 'turns', type: 'scale', scale: 'self', label: 'Ждёт очередь, играет по правилам' }
    ] },
  { id: 'study', title: 'Учёба и внимание', ask: 'Сколько может заниматься за столом',
    items: [
      { id: 'letters', type: 'scale', scale: 'know', label: 'Знает буквы' },
      { id: 'numbers', type: 'scale', scale: 'know', label: 'Знает цифры' },
      { id: 'minutes', type: 'minutes', label: 'Сколько минут занимается за столом', hint: 'Примерно, в хороший день' },
      { id: 'tasks', type: 'single', label: 'Как выполняет задания', options: [['self', 'Сам'], ['hint', 'С подсказкой'], ['hand', 'Рука в руке со взрослым'], ['refuse', 'Пока отказывается']] }
    ] },
  { id: 'sleepfood', title: 'Сон и еда', ask: 'Как спит и ест',
    items: [
      { id: 'falls', type: 'single', label: 'Засыпает', options: [['easy', 'Легко'], ['long', 'Долго'], ['adult', 'Только со взрослым']] },
      { id: 'wakes', type: 'scale', scale: 'freq', label: 'Просыпается ночью' },
      { id: 'eats', type: 'single', label: 'Как ест', options: [['varied', 'Разнообразно'], ['limited', 'Небольшой набор продуктов'], ['picky', 'Очень избирательно']] },
      { id: 'textures', type: 'multi', label: 'Что даётся трудно', options: [['lumps', 'Комочки'], ['puree', 'Мягкое и пюре'], ['hardfood', 'Твёрдое'], ['mixed', 'Смешанное'], ['none', 'Ничего из этого']] },
      { id: 'diet', type: 'single', label: 'Особая диета', options: [['no', 'Нет'], ['yes', 'Да', 'Какая']] }
    ] },
  { id: 'lessons', title: 'Занятия и специалисты', ask: 'Где и с кем уже занимается',
    items: [
      { id: 'goes', type: 'multi', label: 'Куда ходит', options: [['kg', 'Детский сад'], ['school', 'Школа'], ['center', 'Центр'], ['home', 'Занимается дома'], ['nothing', 'Пока никуда']] },
      { id: 'with', type: 'multi', custom: true, label: 'С кем занимается', options: [['logo', 'Логопед'], ['defect', 'Дефектолог'], ['psy', 'Психолог'], ['aba', 'ABA-терапевт'], ['neuro', 'Нейропсихолог'], ['si', 'Сенсорная интеграция'], ['lfk', 'ЛФК'], ['music', 'Музыка'], ['swim', 'Плавание']] },
      { id: 'helped', type: 'text', label: 'Что помогло' },
      { id: 'nothelped', type: 'text', label: 'Что не подошло' },
      { id: 'medsdetail', type: 'text', label: 'Лекарства подробно', hint: 'Название, дозировка, кто назначил' }
    ] },
  { id: 'family', title: 'Семья и сильные стороны', ask: 'Кто рядом и в чём сильные стороны',
    items: [
      { id: 'lives', type: 'multi', custom: true, label: 'Кто живёт с ребёнком', options: [['mom', 'Мама'], ['dad', 'Папа'], ['grand', 'Бабушка или дедушка'], ['siblings', 'Братья или сёстры']] },
      { id: 'strengths', type: 'multi', custom: true, label: 'Сильные стороны', options: [['memory', 'Хорошая память'], ['music', 'Чувство ритма, музыка'], ['tender', 'Нежность'], ['persist', 'Упорство'], ['detail', 'Внимание к деталям'], ['order', 'Любовь к порядку'], ['route', 'Хорошо запоминает дорогу'], ['humor', 'Чувство юмора']] },
      { id: 'hopes', type: 'text', label: 'Чего семья ждёт от занятий', hint: 'Своими словами, коротко' }
    ] }
];

/* Порядок разделов на странице специалиста — как в анкетах центров (FR-33) */
RY.SPEC_ORDER = ['speech', 'selfcare', 'sleepfood', 'play', 'study', 'senses', 'behavior', 'lessons', 'family'];

RY.MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
RY.ROLES = [['mom', 'Мама'], ['dad', 'Папа'], ['guardian', 'Опекун'], ['other', 'Другое']];

/* Пример: ответы, «найденные» в загруженной анкете центра. Квоты — цитаты из исходного файла */
RY.FOUND = [
  { section: 'Ребёнок', q: 'name', value: 'Миша', quote: 'Имя ребёнка: Миша Петров', where: 'стр. 1' },
  { section: 'Ребёнок', q: 'birth', value: { m: 3, y: 2022 }, quote: 'Дата рождения: 14.03.2022', where: 'стр. 1', note: 'Сохраним только месяц и год' },
  { section: 'Заключение и запрос', q: 'diagnosis', value: { v: 'ras' }, quote: 'Заключение ПМПК: РАС', where: 'стр. 1' },
  { section: 'Заключение и запрос', q: 'goals', value: { v: ['speech', 'behavior', 'selfcare'] }, quote: 'Хотим, чтобы начал говорить, было меньше истерик и сам одевался', where: 'стр. 4' },
  { section: 'Общение', q: 'wants', value: { v: ['gestures', 'cry'] }, quote: 'Просит, ведя взрослого за руку к нужному предмету. Если не понимают — плачет', where: 'стр. 2' },
  { section: 'Общение', q: 'understands', value: { v: 'gesture' }, quote: 'Простые инструкции выполняет, если показать жестом', where: 'стр. 2' },
  { section: 'Здоровье', q: 'allergy', value: { v: 'yes', d: 'Цитрусовые, появляется сыпь' }, quote: 'Аллергия на цитрусовые (сыпь)', where: 'стр. 3' },
  { section: 'Здоровье', q: 'meds', value: { v: 'no' }, quote: 'Постоянно препараты не принимает', where: 'стр. 3' },
  { section: 'Что любит', q: 'likes', value: { v: ['bubbles', 'swing', 'cookie'] }, quote: 'Любит мыльные пузыри, качели, печенье', where: 'стр. 3' },
  { section: 'Что любит', q: 'calm', value: { v: ['hug'] }, quote: 'Успокаивается, если крепко обнять', where: 'стр. 3' },
  { section: 'Что тяжело', q: 'hard', value: { v: ['loud', 'newplace'] }, quote: 'Закрывает уши от громких звуков, тяжело в новых местах', where: 'стр. 3' },
  { section: 'Самообслуживание', sec: 'selfcare', value: { spoon: 'self', cup: 'self', toilet: 'help' }, count: 3, quote: 'Ест ложкой сам, пьёт из кружки, на горшок просится не всегда', where: 'стр. 2' }
];

/* Пример голосового ответа на каждом экране ядра (в прототипе распознавание имитируется) */
RY.VOICE = {
  child: { text: 'Его зовут Миша, родился в марте двадцать второго года.', set: { name: 'Миша', birth: { m: 3, y: 2022 } } },
  contact: { text: 'Я мама, Анна. Телефон: восемь девятьсот сто двадцать три сорок пять шестьдесят семь.', set: { contact: { name: 'Анна', role: 'mom', phone: '+7 900 123-45-67' } } },
  request: { text: 'Заключение РАС. Больше всего хотим, чтобы заговорил и было меньше истерик.', set: { diagnosis: { v: 'ras' }, goals: { v: ['speech', 'behavior'] } } },
  communication: { text: 'В основном ведёт за руку к тому, что хочет, иногда показывает карточки. Если не понимаем — плачет. Простые просьбы понимает, если показать жестом.', set: { wants: { v: ['gestures', 'pecs', 'cry'] }, understands: { v: 'gesture' } } },
  health: { text: 'Аллергия на цитрусовые, сыпь. Лекарства не принимает.', set: { allergy: { v: 'yes', d: 'Цитрусовые, сыпь' }, meds: { v: 'no' } } },
  likes: { text: 'Обожает мыльные пузыри и качели, смотрит «Фиксиков». Успокаивается, если крепко обнять или увести в тихое место.', set: { likes: { v: ['bubbles', 'swing', 'cartoons'], cOn: true, c: '«Фиксики»' }, calm: { v: ['hug', 'quiet'] } } },
  hard: { text: 'Не переносит громкие звуки, сразу закрывает уши. Тяжело в новых местах и когда надо ждать.', set: { hard: { v: ['loud', 'newplace', 'wait'] } } }
};

/* Пример ребёнка для прототипа и страницы специалиста */
RY.DEMO = {
  core: {
    name: 'Миша', surname: '', birth: { m: 3, y: 2022 },
    contact: { name: 'Анна', role: 'mom', phone: '+7 900 123-45-67' },
    diagnosis: { v: 'ras' }, goals: { v: ['speech', 'behavior', 'selfcare'] },
    wants: { v: ['gestures', 'pecs', 'cry'] }, understands: { v: 'gesture' },
    allergy: { v: 'yes', d: 'Цитрусовые, появляется сыпь' }, meds: { v: 'no' },
    likes: { v: ['cookie', 'bubbles', 'cartoons', 'swing'], cOn: true, c: 'Песенки из «Фиксиков»' },
    calm: { v: ['hug', 'quiet'] }, hard: { v: ['loud', 'newplace', 'wait'] }
  },
  sec: {
    selfcare: { toilet: 'help', hands: 'help', teeth: 'help', spoon: 'self', cup: 'self', dress: 'help', shoes: 'help', buttons: 'notyet' },
    senses: { sound: 'avoid', light: 'usual', touch: 'seek', clothes: 'avoid', smell: 'usual', pain: 'low', gross: 'easy', fine: 'hard' },
    behavior: {
      no: { r: ['cry', 'floor'], h: ['warn', 'time'] },
      transition: { r: ['cry'], h: ['schedule', 'warn'] },
      wait: { r: ['run', 'cry'], h: ['schedule', 'distract'] },
      newplace: { r: ['freeze'], h: ['warn', 'distract'] },
      overload: { r: ['cry', 'selfharm'], h: ['quiet', 'hug'] },
      safety: { v: ['run', 'mouth'] },
      repeat: { v: ['line', 'route'] }
    },
    speech: { talks: 'words', echo: 'sometimes', point: 'notyet', eyes: 'rarely', twostep: 'help', clarity: 'close' },
    play: { games: { v: ['cars', 'puzzles', 'sand'] }, with: 'near', adults: 'sometimes', kids: 'rarely', turns: 'help' },
    lessons: { goes: { v: ['kg', 'center'] }, with: { v: ['logo', 'defect'] }, helped: 'Карточки PECS: стал чаще просить сам' }
  }
};
