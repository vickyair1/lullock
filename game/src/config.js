// Every tuning number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size. Nothing here rushes: every speed is
// chosen so the session feels unhurried from the first turn to the last breath.

export const FIELD = { width: 1280, height: 720 };

// The moon dial sits left of centre, so the garden has room to breathe
// around it; the breathing circle later takes the same centre.
export const DIAL = { x: 560, y: 350 };

// Three rings, outer to inner. Each turns on its own at a gentle pace
// (degrees per second) and settles when its star rests at the top.
export const RINGS = [
  { radius: 218, speed: 1.4, direction: 1, starColour: '#ffd98a' },
  { radius: 164, speed: 1.0, direction: -1, starColour: '#cfe3ff' },
  { radius: 110, speed: 0.7, direction: 1, starColour: '#ffe9b8' },
];

// How close (radians) a star must be to the top before the ring settles.
export const SETTLE_WINDOW = 0.11;

// The dusk: how dark the scene gets. It grows with every settled ring and
// drifts a little with time, and always approaches its target slowly, so
// the light never jumps.
export const DUSK = {
  base: 0.08,
  perSettledRing: 0.27,
  timeDriftPerSecond: 0.0009,
  timeDriftMax: 0.12,
  approachPerSecond: 0.045,
  overlayMaxAlpha: 0.6,
};

// The night sound quiets with the dusk: full at the start, a whisper by
// the breathing cue.
export const SOUND = {
  padStartGain: 0.5,
  padEndGain: 0.05,
  chimeGain: 0.35,
  breathSwellGain: 0.12,
};

// The closing breathing cue: three slow breaths, in for four seconds,
// out for six, then good night.
export const BREATHING = {
  breaths: 3,
  inhaleSeconds: 4,
  exhaleSeconds: 6,
  dissolveSeconds: 1.4,
  circleMinRadius: 66,
  circleMaxRadius: 148,
};

export const PALETTE = {
  skyTop: '#1a2340',
  skyMid: '#121830',
  skyBottom: '#0a0e20',
  skyTopDusk: '#0d1126',
  skyMidDusk: '#090d1d',
  skyBottomDusk: '#05070f',
  moonCore: '#f7ecd0',
  moonGlow: '#e8d9a8',
  hillFar: '#131a30',
  hillNear: '#0c1122',
  pine: '#0a0f1e',
  ringTrack: 'rgba(214, 222, 245, 0.34)',
  ringTick: 'rgba(214, 222, 245, 0.50)',
  ringSettled: 'rgba(255, 217, 138, 0.55)',
  guideArc: 'rgba(255, 217, 138, 0.75)',
  text: '#e9e4d2',
  textDim: '#b9bfae',
  caption: '#cfd3c2',
  button: '#e9e4d2',
  buttonFill: 'rgba(233, 228, 210, 0.10)',
  overlay: '#04060f',
};

export const FONT_SERIF = 'Georgia, "Times New Roman", serif';
export const FONT_SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the game keeps nothing between visits: every session starts fresh, at dusk's beginning. */
export const STORAGE_KEY = 'lullock.nothing';
