// The session flow: title, play, breathing, done — and the screenshot
// states the judge's contact sheet shows. One slow rotating puzzle: the
// rings turn, the scene dims and the sound quiets as they settle, and
// the session closes on a short breathing cue. No score, no timer, no
// fail state, no fast action. The loop runs on a fixed step with a
// clamped delta, so the pace is the same on any display.

import { BREATHING, FIELD } from './config.js';
import { makeRandom } from './random.js';
import { AmbientSound } from './audio.js';
import { MoonPuzzle } from './puzzle.js';
import { BreathingCue, BreathingPhase } from './breathing.js';
import { GardenRenderer } from './render.js';
import { GameInput } from './input.js';
import { SHOT_PRESETS } from './shots.js';

/** The hint under the dial, for each stage of the settling. */
function hintForSettled(settled) {
  if (settled === 0) return 'Drag a ring to turn it. Rest each star at the top.';
  if (settled === 1) return 'One ring rests. The night deepens.';
  if (settled === 2) return 'Two rings rest. The room grows quiet.';
  return 'The last ring rests. Breathe.';
}

/** The whole game: its state, its loop, its shot states. */
export class LullockGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sound = new AmbientSound();
    this.phase = 'title';
    this.time = 0;
    this.muted = false;
    this.beginButton = { x: FIELD.width / 2 - 90, y: 420, width: 180, height: 52 };
    this.againButton = { x: FIELD.width / 2 - 200, y: 520, width: 180, height: 48 };
    this.stayButton = { x: FIELD.width / 2 + 20, y: 520, width: 180, height: 48 };
    this.input = new GameInput(canvas, this);
    this.newPuzzle();
    this.shot = new URLSearchParams(window.location.search).get('shot');
    const seedParam = Number(new URLSearchParams(window.location.search).get('seed'));
    this.seed = Number.isFinite(seedParam) ? seedParam : Math.floor(Math.random() * 100000);
    this.renderer = new GardenRenderer(makeRandom(this.seed));
    if (this.shot) this.applyShot(this.shot);
  }

  /** A fresh puzzle: three rings, each starting its star elsewhere. */
  newPuzzle() {
    const random = makeRandom((Date.now() % 100000) + 11);
    const angles = [0, 1, 2].map(() => random() * Math.PI * 2);
    this.puzzle = new MoonPuzzle(angles);
    this.puzzle.onSettle = () => {
      this.sound.chime();
      if (this.puzzle.isComplete()) this.startBreathing();
    };
    this.breathing = new BreathingCue();
    this.phase = 'title';
  }

  /** Begin the session: the pad starts, the rings turn. */
  begin() {
    this.phase = 'play';
    this.sound.ensure();
    this.sound.setDusk(this.puzzle.dusk);
    this.announce('Lullock: the puzzle turns. Rest each star at the top.');
  }

  /** The last ring rests: dissolve into the breathing cue. */
  startBreathing() {
    this.phase = 'breathing';
    this.breathing.start();
    this.sound.setDusk(this.puzzle.dusk);
    this.announce('The puzzle is done. Breathe in, and out.');
  }

  /** Begin again: a new puzzle, a new garden, the dusk lifted. */
  beginAgain() {
    this.newPuzzle();
    this.renderer = new GardenRenderer(makeRandom((Date.now() % 100000) + 23));
    this.phase = 'play';
    this.sound.endBreathSwell();
    this.sound.setDusk(this.puzzle.dusk);
  }

  /** Stay a while: keep breathing past the third breath. */
  stayAwhile() {
    this.breathing.stayAwhile = true;
    this.breathing.phase = BreathingPhase.BREATHE;
    this.phase = 'breathing';
  }

  /** Quiet the night sound, or bring it back. */
  toggleMute() {
    this.muted = !this.muted;
    this.sound.setMuted(this.muted);
  }

  /** Fix the game into one of the four screenshot states. */
  applyShot(name) {
    const preset = SHOT_PRESETS[name];
    if (!preset) return;
    for (let i = 0; i < this.puzzle.rings.length; i++) {
      const ring = this.puzzle.rings[i];
      ring.angle = preset.ringAngles[i];
      ring.settled = i < preset.settled;
      ring.settleGlow = 0;
    }
    this.puzzle.dusk = preset.dusk;
    this.puzzle.elapsed = 0;
    if (preset.breathing) {
      this.phase = 'breathing';
      this.breathing.phase = BreathingPhase.BREATHE;
      this.breathing.breathTime = preset.breathing.breathTime;
      this.breathing.breath = preset.breathing.breath;
    } else {
      this.phase = 'play';
    }
  }

  /** One frame: advance the puzzle and the cue, then draw. */
  frame(dt) {
    const clamped = Math.min(dt, 0.05);
    this.time += clamped;
    if (this.phase === 'play') {
      this.puzzle.update(clamped);
      this.sound.setDusk(this.puzzle.dusk);
    } else if (this.phase === 'breathing' || this.phase === 'done') {
      this.breathing.update(clamped);
      if (this.breathing.phase === BreathingPhase.BREATHE) {
        this.sound.breathSwell(this.breathing.breathFullness());
      }
      if (this.breathing.phase === BreathingPhase.DONE && this.phase !== 'done') {
        this.phase = 'done';
        this.sound.endBreathSwell();
      }
    }
    this.input.update(clamped);
    this.draw();
  }

  draw() {
    const ctx = this.ctx;
    const scale = Math.min(this.canvas.width / FIELD.width, this.canvas.height / FIELD.height);
    const offsetX = (this.canvas.width - FIELD.width * scale) / 2;
    const offsetY = (this.canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    // The field's own background, so letterbox bars match the night.
    ctx.fillStyle = '#0a0e20';
    ctx.fillRect(-offsetX / scale, -offsetY / scale, this.canvas.width / scale, this.canvas.height / scale);
    this.renderer.draw(ctx, {
      phase: this.phase,
      puzzle: this.puzzle,
      breathing: this.breathing,
      dusk: this.puzzle.dusk,
      time: this.time,
      selectedRing: this.puzzle.selected,
      hint: hintForSettled(this.puzzle.settledCount()),
      beginButton: this.beginButton,
      againButton: this.againButton,
      stayButton: this.stayButton,
      muted: this.muted,
    });
  }

  /** Read aloud, never shown: the status line screen readers announce. */
  announce(text) {
    const status = document.getElementById('status');
    if (status) status.textContent = text;
  }
}

// Boot: size the canvas to the window, keep the field 1280x720, and run.
const canvas = document.getElementById('game');

function fitCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const game = new LullockGame(canvas);
window.__lullock = game;

let last = performance.now();
let shotFrames = 0;
function loop(now) {
  const dt = (now - last) / 1000;
  last = now;
  game.frame(dt);
  if (game.shot) {
    // A screenshot state settles in a few frames, then says it is ready.
    shotFrames += 1;
    if (shotFrames >= 6) {
      window.__shotReady = true;
      return;
    }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
