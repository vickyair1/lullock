// The night sound: a soft two-note pad that plays under the whole
// session and quiets as the dusk deepens, a gentle chime when a ring
// settles, and a faint swell that breathes with the closing cue. Every
// sound is synthesised live with WebAudio; there are no audio files and
// no network. Sound starts only on the player's first gesture, as the
// browser requires, and M (or the small moon button) quiets it entirely.

import { SOUND } from './config.js';

/** The whole night sound in one object: pad, chime, breath swell. */
export class AmbientSound {
  constructor() {
    this.context = null;
    this.master = null;
    this.padGain = null;
    this.padOscillators = [];
    this.muted = false;
    this.dusk = 0;
    this.breathSwellGainNode = null;
  }

  /** Build the audio graph on the player's first gesture. Safe to call twice. */
  ensure() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
      return;
    }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.context = new Ctx();
      this.master = this.context.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(this.context.destination);
      this.startPad();
    } catch {
      this.context = null;
    }
  }

  /** Two detuned triangle waves through a low filter: the night pad. */
  startPad() {
    const ctx = this.context;
    this.padGain = ctx.createGain();
    this.padGain.gain.value = SOUND.padStartGain;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 720;
    filter.Q.value = 0.4;
    this.padGain.connect(filter);
    filter.connect(this.master);
    // C3 and G3, a fifth apart, each slightly detuned so the pad breathes.
    const notes = [
      { frequency: 130.81, detune: -4 },
      { frequency: 130.81, detune: 5 },
      { frequency: 196.0, detune: -3 },
      { frequency: 196.0, detune: 4 },
    ];
    for (const note of notes) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = note.frequency;
      osc.detune.value = note.detune;
      const voice = ctx.createGain();
      voice.gain.value = 0.25;
      osc.connect(voice);
      voice.connect(this.padGain);
      osc.start();
      this.padOscillators.push(osc);
    }
    // A slow swell, so the pad never sits flat: 24 seconds a breath.
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 1 / 24;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.06;
    lfo.connect(lfoGain);
    lfoGain.connect(this.padGain.gain);
    lfo.start();
    this.padOscillators.push(lfo);
  }

  /** Follow the dusk: the pad quiets smoothly, never in a step. */
  setDusk(dusk) {
    this.dusk = dusk;
    if (!this.context || !this.padGain) return;
    const target = SOUND.padStartGain + (SOUND.padEndGain - SOUND.padStartGain) * dusk;
    this.padGain.gain.setTargetAtTime(target, this.context.currentTime, 1.2);
  }

  /** A soft two-note chime when a ring settles: E5 and B5, long decay. */
  chime() {
    if (!this.context || this.muted) return;
    const ctx = this.context;
    const now = ctx.currentTime;
    for (const [frequency, when] of [[659.25, 0], [987.77, 0.12]]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = frequency;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now + when);
      gain.gain.linearRampToValueAtTime(SOUND.chimeGain, now + when + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + when + 2.6);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now + when);
      osc.stop(now + when + 2.8);
    }
  }

  /** The faint swell under the breathing cue: it follows the breath. */
  breathSwell(phase) {
    if (!this.context || this.muted) return;
    const ctx = this.context;
    if (!this.breathSwellGainNode) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 261.63;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      osc.connect(gain);
      gain.connect(this.master);
      osc.start();
      this.breathSwellGainNode = gain;
    }
    const target = SOUND.breathSwellGain * phase;
    this.breathSwellGainNode.gain.setTargetAtTime(target, ctx.currentTime, 0.8);
  }

  /** Stop the breath swell when the cue is done. */
  endBreathSwell() {
    if (this.breathSwellGainNode && this.context) {
      this.breathSwellGainNode.gain.setTargetAtTime(0, this.context.currentTime, 0.8);
    }
  }

  /** Quiet everything, or bring it back. */
  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(muted ? 0 : 1, this.context.currentTime, 0.2);
    }
  }
}
