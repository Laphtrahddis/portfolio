/* ============================================================
   music.js: background music that builds up as you scroll.

   It is a tiny drum machine + synth, written with the Web Audio API.
   Nothing is downloaded: every note is created live.

   Layers (each one fades in as you scroll further down):
     level 0  only the ambient pad from sound.js       (hero)
     level 1  + piano arpeggio                         (experience)
     level 2  + kick drum and hi-hats                  (skills)
     level 3  + bass                                   (projects)
     level 4  + snare: the full groove                 (how I work, beyond the code)
   scroll-animations.js tells us which level to play with Music.setLevel().

   How the timing works: a "step" is a sixteenth note. Every 25 ms we look
   a little ahead and book the notes that fall in the next 0.12 seconds.
   Booking ahead keeps the rhythm perfectly steady even if the page is busy.
   ============================================================ */

const Music = (function () {
  // Switched off at Siddharth's request (Dec 2026): only the ambient hum plays.
  // Set to true to bring the scrolling music back.
  const MUSIC_IS_ENABLED = false;

  const BEATS_PER_MINUTE = 88;
  const SECONDS_PER_STEP = 60 / BEATS_PER_MINUTE / 4;
  const STEPS_PER_BAR = 16;
  const LOOK_AHEAD_SECONDS = 0.12;

  // Four chords, one per bar, looping: D major, B minor, G major, A major.
  // Each chord lists its notes in hertz (piano octave), and its bass note.
  const CHORDS = [
    { pianoNotes: [293.66, 369.99, 440.0, 587.33], bassNote: 73.42 },  // D
    { pianoNotes: [246.94, 293.66, 369.99, 493.88], bassNote: 61.74 }, // Bm
    { pianoNotes: [196.0, 246.94, 293.66, 392.0], bassNote: 49.0 },    // G
    { pianoNotes: [220.0, 277.18, 329.63, 440.0], bassNote: 55.0 },    // A
  ];

  // Which steps of the bar each drum plays on (0 to 15).
  const KICK_STEPS = [0, 7, 8];
  const HAT_STEPS = [2, 6, 10, 14];
  const SNARE_STEPS = [4, 12];
  const BASS_STEPS = [0, 3, 8, 11];
  const PIANO_STEPS = [0, 2, 4, 6, 8, 10, 12, 14];

  // How loud each layer is when it is fully "on".
  const LAYER_FULL_VOLUME = { piano: 0.5, drums: 0.55, bass: 0.6, snare: 0.4 };
  const LAYER_START_LEVEL = { piano: 1, drums: 2, bass: 3, snare: 4 };

  let audioContext = null;
  let layerVolumes = null; // one volume knob per layer
  let noiseBuffer = null;  // a second of random noise, reused by hats and snare
  let currentStep = 0;
  let nextStepTime = 0;
  let currentLevel = 0;

  // Creates the volume knobs the first time the sound is switched on.
  function setUpLayers() {
    audioContext = SiteSound.getAudioContext();
    const centredBus = SiteSound.getMusicBus();
    const spatialBus = SiteSound.getSpatialMusicBus();

    layerVolumes = {};
    Object.keys(LAYER_FULL_VOLUME).forEach(function (layerName) {
      const volume = audioContext.createGain();
      volume.gain.value = 0;
      // The piano moves around your head with the cursor; drums and bass stay centred.
      volume.connect(layerName === "piano" ? spatialBus : centredBus);
      layerVolumes[layerName] = volume;
    });

    noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate, audioContext.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let sampleIndex = 0; sampleIndex < samples.length; sampleIndex++) {
      samples[sampleIndex] = Math.random() * 2 - 1;
    }

    nextStepTime = audioContext.currentTime + 0.1;
    applyLevel();
  }

  // Fades each layer in or out to match the current level.
  function applyLevel() {
    if (!layerVolumes) {
      return;
    }
    const now = audioContext.currentTime;
    Object.keys(layerVolumes).forEach(function (layerName) {
      const shouldPlay = currentLevel >= LAYER_START_LEVEL[layerName];
      const target = shouldPlay ? LAYER_FULL_VOLUME[layerName] : 0;
      layerVolumes[layerName].gain.setTargetAtTime(target, now, 0.8);
    });
  }

  // ---------- The instruments ----------
  function playPianoNote(frequency, startTime) {
    // A sine and a quiet triangle an octave up, with a quick attack and a long fade.
    [
      { type: "sine", multiplier: 1, loudness: 0.16 },
      { type: "triangle", multiplier: 2, loudness: 0.035 },
    ].forEach(function (voice) {
      const oscillator = audioContext.createOscillator();
      const envelope = audioContext.createGain();
      oscillator.type = voice.type;
      oscillator.frequency.value = frequency * voice.multiplier;
      envelope.gain.setValueAtTime(0.0001, startTime);
      envelope.gain.exponentialRampToValueAtTime(voice.loudness, startTime + 0.01);
      envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.4);
      oscillator.connect(envelope);
      envelope.connect(layerVolumes.piano);
      oscillator.start(startTime);
      oscillator.stop(startTime + 1.5);
    });
  }

  function playKick(startTime) {
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(130, startTime);
    oscillator.frequency.exponentialRampToValueAtTime(42, startTime + 0.18);
    envelope.gain.setValueAtTime(0.9, startTime);
    envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.45);
    oscillator.connect(envelope);
    envelope.connect(layerVolumes.drums);
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.5);
  }

  function playNoiseHit(startTime, filterType, filterFrequency, loudness, length, destination) {
    const noise = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const envelope = audioContext.createGain();
    noise.buffer = noiseBuffer;
    filter.type = filterType;
    filter.frequency.value = filterFrequency;
    envelope.gain.setValueAtTime(loudness, startTime);
    envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + length);
    noise.connect(filter);
    filter.connect(envelope);
    envelope.connect(destination);
    noise.start(startTime, Math.random() * 0.5);
    noise.stop(startTime + length + 0.02);
  }

  function playHat(startTime) {
    playNoiseHit(startTime, "highpass", 7500, 0.12, 0.05, layerVolumes.drums);
  }

  function playSnare(startTime) {
    playNoiseHit(startTime, "bandpass", 1900, 0.35, 0.2, layerVolumes.snare);
    // A short low "body" tone under the noise makes it sound like a real snare.
    const body = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    body.type = "triangle";
    body.frequency.value = 190;
    envelope.gain.setValueAtTime(0.18, startTime);
    envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.12);
    body.connect(envelope);
    envelope.connect(layerVolumes.snare);
    body.start(startTime);
    body.stop(startTime + 0.15);
  }

  function playBass(frequency, startTime) {
    const oscillator = audioContext.createOscillator();
    const tone = audioContext.createBiquadFilter();
    const envelope = audioContext.createGain();
    oscillator.type = "sawtooth";
    oscillator.frequency.value = frequency;
    tone.type = "lowpass";
    tone.frequency.value = 260;
    envelope.gain.setValueAtTime(0.0001, startTime);
    envelope.gain.exponentialRampToValueAtTime(0.5, startTime + 0.02);
    envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.55);
    oscillator.connect(tone);
    tone.connect(envelope);
    envelope.connect(layerVolumes.bass);
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.6);
  }

  // ---------- Book every note of one step ----------
  function scheduleStep(stepIndex, startTime) {
    const stepInBar = stepIndex % STEPS_PER_BAR;
    const barNumber = Math.floor(stepIndex / STEPS_PER_BAR);
    const chord = CHORDS[barNumber % CHORDS.length];

    // Only book notes for layers that can be heard (saves work for the computer).
    if (currentLevel >= LAYER_START_LEVEL.piano && PIANO_STEPS.includes(stepInBar)) {
      const noteNumber = PIANO_STEPS.indexOf(stepInBar);
      // Up the chord, then back down: 0 1 2 3 2 1 2 3
      const arpeggioPattern = [0, 1, 2, 3, 2, 1, 2, 3];
      playPianoNote(chord.pianoNotes[arpeggioPattern[noteNumber]], startTime);
    }
    if (currentLevel >= LAYER_START_LEVEL.drums) {
      if (KICK_STEPS.includes(stepInBar)) playKick(startTime);
      if (HAT_STEPS.includes(stepInBar)) playHat(startTime);
    }
    if (currentLevel >= LAYER_START_LEVEL.bass && BASS_STEPS.includes(stepInBar)) {
      playBass(chord.bassNote, startTime);
    }
    if (currentLevel >= LAYER_START_LEVEL.snare && SNARE_STEPS.includes(stepInBar)) {
      playSnare(startTime);
    }
  }

  // Runs every 25 ms: books the notes that start soon.
  function scheduler() {
    if (!MUSIC_IS_ENABLED || !SiteSound.isOn() || !SiteSound.getAudioContext()) {
      return;
    }
    if (!layerVolumes) {
      setUpLayers();
    }
    // If the tab was in the background, jump forward instead of playing a pile of late notes.
    if (nextStepTime < audioContext.currentTime - 0.2) {
      nextStepTime = audioContext.currentTime + 0.05;
    }
    while (nextStepTime < audioContext.currentTime + LOOK_AHEAD_SECONDS) {
      scheduleStep(currentStep, nextStepTime);
      nextStepTime += SECONDS_PER_STEP;
      currentStep++;
    }
  }

  setInterval(scheduler, 25);

  return {
    // level: 0 (only the pad) up to 4 (full groove)
    setLevel: function (newLevel) {
      if (!MUSIC_IS_ENABLED || newLevel === currentLevel) {
        return;
      }
      currentLevel = newLevel;
      applyLevel();
    },
  };
})();
