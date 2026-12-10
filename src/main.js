import { GameEngine } from "./engine.js";

const canvas = document.getElementById("game-canvas");
const game = new GameEngine(canvas);
game.start();
