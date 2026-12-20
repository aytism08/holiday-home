const stages = [
  ['fire',2,86,74,'🔥','Разжечь огонь в камине','Light the fireplace',"Вот теперь можно согреть руки. И как приятно потрескивают дрова!","Now I can warm my hands. I love the sound of those logs crackling.","Руки у меня совсем замёрзли. Начну с камина.","My hands are freezing. I’ll start with the fireplace."],
  ['light',2,50,22,'💡','Починить проводку и включить свет','Fix the wiring and turn on the lights',"Свет наконец не мигает! Правда, теперь я вижу каждую пылинку.","The light’s finally stopped flickering! Now I can see every speck of dust, though.","В такой полутьме я ничего не вижу. Где тут щиток?","I can barely see in here. Where’s the fuse box?"],
  ['tidy',2,12,15,'🧹','Убрать паутину и строительный мусор','Clear the cobwebs and renovation debris',"Я вымел целую гору мусора. Даже дышать здесь стало легче.","I swept up a whole pile of debris. Even the air feels fresher in here.","Ух, сколько пыли! Даже в углах пауки устроились. Берусь за метлу.","Look at all that dust! Even the spiders have moved in. I’m getting the broom."],
  ['wall',2,20,40,'🧰','Обновить стены, балки и лакированный паркет','Restore the walls, beams, and varnished floor',"Я боялся, что старый паркет не спасти. А теперь в нём отражается окно!","I thought the old parquet was beyond saving. Now I can see the window reflected in it!","Я хочу сохранить эти старые балки. Под слоем пыли дерево ещё красивое.","I want to keep these old beams. There’s beautiful wood under all that dust."],
  ['curtains',3,32,36,'🎀','Повесить красные бархатные шторы','Hang the red velvet curtains',"Нашёл золотые подхваты. Со шторами окно сразу стало наряднее.","I found the golden tiebacks. The curtains make the whole window feel festive.","У меня как раз есть красные бархатные шторы. Примерю их к окну.","I have a pair of red velvet curtains. Let’s see how they look here."],
  ['rug',3,50,84,'🧶','Постелить новогодний ковёр','Lay out the New Year rug',"Вот теперь я могу ходить босиком. И снежинка тут хоть не растает!","Now I can walk around barefoot. And this snowflake won’t melt!","Пол уже блестит, но ногам всё ещё холодно. Где мой ковёр со снежинкой?","The floor’s gleaming, but my feet are still cold. Where did I put that snowflake rug?"],
  ['mantel',3,86,48,'🕯️','Украсить каминную полку','Decorate the mantel',"Я повесил три носка. Посмотрим, кто первым заглянет внутрь!","I hung up three stockings. Let’s see who peeks inside first!","У меня остались еловые ветки. Украшу полку, пусть у камина пахнет лесом.","I’ve got a few fir branches left. I’ll put them on the mantel so the room smells like the woods."],
  ['tree',3,14,48,'🌲','Поставить пушистую ёлку','Put up the fir tree',"Я успел поставить ёлку. О, кажется, мне кто-то написал!","I got the tree up. Oh, I think someone just messaged me!","Камин потрескивает, и мне уже чудится запах ёлки. Поставлю её у окна.","The fire’s crackling, and I can almost smell the tree already. I’ll put it by the window."],
  ['decor',4,14,38,'🌟','Включить гирлянды и развесить игрушки на ёлке','Hang ornaments and light the tree',"Я всё-таки нашёл звезду. С огоньками ёлка видна даже с улицы!","I found the star after all. With the lights on, you can see the tree from the street!","Друзья уже в пути! Где же звезда, которую я убрал в прошлый Новый год?","My friends are on their way! Where did I put the star after last New Year?"],
  ['gifts',4,13,79,'🎁','Сложить подарки под ёлкой','Put the presents under the tree',"Я спрятал самый хитрый свёрток подальше, за ветками.","I tucked the trickiest parcel right at the back, behind the branches.","Я подписал все коробки. Надеюсь, никто не угадает подарок по форме.","I’ve labelled all the boxes. I hope no one guesses their present from the shape."],
  ['chair',4,90,75,'🛋️','Поставить уютное кресло у камина','Set an armchair by the fireplace',"Я уже знаю, где буду пить чай вечером: в этом кресле у огня.","I know where I’ll have my tea tonight: right here in the armchair by the fire.","Наконец-то можно будет присесть у огня. Осталось придвинуть кресло.","I’m looking forward to sitting by the fire. I just need to move the armchair over."],
  ['table',4,50,72,'🍴','Поставить праздничный стол и стулья','Set out the holiday table and chairs',"Я оставил побольше места между стульями. Так всем будет удобно.","I left a little extra room between the chairs so everyone can get comfortable.","Поставлю стол поближе к ёлке. За ним как раз поместимся все.","I’ll set the table by the tree. There’s just enough room for all of us."],
  ['feast',4,50,58,'🍽️','Накрыть стол и зажечь свечи','Set the table and light the candles',"Я всё успел: оливье на столе, свечи горят. Надо только расчистить вход.","I made it! The Olivier salad is on the table, and the candles are lit. Now I just need to clear the entrance.","Попробую оливье на соль, пока никто не видит. А потом зажгу свечи.","I’ll sneak a taste of the Olivier salad before anyone sees. Then I’ll light the candles."],
  ['path',4,50,82,'❄️','Расчистить дорожку и сугробы во дворе','Clear the path and tidy the snowbanks',"Я даже не помнил, какие красивые камни прятались под снегом.","I’d forgotten how pretty those stones were under the snow.","Ух, снег почти скрыл ступени. Возьму лопату, чтобы гости не споткнулись.","The steps are almost buried. I’d better grab a shovel before someone trips."],
  ['house',4,50,45,'🏠','Починить крышу, фасад, окна и забор','Repair roof, facade, windows and fence',"Крышу и фасад подлатал, из окон больше не дует, и забор снова стоит ровно.","I patched up the roof and facade, fixed the drafty windows, and straightened the fence.","Ветер раскачивает калитку, а из окон тянет холодом. Проверю ещё крышу и фасад.","The gate’s rattling in the wind, and the windows are letting in cold air. I’d better check the roof and facade too."],
  ['windows',4,74,40,'✨','Раздвинуть шторы в окнах','Open the curtains in the windows',"Вот так гораздо уютнее. Теперь тёплый свет из гостиной будет освещать двор.","That feels much cozier. Now the warm light from the living room will spill out into the yard.","Раздвину шторы, чтобы друзья ещё с дороги увидели свет в окнах.","I’ll open the curtains so my friends can see the light in the windows from the road."],
  ['lantern',4,24,42,'💡','Зажечь уличный фонарь','Light the street lamp',"Теперь я вижу каждый камень на дорожке. Гости точно не собьются с пути.","I can see every stone on the path now. The guests won’t lose their way.","Из окон свет не достаёт до дорожки. Хорошо, что фонарь уже стоит ровно.","The light from the windows doesn’t reach the path. Good thing the street lamp’s standing straight now."],
  ['wreath',4,50,40,'🎀','Повесить венок на дверь и зажечь фонари крыльца','Hang the wreath and light the porch lanterns',"Мне нравится, как фонари подсвечивают красный бант на двери.","I love the way the lanterns light up the red bow on the door.","Мне не терпится повесить венок. Красный бант будет хорошо виден в свете фонарей.","I’ve been looking forward to hanging the wreath. Its red bow will look lovely in the porch light."],
  ['yardTree',5,11,40,'🌲','Нарядить уличную ель','Decorate the outdoor fir tree',"Я повесил звезду повыше. Пусть её видно даже из соседнего двора!","I put the star up high. You should be able to see it from next door!","Эту ель видно с дороги. Я повешу самые крупные шары на нижние ветки.","You can see this fir from the road. I’ll put the biggest ornaments on the lower branches."],
  ['snowmen',5,17,70,'⛄','Слепить семью снеговиков','Build a snowman family',"Трое готовы! Самому маленькому я отдал свой шарф.","All three are ready! I gave the smallest one my scarf.","Снег отлично лепится! Кажется, я знаю, кому отдать свой старый шарф.","This snow packs beautifully! I think I know who can have my old scarf."],
  ['yardGarlands',5,50,26,'🎄','Украсить крыльцо и забор гирляндами','Decorate the porch and fence with garlands',"Я включил последние огоньки. Кажется, гости уже у калитки!","I switched on the last of the lights. I think the guests are at the gate!","Слышу машину за поворотом. Успею включить гирлянды, пока друзья идут к крыльцу.","I can hear a car coming round the bend. I’ve got just enough time to switch on the garlands."],
];

export const TASKS = stages.map(([id,cost,x,y,icon,ru,en,speechRu,speechEn,thoughtRu,thoughtEn],index) => ({
  id, cost, x, y, icon, location:index<13?'room':'yard',
  label:{ru,en}, speech:{ru:speechRu,en:speechEn}, thought:{ru:thoughtRu,en:thoughtEn}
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
    introHeadings:['Конец декабря','Пустой дом','Время действовать'],
    introSlides:[
      'Наконец-то я добрался до своего нового загородного дома! На календаре конец декабря, а вокруг одни сугробы...',
      'Внутри ни нарядной ёлки, ни гирлянд, ни огня в камине — даже обоев нет. Нельзя встречать Новый год в такой ледяной пустоте!',
      'Но времени до праздника ещё хватит! Засучу рукава и превращу этот старый дом в настоящую новогоднюю сказку!'
    ],
    introNext:'Далее', introSkip:'Пропустить', introEnter:'В гостиную!',
    friendsSender:'Аня', friendsInitial:'А', friendsOnline:'в сети',
    friendsMessage:'Саша, привет! Мы с ребятами решили сделать тебе сюрприз и уже едем встречать Новый год к тебе! Везём мандарины и подарки, будем к полуночи!',
    friendsReaction:'Ого, вот это сюрприз!', friendsReply:'Ого, вот это сюрприз!', friendsPrepare:'К подготовке!',
    yard:'Дворик', yardEnter:'Во двор!', yardIntro:'В гостиной уже горят свечи и накрыт стол, а вот двор совсем занесло снегом! Пора брать лопату и расчистить дорожку к приезду друзей.',
    finaleDinner:'Гости приехали', finaleDinnerText:'Друзья уже за праздничным столом у нарядной ёлки и камина! Все в восторге от того, каким тёплым и уютным стал дом.',
    finaleYard:'Перед полуночью', finaleYardText:'Ближе к полуночи все вышли на крыльцо с бенгальскими огнями. Вокруг сияют гирлянды, а морозный воздух пахнет хвоей и праздником!',
    finaleMidnight:'Полночь',
    finaleGreeting:'С Новым годом!', finaleToast:'Бьют куранты, и ночное небо расцветает огнями салюта! С Новым годом — как здорово встречать его в кругу самых близких!', endless:'Играть дальше', returnHome:'К дому',
    taskHint:'Откройте «Задачи» и нажмите «Украсить ★ 2».',
    roomTaskHint:'Выберите дело в «Задачах» или нажмите золотой маркер.',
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
    introHeadings:['Late December','Empty House','Time to Act'],
    introSlides:[
      "I finally made it to my new country house! It's late December, and snowdrifts cover everything outside...",
      "Inside there's no tree, no fairy lights, not even wallpaper or a fire in the hearth. I can't celebrate New Year in this freezing emptiness!",
      "There's still time before midnight! Time to roll up my sleeves and turn this old house into a true winter fairy tale!"
    ],
    introNext:'Next', introSkip:'Skip', introEnter:'To the living room!',
    friendsSender:'Anya', friendsInitial:'A', friendsOnline:'online',
    friendsMessage:"Hey Sasha! The guys and I decided to surprise you — we're on our way to celebrate New Year at your place! Bringing tangerines and gifts, we'll be there by midnight!",
    friendsReaction:'Whoa, what a surprise!', friendsReply:'Whoa, what a surprise!', friendsPrepare:'Let’s get ready!',
    yard:'Yard', yardEnter:'To the yard!', yardIntro:'Candles are lit and the table is set inside, but the yard is buried in snow! Time to grab a shovel and clear the path before friends arrive.',
    finaleDinner:'The guests arrive', finaleDinnerText:'Friends are gathered around the festive table by the tree and fireplace! Everyone is amazed at how warm and cozy the house has become.',
    finaleYard:'Just before midnight', finaleYardText:'Closer to midnight, everyone stepped onto the porch with sparklers. Fairy lights glow all around, and the crisp air feels full of holiday magic!',
    finaleMidnight:'Midnight',
    finaleGreeting:'Happy New Year!', finaleToast:'The clock strikes midnight and fireworks light up the night sky! Happy New Year — nothing beats celebrating with your closest friends!', endless:'Keep playing', returnHome:'Back to the house',
    taskHint:'Open Tasks and choose “Decorate ★ 2.”',
    roomTaskHint:'Pick a task in the planner or tap the gold marker.',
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
