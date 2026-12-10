/**
 * LevelManager: Tracks kingdom progression across levels with clear goals.
 */
export class LevelManager {
  constructor() {
    this.levels = [
      {
        level: 1,
        title: "A Humble Beginning",
        objective: "Build a Cottage and a Windmill Farm",
        check: (kingdom) =>
          kingdom.plots.find((p) => p.id === "cottage1")?.built &&
          kingdom.plots.find((p) => p.id === "farm1")?.built,
      },
      {
        level: 2,
        title: "Stone & Watch",
        objective: "Build the Watchtower and Market Stall",
        check: (kingdom) =>
          kingdom.plots.find((p) => p.id === "watchtower1")?.built &&
          kingdom.plots.find((p) => p.id === "market1")?.built,
      },
      {
        level: 3,
        title: "Royal Citadel",
        objective: "Upgrade the Tiny Castle to Level 3",
        check: (kingdom) => kingdom.getCastleLevel() >= 3,
      },
    ];
    this.reset();
  }

  reset() {
    this.currentIndex = 0;
    this.victory = false;
  }

  getCurrentLevel() {
    return this.levels[this.currentIndex] || this.levels[this.levels.length - 1];
  }

  update(kingdom) {
    if (this.victory) return null;

    const current = this.getCurrentLevel();
    if (current.check(kingdom)) {
      if (this.currentIndex < this.levels.length - 1) {
        this.currentIndex += 1;
        return { type: "level_up", level: this.getCurrentLevel() };
      } else {
        this.victory = true;
        return { type: "victory" };
      }
    }
    return null;
  }
}
