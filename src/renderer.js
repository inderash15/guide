/**
 * CanvasRenderer: Draws the 2D world, terrain zones, structures,
 * resource nodes, player, particles, and floating text.
 */
export class CanvasRenderer {
  constructor(ctx, width, height, sprites) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    this.sprites = sprites;
  }

  render(state) {
    const { ctx, width, height } = this;
    ctx.clearRect(0, 0, width, height);

    this.drawTerrain(ctx, width, height);

    // Collect drawable entities for simple Y-sorting
    const drawables = [];

    for (const plot of state.kingdom.plots) {
      drawables.push({
        y: plot.y,
        draw: () => this.sprites.drawStructure(ctx, plot),
      });
    }

    for (const node of state.resources.nodes) {
      drawables.push({
        y: node.y,
        draw: () => this.sprites.drawResourceNode(ctx, node),
      });
    }

    drawables.push({
      y: state.player.y,
      draw: () => this.sprites.drawPlayer(ctx, state.player),
    });

    drawables.sort((a, b) => a.y - b.y);
    for (const item of drawables) {
      item.draw();
    }

    this.drawInteractionHint(ctx, state.nearbyTarget, state.kingdom);
    this.drawParticles(ctx, state.particles);
    this.drawFloatingTexts(ctx, state.floatingTexts);
  }

  drawTerrain(ctx, width, height) {
    // Base meadow
    ctx.fillStyle = "#3f7042";
    ctx.fillRect(0, 0, width, height);

    // Subtle grass patches
    ctx.fillStyle = "#487d4b";
    ctx.fillRect(260, 120, 440, 320);

    // Kingdom courtyard
    ctx.fillStyle = "#8f7e62";
    ctx.beginPath();
    ctx.ellipse(480, 275, 165, 105, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#a39173";
    ctx.beginPath();
    ctx.ellipse(480, 275, 140, 85, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stone quarry ground (North-East)
    ctx.fillStyle = "#5c646d";
    ctx.beginPath();
    ctx.ellipse(815, 195, 105, 95, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gold mine ground (South-East)
    ctx.fillStyle = "#615847";
    ctx.beginPath();
    ctx.ellipse(820, 415, 95, 75, 0, 0, Math.PI * 2);
    ctx.fill();

    // Zone labels
    ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
    ctx.font = "600 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("FOREST", 130, 105);
    ctx.fillText("BERRY GROVE", 280, 505);
    ctx.fillText("STONE QUARRY", 815, 95);
    ctx.fillText("GOLD MINE", 820, 505);
  }

  drawInteractionHint(ctx, target, kingdom) {
    if (!target) return;

    ctx.save();
    ctx.font = "600 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";

    let label = "";
    if (target.kind === "resource") {
      const n = target.item;
      label = n.amount > 0 ? `[E / Space] Gather ${n.type}` : "Regenerating...";
    } else if (target.kind === "plot") {
      const p = target.item;
      if (!p.built) {
        const costStr = Object.entries(p.cost)
          .filter(([, v]) => v > 0)
          .map(([k, v]) => `${v} ${k}`)
          .join(", ");
        label = `[E / Space] Build ${p.name} (${costStr})`;
      } else if (p.type === "castle" && p.level < p.maxLevel) {
        const costStr = Object.entries(p.cost)
          .filter(([, v]) => v > 0)
          .map(([k, v]) => `${v} ${k}`)
          .join(", ");
        const can = kingdom.canAfford(p.cost);
        label = can
          ? `[E / Space] Upgrade Castle (${costStr})`
          : `Castle Lv.${p.level} (Need ${costStr})`;
      }
    }

    if (!label) {
      ctx.restore();
      return;
    }

    const metrics = ctx.measureText(label);
    const padX = 10;
    const boxW = metrics.width + padX * 2;
    const bx = target.item.x - boxW / 2;
    const by = target.item.y - 50;

    ctx.fillStyle = "rgba(15, 20, 28, 0.85)";
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, 24, 6);
    ctx.fill();

    ctx.strokeStyle = "rgba(242, 193, 78, 0.65)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "#f9f1dc";
    ctx.fillText(label, target.item.x, by + 16);
    ctx.restore();
  }

  drawParticles(ctx, particles) {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    }
  }

  drawFloatingTexts(ctx, texts) {
    ctx.save();
    ctx.font = "700 13px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    for (const t of texts) {
      ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
      ctx.fillStyle = "#0f141c";
      ctx.fillText(t.text, t.x + 1, t.y + 1);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.restore();
  }
}
