// Mouse and keys: dragging a ring turns it by hand, 1 / 2 / 3 pick a
// ring, the arrow keys turn the picked ring slowly, M quiets the sound,
// Enter begins. Pointer positions are mapped back into the 1280x720
// field, so the game plays the same at any window size.

import { FIELD } from './config.js';

/** Turn a page point into a point on the 1280x720 field. */
function toField(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = FIELD.width / rect.width;
  const scaleY = FIELD.height / rect.height;
  return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
}

/** Is a field point inside a button's rectangle? */
function insideButton(point, button) {
  return (
    point.x >= button.x &&
    point.x <= button.x + button.width &&
    point.y >= button.y &&
    point.y <= button.y + button.height
  );
}

/** The game's ears: pointer drags, ring picking, keys, buttons. */
export class GameInput {
  constructor(canvas, game) {
    this.canvas = canvas;
    this.game = game;
    this.dragRing = -1;
    this.lastPointerAngle = 0;
    this.keys = new Set();
    this.attach();
  }

  attach() {
    const canvas = this.canvas;
    canvas.addEventListener('pointerdown', (event) => this.onPointerDown(event));
    canvas.addEventListener('pointermove', (event) => this.onPointerMove(event));
    canvas.addEventListener('pointerup', () => this.onPointerUp());
    canvas.addEventListener('pointercancel', () => this.onPointerUp());
    window.addEventListener('keydown', (event) => this.onKeyDown(event));
    window.addEventListener('keyup', (event) => this.keys.delete(event.key));
  }

  onPointerDown(event) {
    const game = this.game;
    const point = toField(this.canvas, event.clientX, event.clientY);
    game.sound.ensure();
    if (game.phase === 'title' && insideButton(point, game.beginButton)) {
      game.begin();
      return;
    }
    if (game.phase === 'done') {
      if (insideButton(point, game.againButton)) {
        game.beginAgain();
        return;
      }
      if (insideButton(point, game.stayButton)) {
        game.stayAwhile();
        return;
      }
    }
    if (Math.hypot(point.x - (FIELD.width - 44), point.y - 44) < 22) {
      game.toggleMute();
      return;
    }
    if (game.phase !== 'play') return;
    const ring = game.puzzle.ringAt(point.x, point.y);
    if (ring >= 0) {
      this.dragRing = ring;
      game.puzzle.selected = ring;
      game.puzzle.rings[ring].dragging = true;
      this.lastPointerAngle = game.puzzle.pointerAngle(point.x, point.y);
      this.canvas.setPointerCapture(event.pointerId);
    }
  }

  onPointerMove(event) {
    if (this.dragRing < 0 || this.game.phase !== 'play') return;
    const point = toField(this.canvas, event.clientX, event.clientY);
    const angle = this.game.puzzle.pointerAngle(point.x, point.y);
    let delta = angle - this.lastPointerAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    this.game.puzzle.turnRing(this.dragRing, delta);
    this.lastPointerAngle = angle;
  }

  onPointerUp() {
    if (this.dragRing >= 0) {
      this.game.puzzle.rings[this.dragRing].dragging = false;
      this.dragRing = -1;
    }
  }

  onKeyDown(event) {
    const game = this.game;
    if (event.key === 'Enter' && game.phase === 'title') {
      game.sound.ensure();
      game.begin();
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      game.toggleMute();
      return;
    }
    if (game.phase !== 'play') return;
    if (event.key === '1' || event.key === '2' || event.key === '3') {
      game.puzzle.selected = Number(event.key) - 1;
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      this.keys.add(event.key);
    }
  }

  /** The held arrow keys, applied every frame: slow, never a spin. */
  update(dt) {
    if (this.game.phase !== 'play') return;
    if (this.keys.has('ArrowLeft')) this.game.puzzle.nudgeSelected(-1, dt);
    if (this.keys.has('ArrowRight')) this.game.puzzle.nudgeSelected(1, dt);
  }
}
