/**
 * audioEngine.js — Tone.js interactive audio
 * Ambient generative synth + UI sounds
 */

let audioStarted = false;
let synth = null;
let filter = null;
let reverb = null;
let lfo = null;
let analyser = null;

export function getAnalyser() {
  return analyser;
}

export function isAudioActive() {
  return audioStarted;
}

export async function initAudioEngine() {
  const toggleBtn = document.getElementById('audio-toggle');
  const toneStatus = document.getElementById('tone-status');
  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', async () => {
    // Dynamic import to avoid loading Tone.js until needed
    const Tone = await import('tone');

    if (!audioStarted) {
      await Tone.start();

      reverb = new Tone.Reverb({ decay: 8, wet: 0.45 }).toDestination();
      await reverb.generate();

      const masterGain = new Tone.Gain(0.12).connect(reverb);

      // === LAYER 1: Binaural pad (subtle base) ===
      const padLeft = new Tone.Oscillator({ frequency: 110, type: 'sine', volume: -18 }).connect(masterGain);
      const padRight = new Tone.Oscillator({ frequency: 114, type: 'sine', volume: -18 }).connect(masterGain);
      padLeft.start();
      padRight.start();

      // === LAYER 2: Melodic synth ===
      const melodySynth = new Tone.Synth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.3, decay: 0.6, sustain: 0.3, release: 1.5 },
        volume: -10,
      }).connect(masterGain);

      // Dreamy melody pattern
      const melody = [
        { note: 'E4',  dur: '4n',  time: '0:0' },
        { note: 'G4',  dur: '4n',  time: '0:1' },
        { note: 'A4',  dur: '2n',  time: '0:2' },
        { note: 'G4',  dur: '4n',  time: '1:0' },
        { note: 'E4',  dur: '4n',  time: '1:1' },
        { note: 'D4',  dur: '2n',  time: '1:2' },
        { note: 'C4',  dur: '4n',  time: '2:0' },
        { note: 'D4',  dur: '4n',  time: '2:1' },
        { note: 'E4',  dur: '2n',  time: '2:2' },
        { note: 'A4',  dur: '4n',  time: '3:0' },
        { note: 'G4',  dur: '4n',  time: '3:1' },
        { note: 'E4',  dur: '2n',  time: '3:2' },
      ];

      const melodyPart = new Tone.Part((time, value) => {
        melodySynth.triggerAttackRelease(value.note, value.dur, time);
      }, melody.map(m => [m.time, m]));
      melodyPart.loop = true;
      melodyPart.loopEnd = '4:0';
      melodyPart.start(0);

      // === LAYER 3: Soft bell accents ===
      const bellSynth = new Tone.Synth({
        oscillator: { type: 'sine' },
        envelope: { attack: 0.01, decay: 1.5, sustain: 0, release: 2 },
        volume: -14,
      }).connect(masterGain);

      const bells = [
        { note: 'E5', time: '0:0' },
        { note: 'A5', time: '1:0' },
        { note: 'G5', time: '2:0' },
        { note: 'C5', time: '3:0' },
      ];

      const bellPart = new Tone.Part((time, value) => {
        bellSynth.triggerAttackRelease(value.note, '8n', time);
      }, bells.map(b => [b.time, b]));
      bellPart.loop = true;
      bellPart.loopEnd = '4:0';
      bellPart.start(0);

      Tone.getTransport().bpm.value = 72;
      Tone.getTransport().start();

      // Store refs for cleanup
      synth = { padLeft, padRight, melodySynth, bellSynth, melodyPart, bellPart, masterGain };

      // FFT analyser for lab visualization
      analyser = new Tone.Analyser('fft', 64);
      masterGain.connect(analyser);

      audioStarted = true;
      toggleBtn.classList.add('active');
      if (toneStatus) {
        toneStatus.textContent = 'ACTIVE';
        toneStatus.className = 'state active';
      }
    } else {
      // Stop everything
      Tone.getTransport().stop();
      if (synth) {
        synth.melodyPart.stop().dispose();
        synth.bellPart.stop().dispose();
        synth.padLeft.stop().dispose();
        synth.padRight.stop().dispose();
        synth.melodySynth.dispose();
        synth.bellSynth.dispose();
        synth.masterGain.dispose();
      }
      if (reverb) reverb.dispose();
      if (analyser) analyser.dispose();
      synth = null;
      analyser = null;
      audioStarted = false;
      toggleBtn.classList.remove('active');
      if (toneStatus) {
        toneStatus.textContent = 'STANDBY';
        toneStatus.className = 'state waiting';
      }
    }
  });
}

// Hover sound (can be called from cursor.js)
export async function playHoverSound() {
  if (!audioStarted) return;
  try {
    const Tone = await import('tone');
    const blip = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.005, decay: 0.1, sustain: 0, release: 0.1 },
      volume: -30,
    }).toDestination();
    blip.triggerAttackRelease('C6', '32n');
    setTimeout(() => blip.dispose(), 500);
  } catch (e) { /* ignore */ }
}

// Click sound
export async function playClickSound() {
  if (!audioStarted) return;
  try {
    const Tone = await import('tone');
    const click = new Tone.MembraneSynth({
      envelope: { attack: 0.005, decay: 0.08, sustain: 0, release: 0.05 },
      volume: -25,
    }).toDestination();
    click.triggerAttackRelease('G5', '64n');
    setTimeout(() => click.dispose(), 300);
  } catch (e) { /* ignore */ }
}
