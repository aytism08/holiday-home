// MIDI pitches and durations in quarter-note beats. Null denotes a rest.
// Tchaikovsky, The Nutcracker Suite op. 71a, “Danse de la Fée Dragée”, p. 13.
// https://s9.imslp.org/files/imglnks/usimg/f/f1/IMSLP57454-PMLP03607-Tchaikovsky_op71_Nutcracker_%28pf%29.pdf#page=13
// Theme in a lower register, cross-checked against RC Digital’s public-domain transcription.
// https://piano.rc-digital.it/en/dance-of-the-sugar-plum-fairy.html
const SUGAR_PLUM = [
  [[null,.5],[79,.25],[76,.25],[79,.5],[78,.5]],
  [[75,.5],[76,.5],[74,.25],[74,.25],[74,.5]],
  [[73,.25],[73,.25],[73,.5],[72,.25],[72,.25],[72,.5]],
  [[71,.25],[76,.25],[72,.25],[76,.25],[71,.5],[null,.5]],
  [[null,.5],[67,.25],[64,.25],[67,.5],[66,.5]],
  [[72,.5],[71,.5],[79,.25],[79,.25],[79,.5]],
  [[78,.25],[78,.25],[78,.5],[76,.25],[76,.25],[76,.5]],
  [[75,.25],[78,.25],[76,.25],[78,.25],[75,.5],[null,.5]]
];
const SUGAR_PLUM_BASS = [[52,59],[47,43],[45,45],[52,47],[52,59],[45,52],[47,52],[47,54]];
const SUGAR_PLUM_PADS = [[55,59,64],[55,59,64],[57,64],[55,59,64],
  [55,59,64],[57,60,64],[54,59,64],[54,57,63]];

// Traditional English carol, public-domain Wikifonia score, bars 1–16.
// https://gulewqk.saigonocean.com/nhac-co-notes/NQ-html/We%20wish%20you%20a%20merry%20christmas.pdf
const MERRY_CHRISTMAS = [
  [[72,1],[72,.5],[74,.5],[72,.5],[71,.5]],
  [[69,1],[69,1],[69,1]],
  [[74,1],[74,.5],[76,.5],[74,.5],[72,.5]],
  [[71,1],[67,1],[67,1]],
  [[76,1],[76,.5],[77,.5],[76,.5],[74,.5]],
  [[72,1],[69,1],[67,.5],[67,.5]],
  [[69,1],[74,1],[71,1]],
  [[72,2],[67,1]],
  [[72,1],[72,1],[72,1]],
  [[71,2],[71,1]],
  [[72,1],[71,1],[69,1]],
  [[67,2],[74,1]],
  [[76,1],[74,1],[72,1]],
  [[79,1],[67,1],[67,.5],[67,.5]],
  [[69,1],[74,1],[71,1]],
  [[72,2],[null,1]]
];
const CAROL_HARMONY = ['C','F','D7','G7','E7','Am','Dm','C',
  'C','Em','D7','G','C','G','D7','C'];
const CHORDS = {
  C:[48,55,60,64], F:[41,57,60,65], D7:[50,57,60,66], G7:[43,55,59,65],
  E7:[40,56,59,62], Am:[45,57,60,64], Dm:[50,57,62,65], Em:[40,55,59,64], G:[43,55,59,62]
};

function arrange(bpm, beatsPerBar, bars, accompany, pickup) {
  const notes=[];
  if(pickup) notes.push({at:0,pitch:pickup,length:.86,part:'lead'});
  bars.forEach((phrase,bar)=>{
    const downbeat=bar*beatsPerBar+(pickup?1:0);
    let at=downbeat;
    for(const [pitch,length] of phrase){
      if(pitch!==null) notes.push({at,pitch,length:length*.92,part:'lead'});
      at+=length;
    }
    accompany(bar,downbeat,notes);
  });
  notes.sort((a,b)=>a.at-b.at);
  return {beatSeconds:60/bpm,cycle:bars.length*beatsPerBar,notes};
}

const MUSIC = {
  room:arrange(88,2,[...SUGAR_PLUM,...SUGAR_PLUM],(bar,at,notes)=>{
    const phraseBar=bar%SUGAR_PLUM.length;
    SUGAR_PLUM_BASS[phraseBar].forEach((pitch,beat)=>{
      notes.push({at:at+beat,pitch,length:.78,part:'bass'});
    });
    for(const pitch of SUGAR_PLUM_PADS[phraseBar]){
      notes.push({at,pitch,length:2.04,part:'pad'});
    }
  }),
  // The anacrusis is shared by the start and the end of the loop.
  game:arrange(108,3,MERRY_CHRISTMAS,(bar,at,notes)=>{
    const [bass,low,mid,high]=CHORDS[CAROL_HARMONY[bar]];
    notes.push({at,pitch:bass,length:1.42,part:'bass'});
    notes.push({at:at+1,pitch:low,length:.75,part:'harmony'});
    notes.push({at:at+1,pitch:mid,length:.75,part:'harmony'});
    if(bar===6 || bar===14){
      const [dominant,,third,seventh]=CHORDS.G7;
      for(const pitch of [dominant,third,seventh]) notes.push({at:at+2,pitch,length:.66,part:'harmony'});
    }else if(bar<MERRY_CHRISTMAS.length-1){
      notes.push({at:at+2,pitch:high,length:.69,part:'harmony'});
    }
  },67)
};

const MUSIC_LEVEL=.61;
const MUSIC_CUTOFF={room:1680,game:1850};
const PARTIALS = {
  celesta:[0,1,.23,.05,.095,.021],
  pad:[0,1,.16,.075,.027],
  marimba:[0,1,.075,.028,.115,.024],
  piano:[0,1,.28,.113,.045,.015]
};
const VOICES = {
  room:{
    lead:{timbre:'celesta',volume:.052,attack:.044,body:.60},
    pad:{timbre:'pad',volume:.011,attack:.28,body:.78},
    bass:{timbre:'pad',volume:.027,attack:.073,body:.65}
  },
  game:{
    lead:{timbre:'marimba',volume:.050,attack:.038,body:.57},
    harmony:{timbre:'piano',volume:.016,attack:.061,body:.62},
    bass:{timbre:'piano',volume:.029,attack:.078,body:.67}
  }
};


export function createAudio({ documentRef = globalThis.document, windowRef = globalThis.window } = {}) {
  let context, master, musicBuses, waves, musicTimer, nextNoteAt;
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
        waves=Object.fromEntries(Object.entries(PARTIALS).map(([name,imag])=>[
          name,context.createPeriodicWave(new Float32Array(imag.length),Float32Array.from(imag))
        ]));
        musicBuses=Object.fromEntries(Object.keys(MUSIC).map(key=>{
          const bus=context.createGain();
          const lowpass=context.createBiquadFilter();
          lowpass.type='lowpass';
          lowpass.frequency.value=MUSIC_CUTOFF[key];
          lowpass.Q.value=.55;
          bus.gain.value=key===scene?MUSIC_LEVEL:0;
          bus.connect(lowpass).connect(master);
          return [key,bus];
        }));
      } catch { return; }
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    syncMusic();
  }

  function note(frequency, duration, { delay=0, type='sine', volume=.16, end,
                                      attack=.025, body, wave, destination=master } = {}) {
    if (!context || !master || muted || paused || context.state === 'closed') return;
    const start = context.currentTime + delay;
    const osc = context.createOscillator();
    const gain = context.createGain();
    if(wave) osc.setPeriodicWave(wave);
    else osc.type=type;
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
      note(frequency,duration,{volume:voice.volume,attack:voice.attack,body:voice.body,
        wave:waves[voice.timbre],delay,destination});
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
      bus.gain.setTargetAtTime(key===scene?MUSIC_LEVEL:0,now,.30);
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
