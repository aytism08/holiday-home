const stages = [
  ['fire',2,86,74,'🔥','Разжечь огонь в камине','Light the fireplace','Огонь разгорелся. Уже теплее!','The fire is going. It’s warmer already!'],
  ['light',2,50,22,'💡','Починить проводку и включить свет','Fix the wiring and turn on the lights','Свет есть! Теперь видно, сколько здесь пыли.','The lights are on! Now I can see all that dust.'],
  ['tidy',2,12,15,'🧹','Убрать паутину и расчистить комнату','Clear the cobwebs and tidy the room','Паутины и строительной пыли больше нет.','The cobwebs and renovation dust are gone.'],
  ['wall',2,20,40,'🧰','Обновить стены, балки и лакированный паркет','Restore the walls, beams, and varnished floor','Стены и балки обновлены, паркет блестит.','The walls and beams are restored, and the floor is gleaming.'],
  ['curtains',3,32,36,'🪟','Повесить красные бархатные шторы','Hang the red velvet curtains','Золотые подхваты красиво обрамляют окно.','The golden tiebacks frame the window beautifully.'],
  ['rug',3,50,84,'🧶','Постелить новогодний ковёр','Lay out the New Year rug','Вот и первая снежинка в доме!','The first snowflake inside the house!'],
  ['mantel',3,86,48,'🕯️','Украсить каминную полку','Decorate the mantel','Хвоя пахнет лесом, а над огнём висят три носка.','The greenery smells like the woods, and three stockings hang above the fire.'],
  ['tree',3,14,48,'🌲','Поставить пушистую ёлку','Put up the fir tree','Ёлка стоит. Кто там пишет?','The tree’s up. Who’s texting me?'],
  ['decor',3,14,38,'🌟','Включить гирлянды и развесить игрушки на ёлке','Hang ornaments and light the tree','Огоньки горят, и звезда сияет на верхушке!','The lights are on, and the star shines at the top!'],
  ['gifts',4,13,79,'🎁','Сложить подарки под ёлкой','Put the presents under the tree','Подарки ждут своего часа под ветками.','The presents are tucked under the branches.'],
  ['chair',4,90,75,'🪑','Поставить уютное кресло у камина','Set an armchair by the fireplace','В кресле у огня можно согреться под пледом.','The armchair and its blanket will be perfect by the fire.'],
  ['table',4,50,72,'🪑','Поставить праздничный стол и стулья','Set out the holiday table and chairs','Скатерть расстелена, стулья придвинуты.','The tablecloth is laid and the chairs are in place.'],
  ['feast',4,50,58,'🍽️','Накрыть стол и зажечь свечи','Set the table and light the candles','Оливье, мандарины и закуски готовы. Пора зажечь свечи!','The Olivier salad, mandarins, and snacks are ready. Time to light the candles!'],
  ['roomGlow',4,50,45,'✨','Финальный уют в гостиной','Add the finishing glow to the living room','В гостиной тепло, а за окном тихо падает снег.','It’s warm in the living room, and snow is falling quietly beyond the window.'],
  ['path',4,50,82,'❄️','Расчистить дорожку и сугробы во дворе','Clear the path and tidy the snowbanks','Теперь к крыльцу можно пройти по камням.','Now there’s a clear stone path to the porch.'],
  ['house',4,50,45,'🏠','Починить крышу, фасад, окна и забор','Repair the roof, brickwork, windows, and fence','Окна светятся, крыша и забор целы.','The windows glow, and the roof and fence are fixed.'],
  ['lantern',4,24,42,'💡','Выпрямить и зажечь уличный фонарь','Straighten and light the street lamp','Фонарь освещает дорожку до крыльца.','The lamp lights the way to the porch.'],
  ['wreath',4,50,40,'🎀','Повесить венок на дверь и зажечь фонари крыльца','Hang the wreath and light the porch lanterns','Красный бант виден в свете обоих фонарей.','The red bow catches the light from both lanterns.'],
  ['yardTree',5,11,40,'🌲','Нарядить уличную ель','Decorate the outdoor fir tree','Звезду на ели видно от самого забора.','You can see the star on the fir all the way from the fence.'],
  ['snowmen',5,17,70,'⛄','Слепить семью снеговиков','Build a snowman family','У ели стоят три снеговика в шарфах и шапках.','Three snowmen in hats and scarves are standing by the tree.'],
  ['yardGarlands',5,50,26,'🎄','Украсить крыльцо и забор гирляндами','Decorate the porch and fence with garlands','Гирлянды обвили крыльцо, крышу и забор.','The garlands wrap around the porch, roof, and fence.'],
  ['yardLights',5,74,44,'✨','Включить праздничную иллюминацию на полную яркость','Turn up the holiday lights','Весь двор сияет в снегопаде.','The whole yard is sparkling in the snowfall.'],
  ['salute',5,78,72,'🎆','Подготовить праздничный фейерверк во дворе','Prepare the New Year fireworks','Всё готово к полуночи. Дождёмся гостей!','Everything is ready for midnight. Time to welcome the guests!'],
  ['fireworks',5,50,35,'🕰️','Встретить Новый год под бой курантов','Ring in the New Year','С Новым годом! Как здорово, что мы встречаем его вместе!','Happy New Year! I’m so glad we’re celebrating together!']
];

export const TASKS = stages.map(([id,cost,x,y,icon,ru,en,speechRu,speechEn],index) => ({
  id, cost, x, y, icon, location:index<14?'room':'yard',
  label:{ru,en}, speech:{ru:speechRu,en:speechEn}
}));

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
    friendsTitle:'Чат', friendsSender:'Друзья',
    friendsMessage:'Саша, привет! Мы решили сделать сюрприз и едем встречать Новый год к тебе! Везём мандарины и подарки, будем к полуночи!',
    friendsReaction:'Ого, вот это сюрприз!', friendsReply:'Ого, вот это сюрприз!', friendsPrepare:'К подготовке!',
    yard:'Дворик', yardEnter:'Во двор!', yardIntro:'Гости скоро подъедут. В гостиной всё готово, а дорожку ещё занесло снегом. Выйду во двор и приведу в порядок вход.',
    finaleDinner:'Гости приехали', finaleDinnerText:'Друзья расселись за накрытым столом у ёлки и камина. «Ты сам всё это сделал, Саша? Здесь так тепло и красиво!» Саша разливает напитки и рассказывает, с чего начался ремонт.',
    finaleYard:'Перед полуночью', finaleYardText:'Компания выходит во двор. Друзья любуются огнями уличной ели и замечают, что у одного из трёх снеговиков шарф Саши.',
    finaleMidnight:'Полночь', finaleChimes:'Все смотрят на небо. Слышен первый удар курантов.',
    finaleGreeting:'С Новым годом!', endless:'Играть дальше', returnHome:'К дому',
    taskHint:'Откройте «Задачи» и нажмите «Украсить ★ 2».',
    roomTaskHint:'Выберите дело в «Задачах» или нажмите золотой маркер.',
    storyContinue:'К следующему делу',
    progress:'Новогодний уют:', decorated:'Украшено:', locked:'Закрыто', upgradeAvailable:'Есть улучшение', earn:'Добыть ★', welcomeStar:'Подарок от Саши  ★ +2',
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
    exit:'Вернуться к дому?', exitBody:'Текущий уровень начнётся заново.', keep:'Продолжить', board:'Поле 8 на 8. Используй стрелки и Enter.',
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
    friendsTitle:'Chat', friendsSender:'Friends',
    friendsMessage:'Hi, Sasha! We decided to surprise you and come celebrate New Year’s at your place! We’re bringing mandarins and presents, and we’ll be there by midnight!',
    friendsReaction:'Whoa, what a surprise!', friendsReply:'Whoa, what a surprise!', friendsPrepare:'Let’s get ready!',
    yard:'Yard', yardEnter:'To the yard!', yardIntro:'The guests will be here soon. The living room is ready, but snow still covers the path. I’ll head outside and tidy up the entrance.',
    finaleDinner:'The guests arrive', finaleDinnerText:'Everyone gathers around the festive table by the tree and fireplace. “You did all this yourself, Sasha? It’s so warm and beautiful!” Sasha pours the drinks and tells them how the renovation began.',
    finaleYard:'Just before midnight', finaleYardText:'Everyone heads outside to admire the shining fir and the lanterns. One of the friends spots Sasha’s scarf on a snowman.',
    finaleMidnight:'Midnight', finaleChimes:'Everyone looks up at the sky. The clock begins to strike.',
    finaleGreeting:'Happy New Year!', endless:'Keep playing', returnHome:'Back to the house',
    taskHint:'Open Tasks and choose “Decorate ★ 2.”',
    roomTaskHint:'Pick a task in the planner or tap the gold marker.',
    storyContinue:'Back to the next task',
    progress:'Holiday Home:', decorated:'Decorated:', locked:'Locked', upgradeAvailable:'Upgrade ready', earn:'Earn ★', welcomeStar:'A gift from Sasha  ★ +2',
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
    exit:'Return to the house?', exitBody:'This attempt will reset.', keep:'Keep playing', board:'8 by 8 board. Use arrow keys and Enter.',
    ice:'Ice', drop:'Golden ornaments', gems:['Bauble','Snowflake','Mandarin','Gingerbread','Candy cane','Present']
  }
};
