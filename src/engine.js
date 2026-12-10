import { SpriteSystem } from "./sprites.js";
import { CollisionManager } from "./collision.js";
import { ResourceManager } from "./resources.js";
import { PlayerController } from "./player.js";
import { KingdomExpansion } from "./kingdom.js";
import { LevelManager } from "./levels.js";
import { CanvasRenderer } from "./renderer.js";
import { HUD } from "./hud.js";

/**
 * GameEngine: Coordinates the requestAnimationFrame loop, input handling,
 * state updates, and rendering for Tiny Kingdom.
 */
export class GameEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.width = canvas.width;
    this.height = canvas.height;

    this.sprites = new SpriteSystem();
    this.collision = new CollisionManager(this.width, this.height);
    this.resources = new ResourceManager();
    this.player = new PlayerController(480, 325);
    this.kingdom = new KingdomExpansion();
    this.levelManager = new LevelManager();
    this.renderer = new CanvasRenderer(this.ctx, this.width, this.height, this.sprites);
    this.hud = new HUD(this.width, this.height);

    this.input = { keys: new Set() };
    this.particles = [];
    this.floatingTexts = [];
    this.nearbyTarget = null;
    this.banner = { text: "Welcome to Tiny Kingdom!", timer: 3.5 };
    this.paused = false;

    this.lastTime = 0;
    this.rafId = null;

    this.bindEvents();
  }

  bindEvents() {
    window.addEventListener("keydown", (e) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      this.input.keys.add(e.code);

      if (e.code === "KeyP") {
        this.paused = !this.paused;
      } else if (e.code === "KeyR") {
        this.restart();
      } else if (e.code === "KeyE" || e.code === "Space") {
        if (!this.paused && !this.levelManager.victory) {
          this.handleInteract();
        }
      }
    });

    window.addEventListener("keyup", (e) => {
      this.input.keys.delete(e.code);
    });

    this.canvas.addEventListener("pointerdown", (e) => {
      if (this.paused || this.levelManager.victory) return;
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.width / rect.width;
      const scaleY = this.height / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;
      this.player.setTargetPoint(x, y);
    });
  }

  restart() {
    this.resources.reset();
    this.player.reset();
    this.kingdom.reset();
    this.levelManager.reset();
    this.particles = [];
    this.floatingTexts = [];
    this.paused = false;
    this.banner = { text: "New Kingdom Started!", timer: 3 };
  }

  handleInteract() {
    if (!this.nearbyTarget) return;

    if (this.nearbyTarget.kind === "resource") {
      if (this.player.gatherCooldown > 0) return;
      const res = this.resources.harvest(this.nearbyTarget.item);
      if (res) {
        this.kingdom.addResource(res.type, res.amount);
        this.player.gatherCooldown = 0.28;
        this.player.gathering = true;
        setTimeout(() => {
          this.player.gathering = false;
        }, 200);
        this.spawnFloatingText(
          this.nearbyTarget.item.x,
          this.nearbyTarget.item.y - 20,
          `+${res.amount} ${res.type}`,
          "#7ce38b"
        );
        this.spawnParticles(this.nearbyTarget.item.x, this.nearbyTarget.item.y, "#f2c14e", 6);
      }
    } else if (this.nearbyTarget.kind === "plot") {
      const result = this.kingdom.tryBuildOrUpgrade(this.nearbyTarget.item);
      this.spawnFloatingText(
        this.nearbyTarget.item.x,
        this.nearbyTarget.item.y - 24,
        result.message,
        result.success ? "#f2c14e" : "#ff7b89"
      );
      if (result.success) {
        this.spawnParticles(this.nearbyTarget.item.x, this.nearbyTarget.item.y, "#f2c14e", 14);
      }
    }
  }

  spawnFloatingText(x, y, text, color = "#ffffff") {
    this.floatingTexts.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
  }

  spawnParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 35 + Math.random() * 55;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 3,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
      });
    }
  }

  update(dt) {
    if (this.paused || this.levelManager.victory) return;

    this.sprites.update(dt);
    this.player.update(dt, this.input);

    const obstacles = [...this.resources.nodes, ...this.kingdom.plots];
    this.collision.resolveCircleObstacles(this.player, obstacles);
    this.collision.resolveWorldBounds(this.player);

    this.resources.update(dt);
    this.kingdom.update(dt);

    // Find nearest interactable
    const nearPlot = this.collision.findNearestInRange(this.player, this.kingdom.plots, 56);
    const nearNode = this.collision.findNearestInRange(this.player, this.resources.nodes, 48);

    if (nearPlot && (!nearPlot.built || (nearPlot.type === "castle" && nearPlot.level < nearPlot.maxLevel))) {
      this.nearbyTarget = { kind: "plot", item: nearPlot };
    } else if (nearNode) {
      this.nearbyTarget = { kind: "resource", item: nearNode };
    } else {
      this.nearbyTarget = null;
    }

    // Level progression
    const event = this.levelManager.update(this.kingdom);
    if (event?.type === "level_up") {
      this.banner = { text: `Level ${event.level.level}: ${event.level.title}!`, timer: 3.5 };
    } else if (event?.type === "victory") {
      this.banner = { text: "Royal Citadel Complete!", timer: 4 };
    }

    if (this.banner.timer > 0) {
      this.banner.timer = Math.max(0, this.banner.timer - dt);
    }

    // Update particles & floating texts
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const t = this.floatingTexts[i];
      t.y -= 26 * dt;
      t.life -= dt;
      if (t.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  loop(timestamp) {
    const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000 || 0);
    this.lastTime = timestamp;

    this.update(dt);
    this.renderer.render({
      player: this.player,
      resources: this.resources,
      kingdom: this.kingdom,
      nearbyTarget: this.nearbyTarget,
      particles: this.particles,
      floatingTexts: this.floatingTexts,
    });
    this.hud.render(this.ctx, {
      kingdom: this.kingdom,
      levelManager: this.levelManager,
      paused: this.paused,
      banner: this.banner,
    });

    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  start() {
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }
}
