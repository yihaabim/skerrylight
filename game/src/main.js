// SKERRYLIGHT boot: wait for the HUD font, then hand the page to the game app.
import { startGameApp } from './app/gameApp.js';

async function boot() {
  try {
    await document.fonts.load('800 32px "Barlow Condensed"');
    await document.fonts.load('600 32px "Barlow Condensed"');
  } catch {
    // the HUD falls back to the system sans-serif
  }
  startGameApp(document.getElementById('world-canvas'), document.getElementById('hud-canvas'));
}

boot();
