export function createAudio({ documentRef = globalThis.document, windowRef = globalThis.window } = {}) {
  let context, master, ambientTimer;
  let muted = false;
  let requestedAmbient = false;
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
      } catch { return; }
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    syncAmbient();
  }

  function note(frequency, duration, { delay = 0, type = 'sine', volume = 0.16, end } = {}) {
    if (!context || !master || muted || paused || context.state === 'closed') return;
    const start = context.currentTime + delay;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    if (end) osc.frequency.exponentialRampToValueAtTime(end, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(duration / 4, 0.025));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.015);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    return osc;
  }

  function melody(frequencies, spacing = 0.075, duration = 0.23) {
    frequencies.forEach((frequency, index) => note(frequency, duration, { delay: index * spacing }));
  }

  const motifs = [[196, 293.66, 392], [174.61, 261.63, 349.23], [164.81, 246.94, 329.63], [196, 261.63, 392]];
  let measure = 0;
  function ambientPhrase() {
    const chord = motifs[measure++ % motifs.length];
    chord.forEach((frequency, index) => note(frequency, 2 + index / 3, { delay: index * 0.43, volume: 0.036 }));
    note(chord[2] * 2, 1.1, { delay: 1.45, volume: 0.025 });
  }

  function syncAmbient() {
    if (requestedAmbient && context && !paused && !muted) {
      if (!ambientTimer) {
        ambientPhrase();
        ambientTimer = setInterval(ambientPhrase, 4600);
      }
    } else if (ambientTimer) {
      clearInterval(ambientTimer);
      ambientTimer = undefined;
    }
  }

  function setMuted(value) {
    muted = Boolean(value);
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.58, context.currentTime, 0.025);
    syncAmbient();
    return muted;
  }

  function pauseAll() {
    if (paused) return;
    paused = true;
    syncAmbient();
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
    startAmbient() { requestedAmbient = true; syncAmbient(); },
    stopAmbient() { requestedAmbient = false; syncAmbient(); },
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
