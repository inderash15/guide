/**
 * SpriteSystem: Procedural 2D pixel/vector-style sprites and animations
 * for Tiny Kingdom. No external image assets required.
 */
export class SpriteSystem {
  constructor() {
    this.time = 0;
  }

  update(dt) {
    this.time += dt;
  }

  drawPlayer(ctx, player) {
    const { x, y, facing, moving, gathering, animTimer } = player;
    const bob = moving ? Math.sin(animTimer * 14) * 2.5 : Math.sin(this.time * 3) * 0.8;
    const swing = gathering ? Math.sin(this.time * 18) * 0.65 : 0;

    ctx.save();
    ctx.translate(x, y);

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.beginPath();
    ctx.ellipse(0, 14, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flip horizontally if facing left
    if (facing < 0) {
      ctx.scale(-1, 1);
    }

    // Cloak / Cape
    ctx.fillStyle = "#b83b3b";
    ctx.beginPath();
    ctx.moveTo(-7, -2 + bob);
    ctx.lineTo(-11, 11 + bob * 0.5);
    ctx.lineTo(4, 11 + bob * 0.5);
    ctx.closePath();
    ctx.fill();

    // Body / Tunic
    ctx.fillStyle = "#3a6ea5";
    ctx.fillRect(-7, -3 + bob, 14, 14);
    ctx.fillStyle = "#2b527c";
    ctx.fillRect(-7, 6 + bob, 14, 5);

    // Belt
    ctx.fillStyle = "#d4a34f";
    ctx.fillRect(-7, 4 + bob, 14, 2.5);

    // Head
    ctx.fillStyle = "#f4cba4";
    ctx.beginPath();
    ctx.arc(0, -9 + bob, 7.5, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#1f242d";
    ctx.fillRect(2, -11 + bob, 2, 2.5);

    // Tiny Crown / Hood
    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.moveTo(-6, -14 + bob);
    ctx.lineTo(-4, -19 + bob);
    ctx.lineTo(0, -15 + bob);
    ctx.lineTo(4, -19 + bob);
    ctx.lineTo(6, -14 + bob);
    ctx.closePath();
    ctx.fill();

    // Tool / Axe when gathering
    if (gathering) {
      ctx.save();
      ctx.translate(6, 2 + bob);
      ctx.rotate(swing);
      ctx.fillStyle = "#7a5230";
      ctx.fillRect(0, -12, 2.5, 14);
      ctx.fillStyle = "#c8d0d8";
      ctx.fillRect(1, -13, 6, 5);
      ctx.restore();
    }

    ctx.restore();
  }

  drawResourceNode(ctx, node) {
    const { x, y, type, amount, maxAmount, shakeTimer } = node;
    const ratio = Math.max(0, amount / maxAmount);
    const shakeX = shakeTimer > 0 ? Math.sin(shakeTimer * 45) * 2.5 : 0;

    ctx.save();
    ctx.translate(x + shakeX, y);

    if (amount <= 0) {
      // Depleted stump / rubble
      ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
      ctx.beginPath();
      ctx.ellipse(0, 8, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = type === "wood" ? "#6b4c35" : "#6c737d";
      ctx.fillRect(-7, 0, 14, 8);
      ctx.restore();
      return;
    }

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 14, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (type === "wood") {
      // Trunk
      ctx.fillStyle = "#6e472b";
      ctx.fillRect(-4, 0, 8, 14);
      // Foliage layers
      ctx.fillStyle = "#2d6a3e";
      ctx.beginPath();
      ctx.arc(0, -6, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#3c8c50";
      ctx.beginPath();
      ctx.arc(-4, -10, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#4ca862";
      ctx.beginPath();
      ctx.arc(4, -12, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === "stone") {
      ctx.fillStyle = "#7a828e";
      ctx.beginPath();
      ctx.moveTo(-15, 10);
      ctx.lineTo(-11, -6);
      ctx.lineTo(0, -13);
      ctx.lineTo(13, -5);
      ctx.lineTo(15, 10);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#9aa3b0";
      ctx.beginPath();
      ctx.moveTo(-8, 6);
      ctx.lineTo(-5, -5);
      ctx.lineTo(2, -9);
      ctx.lineTo(6, 4);
      ctx.closePath();
      ctx.fill();
    } else if (type === "gold") {
      ctx.fillStyle = "#5c574f";
      ctx.beginPath();
      ctx.moveTo(-15, 10);
      ctx.lineTo(-10, -7);
      ctx.lineTo(2, -12);
      ctx.lineTo(14, -4);
      ctx.lineTo(15, 10);
      ctx.closePath();
      ctx.fill();

      // Gold nuggets
      ctx.fillStyle = "#f4c542";
      ctx.fillRect(-7, -4, 5, 5);
      ctx.fillRect(2, -8, 6, 5);
      ctx.fillRect(4, 1, 5, 4);
      ctx.fillStyle = "#ffe58f";
      ctx.fillRect(3, -7, 2, 2);
    } else if (type === "food") {
      ctx.fillStyle = "#357a44";
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#489957";
      ctx.beginPath();
      ctx.arc(-4, -3, 9, 0, Math.PI * 2);
      ctx.fill();
      // Berries
      ctx.fillStyle = "#e04f5f";
      ctx.beginPath();
      ctx.arc(-5, -2, 2.5, 0, Math.PI * 2);
      ctx.arc(4, -5, 2.5, 0, Math.PI * 2);
      ctx.arc(2, 3, 2.5, 0, Math.PI * 2);
      ctx.arc(-2, 5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Small resource bar if partially harvested
    if (ratio < 1) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
      ctx.fillRect(-14, -24, 28, 4);
      ctx.fillStyle = "#7ce38b";
      ctx.fillRect(-13, -23, 26 * ratio, 2);
    }

    ctx.restore();
  }

  drawStructure(ctx, plot) {
    const { x, y, type, built, level, buildProgress } = plot;
    ctx.save();
    ctx.translate(x, y);

    if (!built) {
      // Blueprint / Foundation
      ctx.strokeStyle = "rgba(255, 232, 163, 0.7)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(-26, -20, 52, 40);
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(255, 232, 163, 0.12)";
      ctx.fillRect(-26, -20, 52, 40);

      if (buildProgress > 0) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
        ctx.fillRect(-22, 24, 44, 6);
        ctx.fillStyle = "#f2c14e";
        ctx.fillRect(-21, 25, 42 * Math.min(1, buildProgress), 4);
      }
      ctx.restore();
      return;
    }

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.beginPath();
    ctx.ellipse(0, 20, 28, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (type === "castle") {
      const scale = 1 + (level - 1) * 0.14;
      ctx.scale(scale, scale);

      // Keep walls
      ctx.fillStyle = "#9aa4b2";
      ctx.fillRect(-26, -14, 52, 34);
      // Towers
      ctx.fillStyle = "#818b99";
      ctx.fillRect(-32, -24, 14, 44);
      ctx.fillRect(18, -24, 14, 44);
      // Battlements
      ctx.fillStyle = "#b5bec9";
      for (let bx = -32; bx <= 26; bx += 8) {
        ctx.fillRect(bx, -28, 5, 5);
      }
      // Roofs
      ctx.fillStyle = "#b83b3b";
      ctx.beginPath();
      ctx.moveTo(-34, -24);
      ctx.lineTo(-25, -38);
      ctx.lineTo(-16, -24);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(16, -24);
      ctx.lineTo(25, -38);
      ctx.lineTo(34, -24);
      ctx.closePath();
      ctx.fill();

      // Gate
      ctx.fillStyle = "#4b3621";
      ctx.beginPath();
      ctx.arc(0, 10, 9, Math.PI, 0);
      ctx.lineTo(9, 20);
      ctx.lineTo(-9, 20);
      ctx.closePath();
      ctx.fill();

      // Banner
      ctx.fillStyle = "#f2c14e";
      ctx.fillRect(-2, -32, 4, 14);
      ctx.fillStyle = "#d94e4e";
      ctx.fillRect(2, -31, 9, 6);
    } else if (type === "cottage") {
      ctx.fillStyle = "#dfd3c3";
      ctx.fillRect(-20, -6, 40, 24);
      // Roof
      ctx.fillStyle = "#c05a3e";
      ctx.beginPath();
      ctx.moveTo(-24, -6);
      ctx.lineTo(0, -24);
      ctx.lineTo(24, -6);
      ctx.closePath();
      ctx.fill();
      // Door & Window
      ctx.fillStyle = "#5c3d28";
      ctx.fillRect(-5, 4, 10, 14);
      ctx.fillStyle = "#ffd875";
      ctx.fillRect(9, 0, 7, 7);
    } else if (type === "farm") {
      // Soil rows
      ctx.fillStyle = "#6b4b31";
      ctx.fillRect(-26, -14, 52, 32);
      ctx.fillStyle = "#8bc34a";
      for (let row = -10; row <= 12; row += 8) {
        ctx.fillRect(-22, row, 44, 4);
      }
      // Small windmill / silo
      ctx.fillStyle = "#d8cfc2";
      ctx.fillRect(-22, -24, 12, 18);
      ctx.fillStyle = "#b84a39";
      ctx.beginPath();
      ctx.moveTo(-24, -24);
      ctx.lineTo(-16, -32);
      ctx.lineTo(-8, -24);
      ctx.closePath();
      ctx.fill();
    } else if (type === "watchtower") {
      ctx.fillStyle = "#88929e";
      ctx.fillRect(-12, -26, 24, 44);
      ctx.fillStyle = "#6c7582";
      ctx.fillRect(-15, -30, 30, 8);
      // Torch / Beacon
      ctx.fillStyle = "#ff9f1c";
      ctx.beginPath();
      ctx.arc(0, -34, 4 + Math.sin(this.time * 10) * 1, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === "market") {
      ctx.fillStyle = "#b98b56";
      ctx.fillRect(-24, -4, 48, 22);
      // Striped awning
      for (let i = -24; i < 24; i += 8) {
        ctx.fillStyle = (i / 8) % 2 === 0 ? "#d94e4e" : "#f7efe2";
        ctx.fillRect(i, -14, 8, 10);
      }
      // Crates
      ctx.fillStyle = "#f2c14e";
      ctx.fillRect(-16, 4, 8, 8);
      ctx.fillRect(8, 4, 8, 8);
    }

    ctx.restore();
  }
}
