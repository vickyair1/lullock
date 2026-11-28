// The closing breathing cue: when the last ring settles, the puzzle
// dissolves and a single glowing circle breathes with the player — in
// for four seconds, out for six, three slow breaths — then good night.
// The words are the whole instruction; there is nothing to press and
// nothing to get right.

import { BREATHING, DIAL } from './config.js';

/** The cue's phases: dissolving in, breathing, and done. */
export const BreathingPhase = {
  DISSOLVE: 'dissolve',
  BREATHE: 'breathe',
  DONE: 'done',
};

/** Ease a 0..1 progress so the circle never starts or stops abruptly. */
function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/** The breathing cue: its clock, its breath, its circle. */
export class BreathingCue {
  constructor() {
    this.phase = BreathingPhase.DISSOLVE;
    this.time = 0;
    this.breath = 0;
    this.breathTime = 0;
    this.stayAwhile = false;
  }

  /** Start the cue: the puzzle dissolves, then the breathing begins. */
  start() {
    this.phase = BreathingPhase.DISSOLVE;
    this.time = 0;
    this.breath = 0;
    this.breathTime = 0;
  }

  /** Advance the cue by dt seconds. */
  update(dt) {
    this.time += dt;
    if (this.phase === BreathingPhase.DISSOLVE) {
      if (this.time >= BREATHING.dissolveSeconds) {
        this.phase = BreathingPhase.BREATHE;
        this.time = 0;
        this.breathTime = 0;
      }
      return;
    }
    if (this.phase !== BreathingPhase.BREATHE) return;
    this.breathTime += dt;
    const cycle = BREATHING.inhaleSeconds + BREATHING.exhaleSeconds;
    if (this.breathTime >= cycle * (this.breath + 1)) {
      this.breath += 1;
      if (this.breath >= BREATHING.breaths && !this.stayAwhile) {
        this.phase = BreathingPhase.DONE;
      }
    }
  }

  /** Whether the circle is breathing in (true) or out (false) right now. */
  isInhaling() {
    if (this.phase !== BreathingPhase.BREATHE) return true;
    const cycle = BREATHING.inhaleSeconds + BREATHING.exhaleSeconds;
    return this.breathTime % cycle < BREATHING.inhaleSeconds;
  }

  /** How full the breath is, 0 empty to 1 full, eased. */
  breathFullness() {
    if (this.phase === BreathingPhase.DISSOLVE) {
      return easeInOut(Math.min(1, this.time / BREATHING.dissolveSeconds)) * 0.15;
    }
    if (this.phase === BreathingPhase.DONE) return 0.35;
    const cycle = BREATHING.inhaleSeconds + BREATHING.exhaleSeconds;
    const inCycle = this.breathTime % cycle;
    if (inCycle < BREATHING.inhaleSeconds) {
      return easeInOut(inCycle / BREATHING.inhaleSeconds);
    }
    return 1 - easeInOut((inCycle - BREATHING.inhaleSeconds) / BREATHING.exhaleSeconds);
  }

  /** The circle's radius right now, growing as the breath fills. */
  circleRadius() {
    const fullness = this.breathFullness();
    return BREATHING.circleMinRadius + (BREATHING.circleMaxRadius - BREATHING.circleMinRadius) * fullness;
  }

  /** Where the circle sits: the dial's own centre, so the night stays put. */
  circleCentre() {
    return { x: DIAL.x, y: DIAL.y };
  }

  /** The word the cue shows right now. */
  cueWord() {
    if (this.phase === BreathingPhase.DISSOLVE) return 'Rest now.';
    if (this.phase === BreathingPhase.DONE) return 'Good night.';
    return this.isInhaling() ? 'Breathe in…' : '…and out';
  }

  /** Which breath of the three this is, for the three small dots. */
  breathNumber() {
    return Math.min(BREATHING.breaths, this.breath + 1);
  }
}
