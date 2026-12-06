/* ============================================================
   sound.js: the background "surround sound".

   No music file is downloaded. The sound is created live in the browser
   with the Web Audio API (built into every modern browser):
     - a few soft sine-wave notes make a calm chord (the "pad"),
     - quiet filtered noise adds "air", like wind in the mountains,
     - everything passes through a 3D "panner" that uses HRTF
       (the same maths headphones use for surround sound),
       so the sound moves around your head as the mouse moves.
   ============================================================ */

const SiteSound = (function () {
  let audioContext = null;   // the browser's sound engine, created on the first click
  let masterVolume = null;   // one volume knob for everything
  let surroundPanner = null; // places the sound in 3D space around the listener
  let soundIsOn = false;

  const FULL_VOLUME = 0.55;

  // Notes of the chord, in hertz (D, A, D, F#, A: a warm, hopeful D major chord).
  const CHORD_NOTES = [73.42, 110.0, 146.83, 185.0, 220.0];

  function createPad() {
    // A slow "breathing" filter makes the chord gently open and close.
    const padFilter = audioContext.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 700;
    padFilter.Q.value = 0.7;

    const breathing = audioContext.createOscillator();
    const breathingDepth = audioContext.createGain();
    breathing.frequency.value = 0.06; // one breath every ~16 seconds
    breathingDepth.gain.value = 380;
    breathing.connect(breathingDepth);
    breathingDepth.connect(padFilter.frequency);
    breathing.start();

    CHORD_NOTES.forEach(function (noteFrequency, noteIndex) {
      // Two slightly out-of-tune copies of each note make it sound wide and rich.
      [-4, 4].forEach(function (detuneCents) {
        const oscillator = audioContext.createOscillator();
        const noteVolume = audioContext.createGain();
        oscillator.type = noteIndex === 0 ? "sine" : "triangle";
        oscillator.frequency.value = noteFrequency;
        oscillator.detune.value = detuneCents;
        noteVolume.gain.value = noteIndex === 0 ? 0.16 : 0.05;
        oscillator.connect(noteVolume);
        noteVolume.connect(padFilter);
        oscillator.start();
      });
    });

    return padFilter;
  }

  function createAir() {
    // Two seconds of random noise, looped, then filtered down to a soft "whoosh".
    const sampleCount = audioContext.sampleRate * 2;
    const noiseBuffer = audioContext.createBuffer(1, sampleCount, audioContext.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let sampleIndex = 0; sampleIndex < sampleCount; sampleIndex++) {
      samples[sampleIndex] = Math.random() * 2 - 1;
    }

    const noiseSource = audioContext.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const airFilter = audioContext.createBiquadFilter();
    airFilter.type = "bandpass";
    airFilter.frequency.value = 900;
    airFilter.Q.value = 0.4;

    const airVolume = audioContext.createGain();
    airVolume.gain.value = 0.035;

    noiseSource.connect(airFilter);
    airFilter.connect(airVolume);
    noiseSource.start();
    return airVolume;
  }

  function setUpAudio() {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();

    masterVolume = audioContext.createGain();
    masterVolume.gain.value = 0;
    masterVolume.connect(audioContext.destination);

    surroundPanner = audioContext.createPanner();
    surroundPanner.panningModel = "HRTF";
    surroundPanner.distanceModel = "inverse";
    surroundPanner.refDistance = 1;
    surroundPanner.positionZ.value = -1; // start just in front of the listener
    surroundPanner.connect(masterVolume);

    createPad().connect(surroundPanner);
    createAir().connect(surroundPanner);
  }

  function fadeTo(targetVolume, seconds) {
    const now = audioContext.currentTime;
    masterVolume.gain.cancelScheduledValues(now);
    masterVolume.gain.setValueAtTime(masterVolume.gain.value, now);
    masterVolume.gain.linearRampToValueAtTime(targetVolume, now + seconds);
  }

  function turnOn() {
    if (!audioContext) {
      setUpAudio();
    }
    audioContext.resume();
    fadeTo(FULL_VOLUME, 3);
    soundIsOn = true;
  }

  function turnOff() {
    if (!audioContext) {
      return;
    }
    fadeTo(0, 0.8);
    soundIsOn = false;
  }

  // Moves the sound around your head. horizontal and vertical go from -1 to 1.
  function followCursor(horizontal, vertical) {
    if (!surroundPanner) {
      return;
    }
    const now = audioContext.currentTime;
    surroundPanner.positionX.setTargetAtTime(horizontal * 3, now, 0.25);
    surroundPanner.positionY.setTargetAtTime(-vertical * 1.5, now, 0.25);
  }

  // A tiny soft "tick" when the mouse moves onto a button or link.
  function playHoverTick() {
    if (!soundIsOn) {
      return;
    }
    const now = audioContext.currentTime;
    const tick = audioContext.createOscillator();
    const tickVolume = audioContext.createGain();
    tick.type = "sine";
    tick.frequency.setValueAtTime(1400, now);
    tick.frequency.exponentialRampToValueAtTime(700, now + 0.06);
    tickVolume.gain.setValueAtTime(0.05, now);
    tickVolume.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    tick.connect(tickVolume);
    tickVolume.connect(audioContext.destination);
    tick.start(now);
    tick.stop(now + 0.1);
  }

  // A deep "boom" when the visitor clicks Enter.
  function playEnterBoom() {
    const now = audioContext.currentTime;
    const boom = audioContext.createOscillator();
    const boomVolume = audioContext.createGain();
    boom.type = "sine";
    boom.frequency.setValueAtTime(110, now);
    boom.frequency.exponentialRampToValueAtTime(38, now + 1.2);
    boomVolume.gain.setValueAtTime(0.5, now);
    boomVolume.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    boom.connect(boomVolume);
    boomVolume.connect(audioContext.destination);
    boom.start(now);
    boom.stop(now + 1.7);
  }

  return {
    turnOn: turnOn,
    turnOff: turnOff,
    isOn: function () {
      return soundIsOn;
    },
    followCursor: followCursor,
    playHoverTick: playHoverTick,
    playEnterBoom: playEnterBoom,
  };
})();
