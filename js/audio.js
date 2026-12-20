const CHORDS = {
  G:[43,55,59,62], D:[38,54,57,62], Em:[40,55,59,64], C:[36,52,55,60],
  Am:[45,57,60,64], Bm:[47,59,62,66], A:[45,57,61,64],
  Fsm:[42,54,57,61], Em7:[40,55,59,62], A7:[45,55,61,64]
};

function arrange(bpm, harmony, phrases, game=false) {
  const notes=[];
  harmony.forEach((name,bar)=>{
    const beat=bar*4;
    const [bass,low,mid,high]=CHORDS[name];
    notes.push({at:beat,pitch:bass,length:game?1.7:3.8,part:'bass'});
    if(game){
      notes.push({at:beat+2,pitch:low-12,length:1.35,part:'bass'});
      for(const offbeat of [.5,2.5]){
        for(const pitch of [low,mid,high]) notes.push({at:beat+offbeat,pitch,length:.85,part:'harmony'});
      }
    }else{
      for(const [offset,pitch] of [[.5,low],[1,mid],[1.5,high],[2.75,mid]]){
        notes.push({at:beat+offset,pitch,length:1.65,part:'harmony'});
      }
      if([3,7,11,15].includes(bar)) notes.push({at:beat+3,pitch:high+12,length:1.5,part:'bell'});
    }
    for(const [offset,pitch,length] of phrases[bar]) notes.push({at:beat+offset,pitch,length,part:'lead'});
  });
  notes.sort((a,b)=>a.at-b.at);
  return {beatSeconds:60/bpm, cycle:harmony.length*4, notes};
}

const MUSIC = {
  room:arrange(66,
    ['G','D','Em','C','G','Am','D','G','Em','Bm','C','G','Am','Em','D','G'],
    [
      [[0,67,1.55],[2,71,.8],[3,74,.9]],
      [[0,69,1.4],[2,66,1.5]],
      [[0,67,.9],[1,71,1.55],[3,76,.8]],
      [[0,72,1.05],[1.5,71,.75],[2.5,67,1.35]],
      [[.5,62,.65],[1.5,67,1.4],[3.25,69,.65]],
      [[0,72,1.5],[2,71,.65],[3,69,.85]],
      [[0,66,.9],[1,69,.9],[2,74,1.6]],
      [[0,71,1.15],[1.5,67,2.3]],
      [[0,76,1.2],[1.5,74,.8],[2.5,71,1.35]],
      [[0,66,1.05],[1.5,69,.8],[2.5,74,1.25]],
      [[0,72,.9],[1,76,1.25],[2.75,79,1]],
      [[0,74,1.6],[2,71,.8],[3,67,.8]],
      [[0,69,1.1],[1.5,72,.9],[2.75,76,.95]],
      [[0,74,.85],[1,71,1.05],[2.5,67,1.4]],
      [[0,66,.85],[1,69,.85],[2,74,1.05],[3.25,69,.65]],
      [[0,71,1.15],[1.5,67,2.3]]
    ]),
  game:arrange(102,
    ['D','A','Bm','Fsm','G','D','Em7','A7','D','G','Bm','A','G','Em7','A7','D'],
    [
      [[0,66,.6],[.75,69,.55],[1.5,74,.85],[2.75,73,.5],[3.5,69,.45]],
      [[0,73,.8],[1.25,71,.55],[2,69,.65],[3,64,.8]],
      [[0,66,.5],[.75,71,.65],[1.5,74,.6],[2.5,78,1.1]],
      [[0,76,.7],[1,73,.65],[2,69,.8],[3.25,66,.55]],
      [[0,67,.65],[.75,71,.6],[1.5,74,.75],[2.5,79,.65],[3.5,74,.45]],
      [[0,78,.75],[1,76,.55],[1.75,74,.75],[3,69,.85]],
      [[0,67,.6],[.75,71,.6],[1.5,76,.8],[2.75,74,.5],[3.5,71,.4]],
      [[0,73,.9],[1.5,69,.85],[3,64,.8]],
      [[0,74,.6],[.75,78,.65],[1.5,81,.85],[2.75,78,.5],[3.5,76,.45]],
      [[0,79,.8],[1.25,76,.55],[2,74,.65],[3,71,.8]],
      [[0,78,.75],[1,74,.6],[1.75,71,.75],[3,66,.8]],
      [[0,69,.8],[1,73,.55],[1.75,76,.75],[3,73,.8]],
      [[0,74,.8],[1,71,.75],[2,67,.55],[2.75,71,.55],[3.5,74,.45]],
      [[0,76,.7],[1,79,.6],[1.75,76,.65],[2.75,74,.6],[3.5,71,.45]],
      [[0,69,.6],[.75,73,.6],[1.5,76,.85],[2.75,79,.5],[3.5,76,.4]],
      [[0,78,.75],[1,74,1.2],[2.75,69,.5],[3.5,64,.4]]
    ],true)
};
const VOICES = {
  room:{
    lead:{type:'sine',volume:.062,attack:.085,body:.66,harmonic:.17},
    harmony:{type:'sine',volume:.031,attack:.12,body:.64,harmonic:.12},
    bass:{type:'sine',volume:.043,attack:.14,body:.72},
    bell:{type:'sine',volume:.015,attack:.025,body:.48,harmonic:.12}
  },
  game:{
    lead:{type:'triangle',volume:.057,attack:.033,body:.57,harmonic:.10},
    harmony:{type:'sine',volume:.025,attack:.05,body:.58,harmonic:.11},
    bass:{type:'sine',volume:.055,attack:.062,body:.65}
  }
};


export function createAudio({ documentRef = globalThis.document, windowRef = globalThis.window } = {}) {
  let context, master, musicBuses, musicTimer, nextNoteAt;
  let scene='room';
  const cursors={room:0,game:0};
  let muted = false;
  let musicRequested = false;
  let paused = false;
  const focusListeners = new Set();

  function unlock() {
    const AudioContext = windowRef?.AudioContext || windowRef?.webkitAudioContext;
    if (!AudioContext || paused) return;
    if (!context) {
      try {
        context = new AudioContext();
        master = context.createGain();
        master.gain.value = muted ? 0 : 0.58;
        master.connect(context.destination);
        musicBuses=Object.fromEntries(Object.keys(MUSIC).map(key=>{
          const bus=context.createGain();
          bus.gain.value=key===scene?1:0;
          bus.connect(master);
          return [key,bus];
        }));
      } catch { return; }
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    syncMusic();
  }

  function note(frequency, duration, { delay=0, type='sine', volume=.16, end,
                                      attack=.025, body, destination=master } = {}) {
    if (!context || !master || muted || paused || context.state === 'closed') return;
    const start = context.currentTime + delay;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    if (end) osc.frequency.exponentialRampToValueAtTime(end, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(duration / 4, attack));
    if(body) gain.gain.exponentialRampToValueAtTime(volume*body,start+duration*.42);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(destination);
    osc.start(start);
    osc.stop(start + duration + 0.015);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    return osc;
  }

  function melody(frequencies, spacing = 0.075, duration = 0.23) {
    frequencies.forEach((frequency, index) => note(frequency, duration, { delay: index * spacing }));
  }

  function scheduleMusic(){
    const {beatSeconds,cycle,notes}=MUSIC[scene];
    const now=context.currentTime;
    if(nextNoteAt<now) nextNoteAt=now+.015;
    while(nextNoteAt<now+.22){
      const index=cursors[scene];
      const event=notes[index];
      const voice=VOICES[scene][event.part];
      const frequency=440*2**((event.pitch-69)/12);
      const duration=event.length*beatSeconds;
      const delay=nextNoteAt-now;
      const destination=musicBuses[scene];
      note(frequency,duration,{...voice,delay,destination});
      if(voice.harmonic){
        note(frequency*2,duration*.56,{delay,attack:voice.attack,body:.48,
          volume:voice.volume*voice.harmonic,destination});
      }
      const next=(index+1)%notes.length;
      nextNoteAt+=(notes[next].at-event.at+(next===0?cycle:0))*beatSeconds;
      cursors[scene]=next;
    }
  }

  function syncMusic(){
    if(!musicRequested || !context || !musicBuses || paused || muted || context.state==='closed'){
      clearInterval(musicTimer);
      musicTimer=undefined;
      return;
    }
    if(musicTimer===undefined){
      nextNoteAt=context.currentTime+.045;
      musicTimer=setInterval(scheduleMusic,70);
      scheduleMusic();
    }
  }

  function setScene(next){
    if(!Object.hasOwn(MUSIC,next) || scene===next) return;
    scene=next;
    if(!musicBuses) return;
    const now=context.currentTime;
    for(const [key,bus] of Object.entries(musicBuses)){
      bus.gain.setTargetAtTime(key===scene?1:0,now,.24);
    }
    nextNoteAt=now+.045;
    if(musicTimer!==undefined) scheduleMusic();
  }

  function setMuted(value) {
    muted = Boolean(value);
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.58, context.currentTime, 0.025);
    syncMusic();
    return muted;
  }

  function pauseAll() {
    if (paused) return;
    paused = true;
    syncMusic();
    if (context?.state === 'running') context.suspend().catch(() => {});
  }

  function resumeAll() {
    if (!paused) return;
    paused = false;
    if (context) unlock();
  }

  function focusChanged(isFocused = documentRef?.hasFocus?.() ?? true) {
    const focused = !documentRef?.hidden && isFocused;
    if (focusListeners.size) focusListeners.forEach(listener => listener(focused));
    else if (focused) resumeAll();
    else pauseAll();
  }

  documentRef?.addEventListener('visibilitychange', () => focusChanged());
  windowRef?.addEventListener('blur', () => focusChanged(false));
  windowRef?.addEventListener('focus', () => focusChanged(true));

  return {
    unlock, setMuted, toggleMute: () => setMuted(!muted), pauseAll, resumeAll,
    onFocusChange(listener) { focusListeners.add(listener); return () => focusListeners.delete(listener); },
    setScene,
    startMusic() { musicRequested = true; syncMusic(); },
    playClick() { note(520, 0.09, { end: 460, volume: 0.1 }); },
    playWin() { melody([392, 523.25, 659.25, 783.99, 1046.5], 0.1, 0.44); },
    playLose() { melody([392, 329.63, 261.63], 0.15, 0.35); },
    playReward() { melody([523.25, 659.25, 1046.5], 0.09, 0.36); },
    playSwap() { note(345, 0.1, { end: 540, type: 'triangle', volume: 0.075 }); },
    playMatch(comboStep = 1) { const pitch = 420 * 2 ** (Math.min(10, comboStep - 1) / 9); melody([pitch, pitch * 1.5]); },
    playExplosion() { note(125, 0.25, { type: 'triangle', end: 38, volume: 0.26 }); },
    playBooster(id) {
      switch(id){
        case 'hammer':
          note(345,.13,{type:'triangle',end:84});
          note(1300,.16,{delay:.035,volume:.075});
          break;
        case 'cross':
          note(170,.28,{type:'triangle',end:52,volume:.2});
          melody([392,587.33,783.99],.042,.21);
          break;
        case 'glove':
          melody([523.25,698.46,880],.055,.18);
          break;
        case 'shuffle':
          note(360,.32,{type:'triangle',end:880,volume:.09});
          note(987.77,.23,{delay:.18,volume:.1});
          break;
      }
    },
    playBells() {
      const voices=[];
      for(let strike=0;strike<4;strike++){
        const delay=strike*.57;
        voices.push(note(220,1.2,{delay,type:'triangle',volume:.19}),note(659.25,.92,{delay,volume:.075}));
      }
      return () => voices.forEach(voice=>{try { voice?.stop(); } catch { /* The note has already ended. */ }});
    },
    playChime() { melody([698.46, 1046.5], 0.08, 0.42); }
  };
}
