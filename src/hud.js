/**
 * HUD: Renders the top resource bar, level objective, controls hint,
 * and pause/victory overlays directly on the canvas.
 */
export class HUD {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }

  render(ctx, state) {
    const { kingdom, levelManager, paused, banner } = state;
    const level = levelManager.getCurrentLevel();

    ctx.save();

    // Top bar background
    ctx.fillStyle = "rgba(13, 19, 28, 0.82)";
    ctx.fillRect(0, 0, this.width, 44);
    ctx.fillStyle = "rgba(242, 193, 78, 0.35)";
    ctx.fillRect(0, 43, this.width, 1);

    // Resources
    const resItems = [
      { label: "Wood", val: kingdom.resources.wood, color: "#7ce38b" },
      { label: "Stone", val: kingdom.resources.stone, color: "#b9c4d1" },
      { label: "Gold", val: kingdom.resources.gold, color: "#f4c542" },
      { label: "Food", val: kingdom.resources.food, color: "#ff7b89" },
      { label: "Pop", val: kingdom.population, color: "#8ad4ff" },
    ];

    ctx.font = "600 13px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    let rx = 16;
    for (const item of resItems) {
      ctx.fillStyle = item.color;
      ctx.fillRect(rx, 16, 10, 10);
      ctx.fillStyle = "#f4efe6";
      const text = `${item.label}: ${item.val}`;
      ctx.fillText(text, rx + 16, 26);
      rx += ctx.measureText(text).width + 34;
    }

    // Level & Objective on the right
    ctx.textAlign = "right";
    ctx.fillStyle = "#f2c14e";
    ctx.font = "700 13px Segoe UI, sans-serif";
    ctx.fillText(`Lv.${level.level}: ${level.title}`, this.width - 16, 18);

    ctx.fillStyle = "#d5dce6";
    ctx.font = "500 12px Segoe UI, sans-serif";
    ctx.fillText(`Goal: ${level.objective}`, this.width - 16, 35);

    // Controls hint at bottom-left
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(13, 19, 28, 0.72)";
    ctx.beginPath();
    ctx.roundRect(12, this.height - 34, 345, 24, 6);
    ctx.fill();
    ctx.fillStyle = "#d5dce6";
    ctx.font = "500 11px Segoe UI, sans-serif";
    ctx.fillText("Move: WASD / Arrows / Click  |  Interact: E / Space  |  Pause: P", 22, this.height - 18);

    // Level-up / notification banner
    if (banner && banner.timer > 0) {
      ctx.globalAlpha = Math.min(1, banner.timer);
      ctx.fillStyle = "rgba(15, 20, 28, 0.88)";
      ctx.beginPath();
      ctx.roundRect(this.width / 2 - 180, 62, 360, 42, 8);
      ctx.fill();
      ctx.strokeStyle = "#f2c14e";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#f2c14e";
      ctx.font = "700 15px Segoe UI, sans-serif";
      ctx.fillText(banner.text, this.width / 2, 88);
      ctx.globalAlpha = 1;
    }

    // Pause or Victory overlay
    if (paused || levelManager.victory) {
      ctx.fillStyle = "rgba(10, 14, 20, 0.65)";
      ctx.fillRect(0, 0, this.width, this.height);

      ctx.textAlign = "center";
      ctx.fillStyle = "#f2c14e";
      ctx.font = "700 32px Segoe UI, sans-serif";
      ctx.fillText(
        levelManager.victory ? "Tiny Kingdom Complete!" : "Game Paused",
        this.width / 2,
        this.height / 2 - 12
      );

      ctx.fillStyle = "#f4efe6";
      ctx.font = "500 15px Segoe UI, sans-serif";
      ctx.fillText(
        levelManager.victory
          ? "Press R to play again"
          : "Press P to resume or R to restart",
        this.width / 2,
        this.height / 2 + 22
      );
    }

    ctx.restore();
  }
}
