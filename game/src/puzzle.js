// The puzzle: three rings around the moon dial, each turning at its own
// gentle pace, each carrying one bright star. The player drags a ring, or
// picks one with 1 / 2 / 3 and nudges it with the arrow keys, until its
// star rests at the top. A ring that rests stays resting: it glows warm,
// chimes once, and the dusk deepens a little. There is no way to fail and
// nothing to beat — the rings only ever settle.

import { DIAL, DUSK, RINGS, SETTLE_WINDOW } from './config.js';

/** How far, in radians, an angle sits from the top of the dial. */
function distanceFromTop(angle) {
  const target = -Math.PI / 2;
  let diff = angle - target;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/** One ring: its size, its pace, where its star sits, whether it rests. */
export class MoonRing {
  constructor(definition, index, startAngle) {
    this.index = index;
    this.radius = definition.radius;
    this.speed = (definition.speed * Math.PI) / 180;
    this.direction = definition.direction;
    this.starColour = definition.starColour;
    this.angle = startAngle;
    this.settled = false;
    this.settleGlow = 0;
    this.dragging = false;
  }

  /** The star's angle on the dial, from the ring's own turn. */
  starAngle() {
    return this.angle;
  }

  /** How close the star is to resting at the top, 0 at rest. */
  restDistance() {
    return Math.abs(distanceFromTop(this.angle));
  }
}

/** The whole puzzle: the rings, the dusk they deepen, the quiet they bring. */
export class MoonPuzzle {
  constructor(seedAngles) {
    this.rings = RINGS.map((definition, index) => new MoonRing(definition, index, seedAngles[index]));
    this.selected = 0;
    this.elapsed = 0;
    this.dusk = DUSK.base;
    this.onSettle = null;
  }

  /** How many rings rest: 0 to 3, the session's only measure. */
  settledCount() {
    return this.rings.filter((ring) => ring.settled).length;
  }

  /** The puzzle is done when every ring rests. */
  isComplete() {
    return this.settledCount() === this.rings.length;
  }

  /** The dusk the session has earned: rings first, then slow time. */
  duskTarget() {
    const fromRings = DUSK.base + DUSK.perSettledRing * this.settledCount();
    const fromTime = Math.min(DUSK.timeDriftMax, this.elapsed * DUSK.timeDriftPerSecond);
    return Math.min(0.97, fromRings + fromTime);
  }

  /** Advance the rings and the dusk by dt seconds. Nothing jumps. */
  update(dt) {
    this.elapsed += dt;
    for (const ring of this.rings) {
      if (ring.settled || ring.dragging) continue;
      ring.angle += ring.speed * ring.direction * dt;
    }
    for (const ring of this.rings) {
      if (ring.settleGlow > 0) ring.settleGlow = Math.max(0, ring.settleGlow - dt / 2.5);
    }
    const target = this.duskTarget();
    const step = DUSK.approachPerSecond * dt;
    this.dusk += Math.max(-step, Math.min(step, target - this.dusk));
    this.checkSettling();
  }

  /** A ring whose star has drifted into the top rests, with a chime. */
  checkSettling() {
    for (const ring of this.rings) {
      if (ring.settled || ring.dragging) continue;
      if (ring.restDistance() < SETTLE_WINDOW) {
        ring.angle = -Math.PI / 2;
        ring.settled = true;
        ring.settleGlow = 1;
        if (this.onSettle) this.onSettle(ring);
      }
    }
  }

  /** Turn a ring by hand: dragging adds the pointer's own turn. */
  turnRing(index, deltaAngle) {
    const ring = this.rings[index];
    if (!ring || ring.settled) return;
    ring.angle += deltaAngle;
  }

  /** Nudge the chosen ring with the keys: slow, never a spin. */
  nudgeSelected(direction, dt) {
    const ring = this.rings[this.selected];
    if (!ring || ring.settled) return;
    ring.angle += direction * 0.5 * dt;
  }

  /** Which ring sits under a point on the dial, if any. */
  ringAt(x, y) {
    const dx = x - DIAL.x;
    const dy = y - DIAL.y;
    const distance = Math.hypot(dx, dy);
    let best = -1;
    let bestGap = Infinity;
    for (let i = 0; i < this.rings.length; i++) {
      const gap = Math.abs(distance - this.rings[i].radius);
      if (gap < 26 && gap < bestGap) {
        best = i;
        bestGap = gap;
      }
    }
    return best;
  }

  /** The pointer's angle around the dial, for dragging. */
  pointerAngle(x, y) {
    return Math.atan2(y - DIAL.y, x - DIAL.x);
  }
}
