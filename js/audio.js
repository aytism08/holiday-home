const BEATS_PER_BAR=4;
// MIDI voicings keep E in the upper voice for a gentle change between chords.
const CHORDS=[
  [48,55,59,64], // Cmaj7
  [45,55,60,64], // Am7
  [41,57,60,64], // Fmaj7
  [43,59,62,64]  // G6
];

function arrange(bpm, addBar){
  const notes=[];
  CHORDS.forEach(([root,low,mid,high],bar)=>{
    addBar(notes,bar*BEATS_PER_BAR,root,[low,mid,high],bar);
  });
  notes.sort((a,b)=>a.at-b.at);
  return {beatSeconds:60/bpm,cycle:CHORDS.length*BEATS_PER_BAR,notes};
}

const MUSIC = {
  room:arrange(75,(notes,at,root,chord,bar)=>{
    notes.push({at,pitch:root,length:3.85,part:'bass'});
    chord.forEach((pitch,index)=>{
      notes.push({at:at+index*.07,pitch,length:3.9,part:'keys'});
    });
    if(bar===2) notes.push({at:at+2.75,pitch:chord[2]+12,length:1.65,part:'bell'});
  }),
  game:arrange(96,(notes,at,root,chord)=>{
    for(const beat of [0,2]) notes.push({at:at+beat,pitch:root,length:1.35,part:'bass'});
    for(const beat of [0,2.5]){
      for(const pitch of chord) notes.push({at:at+beat,pitch,length:1.16,part:'keys'});
    }
    notes.push({at:at+1.5,pitch:chord[0],length:.82,part:'mallet'});
    notes.push({at:at+3.25,pitch:chord[1],length:.69,part:'mallet'});
  })
};

const MUSIC_LEVEL=.55;
const MUSIC_CUTOFF={room:1200,game:1450};
const PARTIALS = {
  keys:[0,1,.22,.067,.024,.009],
  bass:[0,1,.13,.031],
  bell:[0,1,.16,.04,.087],
  marimba:[0,1,.06,.025,.073]
};
const VOICES = {
  room:{
    keys:{timbre:'keys',volume:.031,attack:.16,body:.67},
    bass:{timbre:'bass',volume:.027,attack:.18,body:.72},
    bell:{timbre:'bell',volume:.011,attack:.072,body:.42}
  },
  game:{
    keys:{timbre:'keys',volume:.021,attack:.081,body:.55},
    bass:{timbre:'bass',volume:.029,attack:.095,body:.60},
    mallet:{timbre:'marimba',volume:.029,attack:.050,body:.39}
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
