// The garden: everything the player sees is drawn here, on one canvas,
// from the puzzle's state and the dusk. The sky, the moon, the hills and
// pines, the fireflies, the three rings with their stars, the guide arc
// at the top, and the words — each drawn so it stays readable as the
// scene darkens, and so the dimming reads at a glance in a still frame.

import { BREATHING, DIAL, DUSK, FIELD, FONT_SERIF, FONT_SANS, PALETTE, RINGS } from './config.js';
import { BreathingPhase } from './breathing.js';

/** Blend two hex colours by t (0 keeps the first, 1 takes the second). */
function blendHex(first, second, t) {
  const a = parseInt(first.slice(1), 16);
  const b = parseInt(second.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

/** A four-point star, the shape every ring's key mote takes. */
function drawStar(ctx, x, y, radius, colour, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? radius : radius * 0.32;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The garden: sky, stars, moon, hills, pines and fireflies. */
export class GardenRenderer {
  constructor(random) {
    this.stars = [];
    for (let i = 0; i < 90; i++) {
      this.stars.push({
        x: random() * FIELD.width,
        y: random() * FIELD.height * 0.62,
        radius: 0.6 + random() * 1.5,
        twinkle: random() * Math.PI * 2,
        speed: 0.2 + random() * 0.5,
      });
    }
    this.fireflies = [];
    for (let i = 0; i < 26; i++) {
      this.fireflies.push({
        x: 80 + random() * (FIELD.width - 160),
        y: 380 + random() * 260,
        baseX: 0,
        baseY: 0,
        phase: random() * Math.PI * 2,
        speed: 0.12 + random() * 0.25,
        radius: 1.2 + random() * 1.8,
      });
      this.fireflies[i].baseX = this.fireflies[i].x;
      this.fireflies[i].baseY = this.fireflies[i].y;
    }
    this.hillFar = [];
    this.hillNear = [];
    for (let x = 0; x <= FIELD.width; x += 16) {
      this.hillFar.push({ x, y: 596 + Math.sin(x * 0.006) * 16 + Math.sin(x * 0.013 + 2) * 8 });
      this.hillNear.push({ x, y: 648 + Math.sin(x * 0.004 + 1) * 12 + Math.sin(x * 0.011) * 7 });
    }
    this.pines = [];
    const pineX = [70, 150, 1180, 1230, 1080, 240, 1010];
    for (const x of pineX) {
      this.pines.push({ x, height: 52 + ((x * 37) % 46), baseY: 668 });
    }
  }

  /** Draw the whole scene for this frame. `view` carries the puzzle, the cue, the dusk and the time. */
  draw(ctx, view) {
    const { dusk, time } = view;
    this.drawSky(ctx, dusk);
    this.drawStars(ctx, dusk, time);
    this.drawMoon(ctx, dusk);
    this.drawHills(ctx, dusk);
    this.drawFireflies(ctx, dusk, time);
    if (view.phase === 'play' || view.phase === 'title') {
      this.drawDial(ctx, view);
    }
    if (view.phase === 'breathing' || view.phase === 'done') {
      this.drawBreathing(ctx, view);
    }
    this.drawDuskOverlay(ctx, dusk);
    this.drawWords(ctx, view);
  }

  drawSky(ctx, dusk) {
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, blendHex(PALETTE.skyTop, PALETTE.skyTopDusk, dusk));
    gradient.addColorStop(0.55, blendHex(PALETTE.skyMid, PALETTE.skyMidDusk, dusk));
    gradient.addColorStop(1, blendHex(PALETTE.skyBottom, PALETTE.skyBottomDusk, dusk));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  drawStars(ctx, dusk, time) {
    for (const star of this.stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(time * star.speed + star.twinkle);
      ctx.globalAlpha = (0.25 + 0.6 * twinkle) * (1 - dusk * 0.25);
      ctx.fillStyle = '#e8ecf7';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawMoon(ctx, dusk) {
    const moonX = 1010;
    const moonY = 128;
    const glow = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 150);
    glow.addColorStop(0, 'rgba(247, 236, 208, 0.55)');
    glow.addColorStop(0.4, 'rgba(232, 217, 168, 0.16)');
    glow.addColorStop(1, 'rgba(232, 217, 168, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(moonX - 150, moonY - 150, 300, 300);
    ctx.globalAlpha = 1 - dusk * 0.25;
    ctx.fillStyle = PALETTE.moonCore;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#d9c795';
    ctx.beginPath();
    ctx.arc(moonX - 16, moonY - 8, 9, 0, Math.PI * 2);
    ctx.arc(moonX + 12, moonY + 16, 12, 0, Math.PI * 2);
    ctx.arc(moonX + 20, moonY - 20, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  drawHills(ctx, dusk) {
    ctx.fillStyle = blendHex(PALETTE.hillFar, PALETTE.hillNear, dusk * 0.5);
    ctx.beginPath();
    ctx.moveTo(0, FIELD.height);
    for (const point of this.hillFar) ctx.lineTo(point.x, point.y);
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.height);
    for (const point of this.hillNear) ctx.lineTo(point.x, point.y);
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.closePath();
    ctx.fill();
    for (const pine of this.pines) {
      ctx.fillStyle = PALETTE.pine;
      const { x, height, baseY } = pine;
      ctx.beginPath();
      ctx.moveTo(x, baseY - height);
      ctx.lineTo(x - 16, baseY - height * 0.45);
      ctx.lineTo(x - 8, baseY - height * 0.45);
      ctx.lineTo(x - 20, baseY - height * 0.1);
      ctx.lineTo(x + 20, baseY - height * 0.1);
      ctx.lineTo(x + 8, baseY - height * 0.45);
      ctx.lineTo(x + 16, baseY - height * 0.45);
      ctx.closePath();
      ctx.fill();
    }
  }

  drawFireflies(ctx, dusk, time) {
    for (const fly of this.fireflies) {
      const x = fly.baseX + Math.sin(time * fly.speed + fly.phase) * 26;
      const y = fly.baseY + Math.cos(time * fly.speed * 0.8 + fly.phase) * 14;
      const glow = 0.35 + 0.35 * Math.sin(time * 0.7 + fly.phase * 3);
      ctx.globalAlpha = Math.max(0.06, glow * (1 - dusk * 0.75));
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(x, y, fly.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /** The moon dial: the guide arc, the three rings and their stars. */
  drawDial(ctx, view) {
    const { puzzle, time } = view;
    const cx = DIAL.x;
    const cy = DIAL.y;
    // The guide arc at the top: where each star must come to rest.
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = PALETTE.guideArc;
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.65 + 0.2 * Math.sin(time * 0.8);
    ctx.beginPath();
    ctx.arc(cx, cy, RINGS[0].radius + 26, -Math.PI / 2 - 0.16, -Math.PI / 2 + 0.16);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.fillStyle = PALETTE.guideArc;
    ctx.globalAlpha = 0.85;
    ctx.font = `13px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('rest the star here', cx, cy - RINGS[0].radius - 42);
    ctx.restore();

    for (const ring of puzzle.rings) {
      const settled = ring.settled;
      // The track the ring turns on.
      ctx.save();
      ctx.strokeStyle = settled ? PALETTE.ringSettled : PALETTE.ringTrack;
      ctx.lineWidth = settled ? 5 : 3;
      ctx.globalAlpha = settled ? 0.9 : 0.75;
      ctx.beginPath();
      ctx.arc(cx, cy, ring.radius, 0, Math.PI * 2);
      ctx.stroke();
      // Tick marks, so the turning reads at a glance.
      ctx.strokeStyle = PALETTE.ringTick;
      ctx.lineWidth = 2;
      for (let i = 0; i < 24; i++) {
        const a = ring.angle + (i * Math.PI * 2) / 24;
        const inner = ring.radius - 7;
        const outer = ring.radius + 7;
        ctx.globalAlpha = i % 6 === 0 ? 0.6 : 0.28;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
        ctx.stroke();
      }
      ctx.restore();
      // The warm halo while a ring is freshly settled.
      if (ring.settleGlow > 0) {
        ctx.save();
        ctx.globalAlpha = ring.settleGlow * 0.35;
        ctx.strokeStyle = '#ffd98a';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(cx, cy, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      // The ring's star, riding its turn.
      const starX = cx + Math.cos(ring.angle) * ring.radius;
      const starY = cy + Math.sin(ring.angle) * ring.radius;
      const pulse = settled ? 1 : 0.85 + 0.15 * Math.sin(time * 1.4 + ring.index);
      drawStar(ctx, starX, starY, settled ? 15 : 12, ring.starColour, pulse);
      ctx.save();
      ctx.globalAlpha = settled ? 0.5 : 0.28 * pulse;
      ctx.fillStyle = ring.starColour;
      ctx.beginPath();
      ctx.arc(starX, starY, settled ? 26 : 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // The chosen ring gets a soft outer rim, so the keys have a visible home.
      if (!settled && view.selectedRing === ring.index) {
        ctx.save();
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = '#e9e4d2';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 10]);
        ctx.beginPath();
        ctx.arc(cx, cy, ring.radius + 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    // The moon at the dial's heart: it fills as the rings rest.
    const filled = puzzle.settledCount() / puzzle.rings.length;
    ctx.save();
    const heart = ctx.createRadialGradient(cx, cy, 4, cx, cy, 46);
    heart.addColorStop(0, 'rgba(247, 236, 208, 0.95)');
    heart.addColorStop(1, 'rgba(247, 236, 208, 0.12)');
    ctx.fillStyle = heart;
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.moonCore;
    ctx.beginPath();
    ctx.arc(cx, cy, 20 + 14 * filled, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /** The breathing circle: it grows as the breath fills, and fades as it leaves. */
  drawBreathing(ctx, view) {
    const cue = view.breathing;
    const centre = cue.circleCentre();
    const radius = cue.circleRadius();
    const fullness = cue.breathFullness();
    const dissolving = cue.phase === BreathingPhase.DISSOLVE;
    ctx.save();
    const glow = ctx.createRadialGradient(centre.x, centre.y, radius * 0.2, centre.x, centre.y, radius * 1.5);
    glow.addColorStop(0, `rgba(255, 233, 184, ${0.30 + 0.20 * fullness})`);
    glow.addColorStop(1, 'rgba(255, 233, 184, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(centre.x - radius * 1.6, centre.y - radius * 1.6, radius * 3.2, radius * 3.2);
    ctx.globalAlpha = dissolving ? 0.35 : 0.85;
    ctx.strokeStyle = '#ffe9b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centre.x, centre.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.14 + 0.12 * fullness;
    ctx.fillStyle = '#ffe9b8';
    ctx.beginPath();
    ctx.arc(centre.x, centre.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (cue.phase === BreathingPhase.DONE) {
      // Three small dots: the breaths, filled as they pass.
      for (let i = 0; i < BREATHING.breaths; i++) {
        ctx.save();
        ctx.globalAlpha = i < BREATHING.breaths ? 0.85 : 0.3;
        ctx.fillStyle = '#e9e4d2';
        ctx.beginPath();
        ctx.arc(centre.x - 28 + i * 28, centre.y + radius + 44, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  /** The dusk itself: one slow veil over the garden, never a step. */
  drawDuskOverlay(ctx, dusk) {
    ctx.save();
    ctx.globalAlpha = dusk * DUSK.overlayMaxAlpha;
    ctx.fillStyle = PALETTE.overlay;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.restore();
  }

  /** The words: title, hint, cue and buttons, kept readable as it darkens. */
  drawWords(ctx, view) {
    const { dusk } = view;
    const textAlpha = Math.max(0.62, 1 - dusk * 0.38);
    ctx.save();
    ctx.textAlign = 'center';
    if (view.phase === 'title') {
      ctx.globalAlpha = textAlpha;
      ctx.fillStyle = PALETTE.text;
      ctx.font = `52px ${FONT_SERIF}`;
      ctx.fillText('Lullock', FIELD.width / 2, 150);
      ctx.font = `19px ${FONT_SERIF}`;
      ctx.fillStyle = PALETTE.textDim;
      ctx.fillText('a slow puzzle for falling asleep', FIELD.width / 2, 188);
      this.drawButton(ctx, view.beginButton, 'Begin', textAlpha);
      ctx.font = `14px ${FONT_SANS}`;
      ctx.fillStyle = PALETTE.textDim;
      ctx.fillText('drag a ring · or pick one with 1 / 2 / 3 and turn it with ← →', FIELD.width / 2, 640);
    } else if (view.phase === 'play') {
      ctx.globalAlpha = textAlpha;
      ctx.fillStyle = PALETTE.text;
      ctx.font = `30px ${FONT_SERIF}`;
      ctx.fillText('Lullock', 108, 62);
      ctx.textAlign = 'left';
      ctx.font = `14px ${FONT_SANS}`;
      ctx.fillStyle = PALETTE.textDim;
      ctx.fillText('turn the rings · rest each star at the top', 40, 92);
      ctx.textAlign = 'center';
      ctx.font = `20px ${FONT_SERIF}`;
      ctx.fillStyle = PALETTE.caption;
      ctx.fillText(view.hint, FIELD.width / 2, 678);
    } else if (view.phase === 'breathing' || view.phase === 'done') {
      ctx.globalAlpha = textAlpha;
      ctx.fillStyle = PALETTE.text;
      ctx.font = `34px ${FONT_SERIF}`;
      const cue = view.breathing;
      const centre = cue.circleCentre();
      ctx.fillText(cue.cueWord(), centre.x, centre.y - cue.circleRadius() - 34);
      if (cue.phase === BreathingPhase.DONE) {
        ctx.font = `19px ${FONT_SERIF}`;
        ctx.fillStyle = PALETTE.caption;
        ctx.fillText('The puzzle is done — sleep well.', FIELD.width / 2, 606);
        this.drawButton(ctx, view.againButton, 'Begin again', textAlpha);
        this.drawButton(ctx, view.stayButton, 'Stay a while', textAlpha);
      }
    }
    // The small moon button: quiet the night sound, or bring it back.
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = PALETTE.textDim;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(FIELD.width - 44, 44, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = view.muted ? 'rgba(233, 228, 210, 0.25)' : PALETTE.text;
    ctx.beginPath();
    ctx.arc(FIELD.width - 48, 44, 7, 0, Math.PI * 2);
    ctx.fill();
    if (view.muted) {
      ctx.strokeStyle = PALETTE.textDim;
      ctx.beginPath();
      ctx.moveTo(FIELD.width - 56, 32);
      ctx.lineTo(FIELD.width - 32, 56);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawButton(ctx, button, label, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = PALETTE.buttonFill;
    ctx.strokeStyle = PALETTE.button;
    ctx.lineWidth = 1.5;
    const radius = 22;
    ctx.beginPath();
    ctx.roundRect(button.x, button.y, button.width, button.height, radius);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.button;
    ctx.font = `19px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillText(label, button.x + button.width / 2, button.y + button.height / 2 + 7);
    ctx.restore();
  }
}
