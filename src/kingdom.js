/**
 * KingdomExpansion: Manages kingdom inventory, buildable plots,
 * structure construction, castle upgrades, and passive income.
 */
export class KingdomExpansion {
  constructor() {
    this.reset();
  }

  reset() {
    this.resources = {
      wood: 4,
      stone: 0,
      gold: 0,
      food: 2,
    };

    this.population = 2;
    this.passiveTimer = 0;

    this.plots = [
      {
        id: "castle",
        name: "Tiny Castle",
        type: "castle",
        x: 480,
        y: 255,
        radius: 34,
        solid: true,
        built: true,
        level: 1,
        maxLevel: 3,
        buildProgress: 1,
        cost: { wood: 10, stone: 8, gold: 4 },
      },
      {
        id: "cottage1",
        name: "Cottage",
        type: "cottage",
        x: 375,
        y: 220,
        radius: 24,
        solid: true,
        built: false,
        level: 1,
        buildProgress: 0,
        cost: { wood: 4, stone: 0, gold: 0 },
      },
      {
        id: "farm1",
        name: "Windmill Farm",
        type: "farm",
        x: 385,
        y: 335,
        radius: 26,
        solid: false,
        built: false,
        level: 1,
        buildProgress: 0,
        cost: { wood: 5, stone: 2, gold: 0 },
      },
      {
        id: "watchtower1",
        name: "Watchtower",
        type: "watchtower",
        x: 590,
        y: 195,
        radius: 22,
        solid: true,
        built: false,
        level: 1,
        buildProgress: 0,
        cost: { wood: 4, stone: 5, gold: 0 },
      },
      {
        id: "market1",
        name: "Market Stall",
        type: "market",
        x: 585,
        y: 330,
        radius: 24,
        solid: true,
        built: false,
        level: 1,
        buildProgress: 0,
        cost: { wood: 6, stone: 3, gold: 4 },
      },
    ];
  }

  addResource(type, amount) {
    if (this.resources[type] !== undefined) {
      this.resources[type] += amount;
    }
  }

  canAfford(cost) {
    return Object.entries(cost).every(([k, v]) => (this.resources[k] || 0) >= v);
  }

  spend(cost) {
    if (!this.canAfford(cost)) return false;
    for (const [k, v] of Object.entries(cost)) {
      this.resources[k] -= v;
    }
    return true;
  }

  tryBuildOrUpgrade(plot) {
    if (!plot) return { success: false, message: "" };

    if (!plot.built) {
      if (!this.canAfford(plot.cost)) {
        return { success: false, message: "Need more resources!" };
      }
      this.spend(plot.cost);
      plot.built = true;
      plot.buildProgress = 1;
      if (plot.type === "cottage") this.population += 4;
      if (plot.type === "farm") this.population += 2;
      return { success: true, message: `Built ${plot.name}!` };
    }

    if (plot.type === "castle" && plot.level < plot.maxLevel) {
      if (!this.canAfford(plot.cost)) {
        return { success: false, message: "Need more resources to upgrade!" };
      }
      this.spend(plot.cost);
      plot.level += 1;
      this.population += 5;
      plot.cost = {
        wood: plot.cost.wood + 6,
        stone: plot.cost.stone + 6,
        gold: plot.cost.gold + 5,
      };
      return { success: true, message: `Castle upgraded to Lv.${plot.level}!` };
    }

    return { success: false, message: `${plot.name} is complete!` };
  }

  update(dt) {
    this.passiveTimer += dt;
    if (this.passiveTimer >= 5) {
      this.passiveTimer = 0;
      const farm = this.plots.find((p) => p.type === "farm" && p.built);
      const market = this.plots.find((p) => p.type === "market" && p.built);
      if (farm) this.addResource("food", 1);
      if (market) this.addResource("gold", 1);
    }
  }

  getBuiltCount() {
    return this.plots.filter((p) => p.built).length;
  }

  getCastleLevel() {
    const castle = this.plots.find((p) => p.type === "castle");
    return castle ? castle.level : 1;
  }
}
