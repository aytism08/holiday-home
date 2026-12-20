import { createPlatform } from './platform.js';
import { createAudio } from './audio.js';
import { preloadAssets } from './assets.js';
import { generateLevel, TASKS, TEXT, ECONOMY, BOOSTERS, SNOWFLAKE } from './data.js';
import { createRoom, paintSashaPortrait, showStoryArt } from './room.js';
import { createFinale } from './finale.js';
import { BoardFeedback, Match3, findMove, renderBoard, renderTargetIcon, SIZE, BOOSTER_IMPACT } from './match3.js';

const platform = createPlatform({ namespace:'holiday_home',leaderboard:'holiday_home' });
const audio = createAudio();
const $ = id => document.getElementById(id);
const ui = Object.fromEntries([
  'topbar','room','game','stars','stars-value','snowflakes','snowflakes-value','ranking','daily','language','sound','room-art','room-fx','room-hotspots',
  'intro','intro-art','intro-title','intro-text','intro-count','intro-next','intro-skip',
  'friends-scene','friends-reaction','friends-reaction-text','friends-next',
  'location-switch','yard-intro','yard-art','yard-enter','finale','finale-art','finale-title','finale-count','finale-text','finale-continue',
  'speech','speech-text','avatar','speech-close','room-actions','tasks','task-badge','task-hint','play','play-level','board','combo','objectives',
  'moves','moves-card','level-title','back','modal','modal-title','modal-content','modal-actions','modal-close',
  ...Object.keys(BOOSTERS).flatMap(id=>[id,id+'-count']),
  'modal-mark','toast','progress-label','room-progress','first-match-hint','first-match-coordinates'
].map(id=>[id,$(id)]));

const SAVE_KEY='progress';
const CAMPAIGN_VERSION=3;
const ROOM_COMPLETE='feast';
const CAMPAIGN_COMPLETE='yardGarlands';
const legacyTasks=['tidy','wall','rug','fire','tree','garland','decor','chair','gifts','mantel','snowman','table','feast','clock','fireworks'];
const BOARD_CENTER=Math.floor((SIZE-1)/2)*(SIZE+1);
const BOOSTER_GUIDES={
  hammer:{hint:'pickHammer',cells:[4],symbol:'⚒'},
  cross:{hint:'pickCross',cells:[1,3,4,5,7],symbol:'✚'},
  glove:{hint:'pickGlove',cells:[4,5],symbol:'⇄'},
  shuffle:{hint:'pickShuffle',cells:[0,1,2,3,4,5,6,7,8],symbol:'⤨'}
};
const initial = { level:1, stars:0, snowflakes:ECONOMY.initial, decor:{}, lastGift:0, score:0, introSeen:false, firstMatchSeen:false, friendsScene:null, finaleFrame:-1, location:'room', prologue:'welcome', muted:false };
const integer = (value,fallback=0,min=0) => Number.isSafeInteger(value) && value>=min?value:fallback;
function restore(saved) {
  const source=saved ?? {};
  const decor={};
  const completed=source.decor ?? {};
  const legacy=(source.campaignVersion ?? 1)<2;
  if(legacy){
    // Preserve the old milestones while rebuilding a contiguous chapter.
    const count=legacyTasks.findIndex(id=>!Object.hasOwn(completed,id));
    const migrated=[0,3,4,6,7,8,8,9,9,10,11,11,12,13,13,13][count<0?15:count];
    for(const task of TASKS.slice(0,migrated)) decor[task.id]=1;
  }else{
    for(const task of TASKS){
      const oldWindows=source.campaignVersion===2 && task.id==='windows' && Object.hasOwn(completed,'house');
      if(!oldWindows && !Object.hasOwn(completed,task.id)) break;
      decor[task.id]=1;
    }
  }
  const introSeen=Object.keys(decor).length>0 || source.introSeen===true;
  const prologue=!introSeen?'welcome':!Object.hasOwn(decor,'fire')?'tidy':
    source.prologue==='play'?'play':'done';
  const stars=Math.max(integer(source.stars),prologue==='tidy'?TASKS[0].cost:0);
  const friendsScene=Object.hasOwn(decor,'tree') && !Object.hasOwn(decor,'decor') &&
    ['message','reaction'].includes(source.friendsScene)?source.friendsScene:null;
  const roomComplete=Object.hasOwn(decor,ROOM_COMPLETE);
  const campaignComplete=Object.hasOwn(decor,CAMPAIGN_COMPLETE);
  const yardPending=roomComplete && (source.yardPending===true || legacy ||
    (source.campaignVersion===2 && !Object.hasOwn(completed,'roomGlow')));
  const newlyComplete=source.campaignVersion===2 && !Object.hasOwn(completed,'fireworks');
  return {
    level:integer(source.level,1,1),stars,snowflakes:integer(source.snowflakes,integer(source.coins,ECONOMY.initial)),
    boosters:Object.fromEntries(Object.keys(BOOSTERS).map(id=>[id,integer(source.boosters?.[id],1)])),
    boosterGuides:Object.fromEntries(Object.keys(BOOSTERS).filter(id=>source.boosterGuides?.[id]===true).map(id=>[id,true])),
    score:integer(source.score),lastGift:integer(source.lastGift),introSeen,prologue,firstMatchSeen:source.firstMatchSeen===true,
    campaignVersion:CAMPAIGN_VERSION,friendsScene,
    yardPending,
    location:roomComplete && source.location==='yard'?'yard':'room',
    finaleFrame:campaignComplete?(newlyComplete?0:Math.min(2,integer(source.finaleFrame,-1))):-1,
    muted:Boolean(source.muted),language:Object.hasOwn(TEXT,source.language)?source.language:undefined,decor
  };
}

let state={...initial};
const yardUnlocked=()=>Object.hasOwn(state.decor,ROOM_COMPLETE);
const locationName=()=>t(state.location==='yard'?'yard':'location');
let language='ru';
let introIndex=0;
const t = key => TEXT[language]?.[key] ?? TEXT.ru[key] ?? '';
let model, screen='room', modal, speaker, animation, frame, elapsed=0, boardPx=0, boardRatio=1;
let boardFeedback;
let guidedMove=null;
let selected=-1, cursor=-1, hovered=-1, pressed=null, activeBooster=null, finished=false, doubled=false, extraUsed=false;
let activeFocus = !document.hidden && document.hasFocus();
let ad=false, ready=false, raf=0, last=0, clock=0, toastTimer, generation=0, dailyRefresh=0, dirty=true;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const number = value=>new Intl.NumberFormat(language).format(value);
let stopFinaleBells;
const finale=createFinale({
  canvas:ui['finale-art'],reducedMotion:reduced,
  onMidnight(){
    ui['finale-title'].textContent=t('finaleGreeting');
    if(stopFinaleBells) audio.playExplosion();
    ui['finale-continue'].disabled=false;
    ui['finale-continue'].focus({preventScroll:true});
  }
});

const room=createRoom({
  art:ui['room-art'],effects:ui['room-fx'],hotspots:ui['room-hotspots'],
  hud:ui.topbar,speech:ui.speech,footer:ui['room-actions'],
  onTask(id) {
    const task=currentTask();
    if(task?.id===id) openRepair(task);
  }
});

function save(){ void platform.saveData(SAVE_KEY, structuredClone(state)); }
function currentTask(){return TASKS[Object.keys(state.decor).length];}
function canRepair(task){return Boolean(state.introSeen && !state.friendsScene && !state.yardPending && task && state.stars>=task.cost);}
function say(key,showSpeech=true){
  speaker=key;
  const chapter=TASKS.find(task=>task.id===key);
  const next=currentTask();
  const line=chapter?.speech[language] ?? next?.thought[language] ?? t('finaleToast');
  if(!state.introSeen || screen!=='room') room.hideSpeech(true);
  else if(showSpeech) room.showSpeech();
  ui['speech-text'].textContent=line;
  const showHint=canRepair(next);
  ui['task-hint'].textContent=t(state.prologue==='tidy'?'taskHint':'roomTaskHint');
  ui['task-hint'].hidden=!showHint;
  if(showHint) ui.tasks.setAttribute('aria-describedby','task-hint');
  else ui.tasks.removeAttribute('aria-describedby');
}
function focusGuide(){
  const target={tidy:'tasks',play:'play'}[state.prologue];
  if(target) ui[target].focus({preventScroll:true});
}
function renderIntro(){
  const slides=t('introSlides');
  showStoryArt(ui['intro-art'],'intro_'+(introIndex+1));
  ui['intro-title'].textContent=t('introHeadings')[introIndex];
  ui['intro-count'].textContent=(introIndex+1)+'/'+slides.length;
  ui['intro-text'].textContent=slides[introIndex];
  ui['intro-next'].textContent=t(introIndex===slides.length-1?'introEnter':'introNext');
}
function finishIntro(){
  if(!ui.intro.open || state.introSeen) return;
  const gift=state.stars===0;
  if(gift) state.stars=TASKS[0].cost;
  state.introSeen=true;
  state.prologue='tidy';
  save();
  ui.intro.close();
  header();say(null);paintRoom();focusGuide();
  if(gift) toast(t('welcomeStar'));
}
function renderFriends(){
  const reacting=state.friendsScene==='reaction';
  ui['friends-reaction'].hidden=!reacting;
  ui['friends-reaction-text'].textContent=reacting?t('friendsReaction'):'';
  ui['friends-next'].textContent=t(reacting?'friendsPrepare':'friendsReply');
  ui['friends-scene'].setAttribute('aria-describedby',reacting?'friends-message friends-reaction-text':'friends-message');
}
function openFriends(withSound){
  if(!state.friendsScene || ui['friends-scene'].open) return;
  renderFriends();
  ui['friends-scene'].showModal();
  ui['friends-next'].focus({preventScroll:true});
  if(withSound) audio.playMessage();
}
function advanceFriends(){
  if(!ui['friends-scene'].open) return;
  if(state.friendsScene==='message'){
    state.friendsScene='reaction';
    save();
    renderFriends();
    audio.playMessage(true);
    return;
  }
  state.friendsScene=null;
  save();
  ui['friends-scene'].close();
  header();say(null);paintRoom();
  const target=ui['room-hotspots'].querySelector('.room-task-marker') || ui.play;
  target.focus({preventScroll:true});
}
function openYardIntro(){
  if(ui['yard-intro'].open) return;
  ui['yard-intro'].showModal();
  showStoryArt(ui['yard-art'],'scene_yard_intro');
}

function enterYard(){
  state.yardPending=false;
  state.location='yard';
  save();
  ui['yard-intro'].close();
  say(null);header();paintRoom();
  ui['location-switch'].focus({preventScroll:true});
}

function renderFinale(){
  const index=state.finaleFrame;
  showStoryArt(ui['finale-art'],'ending_'+(index+1));
  ui['finale-count'].textContent=(index+1)+'/3';
  if(index===2){
    ui['finale-title'].textContent=t('finaleMidnight');
    ui['finale-text'].textContent=t('finaleToast');
    ui['finale-continue'].disabled=true;
    finale.start();
    stopFinaleBells=audio.playBells();
  }else{
    ui['finale-title'].textContent=t(index===0?'finaleDinner':'finaleYard');
    ui['finale-text'].textContent=t(index===0?'finaleDinnerText':'finaleYardText');
  }
  ui['finale-continue'].textContent=t(index===2?'endless':'introNext');
}

function openFinale(){
  if(ui.finale.open) return;
  ui.finale.showModal();
  renderFinale();
  if(!ui['finale-continue'].disabled) ui['finale-continue'].focus({preventScroll:true});
}

function advanceFinale(){
  if(!ui.finale.open || ui['finale-continue'].disabled) return;
  if(state.finaleFrame<2){
    state.finaleFrame++;
    save();
    renderFinale();
    return;
  }
  stopFinaleBells?.();
  stopFinaleBells=undefined;
  state.finaleFrame=-1;
  state.location='yard';
  save();
  ui.finale.close();
  say(CAMPAIGN_COMPLETE);header();paintRoom();
  ui.play.focus({preventScroll:true});
}
function toast(text) {
  clearTimeout(toastTimer);
  ui.toast.textContent=text;ui.toast.hidden=false;
  toastTimer=setTimeout(()=>{ui.toast.hidden=true;},2100);
}
function dailyRemaining(){return Math.max(0,ECONOMY.day-(Date.now()-state.lastGift));}
function progressText(key,completed){return t(key)+' '+number(completed)+' / '+TASKS.length;}
function repairPrice(task){return t('buy').replace('{cost}',number(task.cost));}
function snowflakePrice(key,price){return t(key).replace('{price}',SNOWFLAKE+' '+number(price));}
function header() {
  const completed=Object.keys(state.decor).length;
  const canDecorate=canRepair(TASKS[completed]);
  ui['stars-value'].textContent=number(state.stars);
  ui.stars.setAttribute('aria-label',t('stars')+' '+state.stars);
  ui['snowflakes-value'].textContent=number(state.snowflakes);
  ui.snowflakes.setAttribute('aria-label',t('snowflakes')+' '+state.snowflakes);
  ui.daily.classList.toggle('ready',!dailyRemaining());
  ui['task-badge'].hidden=!canDecorate;
  ui['progress-label'].textContent=progressText('progress',completed);
  ui['room-progress'].max=TASKS.length;
  ui['room-progress'].value=completed;
  ui.tasks.disabled=!ready || !state.introSeen || Boolean(state.friendsScene) || state.yardPending || state.finaleFrame>=0;
  ui.play.disabled=ui.tasks.disabled || state.prologue==='tidy';
  ui.tasks.classList.toggle('inviting',canDecorate && !ui.tasks.disabled);
  ui.play.classList.toggle('inviting',state.prologue==='play');
  ui['play-level'].textContent=t('level')+' '+number(state.level);
  ui.sound.textContent=state.muted?'♩':'♪';
  ui.sound.setAttribute('aria-pressed',String(state.muted));
  ui.language.textContent=language.toUpperCase();
  ui['location-switch'].hidden=!yardUnlocked() || state.yardPending || state.finaleFrame>=0;
  ui['location-switch'].textContent=t(state.location==='yard'?'location':'yard');
  ui.room.setAttribute('aria-label',locationName());
}
function translate(showSpeech=false){
  document.documentElement.lang=language;
  document.title=t('title')+' · '+(language==='ru'?'Три в ряд':'Match 3');
  ui.room.setAttribute('aria-label',t('location'));
  document.querySelectorAll('[data-text]').forEach(node=>{node.textContent=t(node.dataset.text);});
  for(const label of document.querySelectorAll('.booster-label')){
    label.replaceChildren(...t(label.dataset.text).split(' ').map(word=>{
      const line=document.createElement('span');
      line.textContent=word;
      return line;
    }));
  }
  if(ui['friends-scene'].open) renderFriends();
  const labels={ranking:'ranking',daily:'daily',sound:'sound',back:'back','modal-close':'close','speech-close':'close',board:'board'};
  for(const [id,key] of Object.entries(labels)){
    ui[id].setAttribute('aria-label',t(key));
    if(id!=='board') ui[id].title=t(key);
  }
  ui.language.setAttribute('aria-label',language==='ru'?'English':'Русский');
  say(speaker,showSpeech);header();paintRoom();
}
function paintRoom(changed){
  const task=currentTask();
  const marker=task && state.introSeen && !state.friendsScene && !state.yardPending?
    {...task,label:task.label[language],price:'★ '+number(task.cost),affordable:canRepair(task)}:null;
  room.update(state.decor,marker,state.location,changed);
}
function gameplayAllowed(){return ready && activeFocus && !ad && screen==='game' && !finished && !modal;}
function syncFocus(){
  if(gameplayAllowed()) platform.gameplayStart();
  else platform.gameplayStop();
  if(ready && activeFocus && !ad){
    audio.resumeAll();
    if(!raf){last=0;raf=requestAnimationFrame(tick);}
  }else{
    audio.pauseAll();
    if(raf) cancelAnimationFrame(raf);
    raf=0;last=0;
  }
}
audio.onFocusChange(focused=>{activeFocus=focused;syncFocus();});

function tick(now){
  const dt=last?Math.min(45,now-last):0;
  last=now;clock+=dt;
  if(ui.finale.open){if(state.finaleFrame===2) finale.render(dt/1000);}
  else if(screen==='room'){
    room.render(clock,dt/1000);
    if(state.friendsScene && !room.isRevealing('tree')) openFriends(true);
    if(state.yardPending && !room.isRevealing(ROOM_COMPLETE)) openYardIntro();
    if(state.finaleFrame===0 && !room.isRevealing(CAMPAIGN_COMPLETE)) openFinale();
    if(now-dailyRefresh>=1000){
      dailyRefresh=now;
      ui.daily.classList.toggle('ready',!dailyRemaining());
      if(modal?.kind==='daily'&&!ad && modal.waiting){
        if(dailyRemaining()) updateGiftCountdown();
        else renderModal();
      }
    }
  }
  if(screen==='game' && model){
    const playing=gameplayAllowed();
    if(frame && playing){
      elapsed+=dt;
      if(elapsed>=frame.duration) nextAnimation();
      dirty=true;
    }
    const mayHint=playing && !animation && !guidedMove && !activeBooster && !pressed;
    dirty=boardFeedback.advance(model,playing?dt:0,selected,mayHint,reduced) || dirty;
    if(dirty && boardPx){
      renderBoard(ui.board.getContext('2d'),boardPx,model,{
        selected,cursor,frame,fraction:frame?Math.min(1,elapsed/frame.duration):0,
        hint:animation?null:guidedMove,preview:boosterPreview(),feedback:boardFeedback,
        language,reducedMotion:reduced
      });
      dirty=false;
    }
  }
  raf=activeFocus&&!ad?requestAnimationFrame(tick):0;
}

function resizeBoard(){
  const rect=ui.board.getBoundingClientRect();
  if(!rect.width) return;
  boardRatio=Math.min(2,devicePixelRatio||1);
  boardPx=Math.min(ui.board.clientWidth,ui.board.clientHeight);
  ui.board.width=Math.round(boardPx*boardRatio);
  ui.board.height=Math.round(boardPx*boardRatio);
  ui.board.getContext('2d').setTransform(boardRatio,0,0,boardRatio,0,0);
  dirty=true;
}
new ResizeObserver(()=>room.resize()).observe(ui['room-art']);
new ResizeObserver(resizeBoard).observe(ui.board);

function setScreen(next){
  screen=next;
  audio.setScene(next);
  audio.unlock();
  ui.room.hidden=next!=='room';
  ui.topbar.hidden=next!=='room';
  ui.game.hidden=next!=='game';
  if(next==='room'){header();say(null);paintRoom();room.resize();}
  else {room.hideSpeech(true);resizeBoard();}
  syncFocus();
}
function setGuidedMove(move){
  guidedMove=move;
  ui['first-match-hint'].hidden=!move;
  ui['first-match-coordinates'].hidden=!move;
  if(move){
    const [from,to]=move.map(index=>number(Math.floor(index/SIZE)+1)+', '+number(index%SIZE+1));
    ui['first-match-coordinates'].textContent=t('firstMatchSwap').replace('{from}',from).replace('{to}',to);
    ui.board.setAttribute('aria-describedby','first-match-hint first-match-coordinates');
  }else ui.board.removeAttribute('aria-describedby');
}
function enterLevel(){
  if(state.prologue==='welcome' || state.prologue==='tidy' || state.friendsScene || state.yardPending || state.finaleFrame>=0) return;
  if(state.prologue==='play'){
    state.prologue='done';
    say(null);
    save();
  }
  generation++;
  model=new Match3(generateLevel(state.level));
  boardFeedback=new BoardFeedback();
  model.level=state.level;
  const targetColor=Number(Object.keys(model.colors)[0]);
  setGuidedMove(model.level===1 && !state.firstMatchSeen?findMove(model.board,targetColor):null);
  selected=cursor=hovered=-1;pressed=null;activeBooster=null;finished=false;doubled=false;extraUsed=false;
  animation=frame=null; ui.combo.textContent='';
  ui.combo.classList.add('visually-hidden');
  close(); setScreen('game'); gameHud();dirty=true;
}
function leaveLevel(){
  generation++;model=animation=frame=boardFeedback=null;
  setGuidedMove(null);
  close();setScreen('room');
}
function targetIcon(target){
  const canvas=document.createElement('canvas');
  const resolution=22*Math.max(2,Math.ceil(devicePixelRatio));
  canvas.width=canvas.height=resolution;
  canvas.setAttribute('aria-hidden','true');
  renderTargetIcon(canvas.getContext('2d'),target,resolution);
  return canvas;
}
function gameHud(){
  ui['level-title'].textContent=t('level')+' '+number(model.level);
  const remaining=number(model.moves);
  if(ui.moves.textContent!==remaining) ui.moves.textContent=remaining;
  ui['moves-card'].classList.toggle('low',model.moves<=5);
  const items=[];
  for(const [color,left] of Object.entries(model.colors)){
    items.push([t('gems')[color-1],left,{color:Number(color)}]);
  }
  const config=generateLevel(model.level);
  if(config.ice?.length) items.push([t('ice'),model.iceLeft,{ice:true}]);
  if(config.drops?.length) items.push([t('drop'),model.drops,{drop:true}]);
  ui.objectives.replaceChildren(...items.map(([name,left,target])=>{
    const item=document.createElement('span');
    const count=document.createElement('b');
    item.className=left?'objective':'objective complete';
    item.title=name;
    item.setAttribute('role','group');
    item.setAttribute('aria-label',name+' · '+(left?number(left):t('goalDone')));
    count.setAttribute('aria-hidden','true');
    count.textContent=left?number(left):'';
    item.append(targetIcon(target),count);
    return item;
  }));
  for(const id of Object.keys(BOOSTERS)){
    const count=number(state.boosters[id]);
    ui[id+'-count'].textContent=count;
    ui[id].setAttribute('aria-label',t(id)+' · '+t('boosterCount')+': '+count);
    ui[id].setAttribute('aria-pressed',String(activeBooster===id));
    ui[id].disabled=Boolean(animation||guidedMove)||finished;
  }
}
function playAnimation(sequence){
  animation=sequence;selected=-1;
  nextAnimation();dirty=true;
}
function nextAnimation(){
  const next=animation.next();
  elapsed=0;
  if(next.done){
    if(guidedMove && state.firstMatchSeen) setGuidedMove(null);
    animation=frame=null;ui.combo.textContent='';gameHud();checkOutcome();return;
  }
  frame=next.value;
  if(reduced) frame.duration=frame.effect?100:1;
  if(frame.effect){
    const id=frame.effect.id;
    const delay=reduced?0:frame.duration*(BOOSTER_IMPACT[id] ?? 0)/1000;
    audio.playBooster(id,delay);
  }
  else if(frame.type==='swap') audio.playSwap();
  if(frame.type==='clear'){
    boardFeedback.showClear(frame);
    if(guidedMove && !state.firstMatchSeen){
      state.firstMatchSeen=true;
      save();
    }
    if(!frame.effect){
      audio.playMatch(frame.combo);
      if(frame.exploded) audio.playExplosion();
    }
    if(frame.combo>1) ui.combo.textContent='×'+frame.combo;
  }
  if(frame.type==='shuffle'){
    if(!frame.effect) audio.playChime();
    toast(t('reshuffled'));
  }
  if(frame.collected) audio.playReward();
  gameHud();
}

function checkOutcome(){
  if(finished) return;
  if(model.won){
    finished=true;audio.playWin();
    state.level++;state.stars++;state.snowflakes+=ECONOMY.win;state.score+=model.score;
    save();header();void platform.submitScore(state.score);
    open({kind:'win'});
  }else if(!model.moves){
    finished=true;audio.playLose();open({kind:'loss'});
  }
}
function canPlay(){return gameplayAllowed() && !animation && !!model;}
function boosterPreview(){
  if(!activeBooster || animation) return null;
  const aim=hovered>=0?hovered:cursor>=0?cursor:BOARD_CENTER;
  if(activeBooster!=='glove') return pressed && hovered<0?null:{id:activeBooster,origin:aim};
  if(pressed && pressed.swipe!==null) return {id:'glove',origin:pressed.index,target:pressed.swipe};
  return {id:'glove',origin:selected>=0?selected:pressed?.index ?? aim,target:aim};
}
function useBooster(id,sequence){
  if(state.boosters[id]<=0) return;
  state.boosters[id]--;
  activeBooster=null;
  save();
  playAnimation(sequence);
}
function swapTiles(from,to){
  if(guidedMove && (!guidedMove.includes(from) || !guidedMove.includes(to))) return;
  if(activeBooster==='glove'){
    if(model.canSwap(from,to,true)) useBooster('glove',model.move(from,to,{free:true}));
  }else playAnimation(model.move(from,to));
}
function hit(index){
  if(!canPlay() || index<0 || (guidedMove && !guidedMove.includes(index))) return;
  if(activeBooster==='hammer' || activeBooster==='cross'){
    if(activeBooster==='cross' || model.canHammer(index)) useBooster(activeBooster,model[activeBooster](index));
    return;
  }
  if(selected===index){selected=-1;}
  else if(selected>=0 && Math.abs(index%SIZE-selected%SIZE)+Math.abs(Math.floor(index/SIZE)-Math.floor(selected/SIZE))===1){
    swapTiles(selected,index);
  }else selected=index;
  dirty=true;
}
function cell(event){
  const rect=ui.board.getBoundingClientRect();
  const x=Math.floor((event.clientX-rect.left)/rect.width*SIZE);
  const y=Math.floor((event.clientY-rect.top)/rect.height*SIZE);
  return x>=0&&x<SIZE&&y>=0&&y<SIZE?y*SIZE+x:-1;
}
function swipeTarget(gesture,event){
  const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
  if(Math.max(Math.abs(dx),Math.abs(dy))<=ui.board.clientWidth/SIZE*.29) return null;
  const horizontal=Math.abs(dx)>Math.abs(dy);
  const x=gesture.index%SIZE+(horizontal?Math.sign(dx):0);
  const y=Math.floor(gesture.index/SIZE)+(horizontal?0:Math.sign(dy));
  return x>=0&&x<SIZE&&y>=0&&y<SIZE?y*SIZE+x:-1;
}
ui.board.addEventListener('pointerdown',event=>{
  if(!canPlay() || event.button!==0 || pressed) return;
  const index=cell(event);
  if(index<0) return;
  pressed={index,x:event.clientX,y:event.clientY,id:event.pointerId,swipe:null};
  boardFeedback.resetIdle();
  if(activeBooster) hovered=index;
  dirty=true;
  ui.board.setPointerCapture(event.pointerId);
});
ui.board.addEventListener('pointermove',event=>{
  if(!activeBooster || !canPlay() || (pressed && event.pointerId!==pressed.id)) return;
  const target=cell(event);
  const swipe=pressed && activeBooster==='glove'?swipeTarget(pressed,event):null;
  if(target===hovered && (!pressed || swipe===pressed.swipe)) return;
  hovered=target;
  if(pressed) pressed.swipe=swipe;
  dirty=true;
});
ui.board.addEventListener('pointerleave',()=>{hovered=-1;dirty=true;});
function cancelPointer(event){
  if(pressed?.id!==event.pointerId) return;
  pressed=null;hovered=-1;dirty=true;
}
ui.board.addEventListener('pointercancel',cancelPointer);
ui.board.addEventListener('lostpointercapture',cancelPointer);
ui.board.addEventListener('pointerup',event=>{
  if(!pressed || event.pointerId!==pressed.id) return;
  const gesture=pressed;
  pressed=null;
  if(event.pointerType!=='mouse') hovered=-1;
  dirty=true;
  if(!canPlay()) return;
  if(activeBooster==='hammer' || activeBooster==='cross'){
    hit(cell(event));
    return;
  }
  const next=swipeTarget(gesture,event);
  if(next===null) hit(gesture.index);
  else if(next>=0) swapTiles(gesture.index,next);
});
ui.board.addEventListener('dblclick',event=>{
  if(!canPlay() || activeBooster || guidedMove) return;
  const index=cell(event);
  if(model.canActivate(index)) playAnimation(model.activate(index));
});
ui.board.addEventListener('keydown',event=>{
  const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  const delta=keys[event.key];
  if(!delta && event.key!=='Enter' && event.key!==' ') return;
  event.preventDefault();
  if(!canPlay()) return;
  boardFeedback.resetIdle();
  if(cursor<0) cursor=activeBooster?(hovered>=0?hovered:BOARD_CENTER):(guidedMove?.[0] ?? 0);
  hovered=-1;
  if(delta){
    const x=Math.max(0,Math.min(7,cursor%SIZE+delta[0]));
    const y=Math.max(0,Math.min(7,Math.floor(cursor/SIZE)+delta[1]));
    cursor=y*SIZE+x;
  }else hit(cursor);
  dirty=true;
});
ui.board.addEventListener('blur',()=>{cursor=-1;dirty=true;});
function activateBooster(id){
  if(!canPlay() || guidedMove) return;
  audio.unlock();
  activeBooster=activeBooster===id?null:id;
  selected=hovered=-1;dirty=true;
  if(!state.boosters[id]){
    activeBooster=null;
    gameHud();
    open({kind:'booster',id});
  }else if(id==='shuffle'){
    useBooster(id,model.snowShuffle());
  }else{
    gameHud();
    if(activeBooster){
      ui.board.focus({preventScroll:true});
      toast(t(BOOSTER_GUIDES[id].hint));
    }
  }
}

for(const id of Object.keys(BOOSTERS)) ui[id].addEventListener('click',()=>{
  if(!canPlay() || guidedMove) return;
  if(!state.boosterGuides[id]) open({kind:'booster-guide',id});
  else activateBooster(id);
});

function open(view){
  if(state.friendsScene) return;
  modal=view;
  renderModal();
  if(!ui.modal.open) ui.modal.showModal();
  if(view.kind==='tasks') ui['modal-content'].querySelector('button:not(:disabled)')?.focus();
  if(view.kind==='booster-guide') ui['modal-actions'].querySelector('.primary')?.focus();
  syncFocus();
}
function close(){
  modal=null;
  if(ui.modal.open) ui.modal.close();
  syncFocus();
}
function dismiss(){
  if(ad) return;
  if(modal?.kind==='win' || modal?.kind==='loss') leaveLevel();
  else close();
}
function button(name,action,{primary=false,disabled=false}={}){
  const element=document.createElement('button');
  element.type='button';element.textContent=name;element.disabled=disabled;
  if(primary) element.className='primary';
  element.addEventListener('click',action);
  ui['modal-actions'].append(element);
}
function modalText(text){ui['modal-content'].textContent=text;}
function showReward(snowflakes,stars=0){
  const summary=document.createElement('div');
  summary.className='reward-summary';
  const items=stars?[[stars,'★','stars'],[snowflakes,SNOWFLAKE,'snowflakes']]:[[snowflakes,SNOWFLAKE,'snowflakes']];
  for(const [amount,symbol,key] of items){
    const item=document.createElement('strong');
    item.textContent=symbol+' +'+number(amount);
    item.setAttribute('aria-label',t(key)+' +'+number(amount));
    summary.append(item);
  }
  ui['modal-content'].append(summary);
}
function updateGiftCountdown(){
  const minutes=Math.ceil(dailyRemaining()/60000);
  modalText(t('dailyWait')+' '+Math.floor(minutes/60)+' '+t('hr')+' '+minutes%60+' '+t('min'));
}

function openRepair(task){
  if(currentTask()!==task || !canRepair(task)) return;
  const guiding=state.prologue==='tidy';
  state.stars-=task.cost;
  state.decor={...state.decor,[task.id]:1};
  state.location=task.location;
  if(guiding) state.prologue='play';
  if(task.id==='tree') state.friendsScene='message';
  if(task.id===ROOM_COMPLETE) state.yardPending=true;
  if(task.id===CAMPAIGN_COMPLETE) state.finaleFrame=0;
  save();header();close();say(task.id);
  paintRoom(task);
  audio.playReward();
  if(guiding) focusGuide();
}
function renderPlanner(){
  const index=Object.keys(state.decor).length;
  const progressCard=document.createElement('div');
  const caption=document.createElement('label');
  const progress=document.createElement('progress');
  progressCard.className='room-progress planner-progress';
  progress.id='planner-progress';
  progress.max=TASKS.length;
  progress.value=index;
  caption.setAttribute('for',progress.id);
  caption.textContent=progressText('decorated',index);
  progressCard.append(caption,progress);
  ui['modal-content'].append(progressCard);
  const upcoming=TASKS.slice(index,index+4);
  if(!upcoming.length){
    const message=document.createElement('p');
    message.textContent=t('complete');
    ui['modal-content'].append(message);
    return;
  }
  const list=document.createElement('ol');
  list.className='task-list';
  list.start=index+1;
  upcoming.forEach((task,offset)=>{
    const item=document.createElement('li');
    const icon=document.createElement('span');
    const label=document.createElement('span');
    const locked=offset>0;
    item.className=locked?'task-row locked':'task-row current';
    item.dataset.task=task.id;
    icon.className='task-icon';
    icon.setAttribute('aria-hidden','true');
    icon.textContent=task.icon;
    label.textContent=task.label[language];
    item.append(icon,label);
    if(locked){
      const status=document.createElement('span');
      status.className='task-lock';
      status.textContent='🔒 '+t('locked');
      item.append(status);
    }
    else{
      const action=document.createElement('button');
      const canBuy=canRepair(task);
      action.type='button';
      action.className='primary task-action';
      action.textContent=repairPrice(task);
      action.disabled=!canBuy;
      action.addEventListener('click',()=>openRepair(task));
      const actions=document.createElement('div');
      actions.className='task-actions';
      actions.append(action);
      if(!canBuy){
        const earn=document.createElement('button');
        earn.type='button';
        earn.className='blue task-action';
        earn.textContent=t('earn');
        earn.addEventListener('click',enterLevel);
        actions.append(earn);
      }
      item.append(actions);
    }
    list.append(item);
  });
  ui['modal-content'].append(list);
}

async function advert(action,rewarded=true){
  if(ad) return;
  ad=true;syncFocus();
  if(modal) renderModal();
  const current=generation;
  try{
    const success=await (rewarded?platform.showRewarded():platform.showInterstitial());
    ad=false;
    syncFocus();
    if(current===generation && (success || !rewarded)) action();
    else if(current===generation) toast(t('adMissing'));
  }finally{
    ad=false;
    if(modal) renderModal();
    syncFocus();
  }
}

function acquireBooster(id,price){
  if(state.boosters[id] || state.snowflakes<price) return;
  state.snowflakes-=price;
  state.boosters[id]=1;
  save();header();gameHud();audio.playReward();close();
}

function renderBoosterGuide(id){
  const guide=BOOSTER_GUIDES[id];
  const demo=document.createElement('div');
  const instruction=document.createElement('p');
  const refill=document.createElement('p');
  demo.className='booster-demo';
  demo.dataset.booster=id;
  demo.setAttribute('aria-hidden','true');
  for(let index=0;index<9;index++){
    const tile=document.createElement('span');
    tile.classList.toggle('lit',guide.cells.includes(index));
    if(index===4) tile.textContent=guide.symbol;
    demo.append(tile);
  }
  instruction.textContent=t(guide.hint);
  refill.className='booster-refill-note';
  refill.textContent=snowflakePrice('boosterRefill',BOOSTERS[id]);
  ui['modal-content'].append(demo,instruction,refill);

  const action=!state.boosters[id]?'boosterRestock':id==='shuffle'?'boosterMix':'boosterTry';
  button(t(action),()=>{
    if(modal?.kind!=='booster-guide' || modal.id!==id) return;
    state.boosterGuides[id]=true;
    save();
    close();
    activateBooster(id);
  },{primary:true});
}

function grantExtraMoves(price=0){
  if(extraUsed || state.snowflakes<price) return;
  if(price){
    state.snowflakes-=price;
    save();header();
  }
  extraUsed=true;model.moves+=5;finished=false;close();gameHud();audio.playReward();
}

function renderModal(){
  const view=modal;
  if(!view) return;
  const kind=view.kind;
  ui.modal.dataset.kind=kind;
  ui['modal-content'].replaceChildren();
  ui['modal-actions'].replaceChildren();
  ui['modal-close'].disabled=ad;
  const boosterView=kind==='booster'||kind==='booster-guide';
  ui['modal-mark'].textContent=boosterView?BOOSTER_GUIDES[view.id].symbol:
    ({tasks:'▤',win:'★',loss:'❄',daily:'🎁',ranking:'🏆',exit:'⌂'})[kind];
  ui['modal-title'].textContent=t(boosterView?view.id:({tasks:'tasks',win:'won',loss:'lost',daily:'daily',ranking:'ranking',exit:'exit'})[kind]);
  if(ad){modalText(t('ad')+'…');return;}

  if(kind==='tasks') renderPlanner();
  if(kind==='booster-guide') renderBoosterGuide(view.id);
  if(kind==='booster'){
    const price=BOOSTERS[view.id];
    modalText(t(state.snowflakes<price?'insufficient':'boosterEmpty'));
    button(snowflakePrice('boosterBuy',price),
      ()=>acquireBooster(view.id,price),{primary:true,disabled:state.snowflakes<price});
    button(t('boosterAd'),()=>void advert(()=>acquireBooster(view.id,0)));
  }
  if(kind==='daily'){
    const left=dailyRemaining();
    view.waiting=left>0;
    if(!left){
      showReward(ECONOMY.daily);
      button(t('reward'),()=>{
        if(dailyRemaining()) return;
        state.lastGift=Date.now();state.snowflakes+=ECONOMY.daily;save();header();audio.playReward();close();toast(t('gifted'));
      },{primary:true});
    }else updateGiftCountdown();
  }
  if(kind==='ranking'){
    if(!view.entries){modalText('…');return;}
    if(!view.entries.length){modalText(t('emptyRanking'));return;}
    const list=document.createElement('ol');list.className='rank-list';
    for(const entry of view.entries){
      const item=document.createElement('li'),score=document.createElement('strong');
      score.textContent=number(entry.score);
      item.append(entry.rank+'. '+(entry.name || t(entry.local?'you':'player')),score);
      list.append(item);
    }
    ui['modal-content'].append(list);
  }
  if(kind==='win'){
    showReward(ECONOMY.win*(doubled?2:1),doubled?2:1);
    button(t('returnHome'),()=>void advert(leaveLevel,false),{primary:true});
    button(t(doubled?'doubled':'double'),()=>void advert(()=>{
      if(doubled) return;
      doubled=true;state.stars++;state.snowflakes+=ECONOMY.win;save();header();audio.playReward();
    }),{disabled:doubled});
  }
  if(kind==='loss'){
    button(t('retry'),()=>void advert(enterLevel,false),{primary:true});
    button(t('returnHome'),leaveLevel);
    button(snowflakePrice('extraBuy',ECONOMY.extraMoves),()=>grantExtraMoves(ECONOMY.extraMoves),
      {disabled:extraUsed||state.snowflakes<ECONOMY.extraMoves});
    button(t('extra'),()=>void advert(grantExtraMoves),{disabled:extraUsed});
  }
  if(kind==='exit'){
    modalText(t('exitBody'));
    button(t('keep'),close,{primary:true});
    button(t('returnHome'),leaveLevel);
  }
}

ui.tasks.addEventListener('click',()=>open({kind:'tasks'}));
ui.play.addEventListener('click',enterLevel);
ui.back.addEventListener('click',()=>{if(!animation) open({kind:'exit'});});
ui.daily.addEventListener('click',()=>open({kind:'daily'}));
ui.ranking.addEventListener('click',async ()=>{
  const view={kind:'ranking'};open(view);
  view.entries=await platform.getLeaderboard();
  if(modal===view) renderModal();
});
ui.language.addEventListener('click',()=>{
  language=language==='ru'?'en':'ru';state.language=language;save();translate();
});
ui.sound.addEventListener('click',()=>{state.muted=audio.toggleMute();audio.unlock();save();header();});
ui['intro-next'].addEventListener('click',()=>{
  if(!ui.intro.open) return;
  if(introIndex+1===t('introSlides').length) finishIntro();
  else {
    introIndex++;
    renderIntro();
  }
});
ui['intro-skip'].addEventListener('click',finishIntro);
ui.intro.addEventListener('cancel',event=>{event.preventDefault();finishIntro();});
ui['friends-next'].addEventListener('click',advanceFriends);
ui['friends-scene'].addEventListener('cancel',event=>{event.preventDefault();advanceFriends();});
ui['location-switch'].addEventListener('click',()=>{
  if(!yardUnlocked()) return;
  state.location=state.location==='room'?'yard':'room';
  save();say(null);header();paintRoom();
});
ui['yard-enter'].addEventListener('click',enterYard);
ui['yard-intro'].addEventListener('cancel',event=>{event.preventDefault();enterYard();});
ui['finale-continue'].addEventListener('click',advanceFinale);
ui.finale.addEventListener('cancel',event=>{event.preventDefault();advanceFinale();});
ui.speech.addEventListener('click',()=>{
  room.hideSpeech();
  if(document.activeElement===ui['speech-close']){
    (canRepair(currentTask())?ui.tasks:ui.play).focus({preventScroll:true});
  }
});
ui['modal-close'].addEventListener('click',dismiss);
ui.modal.addEventListener('cancel',event=>{event.preventDefault();dismiss();});
document.addEventListener('contextmenu',event=>event.preventDefault());
document.addEventListener('pointerdown',event=>{
  if(!ready || ad) return;
  audio.unlock();
  if(event.target.closest('button') && event.target.id!=='sound') audio.playClick();
});

async function start(){
  ui.play.disabled=ui.tasks.disabled=ui.daily.disabled=ui.ranking.disabled=ui.sound.disabled=ui.language.disabled=true;
  const [saved]=await Promise.all([platform.loadData(SAVE_KEY),preloadAssets()]);
  state=restore(saved);
  if(saved && saved.campaignVersion!==CAMPAIGN_VERSION) save();
  const lang=platform.getLang();
  language=state.language ?? (Object.hasOwn(TEXT,lang)?lang:'en');
  audio.setMuted(state.muted);
  audio.startMusic();
  ready=true;translate(true);room.resize();
  paintSashaPortrait(ui.avatar);
  ui.daily.disabled=ui.ranking.disabled=ui.sound.disabled=ui.language.disabled=false;
  if(!state.introSeen){
    ui.intro.showModal();
    renderIntro();
    ui['intro-next'].focus({preventScroll:true});
  }else if(state.friendsScene) openFriends(false);
  else if(state.yardPending) openYardIntro();
  else if(state.finaleFrame>=0) openFinale();
  else focusGuide();
  platform.ready();syncFocus();
}
void start();
