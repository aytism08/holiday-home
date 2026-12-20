const TRACKS={
  room:new URL('../assets/bgm_room.mp3',import.meta.url).href,
  game:new URL('../assets/bgm_match3.mp3',import.meta.url).href
};
const MUSIC_VOLUME=.25;
const MUSIC_FADE_MS=720;

export function createAudio({ documentRef = globalThis.document, windowRef = globalThis.window } = {}) {
  let context, master, tracks, musicRequest, fadeFrame;
  let scene='room';
  let muted = false;
  let musicRequested = false;
  let paused = false;
  const focusListeners = new Set();

  function unlock() {
    if(paused || documentRef?.hidden) return;
    if(!tracks && documentRef?.createElement){
      tracks=Object.fromEntries(Object.entries(TRACKS).map(([key,url])=>{
        const track=documentRef.createElement('audio');
        track.preload='metadata';
        track.loop=true;
        track.volume=0;
        track.muted=muted;
        track.src=url;
        return [key,track];
      }));
    }
    syncMusic();

    const AudioContext=windowRef?.AudioContext || windowRef?.webkitAudioContext;
    if(!AudioContext) return;
    if(!context){
      try {
        context=new AudioContext();
        master=context.createGain();
        master.gain.value=muted?0:.58;
        master.connect(context.destination);
      } catch { return; }
    }
    if(context.state==='suspended') context.resume().catch(()=>{});
  }

  function note(frequency, duration, { delay=0, type='sine', volume=.16, end } = {}) {
    if (!context || !master || muted || paused || context.state === 'closed') return;
    const start = context.currentTime + delay;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type=type;
    osc.frequency.setValueAtTime(frequency, start);
    if (end) osc.frequency.exponentialRampToValueAtTime(end, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(duration / 4, .025));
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

  function cancelFade(){
    if(fadeFrame!==undefined) windowRef.cancelAnimationFrame(fadeFrame);
    fadeFrame=undefined;
  }

  function canPlayMusic(){
    return musicRequested && !muted && !paused && !documentRef?.hidden;
  }

  function crossfade(next){
    const levels=Object.values(tracks).map(track=>({
      track,from:track.volume,to:track===next?MUSIC_VOLUME:0
    }));
    let start;
    function fade(timestamp){
      start ??= timestamp;
      const t=Math.min(1,(timestamp-start)/MUSIC_FADE_MS);
      const eased=t*t*(3-2*t);
      for(const {track,from,to} of levels) track.volume=from+(to-from)*eased;
      if(t<1) fadeFrame=windowRef.requestAnimationFrame(fade);
      else {
        fadeFrame=undefined;
        for(const {track} of levels) if(track!==next) track.pause();
      }
    }
    fadeFrame=windowRef.requestAnimationFrame(fade);
  }

  function syncMusic(){
    if(!tracks) return;
    if(!canPlayMusic()){
      musicRequest=undefined;
      cancelFade();
      for(const track of Object.values(tracks)){
        track.pause();
        track.volume=0;
      }
      return;
    }
    const next=tracks[scene];
    if(musicRequest?.track===next) return;
    cancelFade();
    const request={track:next};
    musicRequest=request;
    // Wait for the destination MP3 to be ready before fading out the active one.
    next.play().then(()=>{
      if(musicRequest===request) crossfade(next);
      else if(!canPlayMusic() || (next!==tracks[scene] && next.volume===0)) next.pause();
    },()=>{
      if(musicRequest===request) musicRequest=undefined;
    });
  }

  function setScene(next){
    if(!Object.hasOwn(TRACKS,next) || scene===next) return;
    scene=next;
    syncMusic();
  }

  function setMuted(value) {
    muted = Boolean(value);
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.58, context.currentTime, 0.025);
    if(tracks) for(const track of Object.values(tracks)) track.muted=muted;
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
    if (context || tracks) unlock();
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
    playBooster(id,delay=0) {
      switch(id){
        case 'hammer':
          note(345,.13,{type:'triangle',end:84,delay});
          note(1300,.16,{delay:delay+.035,volume:.075});
          break;
        case 'cross':
          note(170,.28,{type:'triangle',end:52,volume:.2,delay});
          note(587.33,.21,{delay:delay+.045,volume:.09});
          note(783.99,.21,{delay:delay+.09,volume:.075});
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
    playChime() { melody([698.46, 1046.5], 0.08, 0.42); },
    playMessage(sent=false) {
      note(sent?780:880,.13,{volume:.09});
      note(sent?1050:1320,.24,{delay:.076,volume:.075});
    }
  };
}
