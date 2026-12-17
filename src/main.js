import { SoundManager } from './game/audio.js';
import { ChronoDefenseEngine } from './game/engine.js';
import { SceneManager } from './render/sceneManager.js';
import { UIController } from './ui/uiController.js';

const soundMgr = new SoundManager();
const engine = new ChronoDefenseEngine(soundMgr);
engine.loadSettings?.();
soundMgr.muted = !engine.settingSound;
soundMgr.setVolume?.(typeof engine.settingVolume === 'number' ? engine.settingVolume : 0.7);

engine.onHaptic = (pat) => {
  if (engine.settingHaptics && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pat);
    } catch {
      // Ignore vibration permission or unsupported browser errors
    }
  }
};

const safeUnlockAudio = () => {
  soundMgr.unlock();
  if (soundMgr.ctx && soundMgr.ctx.state === 'running') {
    window.removeEventListener('pointerdown', safeUnlockAudio, true);
    window.removeEventListener('touchstart', safeUnlockAudio, true);
    window.removeEventListener('keydown', safeUnlockAudio, true);
  }
};
window.addEventListener('pointerdown', safeUnlockAudio, { capture: true, passive: true });
window.addEventListener('touchstart', safeUnlockAudio, { capture: true, passive: true });
window.addEventListener('keydown', safeUnlockAudio, { capture: true, passive: true });

const canvas = document.getElementById('game-canvas');
const vfxOverlay = document.getElementById('vfx-overlay');
const sceneMgr = new SceneManager(canvas, vfxOverlay, engine);
const ui = new UIController(engine, sceneMgr);

engine.onEnvironmentChange = () => {
  sceneMgr.rebuildEnvironment();
  ui.sync();
};
engine.onStateChange = () => {
  ui.sync();
};

// Keyboard shortcuts (full parity + QoL hotkeys)
window.addEventListener('keydown', (ev) => {
  if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const k = ev.key.toLowerCase();

  if (engine.branchSelecting) {
    if (k === '1') engine.chooseTimelineBranch('TECH');
    else if (k === '2') engine.chooseTimelineBranch('MYSTIC');
    return;
  }

  if (k === 'i') {
    if (engine.gameState === 'INDEX') {
      engine.gameState = engine.indexReturnState || 'PLAYING';
      soundMgr.play('build');
      ui.sync();
    } else {
      ui.openIndex(engine.gameState);
    }
    return;
  }

  if (engine.gameState === 'MENU') {
    if (k === ' ' || k === 'enter') {
      ev.preventDefault();
      soundMgr.unlock();
      engine.gameState = 'MODE_SELECT';
      soundMgr.play('build');
      ui.sync();
    }
    return;
  }

  if (engine.gameState === 'MODE_SELECT') {
    const map = { '1': 'CLASSIC', '2': 'CHRONO_FLUX', '3': 'MARATHON', '4': 'DOODLE', '5': 'VILLAGE' };
    if (map[k]) {
      engine.startMode(map[k]);
      sceneMgr.resetCamera();
    } else if (k === 'escape') {
      engine.gameState = 'MENU';
      ui.sync();
    }
    return;
  }

  if (engine.gameState === 'INTRO') {
    if ((k === ' ' || k === 'enter' || k === 'escape') && engine.introFrame > 10) {
      ev.preventDefault();
      engine.skipIntro();
    }
    return;
  }

  if (engine.gameState === 'PAUSED' && (k === 'escape' || k === ' ')) {
    ev.preventDefault();
    engine.gameState = 'PLAYING';
    ui.sync();
    return;
  }

  if (engine.gameState === 'SETTINGS' && k === 'escape') {
    engine.saveSettings?.();
    engine.gameState = engine.settingsReturnState || 'MENU';
    ui.sync();
    return;
  }

  if (engine.gameState === 'INDEX' && k === 'escape') {
    engine.gameState = engine.indexReturnState || 'PLAYING';
    ui.sync();
    return;
  }

  if (engine.gameOver) {
    if (k === ' ' || k === 'enter' || k === 'r') {
      ev.preventDefault();
      engine.resetGame(0);
      engine.gameState = 'PLAYING';
    } else if (k === 'escape') {
      engine.gameState = 'MENU';
      ui.sync();
    }
    return;
  }

  if (engine.draftingAugments) {
    const idx = parseInt(k, 10) - 1;
    if (idx >= 0 && idx < engine.draftChoices.length) {
      engine.selectAugment(engine.draftChoices[idx]);
    }
    return;
  }

  if (engine.gameState !== 'PLAYING' || engine.eraTransitioning) return;

  if (k === 'escape' || k === 'backspace') {
    if (engine.pendingBuildCell || engine.selectedBuildKey || engine.selectedTower || engine.fusionMode || engine.abilityTargeting) {
      engine.cancelPendingBuild?.();
      engine.selectedBuildKey = null;
      engine.selectedTower = null;
      engine.fusionSource = null;
      engine.fusionMode = false;
      engine.abilityTargeting = false;
      ui.sync();
    } else {
      engine.gameState = 'PAUSED';
      soundMgr.play('build');
      ui.sync();
    }
    return;
  }

  if (k === ' ') { ev.preventDefault(); engine.startNextWave(); return; }
  if (k === 'e') { engine.triggerChronoRewind(); return; }
  if (k === 'r') { engine.triggerOverdrive(); return; }
  if (k === 'a') { engine.autoSkip = !engine.autoSkip; ui.sync(); return; }
  if (k === 'tab') {
    ev.preventDefault();
    engine.speedMult = engine.speedMult >= 4 ? 1 : engine.speedMult + 1;
    ui.sync();
    return;
  }
  if (k === 'c') {
    const top = sceneMgr.toggleTopDown();
    ui.el.btnCam.textContent = top ? 'TOP' : '2.5D';
    ui.el.btnCam.classList.toggle('active', top);
    soundMgr.play('build');
    return;
  }
  if (k === '0') {
    sceneMgr.resetCamera();
    soundMgr.play('build');
    return;
  }
  if (k === 'f') {
    const pt = sceneMgr.getHoverGamePx();
    engine.callAgeAbility(pt.x, pt.y);
    return;
  }

  if (engine.selectedTower) {
    if (k === 't') { engine.selectedTower.cycleTargetMode(); soundMgr.play('build'); ui.sync(); return; }
    if (k === 'u' || k === 'q') { engine.upgradeTower(engine.selectedTower); ui.sync(); return; }
    if (k === 's') { engine.sellTower(engine.selectedTower); ui.sync(); return; }
    if (k === 'm') { engine.startFusion(engine.selectedTower); ui.sync(); return; }
  }

  if (engine.gameMode === 'CHRONO_FLUX' && (k === 'd' || k === 'b')) {
    engine.materializeFluxNode();
    return;
  }

  if (k === 'b' && engine.gameMode !== 'CHRONO_FLUX') {
    engine.multiBuild = !engine.multiBuild;
    soundMgr.play('build');
    ui.sync();
    return;
  }

  const num = parseInt(k, 10);
  if (num >= 1 && num <= 9 && engine.gameMode !== 'CHRONO_FLUX') {
    const tkeys = Object.keys(engine.currentAge.towers);
    if (num - 1 < tkeys.length) {
      engine.cancelPendingBuild?.();
      engine.selectedBuildKey = tkeys[num - 1];
      engine.selectedTower = null;
      engine.fusionMode = false;
      engine.abilityTargeting = false;
      ui.sync();
    }
  }
});

// Fixed 60Hz simulation loop + variable framerate Three.js render
const STEP_MS = 1000 / 60;
let lastTime = performance.now();
let accumulator = 0;
let uiSyncTick = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(100, now - lastTime);
  lastTime = now;
  accumulator += dt;

  while (accumulator >= STEP_MS) {
    engine.step();
    accumulator -= STEP_MS;
  }

  sceneMgr.syncAndRender(now * 0.001);

  uiSyncTick++;
  if (uiSyncTick >= 6) {
    uiSyncTick = 0;
    ui.sync();
  }
}

requestAnimationFrame(animate);
