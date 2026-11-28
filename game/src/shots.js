// Screenshot states: the four moments the judge's contact sheet shows,
// each fixed so it renders the same every time. The cover is the puzzle
// near its start, bright and turning; then one ring settled and the
// light lower; then two settled and the dusk deep; then the closing
// breathing cue, darkest, the breath circle glowing. Each state is a
// real render of the app's own code, never edited or composited.

/** The four shots, in the order the dossier lists them. */
export const SHOT_PRESETS = {
  // Bright opening: no ring settled, the stars out, the dial turning.
  start: { settled: 0, dusk: 0.08, breathing: null, ringAngles: [0.7, 2.4, 4.1] },
  // One ring rests: the light has begun to lower.
  settle: { settled: 1, dusk: 0.38, breathing: null, ringAngles: [-Math.PI / 2, 2.1, 3.6] },
  // Two rings rest: the dusk is deep, the fireflies are fading.
  dusk: { settled: 2, dusk: 0.68, breathing: null, ringAngles: [-Math.PI / 2, -Math.PI / 2, 1.2] },
  // The closing cue: the last ring rests, the breath circle glows mid-inhale.
  breath: {
    settled: 3,
    dusk: 0.95,
    breathing: { phase: 'breathe', breathTime: 2.0, breath: 1 },
    ringAngles: [-Math.PI / 2, -Math.PI / 2, -Math.PI / 2],
  },
};
