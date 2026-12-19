const stages = [
  ['tidy', 'Убрать коробки и навести порядок', 'Unpack and tidy up', 'Наконец-то видно пол! Сразу захотелось снять ботинки.', 'I can see the floor again! Time to take off these boots.'],
  ['wall', 'Поклеить тёплые праздничные обои', 'Hang warm festive wallpaper', 'Какие тёплые стены! Словно комната сама зажгла свет.', 'Those warm walls make the whole room glow.'],
  ['rug', 'Постелить мягкий ковёр', 'Lay down a soft rug', 'Вот теперь можно ходить по дому в одних носках.', 'Now I can walk around in my socks.', ['Брусника', 'Хвоя', 'Снежный узор'], ['Cranberry', 'Pine', 'Snow pattern']],
  ['fire', 'Разжечь огонь в камине', 'Light the fireplace', 'Слышишь, как потрескивают поленья?', 'Can you hear the logs crackling?'],
  ['tree', 'Поставить новогоднюю ёлку', 'Put up a Christmas tree', 'От ёлки пахнет лесом и зимними каникулами.', 'The tree smells like the forest and winter holidays.', ['Лесная', 'Заснеженная', 'Голубая'], ['Woodland', 'Snowy', 'Blue spruce']],
  ['garland', 'Повесить светящиеся гирлянды', 'Hang strings of lights', 'Пусть огоньки светят всю ночь.', 'Let the lights glow all night.', ['Золотая', 'Морозная', 'Разноцветная'], ['Golden', 'Frosted', 'Multicolor']],
  ['decor', 'Нарядить ёлку', 'Decorate the tree', 'И последняя деталь — звезда на самой верхушке!', 'One final touch: a star at the very top!'],
  ['chair', 'Поставить кресло-качалку и торшер', 'Set out a rocking chair and lamp', 'Кресло у огня. Теперь нужен только чай и хорошая книга.', 'A chair by the fire. All I need now is tea and a good book.'],
  ['gifts', 'Разложить подарки под ёлкой', 'Put presents under the tree', 'Удивительно, как мало коробки пробыли пустыми.', 'Those boxes didn’t stay empty for long.'],
  ['mantel', 'Украсить каминную полку', 'Decorate the mantel', 'Носки уже на месте. Кто-нибудь точно принесёт сладости.', 'The stockings are up. Someone is sure to bring sweets.'],
  ['snowman', 'Поставить снеговика у окна', 'Place a snowman by the window', 'Вот и первый гость. Хорошо, что он не боится мороза!', 'Our first guest! Good thing he doesn’t mind the cold.'],
  ['table', 'Поставить праздничный стол', 'Set out the holiday table', 'Места хватит всем, кто заглянет на огонёк.', 'There’s room for everyone who drops by.'],
  ['feast', 'Накрыть стол угощениями', 'Serve the holiday treats', 'Мандарины, пряники, чай. Уже слышу, как звенят чашки.', 'Mandarins, gingerbread, tea. I can almost hear the cups clink.'],
  ['clock', 'Повесить праздничные часы', 'Hang the holiday clock', 'До полуночи как раз хватит времени загадать желание.', 'Just enough time before midnight to make a wish.'],
  ['fireworks', 'Запустить новогодний салют', 'Light the New Year fireworks', 'С Новым годом! Как хорошо встречать его дома.', 'Happy New Year! It feels so good to celebrate at home.']
];

const taskIcons = {
  tidy:'📦', wall:'🧰', rug:'🧶', fire:'🔥', tree:'🌲', garland:'💡', decor:'🌟',
  chair:'🪑', gifts:'🎁', mantel:'🕯️', snowman:'⛄', table:'🍽️', feast:'🫖', clock:'🕰️', fireworks:'🎆'
};

export const TASKS = stages.map(([id, ru, en, speechRu, speechEn, stylesRu, stylesEn]) => ({
  id, cost: 1, label: { ru, en }, speech: { ru: speechRu, en: speechEn },
  icon: taskIcons[id],
  styles: stylesRu ? { ru: stylesRu, en: stylesEn } : undefined
}));

// A cell number is row * 8 + column. The last row accepts ornaments.
const campaign = [
  { moves: 20, colors: { 1: 9 } },
  { moves: 21, colors: { 2: 10, 3: 8 } },
  { moves: 22, colors: { 4: 11, 6: 10 } },
  { moves: 21, colors: { 1: 13, 5: 10 } },
  { moves: 22, colors: { 2: 11, 3: 11, 6: 8 } },
  { moves: 23, ice: [26,27,28,34,35,36] },
  { moves: 23, ice: [18,21,26,29,34,37,42,45], colors: { 2: 9 } },
  { moves: 24, ice: [19,20,27,28,35,36,43,44], layers: 2 },
  { moves: 24, ice: [17,22,25,30,33,38,41,46], layers: 2, colors: { 3: 12 } },
  { moves: 25, ice: [18,19,20,21,26,29,34,37,42,43,44,45], layers: 2 },
  { moves: 24, drops: [2] },
  { moves: 25, drops: [1,6] },
  { moves: 25, drops: [2,5], colors: { 6: 12 } },
  { moves: 26, drops: [1,3,5] },
  { moves: 26, drops: [0,4,7], colors: { 1: 14 } },
  { moves: 26, drops: [2,5], ice: [26,27,28,29,34,35,36,37] },
  { moves: 27, drops: [1,6], ice: [17,22,25,30,33,38,41,46], layers: 2 },
  { moves: 26, ice: [18,19,20,21,26,29,34,37,42,43,44,45], colors: { 3: 15, 4: 10 } },
  { moves: 27, drops: [2,4,6], colors: { 2: 13, 5: 11 } },
  { moves: 28, drops: [1,5], ice: [25,26,27,28,29,30,33,34,35,36,37,38], layers: 2, colors: { 6: 12 } },
  { moves: 27, colors: { 1: 18, 3: 15, 4: 12 } },
  { moves: 28, ice: [10,13,18,21,26,29,34,37,42,45,50,53], layers: 2, colors: { 2: 14, 6: 12 } },
  { moves: 28, drops: [0,3,7], ice: [18,19,20,21,34,35,36,37], layers: 2 },
  { moves: 29, drops: [1,4,6], colors: { 3: 15, 5: 14 } },
  { moves: 29, ice: [18,19,20,21,26,27,28,29,34,35,36,37,42,43,44,45], layers: 2, colors: { 6: 15 } },
  { moves: 30, drops: [1,4,6], ice: [17,22,25,30,33,38,41,46], layers: 2, colors: { 2: 15 } },
  { moves: 30, drops: [0,2,5,7], colors: { 1: 16, 4: 14 } },
  { moves: 31, ice: [9,14,18,21,27,28,35,36,42,45,49,54], layers: 2, colors: { 2: 15, 3: 14, 6: 12 } },
  { moves: 31, drops: [1,3,5,7], ice: [19,20,26,29,34,37,43,44], layers: 2 },
  { moves: 32, drops: [1,4,6], ice: [17,18,21,22,25,30,33,38,41,42,45,46], layers: 2, colors: { 1: 18, 6: 15 } }
];

export function generateLevel(levelNumber) {
  const number = Math.max(1, Math.trunc(levelNumber) || 1);
  if (number <= campaign.length) return campaign[number - 1];
  const phase = (number - 31) % 6;
  const band = Math.min(5, Math.floor((number - 31) / 6));
  const color = (number % 6) + 1;
  const localIndex = number % 32;
  const ice = phase === 1 || phase >= 3
    ? Array.from({ length: 8 + band + (phase === 5 ? 3 : 0) }, (_, i) => 16 + (i * 11 + localIndex) % 32)
    : [];
  const drops = phase >= 2 ? Array.from({ length: phase < 4 ? 2 : 3 }, (_, i) => (localIndex + i * 3) % 8) : [];
  return {
    moves: 24 + band + (ice.length ? 3 : 0) + drops.length,
    colors: phase === 2 ? {} : { [color]: 13 + band, [(color + 2) % 6 + 1]: 10 + band },
    ice, layers: phase >= 3 ? 2 : 1, drops
  };
}

export const ECONOMY = { daily: 75, win: 40, hammer: 50, shuffle: 35, initial: 120, day: 86_400_000 };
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
    prologueTidy:'Начнём с этих коробок — нужно освободить место под будущую ёлку!',
    prologuePlay:'Отлично, стало просторнее! Впереди ещё много дел: тёплые обои, огонь в камине, ёлка и подарки!',
    taskHint:'Откройте «Задачи» и нажмите «Украсить ★ 1».',
    progress:'Новогодний уют:', decorated:'Украшено:', locked:'Закрыто', upgradeAvailable:'Есть улучшение', earn:'Добыть ★', welcomeStar:'Подарок от Саши  ★ +1',
    stars:'Звёзды', snowflakes:'Снежинки', tasks:'Задачи', level:'Уровень', ranking:'Рейтинг', daily:'Подарок дня', sound:'Звук',
    goals:'Цели', goalDone:'Выполнено', moves:'Ходы', hammer:'Ледяной молоток', shuffle:'Перемешать', close:'Закрыть', back:'В гостиную',
    firstMatchHint:'Поменяйте местами выделенные фишки. Собирайте по три или больше фишек нужного цвета в ряд, чтобы выполнить цели.',
    firstMatchSwap:'Первый обмен: ({from}) и ({to}). Сначала указан ряд, затем столбец.',
    buy:'Украсить ★ 1', choose:'Выбери стиль', complete:'Дом готов к Новому году!',
    won:'Уровень пройден!', lost:'Ходы закончились', retry:'Заново', double:'Удвоить награду ×2', doubled:'Награда удвоена',
    extra:'+5 ходов', ad:'Реклама', adMissing:'Реклама сейчас недоступна.', insufficient:'Не хватает снежинок.',
    pickCell:'Выбери фишку для молотка.', reshuffled:'Фишки перемешаны', reward:'Забрать', gifted:'Снежинки получены!',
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
    prologueTidy:'Let’s start with these boxes. We need to make room for the tree!',
    prologuePlay:'Wonderful, there’s so much more room! There’s still plenty to do: warm wallpaper, a fire in the fireplace, a tree, and presents!',
    taskHint:'Open Tasks and choose “Decorate ★ 1.”',
    progress:'Holiday Home:', decorated:'Decorated:', locked:'Locked', upgradeAvailable:'Upgrade ready', earn:'Earn ★', welcomeStar:'A gift from Sasha  ★ +1',
    stars:'Stars', snowflakes:'Snowflakes', tasks:'Tasks', level:'Level', ranking:'Leaderboard', daily:'Daily gift', sound:'Sound',
    goals:'Goals', goalDone:'Complete', moves:'Moves', hammer:'Ice hammer', shuffle:'Shuffle', close:'Close', back:'Living room',
    firstMatchHint:'Swap the highlighted tiles. Match three or more tiles of a target color in a row to complete your goals.',
    firstMatchSwap:'First swap: ({from}) and ({to}). The row comes first, then the column.',
    buy:'Decorate ★ 1', choose:'Choose a style', complete:'The house is ready for New Year!',
    won:'Level complete!', lost:'Out of moves', retry:'Try again', double:'Double reward ×2', doubled:'Reward doubled',
    extra:'+5 moves', ad:'Ad', adMissing:'An ad is unavailable right now.', insufficient:'You need more snowflakes.',
    pickCell:'Choose a tile for the hammer.', reshuffled:'Tiles shuffled', reward:'Claim', gifted:'Snowflakes collected!',
    dailyWait:'Next gift in', hr:'h', min:'m', you:'You', player:'Player', emptyRanking:'Beat a level to join the leaderboard.',
    exit:'Return to the living room?', exitBody:'This attempt will reset.', keep:'Keep playing', board:'8 by 8 board. Use arrow keys and Enter.',
    ice:'Ice', drop:'Golden ornaments', gems:['Bauble','Snowflake','Mandarin','Gingerbread','Candy cane','Present']
  }
};
