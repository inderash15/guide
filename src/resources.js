/**
 * ResourceManager: Manages resource zones (Forest, Quarry, Gold Mine, Berry Grove),
 * harvesting, depletion, and regeneration.
 */
export class ResourceManager {
  constructor() {
    this.nodes = [];
    this.initNodes();
  }

  initNodes() {
    this.nodes = [
      // Forest (West)
      { id: "w1", type: "wood", x: 110, y: 155, radius: 18, solid: true, amount: 5, maxAmount: 5, regenTime: 10, regenTimer: 0, shakeTimer: 0 },
      { id: "w2", type: "wood", x: 165, y: 215, radius: 18, solid: true, amount: 5, maxAmount: 5, regenTime: 10, regenTimer: 0, shakeTimer: 0 },
      { id: "w3", type: "wood", x: 95, y: 280, radius: 18, solid: true, amount: 5, maxAmount: 5, regenTime: 10, regenTimer: 0, shakeTimer: 0 },
      { id: "w4", type: "wood", x: 155, y: 350, radius: 18, solid: true, amount: 5, maxAmount: 5, regenTime: 10, regenTimer: 0, shakeTimer: 0 },

      // Berry Grove (South-West)
      { id: "f1", type: "food", x: 245, y: 430, radius: 15, solid: true, amount: 4, maxAmount: 4, regenTime: 9, regenTimer: 0, shakeTimer: 0 },
      { id: "f2", type: "food", x: 315, y: 455, radius: 15, solid: true, amount: 4, maxAmount: 4, regenTime: 9, regenTimer: 0, shakeTimer: 0 },

      // Stone Quarry (North-East)
      { id: "s1", type: "stone", x: 775, y: 140, radius: 18, solid: true, amount: 5, maxAmount: 5, regenTime: 12, regenTimer: 0, shakeTimer: 0 },
      { id: "s2", type: "stone", x: 845, y: 195, radius: 18, solid: true, amount: 5, maxAmount: 5, regenTime: 12, regenTimer: 0, shakeTimer: 0 },
      { id: "s3", type: "stone", x: 790, y: 255, radius: 18, solid: true, amount: 5, maxAmount: 5, regenTime: 12, regenTimer: 0, shakeTimer: 0 },

      // Gold Mine (South-East)
      { id: "g1", type: "gold", x: 785, y: 385, radius: 18, solid: true, amount: 4, maxAmount: 4, regenTime: 15, regenTimer: 0, shakeTimer: 0 },
      { id: "g2", type: "gold", x: 855, y: 435, radius: 18, solid: true, amount: 4, maxAmount: 4, regenTime: 15, regenTimer: 0, shakeTimer: 0 },
    ];
  }

  reset() {
    this.initNodes();
  }

  update(dt) {
    for (const node of this.nodes) {
      if (node.shakeTimer > 0) {
        node.shakeTimer = Math.max(0, node.shakeTimer - dt);
      }
      if (node.amount <= 0) {
        node.regenTimer += dt;
        if (node.regenTimer >= node.regenTime) {
          node.amount = node.maxAmount;
          node.regenTimer = 0;
        }
      }
    }
  }

  harvest(node) {
    if (!node || node.amount <= 0) return null;
    node.amount -= 1;
    node.shakeTimer = 0.22;
    return { type: node.type, amount: 1 };
  }
}
