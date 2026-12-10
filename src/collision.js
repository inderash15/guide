/**
 * CollisionManager: Handles world bounds, solid obstacle resolution,
 * and proximity checks for resource gathering and kingdom building.
 */
export class CollisionManager {
  constructor(worldWidth, worldHeight) {
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;
  }

  distance(ax, ay, bx, by) {
    const dx = ax - bx;
    const dy = ay - by;
    return Math.hypot(dx, dy);
  }

  resolveWorldBounds(entity, padding = 20) {
    entity.x = Math.max(padding, Math.min(this.worldWidth - padding, entity.x));
    entity.y = Math.max(padding + 44, Math.min(this.worldHeight - padding, entity.y));
  }

  resolveCircleObstacles(entity, obstacles) {
    for (const obs of obstacles) {
      if (!obs.solid) continue;
      const dx = entity.x - obs.x;
      const dy = entity.y - obs.y;
      const dist = Math.hypot(dx, dy);
      const minDist = entity.radius + obs.radius;

      if (dist > 0 && dist < minDist) {
        const push = minDist - dist;
        entity.x += (dx / dist) * push;
        entity.y += (dy / dist) * push;
      }
    }
  }

  findNearestInRange(entity, items, range) {
    let best = null;
    let bestDist = range;

    for (const item of items) {
      const d = this.distance(entity.x, entity.y, item.x, item.y);
      if (d <= bestDist) {
        bestDist = d;
        best = item;
      }
    }

    return best;
  }
}
