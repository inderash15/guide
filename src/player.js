/**
 * PlayerController: Handles keyboard & pointer/touch movement,
 * gathering cooldowns, and interaction state.
 */
export class PlayerController {
  constructor(x, y) {
    this.startX = x;
    this.startY = y;
    this.reset();
  }

  reset() {
    this.x = this.startX;
    this.y = this.startY;
    this.radius = 13;
    this.speed = 185;
    this.facing = 1;
    this.moving = false;
    this.gathering = false;
    this.gatherCooldown = 0;
    this.animTimer = 0;
    this.targetPoint = null;
  }

  setTargetPoint(x, y) {
    this.targetPoint = { x, y };
  }

  update(dt, input) {
    let dx = 0;
    let dy = 0;

    if (input.keys.has("KeyW") || input.keys.has("ArrowUp")) dy -= 1;
    if (input.keys.has("KeyS") || input.keys.has("ArrowDown")) dy += 1;
    if (input.keys.has("KeyA") || input.keys.has("ArrowLeft")) dx -= 1;
    if (input.keys.has("KeyD") || input.keys.has("ArrowRight")) dx += 1;

    if (dx !== 0 || dy !== 0) {
      this.targetPoint = null;
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      this.x += dx * this.speed * dt;
      this.y += dy * this.speed * dt;
      if (dx !== 0) this.facing = dx > 0 ? 1 : -1;
      this.moving = true;
      this.animTimer += dt;
    } else if (this.targetPoint) {
      const tx = this.targetPoint.x - this.x;
      const ty = this.targetPoint.y - this.y;
      const dist = Math.hypot(tx, ty);
      if (dist > 6) {
        this.x += (tx / dist) * this.speed * dt;
        this.y += (ty / dist) * this.speed * dt;
        if (Math.abs(tx) > 1) this.facing = tx > 0 ? 1 : -1;
        this.moving = true;
        this.animTimer += dt;
      } else {
        this.targetPoint = null;
        this.moving = false;
      }
    } else {
      this.moving = false;
    }

    if (this.gatherCooldown > 0) {
      this.gatherCooldown = Math.max(0, this.gatherCooldown - dt);
    }
  }
}
