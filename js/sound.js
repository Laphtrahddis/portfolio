/* ============================================================
   sound.js: the background "surround sound".

   No music file is downloaded. The sound is created live in the browser
   with the Web Audio API (built into every modern browser):
     - a few soft sine-wave notes make a calm chord (the "pad"),
     - quiet filtered noise adds "air", like wind in the mountains,
     - music.js adds piano, drums and bass on top as you scroll,
     - everything passes through a 3D "panner" that uses HRTF
       (the same maths headphones use for surround sound),
       so the sound moves around your head as the mouse moves.
   ============================================================ */

const SiteSound = (function () {
  let audioContext = null;   // the browser's sound engine, created on the first click
  let masterVolume = null;   // one volume knob for everything
  let surroundPanner = null; // places the sound in 3D space around the listener
  let soundIsOn = false;
  let musicBus = null;        // music.js plays the centred instruments (drums, bass) into this
  let spatialMusicBus = null; // ...and the instruments that move around your head (piano) into this

  const FULL_VOLUME = 0.55;
  // Only the ambient hum plays (his choice, Dec 2026). Set to true to bring back
  // the clicks, whooshes and entrance boom. (The F1 beeps always play.)
  const SOUND_EFFECTS_ARE_ENABLED = false;

  // Notes of the chord, in hertz (D, A, D, F#, A: a warm, hopeful D major chord).
  const CHORD_NOTES = [73.42, 110.0, 146.83, 185.0, 220.0];

  // Returns two outputs: "bass" (the low root note, kept in the centre so the hum
  // never disappears) and "upper" (the higher notes, which move around your head).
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

    const bassFilter = audioContext.createBiquadFilter();
    bassFilter.type = "lowpass";
    bassFilter.frequency.value = 400;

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
        noteVolume.connect(noteIndex === 0 ? bassFilter : padFilter);
        oscillator.start();
      });
    });

    return { bass: bassFilter, upper: padFilter };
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
    airVolume.gain.value = 0.012; // very quiet, so it never sounds like static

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
    // rolloffFactor 0 = the sound never gets quieter as it moves, it only changes direction.
    surroundPanner.distanceModel = "linear";
    surroundPanner.rolloffFactor = 0;
    surroundPanner.positionZ.value = -1; // start just in front of the listener
    surroundPanner.connect(masterVolume);

    musicBus = audioContext.createGain();
    musicBus.connect(masterVolume);
    spatialMusicBus = audioContext.createGain();
    spatialMusicBus.connect(surroundPanner);

    const pad = createPad();
    pad.bass.connect(masterVolume);
    pad.upper.connect(surroundPanner);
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
    // Kept in front of the listener (never fully to one side), so the hum
    // stays rich even at the very edge of the screen.
    surroundPanner.positionX.setTargetAtTime(horizontal * 1.4, now, 0.25);
    surroundPanner.positionY.setTargetAtTime(-vertical * 0.6, now, 0.25);
  }

  // A tiny soft "tick" when the mouse moves onto a button or link.
  function playHoverTick() {
    if (!SOUND_EFFECTS_ARE_ENABLED) {
      return;
    }
    if (!soundIsOn) {
      return;
    }
    const now = audioContext.currentTime;
    const tick = audioContext.createOscillator();
    const tickVolume = audioContext.createGain();
    tick.type = "sine";
    tick.frequency.setValueAtTime(1400, now);
    tick.frequency.exponentialRampToValueAtTime(700, now + 0.06);
    tickVolume.gain.setValueAtTime(0.025, now);
    tickVolume.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    tick.connect(tickVolume);
    tickVolume.connect(audioContext.destination);
    tick.start(now);
    tick.stop(now + 0.1);
  }

  // A deep "boom" when the visitor clicks Enter.
  function playEnterBoom() {
    if (!SOUND_EFFECTS_ARE_ENABLED) {
      return;
    }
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

  // A soft "whoosh" of filtered noise, e.g. when the projects start sliding sideways.
  function playWhoosh() {
    if (!SOUND_EFFECTS_ARE_ENABLED) {
      return;
    }
    if (!soundIsOn) {
      return;
    }
    const now = audioContext.currentTime;
    const length = audioContext.sampleRate * 0.9;
    const noiseBuffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let sampleIndex = 0; sampleIndex < length; sampleIndex++) {
      samples[sampleIndex] = Math.random() * 2 - 1;
    }
    const noise = audioContext.createBufferSource();
    noise.buffer = noiseBuffer;
    const sweep = audioContext.createBiquadFilter();
    sweep.type = "bandpass";
    sweep.Q.value = 1.2;
    sweep.frequency.setValueAtTime(300, now);
    sweep.frequency.exponentialRampToValueAtTime(2400, now + 0.8);
    const whooshVolume = audioContext.createGain();
    whooshVolume.gain.setValueAtTime(0.0001, now);
    whooshVolume.gain.exponentialRampToValueAtTime(0.12, now + 0.3);
    whooshVolume.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
    noise.connect(sweep);
    sweep.connect(whooshVolume);
    whooshVolume.connect(audioContext.destination);
    noise.start(now);
  }

  // A short beep, used by the F1 start lights. Higher pitch for "lights out".
  // The F1 start-light beeps stay on (he asked for them back).
  function playBeep(isFinalBeep) {
    if (!soundIsOn) {
      return;
    }
    const now = audioContext.currentTime;
    const beep = audioContext.createOscillator();
    const beepVolume = audioContext.createGain();
    beep.type = "square";
    beep.frequency.value = isFinalBeep ? 880 : 440;
    beepVolume.gain.setValueAtTime(0.03, now);
    beepVolume.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    beep.connect(beepVolume);
    beepVolume.connect(audioContext.destination);
    beep.start(now);
    beep.stop(now + 0.2);
  }

  return {
    // Used by music.js to play its instruments through the same volume knob and 3D panner.
    getAudioContext: function () {
      return audioContext;
    },
    getMusicBus: function () {
      return musicBus;
    },
    getSpatialMusicBus: function () {
      return spatialMusicBus;
    },
    playWhoosh: playWhoosh,
    playBeep: playBeep,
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
