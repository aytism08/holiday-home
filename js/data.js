const stages = [
  ['tidy', ['Убрать коробки и навести порядок', 'Unpack and tidy up'],
    ['Вот и пол показался! В углу как раз хватит места для ёлки. Но сначала надо согреться — у меня уже пальцы мёрзнут.',
      'There’s the floor at last! The corner is just right for a tree. We’d better warm up first. My fingers are freezing.'],
    ['Начнём с этих коробок — нужно освободить место под будущую ёлку!', 'Let’s start with these boxes. We need to make room for the tree!']],
  ['wall', ['Поклеить тёплые праздничные обои', 'Hang warm festive wallpaper'],
    ['Вот это цвет! Как будто в комнате задержался декабрьский закат. Только пол по-прежнему ледяной.',
      'What a color! It’s like a December sunset decided to stay. The floor is still freezing, though.'],
    ['Эти голые стены даже на вид холодные. Тёплые обои сразу изменят комнату.', 'Even looking at these bare walls makes me shiver. Warm wallpaper would change the whole room.']],
  ['rug', ['Постелить мягкий ковёр', 'Lay down a soft rug'],
    ['Вот теперь я могу снять сапоги! Под ковром уже не тянет холодом. Осталось проверить, остались ли у камина сухие дрова.',
      'Now I can finally take my boots off! The rug keeps out the chill. I wonder if there’s any dry wood by the fireplace.'],
    ['Хочется пройтись по дому в носках и не подпрыгивать от холода. Пора постелить ковёр.', 'I’d love to walk around in socks without hopping from foot to foot. Time for a rug.'],
    [['Брусника', 'Хвоя', 'Снежный узор'], ['Cranberry', 'Pine', 'Snow pattern']]],
  ['fire', ['Разжечь огонь в камине', 'Light the fireplace'],
    ['Слышишь, как потрескивают поленья? Наконец-то здесь теплее, чем на улице. Можно принести ёлку — пусть оттает и расправит ветки.',
      'Hear the logs crackle? It’s finally warmer in here than outside. We can bring in the tree and let its branches thaw.'],
    ['Дрова сухие. Как только камин разгорится, в этой комнате наконец можно будет отогреть руки.', 'The wood is dry. Once the fire catches, I’ll finally be able to warm my hands.']],
  ['tree', ['Поставить новогоднюю ёлку', 'Put up a Christmas tree'],
    ['Ёлка на месте, и вся комната пахнет хвоей. Кажется, только что завибрировал телефон.',
      'The tree’s up, and the whole room smells like pine. Was that my phone buzzing?'],
    ['Ладно, холод мы победили. Принесу ёлку, пока с веток ещё не осыпался снег.', 'We’ve chased the cold away. I’ll bring in the tree before the snow falls off its branches.'],
    [['Лесная', 'Заснеженная', 'Голубая'], ['Woodland', 'Snowy', 'Blue spruce']]],
  ['garland', ['Повесить светящиеся гирлянды', 'Hang strings of lights'],
    ['Огоньки уже видно с улицы! Теперь друзья точно узнают мой дом, даже если снег засыплет номер на двери.',
      'You can see the lights from the street! My friends will spot the house even if snow covers the number on the door.'],
    ['Друзьям надо как-то узнать дом в сумерках. Повешу гирлянду, чтобы её было видно с дороги.', 'My friends need to spot the house in the dark. I’ll hang lights where they can see them from the road.'],
    [['Золотая', 'Морозная', 'Разноцветная'], ['Golden', 'Frosted', 'Multicolor']]],
  ['decor', ['Нарядить ёлку', 'Decorate the tree'],
    ['Звезда держится! А этот кривоватый шар мы с друзьями расписали ещё в школе. Интересно, кто первым его заметит?',
      'The star’s holding! My friends and I painted that lopsided bauble back in school. I wonder who’ll notice it first.'],
    ['В коробке с игрушками должен быть наш старый расписной шар. Найду ему место на самой видной ветке.', 'Our hand-painted bauble should be in the ornament box. I’ll hang it where everyone can see it.']],
  ['chair', ['Поставить кресло-качалку и торшер', 'Set out a rocking chair and lamp'],
    ['Вот и место у огня для того, кто замёрзнет в дороге. Торшер оставлю включённым. При таком свете хорошо разворачивать подарки.',
      'Now there’s a warm spot for whoever gets cold on the way. I’ll leave the lamp on. It’s a lovely light for unwrapping presents.'],
    ['С дороги наверняка захочется сесть поближе к огню. Поставлю здесь кресло и торшер.', 'Someone will want a seat by the fire after that trip. This is just the place for a chair and a lamp.']],
  ['gifts', ['Разложить подарки под ёлкой', 'Put presents under the tree'],
    ['Каждому по свёртку. Самый маленький — с ключом от дома для тех, кто обещал заглядывать чаще.',
      'A parcel for everyone. The smallest holds a house key for the ones who promised to visit more often.'],
    ['Я ещё летом начал откладывать подарки. Пора достать их из коробок и спрятать под ёлкой.', 'I started putting presents aside back in summer. Time to take them out and tuck them under the tree.']],
  ['mantel', ['Украсить каминную полку', 'Decorate the mantel'],
    ['Повесил ещё один носок про запас. Кто-нибудь обязательно привезёт сладости и захочет оставить их тайком.',
      'I hung an extra stocking. Someone is bound to bring sweets and want to slip them in when no one’s looking.'],
    ['Камин уже греет, а полка совсем голая. Венок и носки придадут ей праздничный вид.', 'The fire’s warm, but the mantel looks bare. A wreath and some stockings will make it feel festive.']],
  ['snowman', ['Поставить снеговика у окна', 'Place a snowman by the window'],
    ['Наш первый гость на месте. Одолжил ему шарф. Если друзья увидят его по пути к двери, наверняка рассмеются.',
      'Our first guest is in place. I lent him a scarf. My friends will laugh when they see him on their way to the door.'],
    ['Снег сегодня липкий. Слеплю снеговика у окна, пусть встречает гостей вместе со мной.', 'The snow is perfect for packing. I’ll make a snowman by the window so he can welcome the guests with me.']],
  ['table', ['Поставить праздничный стол', 'Set out the holiday table'],
    ['Стол встал как раз между ёлкой и камином. Придвину ещё один стул: вдруг кто-нибудь привезёт с собой друга?',
      'The table fits right between the tree and the fireplace. I’ll pull up one more chair in case someone brings a friend.'],
    ['Нужно место, где мы все сможем сесть вместе. Придвину стол поближе к камину.', 'We need a place to sit together. I’ll move the table closer to the fire.']],
  ['feast', ['Накрыть стол угощениями', 'Serve the holiday treats'],
    ['Чайник уже шумит, а от мандаринов по всему дому пахнет праздником. Кажется, на крыльце скрипнул снег!',
      'The kettle’s singing, and the whole house smells of mandarins. Was that snow crunching on the porch?'],
    ['С дороги всем захочется горячего чая. Достану пряники и мандарины, пока греется чайник.', 'Everyone will want hot tea after the trip. I’ll put out the gingerbread and mandarins while the kettle boils.']],
  ['clock', ['Повесить праздничные часы', 'Hang the holiday clock'],
    ['Они приехали! Снимают сапоги в прихожей, а до полуночи всего минута. Успели. Теперь бы всем собраться у окна.',
      'They’re here! They’re taking off their boots in the hallway, and midnight’s a minute away. We made it. I’d better get everyone to the window.'],
    ['За дверью знакомые голоса! Повешу часы, чтобы мы вместе отсчитали последние секунды года.', 'I know those voices at the door! I’ll hang the clock so we can count down the last seconds together.']],
  ['fireworks', ['Запустить новогодний салют', 'Light the New Year fireworks'],
    ['Куранты бьют, за окном расцветает салют, а друзья смеются и обнимаются. Как хорошо, что мой новый дом встретил нас всех. С Новым годом!',
      'The clock is striking, fireworks are blooming outside, and my friends are laughing and hugging. I’m so glad we get to be here together in my new home. Happy New Year!'],
    ['Все у окна? Вот-вот пробьют куранты. Загадайте желание — пора встречать Новый год!', 'Is everyone at the window? The clock’s about to strike. Make a wish. It’s almost the New Year!']]
];

const taskIcons = {
  tidy:'📦', wall:'🧰', rug:'🧶', fire:'🔥', tree:'🌲', garland:'💡', decor:'🌟',
  chair:'🪑', gifts:'🎁', mantel:'🕯️', snowman:'⛄', table:'🍽️', feast:'🫖', clock:'🕰️', fireworks:'🎆'
};

const localized = ([ru,en]) => ({ru,en});
export const TASKS = stages.map(([id,label,speech,lead,styles],index) => ({
  id, cost: 1+Math.floor(index/5), label: localized(label), speech: localized(speech), lead: localized(lead),
  icon: taskIcons[id],
  styles: styles ? localized(styles) : undefined
}));

// A cell number is row * 8 + column. The last row accepts ornaments.
const campaign = [
  { moves: 26, colors: { 1: 9 } },
  { moves: 26, colors: { 2: 9, 3: 8 } },
  { moves: 25, colors: { 4: 10, 6: 9 } },
  { moves: 24, colors: { 1: 12, 5: 10 } },
  { moves: 22, ice: [26,27,28,34,35,36] },
  { moves: 22, ice: [19,20,27,28,35,36], colors: { 3: 9 } },
  { moves: 21, ice: [19,20,27,28,35,36], layers: 2, colors: { 2: 9 } },
  { moves: 21, ice: [18,19,20,26,27,28,35,36], layers: 2 },
  { moves: 21, drops: [3], ice: [26,27,28,35,36] },
  { moves: 21, ice: [20,21,27,28,29,35,36,37], layers: 2, colors: { 4: 10 } },
  { moves: 21, drops: [2,5], ice: [26,27,28,36,37] },
  { moves: 21, drops: [3], dropRow:1, ice: [19,20,26,27,28,35,36], layers: 2, colors: { 6: 11 } },
  { moves: 20, ice: [18,19,20,21,26,27,28,29,34,35,36,37], layers: 2, colors: { 1: 11 } },
  { moves: 20, drops: [2,5], dropRow:1, ice: [19,20,26,27,28,35,36,37,43,44], layers: 2 },
  { moves: 20, drops: [3,4], dropRow:1, ice: [26,27,28,29,34,35,36,37,43,44], layers: 2, colors: { 3: 10 } },
  { moves: 20, ice: [18,19,20,21,26,27,28,29,34,35,36,37,43,44], layers: 2, colors: { 4: 12, 6: 9 } },
  { moves: 21, drops: [2,4,5], dropRow:1, ice: [18,19,20,26,27,28,35,36,37,43,44], layers: 2 },
  { moves: 21, drops: [2,5], dropRow:1, ice: [19,20,26,27,28,29,34,35,36,37,43,44], layers: 2, colors: { 2: 12 } },
  { moves: 19, ice: [19,20,21,26,27,28,29,34,35,36,37,42,43,44], layers: 2, colors: { 5: 12, 6: 11 } },
  { moves: 20, drops: [2,3,5], dropRow:1, ice: [18,19,20,26,27,28,29,35,36,37,43,44], layers: 2, colors: { 6: 11 } },
  { moves: 19, ice: [18,19,20,21,26,27,28,29,34,35,36,37,42,43,44,45], layers: 2, colors: { 1: 13, 3: 12 } },
  { moves: 21, drops: [2,4,5], dropRow:1, ice: [18,19,20,21,26,27,28,29,35,36,37,43,44], layers: 2 },
  { moves: 19, drops: [2,5], dropRow:1, ice: [19,20,26,27,28,29,34,35,36,37,42,43,44,45], layers: 2, colors: { 6: 13 } },
  { moves: 20, drops: [2,3,5], dropRow:2, ice: [26,27,28,29,34,35,36,37,43,44], layers: 2 },
  { moves: 19, ice: [18,19,20,21,26,27,28,29,34,35,36,37,42,43,44,45], layers: 2, colors: { 2: 13, 4: 12, 6: 10 } },
  { moves: 20, drops: [2,4,5], dropRow:1, ice: [18,19,20,21,26,27,28,29,34,35,36,37,43,44], layers: 2, colors: { 2: 12 } },
  { moves: 20, drops: [2,3,5], dropRow:1, ice: [18,19,20,21,26,27,28,29,34,35,36,37,42,43,44,45], layers: 2 },
  { moves: 21, drops: [3,4], dropRow:1, ice: [19,20,26,27,28,29,34,35,36,37,42,43,44,45], layers: 2, colors: { 3: 13, 6: 11 } },
  { moves: 22, drops: [2,3,4,5], dropRow:2, ice: [17,22,26,27,28,29,34,35,36,37,42,43,44,45], layers: 2, colors: { 5: 12 } },
  { moves: 21, drops: [2,4,5], dropRow:1, ice: [18,19,20,21,26,27,28,29,34,35,36,37,42,43,44,45], layers: 2, colors: { 1: 14, 6: 12 } }
];

export function generateLevel(levelNumber) {
  const number = Math.max(1, Math.trunc(levelNumber) || 1);
  if (number <= campaign.length) return campaign[number - 1];
  const phase = (number - 31) % 6;
  const band = Math.min(5, Math.floor((number - 31) / 6));
  const color = (number % 6) + 1;
  const field = [27,28,35,36,26,29,34,37,19,20,43,44,18,21,42,45,25,30];
  const ice = field.slice(0,12+band+(phase>=4?1:0)).map(cell=>{
    const column=cell%8;
    return (Math.floor(cell/8)+1)*8+(phase%2?7-column:column);
  });
  const dropColumns = [[2,4],[3,5],[2,3,5],[2,4,5],[2,3,4],[3,4,5]];
  const drops = dropColumns[phase];
  return {
    moves: 21 + (drops.length-2) + (band>=3?1:0),
    colors: { [color]: 12 + band, [(color + 2) % 6 + 1]: 9 + band },
    ice, layers: 2, drops, dropRow:2
  };
}

export const ECONOMY = { daily: 75, win: 40, extraMoves: 100, initial: 120, day: 86_400_000 };
export const BOOSTERS = { hammer:80, cross:80, glove:80, shuffle:80 };
export const SNOWFLAKE = '❄️';

export const TEXT = {
  ru: {
    title:'Новогодний Уют', location:'Гостиная', hero:'Саша',
    introSlides:[
      'Наконец-то я переехал в свой новый дом! На календаре конец декабря, но внутри пока пусто и тихо...',
      'Ни нарядной ёлки, ни гирлянд, ни огня в камине. Даже обоев нет. Нельзя встречать Новый год в такой холодной пустоте!',
      'Успею навести красоту к празднику! Пора засучить рукава и превратить эту гостиную в настоящую новогоднюю сказку!'
    ],
    introNext:'Далее', introSkip:'Пропустить', introEnter:'В гостиную!',
    friendsTitle:'Весточка от друзей', friendsSender:'Друзья',
    friendsMessage:'Саша, встречаем Новый год у тебя! Мы уже выехали, мандарины взяли. Только не загадывай желание без нас!',
    friendsReaction:'Уже выехали?! Вот это сюрприз! Ёлку ещё надо нарядить, подарки разложить, стол накрыть. Начну с гирлянды, чтобы они нашли дом даже в снегопад.',
    friendsReply:'Реакция Саши', friendsPrepare:'К подготовке!',
    finaleMidnight:'Полночь', finaleChimes:'За окном тихо. Слышен первый удар курантов.',
    finaleGreeting:'С Новым годом!',
    taskHint:'Откройте «Задачи» и нажмите «Украсить ★ 1».',
    roomTaskHint:'Выберите дело в «Задачах» или нажмите золотой маркер.',
    storyContinue:'К следующему делу',
    progress:'Новогодний уют:', decorated:'Украшено:', locked:'Закрыто', upgradeAvailable:'Есть улучшение', earn:'Добыть ★', welcomeStar:'Подарок от Саши  ★ +1',
    stars:'Звёзды', snowflakes:'Снежинки', tasks:'Задачи', level:'Уровень', ranking:'Рейтинг', daily:'Подарок дня', sound:'Звук',
    goals:'Цели', goalDone:'Выполнено', moves:'Ходы', hammer:'Ледяной молоток', shuffle:'Снежный вихрь', close:'Закрыть', back:'В гостиную',
    firstMatchHint:'Поменяйте местами выделенные фишки. Собирайте по три или больше фишек нужного цвета в ряд, чтобы выполнить цели.',
    firstMatchSwap:'Первый обмен: ({from}) и ({to}). Сначала указан ряд, затем столбец.',
    buy:'Украсить ★ {cost}', choose:'Выбери стиль', complete:'Дом готов к Новому году!',
    won:'Уровень пройден!', lost:'Ходы закончились', retry:'Заново', double:'Удвоить ★ и ❄️', doubled:'Награда удвоена',
    extra:'+5 ходов за рекламу', extraBuy:'+5 ходов за {price}', ad:'Реклама', adMissing:'Реклама сейчас недоступна.', insufficient:'Не хватает снежинок.',
    cross:'Праздничный крест', glove:'Волшебная перчатка', boosterCount:'В запасе', boosterEmpty:'Помощник закончился.',
    boosterBuy:'Купить за {price}', boosterAd:'+1 за рекламу',
    pickHammer:'Выберите клетку, чтобы разбить фишку или снять слой льда.',
    pickCross:'Выберите клетку. Крест очистит всю подсвеченную строку и столбец.',
    pickGlove:'Выберите фишку, затем одного из подсвеченных соседей. Можно также сделать свайп.',
    pickShuffle:'Вихрь перемешивает поле сразу. Выбирать клетку не нужно.',
    boosterRefill:'Когда зарядов не останется, нажмите кнопку бустера снова. Один заряд стоит {price}, или его можно получить за рекламу.',
    boosterTry:'Выбрать цель', boosterMix:'Перемешать поле', boosterRestock:'Пополнить запас',
    reshuffled:'Фишки перемешаны', reward:'Забрать', gifted:'Снежинки получены!',
    dailyWait:'Следующий подарок через', hr:'ч', min:'м', you:'Ты', player:'Игрок', emptyRanking:'Пройди уровень, чтобы попасть в рейтинг.',
    exit:'Вернуться в гостиную?', exitBody:'Текущий уровень начнётся заново.', keep:'Продолжить', board:'Поле 8 на 8. Используй стрелки и Enter.',
    ice:'Лёд', drop:'Золотые игрушки', gems:['Ёлочный шар','Снежинка','Мандарин','Пряник','Леденец','Подарок']
  },
  en: {
    title:'Holiday Home', location:'Living room', hero:'Sasha',
    introSlides:[
      'I’ve finally moved into my new home! It’s late December, but inside it’s still empty and quiet...',
      'No decorated tree, no lights, and no fire in the fireplace. There isn’t even wallpaper. I can’t ring in the New Year in a house this cold and empty!',
      'There’s still time to make it beautiful for the holidays! I’d better roll up my sleeves and turn this living room into a New Year’s fairytale!'
    ],
    introNext:'Next', introSkip:'Skip', introEnter:'To the living room!',
    friendsTitle:'A message from friends', friendsSender:'Friends',
    friendsMessage:'Sasha, New Year’s at your place! We’re already on our way, and we’ve got mandarins. Save your midnight wish until we get there!',
    friendsReaction:'They’re already on their way?! What a surprise! I still need to decorate the tree, put out the presents, and set the table. Lights first, so they can find the house even in the snow.',
    friendsReply:'Sasha’s reaction', friendsPrepare:'Let’s get ready!',
    finaleMidnight:'Midnight', finaleChimes:'It’s quiet outside. The clock begins to strike.',
    finaleGreeting:'Happy New Year!',
    taskHint:'Open Tasks and choose “Decorate ★ 1.”',
    roomTaskHint:'Pick a task in the planner or tap the gold marker.',
    storyContinue:'Back to the next task',
    progress:'Holiday Home:', decorated:'Decorated:', locked:'Locked', upgradeAvailable:'Upgrade ready', earn:'Earn ★', welcomeStar:'A gift from Sasha  ★ +1',
    stars:'Stars', snowflakes:'Snowflakes', tasks:'Tasks', level:'Level', ranking:'Leaderboard', daily:'Daily gift', sound:'Sound',
    goals:'Goals', goalDone:'Complete', moves:'Moves', hammer:'Ice hammer', shuffle:'Snow whirlwind', close:'Close', back:'Living room',
    firstMatchHint:'Swap the highlighted tiles. Match three or more tiles of a target color in a row to complete your goals.',
    firstMatchSwap:'First swap: ({from}) and ({to}). The row comes first, then the column.',
    buy:'Decorate ★ {cost}', choose:'Choose a style', complete:'The house is ready for New Year!',
    won:'Level complete!', lost:'Out of moves', retry:'Try again', double:'Double ★ and ❄️', doubled:'Rewards doubled',
    extra:'+5 moves for an ad', extraBuy:'+5 moves for {price}', ad:'Ad', adMissing:'An ad is unavailable right now.', insufficient:'You need more snowflakes.',
    cross:'Festive cross', glove:'Magic glove', boosterCount:'In stock', boosterEmpty:'You’re out of this booster.',
    boosterBuy:'Buy for {price}', boosterAd:'+1 for an ad',
    pickHammer:'Choose a tile to break it or remove a layer of ice.',
    pickCross:'Choose a tile. The cross clears the entire highlighted row and column.',
    pickGlove:'Pick a tile, then one of its highlighted neighbors. You can also swipe to swap.',
    pickShuffle:'The whirlwind shuffles the board right away. There’s no tile to choose.',
    boosterRefill:'When you run out, tap the booster again. Buy one charge for {price} or watch an ad to get one.',
    boosterTry:'Choose a target', boosterMix:'Shuffle the board', boosterRestock:'Restock',
    reshuffled:'Tiles shuffled', reward:'Claim', gifted:'Snowflakes collected!',
    dailyWait:'Next gift in', hr:'h', min:'m', you:'You', player:'Player', emptyRanking:'Beat a level to join the leaderboard.',
    exit:'Return to the living room?', exitBody:'This attempt will reset.', keep:'Keep playing', board:'8 by 8 board. Use arrow keys and Enter.',
    ice:'Ice', drop:'Golden ornaments', gems:['Bauble','Snowflake','Mandarin','Gingerbread','Candy cane','Present']
  }
};
