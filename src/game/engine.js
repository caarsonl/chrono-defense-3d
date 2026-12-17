import {
  GRID_SIZE, GRID_COLS, GRID_ROWS, PLAY_WIDTH, PLAY_HEIGHT,
  GOLD, CYAN, NEON_GREEN, NEON_YELLOW, NEON_ORANGE, DANGER_RED, PURPLE, DOODLE_INK,
  DIFFICULTY_CONFIGS,
} from './config.js';
import {
  AUGMENT_POOL, CATALYST_SPEC, TIMELINE_ANOMALIES, DOODLE_NOTEBOOK_EVENTS,
  COMMON_AGES, TECH_AGES, MYSTIC_AGES, DOODLE_CONFIG, VILLAGE_CONFIG, getTimelineAges,
} from './data.js';
import { Tower, Enemy, ShockRing, Particle, FloatingText } from './entities.js';

const STORAGE_SETTINGS_KEY = 'chrono_defense_settings_v1';
const STORAGE_HIGHSCORES_KEY = 'chrono_defense_highscores_v1';
const STORAGE_SAVEDRUN_KEY = 'chrono_defense_savedrun_v1';

const ALL_TOWER_SPECS = (() => {
  const map = new Map();
  map.set('prismatic_catalyst', CATALYST_SPEC);
  const sources = [...COMMON_AGES, ...TECH_AGES, ...MYSTIC_AGES, DOODLE_CONFIG, VILLAGE_CONFIG];
  for (const age of sources) {
    if (age && age.towers) {
      for (const [k, spec] of Object.entries(age.towers)) {
        map.set(k, spec);
      }
    }
  }
  return map;
})();

export class ChronoDefenseEngine {
  constructor(soundMgr) {
    this.soundMgr = soundMgr;
    this.gameState = 'MENU';
    this.settingsReturnState = 'MENU';
    this.indexReturnState = 'MENU';
    this.gameMode = 'CLASSIC';
    this.difficulty = 'STANDARD';
    this.indexTab = 'ERAS';
    this.indexEra = 0;
    this.indexBranchView = 'TECH';
    this.indexSelectedKey = null;

    this.settingBloom = true;
    this.settingSound = true;
    this.settingParticles = true;
    this.settingAutoWave = false;
    this.settingVolume = 0.7;
    this.settingHaptics = true;

    this.multiBuild = false;
    this.pendingBuildCell = null;
    this._selectedBuildKey = null;

    this.highScores = {};
    this.pathCellsCache = new Map();
    this.onEnvironmentChange = null;
    this.onStateChange = null;
    this.onHaptic = null;

    this.loadSettings();
    this._loadHighScores();

    this.activeAges = getTimelineAges('TECH');
    this.resetGame(0);
  }

  get selectedBuildKey() {
    return this._selectedBuildKey;
  }

  set selectedBuildKey(val) {
    const next = val || null;
    if (this._selectedBuildKey !== next) {
      this._selectedBuildKey = next;
      this.pendingBuildCell = null;
    }
  }

  _storageGet(key) {
    try {
      if (typeof localStorage === 'undefined') return null;
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  _storageSet(key, value) {
    try {
      if (typeof localStorage === 'undefined') return false;
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  _storageRemove(key) {
    try {
      if (typeof localStorage === 'undefined') return false;
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  _haptic(pattern) {
    if (this.settingHaptics && typeof this.onHaptic === 'function') {
      try {
        this.onHaptic(pattern);
      } catch {}
    }
  }

  _sanitizeCredits() {
    if (!Number.isFinite(this.credits) || Number.isNaN(this.credits)) {
      this.credits = 0;
    }
    this.credits = Math.max(0, Math.floor(this.credits));
  }

  _getDifficultyConfig() {
    return DIFFICULTY_CONFIGS[this.difficulty] || DIFFICULTY_CONFIGS.STANDARD;
  }

  setDifficulty(diff) {
    if (DIFFICULTY_CONFIGS[diff]) {
      this.difficulty = diff;
      this._notifyState();
    }
  }

  loadSettings() {
    const raw = this._storageGet(STORAGE_SETTINGS_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          if (typeof parsed.settingBloom === 'boolean') this.settingBloom = parsed.settingBloom;
          if (typeof parsed.settingSound === 'boolean') this.settingSound = parsed.settingSound;
          if (typeof parsed.settingParticles === 'boolean') this.settingParticles = parsed.settingParticles;
          if (typeof parsed.settingAutoWave === 'boolean') this.settingAutoWave = parsed.settingAutoWave;
          if (typeof parsed.settingHaptics === 'boolean') this.settingHaptics = parsed.settingHaptics;
          if (typeof parsed.settingVolume === 'number' && Number.isFinite(parsed.settingVolume)) {
            this.settingVolume = Math.max(0, Math.min(1, parsed.settingVolume));
          }
        }
      } catch {}
    }
    if (this.soundMgr) {
      this.soundMgr.muted = !this.settingSound;
      if (typeof this.soundMgr.setVolume === 'function') {
        this.soundMgr.setVolume(this.settingVolume);
      }
    }
  }

  saveSettings() {
    const vol = Number(this.settingVolume);
    this.settingVolume = Number.isFinite(vol) ? Math.max(0, Math.min(1, vol)) : 0.7;
    if (this.soundMgr) {
      this.soundMgr.muted = !this.settingSound;
      if (typeof this.soundMgr.setVolume === 'function') {
        this.soundMgr.setVolume(this.settingVolume);
      }
    }
    this._storageSet(STORAGE_SETTINGS_KEY, JSON.stringify({
      settingBloom: Boolean(this.settingBloom),
      settingSound: Boolean(this.settingSound),
      settingParticles: Boolean(this.settingParticles),
      settingAutoWave: Boolean(this.settingAutoWave),
      settingVolume: this.settingVolume,
      settingHaptics: Boolean(this.settingHaptics),
    }));
  }

  _loadHighScores() {
    const raw = this._storageGet(STORAGE_HIGHSCORES_KEY);
    if (!raw) {
      this.highScores = {};
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const clean = {};
        for (const [k, v] of Object.entries(parsed)) {
          const n = Number(v);
          if (Number.isFinite(n) && n >= 0) clean[k] = Math.floor(n);
        }
        this.highScores = clean;
      }
    } catch {
      this.highScores = {};
    }
  }

  _recordHighScore() {
    const mode = this.gameMode || 'CLASSIC';
    const cur = Math.max(0, Math.floor(Number(this.score) || 0));
    const prev = this.highScores[mode] || 0;
    if (cur > prev) {
      this.highScores[mode] = cur;
      this._storageSet(STORAGE_HIGHSCORES_KEY, JSON.stringify(this.highScores));
    }
  }

  getHighScore(mode) {
    const m = mode || this.gameMode || 'CLASSIC';
    return Math.max(0, Math.floor(Number(this.highScores[m]) || 0));
  }

  hasSavedRun() {
    const raw = this._storageGet(STORAGE_SAVEDRUN_KEY);
    if (!raw) return false;
    try {
      const data = JSON.parse(raw);
      return Boolean(data && typeof data === 'object' && data.gameMode && Number.isFinite(data.wave));
    } catch {
      return false;
    }
  }

  clearSavedRun() {
    this._storageRemove(STORAGE_SAVEDRUN_KEY);
    this._notifyState();
  }

  saveRun() {
    if (this.gameOver || this.gameState === 'MENU') return false;
    try {
      let draftIds = (this.draftChoices || []).map(a => a.id);
      let isDrafting = Boolean(this.draftingAugments);
      if (this.eraTransitioning) {
        isDrafting = true;
        if (draftIds.length === 0) {
          let avail = AUGMENT_POOL.filter(a => !(a.id in this.activeAugments));
          if (avail.length === 0) avail = [...AUGMENT_POOL];
          draftIds = [...avail].sort(() => Math.random() - 0.5).slice(0, Math.min(3, avail.length)).map(a => a.id);
        }
      }
      const payload = {
        version: 1,
        timestamp: Date.now(),
        gameMode: this.gameMode,
        difficulty: this.difficulty,
        timelineBranch: this.timelineBranch,
        branchSelecting: Boolean(this.branchSelecting),
        draftingAugments: isDrafting,
        draftChoices: draftIds,
        ageIndex: this.ageIndex || 0,
        coreHp: this.coreHp,
        maxCoreHp: this.maxCoreHp,
        credits: this.credits,
        score: this.score,
        wave: this.wave,
        loopCount: this.loopCount,
        enemiesKilled: this.enemiesKilled,
        autoSkip: Boolean(this.autoSkip),
        speedMult: this.speedMult,
        multiBuild: Boolean(this.multiBuild),
        activeAugments: { ...(this.activeAugments || {}) },
        activeAnomaly: this.activeAnomaly || null,
        fluxSummonCost: this.fluxSummonCost,
        abilityCooldown: this.abilityCooldown,
        overdriveTimer: this.overdriveTimer,
        rewindCooldown: this.rewindCooldown,
        towers: [...this.towers.values()].map(t => ({
          gx: t.gx,
          gy: t.gy,
          key: t.key,
          eraIndex: t.eraIndex,
          level: t.level,
          tier: t.tier,
          targetMode: t.targetMode,
          totalInvested: t.totalInvested,
          totalDamageDealt: t.totalDamageDealt,
          totalCreditsEarned: t.totalCreditsEarned,
          kills: t.kills || 0,
          traitKeys: Object.keys(t.traits || {}),
        })),
      };
      return this._storageSet(STORAGE_SAVEDRUN_KEY, JSON.stringify(payload));
    } catch {
      return false;
    }
  }

  loadSavedRun() {
    const raw = this._storageGet(STORAGE_SAVEDRUN_KEY);
    if (!raw) return false;
    try {
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object' || !data.gameMode) return false;

      this.gameMode = data.gameMode;
      this.difficulty = DIFFICULTY_CONFIGS[data.difficulty] ? data.difficulty : 'STANDARD';
      const ageIdx = Math.max(0, Math.floor(Number(data.ageIndex) || 0));

      this.resetGame(0);

      if (this.gameMode === 'VILLAGE') {
        this.activeAges = [VILLAGE_CONFIG];
        this.timelineBranch = null;
      } else if (this.gameMode === 'DOODLE') {
        this.activeAges = [DOODLE_CONFIG];
        this.timelineBranch = null;
      } else {
        this.timelineBranch = data.timelineBranch || null;
        this.activeAges = getTimelineAges(this.timelineBranch || 'TECH');
        const clampedAge = Math.min(this.activeAges.length - 1, ageIdx);
        this._loadAgeEnvironment(clampedAge);
      }

      this.coreHp = Math.max(1, Math.floor(Number(data.coreHp) || this.maxCoreHp));
      this.maxCoreHp = Math.max(this.coreHp, Math.floor(Number(data.maxCoreHp) || this.maxCoreHp));
      this.credits = Math.max(0, Math.floor(Number(data.credits) || 0));
      this._sanitizeCredits();
      this.score = Math.max(0, Math.floor(Number(data.score) || 0));
      this.wave = Math.max(0, Math.floor(Number(data.wave) || 0));
      this.loopCount = Math.max(0, Math.floor(Number(data.loopCount) || 0));
      this.enemiesKilled = Math.max(0, Math.floor(Number(data.enemiesKilled) || 0));
      this.autoSkip = Boolean(data.autoSkip);
      this.speedMult = Math.max(1, Math.min(4, Math.floor(Number(data.speedMult) || 1)));
      this.multiBuild = Boolean(data.multiBuild);
      this.activeAugments = data.activeAugments && typeof data.activeAugments === 'object' ? { ...data.activeAugments } : {};
      this.activeAnomaly = data.activeAnomaly || null;
      this.fluxSummonCost = Math.max(60, Math.floor(Number(data.fluxSummonCost) || 60));
      this.abilityCooldown = Math.max(0, Number(data.abilityCooldown) || 0);
      this.overdriveTimer = Math.max(0, Number(data.overdriveTimer) || 0);
      this.rewindCooldown = Math.max(0, Number(data.rewindCooldown) || 0);

      this.branchSelecting = Boolean(data.branchSelecting);
      this.draftingAugments = Boolean(data.draftingAugments);
      if (this.draftingAugments && Array.isArray(data.draftChoices)) {
        this.draftChoices = data.draftChoices
          .map(id => AUGMENT_POOL.find(a => a.id === id))
          .filter(Boolean);
        if (this.draftChoices.length === 0) this.triggerAugmentDraft();
      } else {
        this.draftChoices = [];
      }

      this.towers.clear();
      if (Array.isArray(data.towers)) {
        for (const td of data.towers) {
          const spec = this.currentAge.towers?.[td.key] || ALL_TOWER_SPECS.get(td.key);
          if (!spec) continue;
          const gx = Math.floor(Number(td.gx));
          const gy = Math.floor(Number(td.gy));
          const ck = this._cellKey(gx, gy);
          if (gx < 0 || gx >= GRID_COLS || gy < 0 || gy >= GRID_ROWS || this.pathCells.has(ck) || this.towers.has(ck)) {
            continue;
          }
          const t = new Tower(gx, gy, td.key, spec, td.eraIndex ?? this.ageIndex);
          t.level = Math.max(1, Math.floor(Number(td.level) || 1));
          t.targetMode = Tower.TARGET_MODES.includes(td.targetMode) ? td.targetMode : 'FIRST';
          t.totalInvested = Math.max(spec.cost, Math.floor(Number(td.totalInvested) || spec.cost));
          t.totalDamageDealt = Math.max(0, Number(td.totalDamageDealt) || 0);
          t.totalCreditsEarned = Math.max(0, Number(td.totalCreditsEarned) || 0);
          t.kills = Math.max(0, Math.floor(Number(td.kills) || 0));

          if (Array.isArray(td.traitKeys) && td.traitKeys.length > 1) {
            const rebuiltTraits = {};
            for (const tk of td.traitKeys.slice(0, 3)) {
              const tsp = this.currentAge.towers?.[tk] || ALL_TOWER_SPECS.get(tk);
              if (tsp) rebuiltTraits[tk] = { ...tsp };
            }
            if (Object.keys(rebuiltTraits).length > 1) {
              t.traits = rebuiltTraits;
              t._recomputeMergedStats();
            }
          }

          this.towers.set(ck, t);
        }
      }

      this.waveActive = false;
      this.eraTransitioning = false;
      this.gameOver = false;
      this.gameState = 'PLAYING';
      if (this.onEnvironmentChange) this.onEnvironmentChange();
      this._notifyState();
      return true;
    } catch {
      return false;
    }
  }

  _cellKey(gx, gy) {
    return `${gx},${gy}`;
  }

  get currentAge() {
    return this.activeAges[this.ageIndex] || this.activeAges[0];
  }

  getTowerAt(gx, gy) {
    return this.towers.get(this._cellKey(gx, gy)) || null;
  }

  getTowerCount(key) {
    let c = 0;
    for (const t of this.towers.values()) {
      if (t.key === key) c++;
    }
    return c;
  }

  _get360VillagePath() {
    const hx = 11 * GRID_SIZE + GRID_SIZE / 2;
    const hy = 9 * GRID_SIZE + GRID_SIZE / 2;
    const totalP = 2 * (PLAY_WIDTH + PLAY_HEIGHT);
    const r = Math.random() * totalP;
    let sx, sy;
    if (r < PLAY_WIDTH) { sx = r; sy = -15; }
    else if (r < PLAY_WIDTH + PLAY_HEIGHT) { sx = PLAY_WIDTH + 15; sy = r - PLAY_WIDTH; }
    else if (r < 2 * PLAY_WIDTH + PLAY_HEIGHT) { sx = r - (PLAY_WIDTH + PLAY_HEIGHT); sy = PLAY_HEIGHT + 15; }
    else { sx = -15; sy = r - (2 * PLAY_WIDTH + PLAY_HEIGHT); }
    return [[sx, sy], [hx, hy]];
  }

  _computePathCells(waypoints) {
    const key = JSON.stringify(waypoints);
    if (this.pathCellsCache.has(key)) return this.pathCellsCache.get(key);
    const ordered = [];
    const cells = new Set();
    for (let i = 0; i < waypoints.length - 1; i++) {
      const [x1, y1] = waypoints[i];
      const [x2, y2] = waypoints[i + 1];
      const dx = x2 >= x1 ? 1 : -1;
      const dy = y2 >= y1 ? 1 : -1;
      if (x1 !== x2) {
        for (let x = x1; x !== x2 + dx; x += dx) {
          const ck = this._cellKey(x, y1);
          if (!cells.has(ck)) { ordered.push([x, y1]); cells.add(ck); }
        }
      } else {
        for (let y = y1; y !== y2 + dy; y += dy) {
          const ck = this._cellKey(x1, y);
          if (!cells.has(ck)) { ordered.push([x1, y]); cells.add(ck); }
        }
      }
    }
    const res = { ordered, cells };
    this.pathCellsCache.set(key, res);
    return res;
  }

  _loadAgeEnvironment(ageIdx) {
    this.ageIndex = ageIdx;
    const age = this.activeAges[ageIdx];
    this.pathWaypoints = age.path;
    this.pixelPath = this.pathWaypoints.map(([gx, gy]) => [gx * GRID_SIZE + GRID_SIZE / 2, gy * GRID_SIZE + GRID_SIZE / 2]);
    const { ordered, cells } = this._computePathCells(this.pathWaypoints);
    this.orderedPathCells = ordered;
    this.pathCells = cells;
    if (this.onEnvironmentChange) this.onEnvironmentChange();
  }

  resetGame(ageIdx = 0) {
    const diffCfg = this._getDifficultyConfig();
    this.indexReturnState = 'PLAYING';
    this.timelineBranch = null;
    this.branchSelecting = false;
    this.gameOver = false;
    this.eraTransitioning = false;
    this.draftingAugments = false;
    this.activeAugments = {};
    this.draftChoices = [];
    this.coreHp = diffCfg.coreHp;
    this.maxCoreHp = diffCfg.coreHp;
    this.credits = this.gameMode === 'CHRONO_FLUX' ? diffCfg.startCredits + 100 : diffCfg.startCredits;
    this._sanitizeCredits();
    this.score = 0;
    this.wave = 0;
    this.loopCount = 0;
    this.enemiesKilled = 0;
    this.waveActive = false;
    this.autoSkip = Boolean(this.settingAutoWave);
    this.autoTimer = 0;
    this.speedMult = 1;
    this.abilityCooldown = 0;
    this.overdriveTimer = 0;
    this.fluxSummonCost = 60;
    this.waveQueue = [];
    this.spawnTimer = 0;
    this.frame = 0;
    this.introFrame = 0;
    this.introMaxFrames = 130;
    this.transitionFrame = 0;
    this.transitionMaxFrames = 140;
    this.prevAgeIdx = 0;
    this.activeAnomaly = null;
    this.enemies = [];
    this.towers = new Map();
    this.projectiles = [];
    this.particles = [];
    this.shocks = [];
    this.hazards = [];
    this.floats = [];
    this.lightningArcs = [];
    this._selectedBuildKey = null;
    this.pendingBuildCell = null;
    this.selectedTower = null;
    this.fusionSource = null;
    this.fusionMode = false;
    this.abilityTargeting = false;
    this.screenShake = 0;
    this.slowMoTimer = 0;
    this.whiteFlash = 0;
    this.greedStacks = 0;
    this.rewindCooldown = 0;

    if (this.gameMode === 'VILLAGE') {
      this.activeAges = [VILLAGE_CONFIG];
      this.timelineBranch = null;
      const hx = 11 * GRID_SIZE + GRID_SIZE / 2;
      const hy = 9 * GRID_SIZE + GRID_SIZE / 2;
      this.pathCells = new Set([
        '10,8', '11,8', '12,8',
        '10,9', '11,9', '12,9',
        '10,10', '11,10', '12,10',
      ]);
      this.orderedPathCells = [[11, 9]];
      this.pixelPath = [[0, hy], [hx, hy]];
      this.pathWaypoints = [[0, 9], [11, 9]];
      this.ageIndex = 0;
      if (this.onEnvironmentChange) this.onEnvironmentChange();
    } else {
      this.activeAges = this.gameMode === 'DOODLE' ? [DOODLE_CONFIG] : getTimelineAges('TECH');
      this._loadAgeEnvironment(this.gameMode === 'DOODLE' ? 0 : ageIdx);
    }
    this._notifyState();
  }

  _notifyState() {
    if (this.onStateChange) this.onStateChange();
  }

  cycleSpeed() {
    this.speedMult = this.speedMult >= 4 ? 1 : this.speedMult + 1;
    this._notifyState();
    return this.speedMult;
  }

  startMode(mode) {
    this.soundMgr.unlock();
    this.gameMode = mode;
    this.resetGame(0);
    this.gameState = 'INTRO';
    this.soundMgr.play('startup');
    this._notifyState();
  }

  skipIntro() {
    if (this.gameState === 'INTRO') {
      this.gameState = 'PLAYING';
      this.soundMgr.play('build');
      this._notifyState();
    }
  }

  triggerAugmentDraft() {
    let avail = AUGMENT_POOL.filter(a => !(a.id in this.activeAugments));
    if (avail.length === 0) avail = [...AUGMENT_POOL];
    const shuffled = [...avail].sort(() => Math.random() - 0.5);
    this.draftChoices = shuffled.slice(0, Math.min(3, shuffled.length));
    this.draftingAugments = true;
    this._notifyState();
  }

  selectAugment(augment) {
    this.activeAugments[augment.id] = (this.activeAugments[augment.id] || 0) + 1;
    if (augment.id === 'nanite_siphon') {
      this.maxCoreHp += 5;
      this.coreHp = Math.min(this.maxCoreHp, this.coreHp + 5);
    }
    this.draftingAugments = false;
    this.soundMgr.play('fusion');
    this.floats.push(new FloatingText(`AUGMENT: ${augment.name}!`, PLAY_WIDTH / 2, 180, augment.icon));
    this.saveRun();
    this._notifyState();
  }

  chooseTimelineBranch(branch) {
    this.timelineBranch = branch;
    this.branchSelecting = false;
    this.activeAges = getTimelineAges(branch);
    this.soundMgr.play('fusion');
    this.soundMgr.play('warp');
    this.advanceAge();
  }

  advanceAge() {
    if (this.gameMode === 'DOODLE' || this.gameMode === 'VILLAGE') return;
    this.prevAgeIdx = this.ageIndex;
    const nextAge = (this.ageIndex + 1) % this.activeAges.length;
    if (nextAge === 0) {
      this.loopCount += 1;
      this.timelineBranch = null;
      this.activeAges = getTimelineAges('TECH');
    }

    let refundSum = 180;
    for (const t of this.towers.values()) refundSum += t.getSellValue();
    this.towers.clear();
    this.credits += refundSum;
    this._sanitizeCredits();
    if (this.gameMode === 'CHRONO_FLUX') this.fluxSummonCost = 60;
    this._loadAgeEnvironment(nextAge);
    this.projectiles = [];
    this.hazards = [];
    this.lightningArcs = [];
    this.selectedTower = null;
    this._selectedBuildKey = null;
    this.pendingBuildCell = null;
    this.fusionSource = null;
    this.fusionMode = false;
    this.abilityTargeting = false;
    this.autoSkip = Boolean(this.autoSkip || this.settingAutoWave);
    this.waveActive = false;
    this.autoTimer = 0;
    this.greedStacks = 0;
    this.waveQueue = [];
    this.eraTransitioning = true;
    this.transitionFrame = 0;
    this.soundMgr.play('warp');
    this.soundMgr.play('earthquake');
    this.floats.push(new FloatingText(`ERA ADVANCED! +${refundSum} CR REFUNDED!`, PLAY_WIDTH / 2, PLAY_HEIGHT / 2 - 40, GOLD));
    this._recordHighScore();
    this._notifyState();
  }

  getNextWavePreview() {
    const waveNum = this.wave + 1;
    const age = this.currentAge;
    const enemies = [];
    let isBossWave = false;
    let bossName = null;
    let totalCount = 0;
    let eraAdvanceAfter = false;

    if (this.gameMode === 'VILLAGE') {
      const eDict = VILLAGE_CONFIG.enemies;
      totalCount = 10 + waveNum * 4;
      isBossWave = waveNum % 5 === 0;
      const regular = totalCount - (isBossWave ? 1 : 0);
      const pillagerCount = Math.round(regular * 0.25);
      const spiderCount = Math.round(regular * 0.30);
      const zombieCount = Math.max(0, regular - pillagerCount - spiderCount);
      if (zombieCount > 0) enemies.push({ name: eDict.zombie.name, count: zombieCount, isBoss: false, isFlying: false });
      if (spiderCount > 0) enemies.push({ name: eDict.spider.name, count: spiderCount, isBoss: false, isFlying: false });
      if (pillagerCount > 0) enemies.push({ name: eDict.pillager.name, count: pillagerCount, isBoss: false, isFlying: false });
      if (isBossWave) {
        const bKey = Math.floor(waveNum / 5) % 2 === 1 ? 'boss_ravager' : 'boss_evoker';
        bossName = eDict[bKey].name;
        enemies.push({ name: bossName, count: 1, isBoss: true, isFlying: Boolean(eDict[bKey].is_flying) });
      }
      return { waveNum, isBossWave, bossName, totalCount, enemies, eraAdvanceAfter: false };
    }

    if (this.gameMode === 'DOODLE') {
      const eDict = DOODLE_CONFIG.enemies;
      isBossWave = waveNum % 6 === 0;
      totalCount = 10 + waveNum * 3;
      const regular = totalCount - (isBossWave ? 1 : 0);
      const waveTheme = waveNum % 5;

      const addGroup = (key, cnt) => {
        if (cnt <= 0) return;
        const sp = eDict[key];
        enemies.push({ name: sp.name, count: cnt, isBoss: false, isFlying: Boolean(sp.is_flying) });
      };

      if (waveTheme === 1) {
        const flyers = Math.round(regular * 0.60);
        addGroup('flyer', flyers);
        addGroup('scout', regular - flyers);
      } else if (waveTheme === 2) {
        const swarmers = Math.round(regular * 0.70);
        addGroup('swarmer', swarmers);
        addGroup('sprinter', regular - swarmers);
      } else if (waveTheme === 3) {
        const heavies = Math.round(regular * 0.45);
        const warriors = Math.round((regular - heavies) * 0.70);
        addGroup('heavy', heavies);
        addGroup('warrior', warriors);
        addGroup('scout', Math.max(0, regular - heavies - warriors));
      } else if (waveTheme === 4) {
        const phantoms = Math.round(regular * 0.50);
        addGroup('phantom', phantoms);
        addGroup('sprinter', regular - phantoms);
      } else {
        const pool = ['scout', 'flyer', 'swarmer', 'warrior', 'heavy', 'phantom'];
        const each = Math.floor(regular / pool.length);
        let rem = regular - each * pool.length;
        for (const k of pool) {
          const c = each + (rem > 0 ? 1 : 0);
          if (rem > 0) rem--;
          addGroup(k, c);
        }
      }

      if (isBossWave) {
        const bossCycle = Math.floor(waveNum / 6) % 3;
        const bKey = bossCycle === 1 ? 'boss_goliath' : (bossCycle === 2 ? 'boss_wyrm' : 'boss_proctor');
        bossName = eDict[bKey].name;
        enemies.push({ name: bossName, count: 1, isBoss: true, isFlying: Boolean(eDict[bKey].is_flying) });
      }
      return { waveNum, isBossWave, bossName, totalCount, enemies, eraAdvanceAfter: false };
    }

    const eraInterval = this.gameMode === 'MARATHON' ? 8 : 5;
    totalCount = 8 + waveNum * 3;
    isBossWave = waveNum % eraInterval === 0;
    eraAdvanceAfter = isBossWave;
    const regular = totalCount - (isBossWave ? 1 : 0);
    const warriors = Math.round(regular * 0.35);
    const scouts = Math.max(0, regular - warriors);
    if (scouts > 0) enemies.push({ name: age.enemies.scout.name, count: scouts, isBoss: false, isFlying: Boolean(age.enemies.scout.is_flying) });
    if (warriors > 0) enemies.push({ name: age.enemies.warrior.name, count: warriors, isBoss: false, isFlying: Boolean(age.enemies.warrior.is_flying) });
    if (isBossWave) {
      bossName = age.enemies.boss.name;
      enemies.push({ name: bossName, count: 1, isBoss: true, isFlying: Boolean(age.enemies.boss.is_flying) });
    }
    return { waveNum, isBossWave, bossName, totalCount, enemies, eraAdvanceAfter };
  }

  startNextWave() {
    if (this.gameOver || this.draftingAugments || this.eraTransitioning || this.branchSelecting || this.gameState !== 'PLAYING') {
      return;
    }

    if (this.waveActive) {
      this.greedStacks = Math.min(4, this.greedStacks + 1);
      this.screenShake = 10;
      this.soundMgr.play('nuke');
      const bountyPct = this.greedStacks * 30;
      this.floats.push(new FloatingText(`TEMPORAL GREED x${this.greedStacks}! (+${bountyPct}%)`, PLAY_WIDTH / 2, 85, this.gameMode !== 'DOODLE' ? NEON_ORANGE : DOODLE_INK));
    } else {
      this.greedStacks = 0;
    }

    this.wave += 1;
    this.waveActive = true;

    if (this.gameMode === 'VILLAGE') {
      const eDict = VILLAGE_CONFIG.enemies;
      const count = 10 + this.wave * 4;
      const isBossWave = this.wave % 5 === 0;
      if (isBossWave) this.soundMgr.play('boss_alarm');
      for (let i = 0; i < count; i++) {
        if (isBossWave && i === count - 1) {
          const bKey = Math.floor(this.wave / 5) % 2 === 1 ? 'boss_ravager' : 'boss_evoker';
          this.waveQueue.push([{ ...eDict[bKey] }, null]);
        } else if (Math.random() < 0.25) {
          this.waveQueue.push([{ ...eDict.pillager }, null]);
        } else if (Math.random() < 0.40) {
          this.waveQueue.push([{ ...eDict.spider }, null]);
        } else {
          this.waveQueue.push([{ ...eDict.zombie }, null]);
        }
      }
      this._notifyState();
      return;
    }

    if (this.gameMode === 'DOODLE') {
      const eDict = DOODLE_CONFIG.enemies;
      if (this.wave > 1 && (this.wave % 3 === 0 || Math.random() < 0.25)) {
        const ev = DOODLE_NOTEBOOK_EVENTS[Math.floor(Math.random() * DOODLE_NOTEBOOK_EVENTS.length)];
        this.activeAnomaly = ev.id;
        this.floats.push(new FloatingText(ev.name, PLAY_WIDTH / 2, 70, ev.color));
        this.soundMgr.play('emp_wave_sfx');
      } else {
        this.activeAnomaly = null;
      }

      const isBossWave = this.wave % 6 === 0;
      if (isBossWave) this.soundMgr.play('boss_alarm');
      const baseCount = 10 + this.wave * 3;
      const waveTheme = this.wave % 5;
      for (let i = 0; i < baseCount; i++) {
        if (isBossWave && i === baseCount - 1) {
          const bossCycle = Math.floor(this.wave / 6) % 3;
          const bKey = bossCycle === 1 ? 'boss_goliath' : (bossCycle === 2 ? 'boss_wyrm' : 'boss_proctor');
          this.waveQueue.push([{ ...eDict[bKey] }, null]);
        } else if (waveTheme === 1) {
          const specK = Math.random() < 0.60 ? 'flyer' : 'scout';
          this.waveQueue.push([{ ...eDict[specK] }, null]);
        } else if (waveTheme === 2) {
          const specK = Math.random() < 0.70 ? 'swarmer' : 'sprinter';
          this.waveQueue.push([{ ...eDict[specK] }, specK === 'swarmer' ? 'SPLITTER' : null]);
        } else if (waveTheme === 3) {
          const specK = Math.random() < 0.45 ? 'heavy' : (Math.random() < 0.70 ? 'warrior' : 'scout');
          this.waveQueue.push([{ ...eDict[specK] }, null]);
        } else if (waveTheme === 4) {
          const specK = Math.random() < 0.50 ? 'phantom' : 'sprinter';
          this.waveQueue.push([{ ...eDict[specK] }, specK === 'phantom' ? 'PHASER' : null]);
        } else {
          const pool = ['scout', 'flyer', 'swarmer', 'warrior', 'heavy', 'phantom'];
          const choice = pool[Math.floor(Math.random() * pool.length)];
          const mut = choice === 'swarmer' ? 'SPLITTER' : (choice === 'phantom' ? 'PHASER' : null);
          this.waveQueue.push([{ ...eDict[choice] }, mut]);
        }
      }
      this._notifyState();
      return;
    }

    if (this.gameMode === 'MARATHON' && (this.wave % 2 === 1 || Math.random() < 0.4)) {
      const anom = TIMELINE_ANOMALIES[Math.floor(Math.random() * TIMELINE_ANOMALIES.length)];
      this.activeAnomaly = anom.id;
      this.floats.push(new FloatingText(anom.name, PLAY_WIDTH / 2, 70, anom.color));
      this.soundMgr.play('emp_wave_sfx');
    } else {
      this.activeAnomaly = null;
    }

    const age = this.currentAge;
    const count = 8 + this.wave * 3;
    const isBossWave = this.wave % (this.gameMode === 'MARATHON' ? 8 : 5) === 0;
    if (isBossWave) this.soundMgr.play('boss_alarm');
    const wMuts = ['SPLITTER', 'PHASER', 'VOLATILE', 'REGEN'];
    const sMuts = ['SPLITTER', 'PHASER', 'VOLATILE'];
    for (let i = 0; i < count; i++) {
      if (isBossWave && i === count - 1) {
        this.waveQueue.push([{ ...age.enemies.boss }, null]);
      } else if (Math.random() < 0.35) {
        const mut = (this.gameMode === 'MARATHON' && Math.random() < 0.25) ? wMuts[Math.floor(Math.random() * wMuts.length)] : null;
        this.waveQueue.push([{ ...age.enemies.warrior }, mut]);
      } else {
        const mut = (this.gameMode === 'MARATHON' && Math.random() < 0.15) ? sMuts[Math.floor(Math.random() * sMuts.length)] : null;
        this.waveQueue.push([{ ...age.enemies.scout }, mut]);
      }
    }
    this._notifyState();
  }

  triggerChronoRewind() {
    if (this.gameOver || this.gameState !== 'PLAYING' || this.eraTransitioning || this.branchSelecting || this.rewindCooldown > 0 || this.enemies.length === 0) {
      return;
    }
    this.rewindCooldown = 720;
    this.screenShake = 16;
    this.whiteFlash = 12;
    this.soundMgr.play('warp');
    this._haptic([20, 20, 40]);
    const col = this.gameMode !== 'DOODLE' ? CYAN : DOODLE_INK;
    this.shocks.push(new ShockRing(PLAY_WIDTH / 2, PLAY_HEIGHT / 2, 350, col, 8.0, 3));
    for (const e of this.enemies) {
      if (!e.dead && !e.reachedGoal) {
        if (e.path.length === 2) {
          e.x += (e.path[0][0] - e.x) * 0.60;
          e.y += (e.path[0][1] - e.y) * 0.60;
          const distGoal = Math.hypot(e.path[1][0] - e.x, e.path[1][1] - e.y);
          e.progressDist = Math.max(0.0, 1000.0 - distGoal);
        } else {
          e.pathIdx = Math.max(0, e.pathIdx - 2);
          e.x = e.path[e.pathIdx][0];
          e.y = e.path[e.pathIdx][1];
          e.progressDist = e.pathIdx * 1000.0;
        }
        e.applyChill(90, 0.75, this.activeAnomaly);
        this.shocks.push(new ShockRing(e.x, e.y, 45, col, 4.0, 2));
      }
    }
    this.floats.push(new FloatingText('CHRONO-REWIND // TIME SLIP!', PLAY_WIDTH / 2, 110, col));
    this._notifyState();
  }

  callAgeAbility(px, py) {
    if (px < 0 || px > PLAY_WIDTH || py < 0 || py > PLAY_HEIGHT) return false;
    const age = this.currentAge;
    const cost = age.ability_cost;
    if (this.gameOver || this.draftingAugments || this.eraTransitioning || this.branchSelecting || this.gameState !== 'PLAYING' || this.abilityCooldown > 0 || this.credits < cost) {
      return false;
    }
    this.credits -= cost;
    this._sanitizeCredits();
    const stacks = this.activeAugments.overdrive_battery || 0;
    this.abilityCooldown = Math.floor(400 * (stacks > 0 ? Math.pow(0.65, stacks) : 1.0));
    this.screenShake = 14;
    this.abilityTargeting = false;
    this.soundMgr.play('nuke');
    this._haptic([25, 30, 35]);

    if (this.gameMode === 'VILLAGE') {
      this.coreHp = Math.min(this.maxCoreHp, this.coreHp + 6);
      this.shocks.push(new ShockRing(px, py, 150, GOLD, 6.0, 4));
      for (const e of this.enemies) {
        if (!e.dead && Math.hypot(e.x - px, e.y - py) <= 140) {
          e.takeDamage(400, 'kinetic', [px, py], this.particles, this.activeAugments, this.floats, this.activeAnomaly, {
            enemies: this.enemies,
            shocks: this.shocks,
            soundMgr: this.soundMgr,
          });
          e.applyStun(45, this.floats);
        }
      }
      this.floats.push(new FloatingText('ANVIL REINFORCEMENTS! (+6 HP)', px, py - 25, GOLD));
    } else {
      const col = this.gameMode !== 'DOODLE' ? age.ui_accent : DOODLE_INK;
      this.shocks.push(new ShockRing(px, py, 120, col, 5.0, 3));
      for (const e of this.enemies) {
        if (!e.dead && Math.hypot(e.x - px, e.y - py) <= 110) {
          e.takeDamage(350, 'orbital', [px, py], this.particles, this.activeAugments, this.floats, this.activeAnomaly, {
            enemies: this.enemies,
            shocks: this.shocks,
            soundMgr: this.soundMgr,
          });
        }
      }
      this.floats.push(new FloatingText(`${age.ability_name}!`, px, py - 20, col));
    }
    this._notifyState();
    return true;
  }

  triggerOverdrive() {
    if (this.gameOver || this.draftingAugments || this.eraTransitioning || this.branchSelecting || this.gameState !== 'PLAYING' || this.overdriveTimer > 0 || this.credits < 80) {
      return;
    }
    this.credits -= 80;
    this._sanitizeCredits();
    this.overdriveTimer = 360;
    this.screenShake = 6;
    this.soundMgr.play('emp_wave_sfx');
    this._haptic([25, 30, 35]);
    this.floats.push(new FloatingText('OVERDRIVE ACTIVE!', PLAY_WIDTH / 2, 100, this.gameMode !== 'DOODLE' ? NEON_GREEN : DOODLE_INK));
    this._notifyState();
  }

  getRoadAdjacentCells() {
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
    const res = [];
    for (let gx = 0; gx < GRID_COLS; gx++) {
      for (let gy = 0; gy < GRID_ROWS; gy++) {
        const ck = this._cellKey(gx, gy);
        if (this.pathCells.has(ck) || this.towers.has(ck)) continue;
        if (dirs.some(([dx, dy]) => this.pathCells.has(this._cellKey(gx + dx, gy + dy)))) {
          res.push([gx, gy]);
        }
      }
    }
    return res;
  }

  materializeFluxNode() {
    if (this.gameState !== 'PLAYING' || this.gameOver || this.eraTransitioning || this.draftingAugments || this.branchSelecting) {
      return;
    }
    if (this.credits < this.fluxSummonCost) {
      this.floats.push(new FloatingText(`NEED ${this.fluxSummonCost} CREDITS!`, PLAY_WIDTH / 2, 200, DANGER_RED));
      this.soundMgr.play('hit');
      return;
    }
    const adj = this.getRoadAdjacentCells();
    if (adj.length === 0) {
      this.floats.push(new FloatingText('ROAD PERIMETER FULL!', PLAY_WIDTH / 2, PLAY_HEIGHT / 2, DANGER_RED));
      this.soundMgr.play('hit');
      return;
    }

    const eraT = this.currentAge.towers;
    const availableKeys = Object.keys(eraT).filter(k => this.getTowerCount(k) < (eraT[k].limit || 6));
    const catAvailable = this.getTowerCount('prismatic_catalyst') < (CATALYST_SPEC.limit || 4);
    if (availableKeys.length === 0 && !catAvailable) {
      this.floats.push(new FloatingText('ALL TOWER CAPS REACHED!', PLAY_WIDTH / 2, PLAY_HEIGHT / 2, DANGER_RED));
      this.soundMgr.play('hit');
      return;
    }

    this.credits -= this.fluxSummonCost;
    this._sanitizeCredits();
    this.fluxSummonCost = Math.min(150, this.fluxSummonCost + 8);
    const [gx, gy] = adj[Math.floor(Math.random() * adj.length)];

    let towerKey, towerSpec;
    if (catAvailable && (Math.random() < 0.25 || availableKeys.length === 0)) {
      towerKey = 'prismatic_catalyst';
      towerSpec = CATALYST_SPEC;
    } else {
      towerKey = availableKeys[Math.floor(Math.random() * availableKeys.length)];
      towerSpec = eraT[towerKey];
    }

    const newT = new Tower(gx, gy, towerKey, towerSpec, this.ageIndex);
    newT.level = 1;
    this.towers.set(this._cellKey(gx, gy), newT);
    this.soundMgr.play('construct');
    this._haptic(12);
    const col = this.gameMode !== 'DOODLE' ? GOLD : DOODLE_INK;
    this.shocks.push(new ShockRing(newT.x, newT.y, 45, col, 4.0, 2));
    this.floats.push(new FloatingText(`MATERIALIZE: ${newT.name}!`, newT.x, newT.y - 15, col));
    this._notifyState();
  }

  tryFluxMerge(t1, t2) {
    if (!t1 || !t2 || t1 === t2) return;
    if (this.towers.get(this._cellKey(t1.gx, t1.gy)) !== t1 || this.towers.get(this._cellKey(t2.gx, t2.gy)) !== t2) {
      return;
    }
    if (t1.level !== t2.level) {
      this.floats.push(new FloatingText('MUST MATCH LEVEL!', t2.x, t2.y - 15, DANGER_RED));
      this.selectedTower = t2;
      this._notifyState();
      return;
    }
    if (t1.level >= 7) {
      this.floats.push(new FloatingText('MAX LEVEL 7 REACHED!', t2.x, t2.y - 15, DANGER_RED));
      this.selectedTower = null;
      this._notifyState();
      return;
    }

    const eraT = this.currentAge.towers;
    const eraKeys = Object.keys(eraT);
    const isCat = t1.key === 'prismatic_catalyst' || t2.key === 'prismatic_catalyst';
    let rk, spec;
    if (t1.key === t2.key && !isCat) {
      rk = t1.key;
      spec = t1.spec;
    } else if (isCat) {
      if (t1.key !== 'prismatic_catalyst') { rk = t1.key; spec = t1.spec; }
      else if (t2.key !== 'prismatic_catalyst') { rk = t2.key; spec = t2.spec; }
      else { rk = eraKeys[Math.floor(Math.random() * eraKeys.length)]; spec = eraT[rk]; }
    } else {
      const pool = [t1.key, t2.key, eraKeys[Math.floor(Math.random() * eraKeys.length)]];
      rk = pool[Math.floor(Math.random() * pool.length)];
      spec = eraT[rk] || t2.spec;
    }

    const newT = new Tower(t2.gx, t2.gy, rk, spec, this.ageIndex);
    newT.level = t1.level + 1;
    newT.totalInvested = t1.totalInvested + t2.totalInvested;
    newT.totalDamageDealt = t1.totalDamageDealt + t2.totalDamageDealt;
    newT.totalCreditsEarned = t1.totalCreditsEarned + t2.totalCreditsEarned;
    newT.kills = (t1.kills || 0) + (t2.kills || 0);
    this.towers.set(this._cellKey(t2.gx, t2.gy), newT);
    this.towers.delete(this._cellKey(t1.gx, t1.gy));
    this.selectedTower = null;
    this.soundMgr.play('fusion');
    this._haptic([14, 24, 18]);
    const col = this.gameMode === 'DOODLE' ? DOODLE_INK : (newT.level >= 4 ? PURPLE : GOLD);
    this.shocks.push(new ShockRing(newT.x, newT.y, 60, col, 4.5, 3));
    this.floats.push(new FloatingText(`EVOLVED -> LV.${newT.level} ${newT.name}!`, newT.x, newT.y - 20, col));
    this._notifyState();
  }

  startFusion(tower) {
    if (!tower) return;
    if (this.ageIndex !== this.activeAges.length - 1 || this.gameMode === 'DOODLE' || this.gameMode === 'VILLAGE') {
      this.floats.push(new FloatingText('FUSION ONLY IN FINAL ERA!', tower.x, tower.y - 15, DANGER_RED));
      return;
    }
    const cost = tower.getMergeCost();
    if (this.credits < cost) {
      this.floats.push(new FloatingText(`NEED ${cost} CREDITS!`, tower.x, tower.y - 15, DANGER_RED));
      return;
    }
    if (tower.tier >= 3 || Object.keys(tower.traits).length >= 3) {
      this.floats.push(new FloatingText('MAX TRI-CORE FUSION!', tower.x, tower.y - 15, DANGER_RED));
      return;
    }
    this.fusionMode = true;
    this.fusionSource = tower;
    this.floats.push(new FloatingText('SELECT 2ND TOWER TO MERGE', tower.x, tower.y - 15, this.gameMode !== 'DOODLE' ? GOLD : DOODLE_INK));
    this._notifyState();
  }

  executeFusion(t1, t2) {
    if (!t1 || !t2 || t1 === t2 || this.towers.get(this._cellKey(t1.gx, t1.gy)) !== t1 || this.towers.get(this._cellKey(t2.gx, t2.gy)) !== t2) {
      this.fusionMode = false;
      this.fusionSource = null;
      this._notifyState();
      return;
    }
    const cost = t1.getMergeCost();
    const k1 = new Set(Object.keys(t1.traits));
    const k2 = new Set(Object.keys(t2.traits));
    const union = new Set([...k1, ...k2]);
    const diff = [...k2].filter(k => !k1.has(k));

    if (this.credits < cost || t2.tier >= 3 || k2.size >= 3 || union.size > 3 || diff.length === 0) {
      this.floats.push(new FloatingText('MERGE INVALID!', t1.x, t1.y - 15, DANGER_RED));
    } else {
      this.credits -= cost;
      this._sanitizeCredits();
      this.soundMgr.play('fusion');
      this._haptic([14, 24, 18]);
      t1.fuseWith(t2);
      this.towers.delete(this._cellKey(t2.gx, t2.gy));
      this.shocks.push(new ShockRing(t1.x, t1.y, 70, GOLD, 5.0, 3));
      this.floats.push(new FloatingText(`SYNTHESIS: ${t1.hybridName}!`, t1.x, t1.y - 20, this.gameMode !== 'DOODLE' ? GOLD : DOODLE_INK));
      this.selectedTower = t1;
    }
    this.fusionMode = false;
    this.fusionSource = null;
    this._notifyState();
  }

  tryBuildTower(gx, gy, opts = {}) {
    if (!this._selectedBuildKey) return false;
    const ck = this._cellKey(gx, gy);
    if (gx < 0 || gx >= GRID_COLS || gy < 0 || gy >= GRID_ROWS || this.pathCells.has(ck) || this.towers.has(ck)) {
      return false;
    }
    const buildKey = this._selectedBuildKey;
    const spec = this.currentAge.towers[buildKey];
    if (!spec) return false;
    const limit = spec.limit || 6;
    const currentCount = this.getTowerCount(buildKey);
    const cx = gx * GRID_SIZE + GRID_SIZE / 2;
    const cy = gy * GRID_SIZE + GRID_SIZE / 2;
    if (currentCount >= limit) {
      this.floats.push(new FloatingText(`LIMIT REACHED [${currentCount}/${limit}]!`, cx, cy - 15, DANGER_RED));
      this.soundMgr.play('hit');
      return false;
    }
    if (this.credits >= spec.cost) {
      this.credits -= spec.cost;
      this._sanitizeCredits();
      const t = new Tower(gx, gy, buildKey, spec, this.ageIndex);
      this.towers.set(ck, t);
      this.selectedTower = t;
      this.pendingBuildCell = null;
      this.soundMgr.play('build');
      this._haptic(12);
      this.shocks.push(new ShockRing(t.x, t.y, 32, this.gameMode !== 'DOODLE' ? CYAN : DOODLE_INK, 3.5, 2));
      this.floats.push(new FloatingText(`-${spec.cost} CR`, t.x, t.y, this.gameMode !== 'DOODLE' ? NEON_YELLOW : DOODLE_INK));

      const keepSelection = Boolean(opts.keepSelection || this.multiBuild || opts.shiftKey);
      if (!keepSelection || this.getTowerCount(buildKey) >= limit) {
        this._selectedBuildKey = null;
      }
      this._notifyState();
      return true;
    } else {
      this.floats.push(new FloatingText(`NEED ${spec.cost} CR!`, cx, cy - 15, DANGER_RED));
      this.soundMgr.play('hit');
      return false;
    }
  }

  confirmPendingBuild() {
    if (!this.pendingBuildCell || !this._selectedBuildKey) {
      this.pendingBuildCell = null;
      this._notifyState();
      return false;
    }
    const { gx, gy } = this.pendingBuildCell;
    const built = this.tryBuildTower(gx, gy, { keepSelection: this.multiBuild });
    this.pendingBuildCell = null;
    if (!built) this._notifyState();
    return built;
  }

  cancelPendingBuild() {
    this.pendingBuildCell = null;
    this._notifyState();
  }

  upgradeTower(tower) {
    if (!tower || this.towers.get(this._cellKey(tower.gx, tower.gy)) !== tower) return false;
    if (this.gameMode === 'CHRONO_FLUX') {
      this.floats.push(new FloatingText('MERGE EQUAL LEVELS IN FLUX!', tower.x, tower.y - 15, GOLD));
      return false;
    }
    if (tower.level >= Tower.MAX_LEVEL) {
      this.floats.push(new FloatingText(`MAX LEVEL ${Tower.MAX_LEVEL} REACHED!`, tower.x, tower.y - 15, DANGER_RED));
      this.soundMgr.play('hit');
      return false;
    }
    const cost = tower.getUpgradeCost();
    if (!Number.isFinite(cost) || cost < 0) return false;
    if (this.credits >= cost) {
      this.credits -= cost;
      this._sanitizeCredits();
      tower.upgrade();
      this.soundMgr.play('upgrade');
      this._haptic([14, 24, 18]);
      this.shocks.push(new ShockRing(tower.x, tower.y, 38, this.gameMode !== 'DOODLE' ? NEON_GREEN : DOODLE_INK, 4.0, 2));
      this.floats.push(new FloatingText(`LVL ${tower.level} UPGRADE!`, tower.x, tower.y, this.gameMode !== 'DOODLE' ? NEON_GREEN : DOODLE_INK));
      this._notifyState();
      return true;
    } else {
      this.floats.push(new FloatingText(`NEED ${cost} CR!`, tower.x, tower.y - 15, DANGER_RED));
      this.soundMgr.play('hit');
      return false;
    }
  }

  sellTower(tower) {
    if (!tower) return false;
    const ck = this._cellKey(tower.gx, tower.gy);
    if (this.towers.get(ck) !== tower) return false;
    const val = Math.max(0, Math.floor(tower.getSellValue() || 0));
    this.credits += val;
    this._sanitizeCredits();
    this.towers.delete(ck);
    if (this.selectedTower === tower) this.selectedTower = null;
    if (this.fusionSource === tower) this.fusionSource = null;
    this.fusionMode = false;
    this.pendingBuildCell = null;
    this.soundMgr.play('hit');
    this._notifyState();
    return true;
  }

  handleCellClick(gx, gy, px, py, opts = {}) {
    if (this.gameState !== 'PLAYING' || this.gameOver || this.eraTransitioning || this.draftingAugments || this.branchSelecting) {
      return;
    }
    if (this.abilityTargeting) {
      this.pendingBuildCell = null;
      this.callAgeAbility(px, py);
      return;
    }

    const clickedTower = this.getTowerAt(gx, gy);
    if (this.fusionMode && this.fusionSource) {
      this.pendingBuildCell = null;
      if (clickedTower && clickedTower !== this.fusionSource) {
        this.executeFusion(this.fusionSource, clickedTower);
      } else {
        this.fusionMode = false;
        this.fusionSource = null;
        this._notifyState();
      }
      return;
    }

    if (this.gameMode === 'CHRONO_FLUX') {
      this.pendingBuildCell = null;
      if (clickedTower) {
        if (this.selectedTower && this.selectedTower !== clickedTower) {
          this.tryFluxMerge(this.selectedTower, clickedTower);
        } else {
          this.selectedTower = this.selectedTower === clickedTower ? null : clickedTower;
          this._notifyState();
        }
      } else {
        this.selectedTower = null;
        this._notifyState();
      }
      return;
    }

    if (clickedTower) {
      this.selectedTower = clickedTower;
      this._selectedBuildKey = null;
      this.pendingBuildCell = null;
      this._notifyState();
      return;
    }

    if (this._selectedBuildKey) {
      const ck = this._cellKey(gx, gy);
      const inBounds = gx >= 0 && gx < GRID_COLS && gy >= 0 && gy < GRID_ROWS;
      const validEmpty = inBounds && !this.pathCells.has(ck) && !this.towers.has(ck);
      const isTouch = Boolean(opts && opts.isTouch);
      const shiftKey = Boolean(opts && opts.shiftKey);

      if (isTouch) {
        if (!validEmpty) {
          if (this.pendingBuildCell) {
            this.pendingBuildCell = null;
            this._notifyState();
          }
          return;
        }
        if (this.pendingBuildCell && this.pendingBuildCell.gx === gx && this.pendingBuildCell.gy === gy) {
          const built = this.tryBuildTower(gx, gy, { keepSelection: this.multiBuild || shiftKey });
          this.pendingBuildCell = null;
          if (!built) this._notifyState();
        } else {
          this.pendingBuildCell = {
            gx,
            gy,
            px: gx * GRID_SIZE + GRID_SIZE / 2,
            py: gy * GRID_SIZE + GRID_SIZE / 2,
          };
          this.selectedTower = null;
          this._notifyState();
        }
      } else {
        this.pendingBuildCell = null;
        this.tryBuildTower(gx, gy, { keepSelection: this.multiBuild || shiftKey, shiftKey });
      }
      return;
    }

    this.selectedTower = null;
    this.pendingBuildCell = null;
    this._notifyState();
  }

  _handleEnemyDeath(e) {
    if (e.killedBy) {
      e.killedBy.kills = (e.killedBy.kills || 0) + 1;
    }
    const diffCfg = this._getDifficultyConfig();
    const bounty = this.activeAugments.bounty_subroutine || 0;
    const greedMult = 1.0 + this.greedStacks * 0.30;
    const rew = Math.floor(e.reward * ((e.isBoss || e.isElite) && bounty > 0 ? 1.0 + 0.30 * bounty : 1.0) * greedMult);
    this.credits += rew;
    this._sanitizeCredits();
    this.score += Math.round(e.reward * 10 * diffCfg.scoreMult);
    this.enemiesKilled += 1;
    this.soundMgr.play('hit');
    const doodle = this.gameMode === 'DOODLE';
    this.floats.push(new FloatingText(`+${rew} CR`, e.x, e.y, doodle ? DOODLE_INK : NEON_GREEN));

    if (this.settingParticles && this.particles.length < 120) {
      const cnt = e.isBoss ? 18 : 6;
      for (let i = 0; i < cnt; i++) {
        this.particles.push(new Particle(e.x, e.y, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, doodle ? DOODLE_INK : e.color, 22, e.isBoss ? 4 : 3));
      }
    }

    if (e.isBoss) {
      this.screenShake = 22;
      this.slowMoTimer = 24;
      this.whiteFlash = 18;
      this.soundMgr.play('nuke');
      this._haptic([35, 30, 60]);
      this.shocks.push(new ShockRing(e.x, e.y, 280, doodle ? DOODLE_INK : GOLD, 6.0, 4));
      this.floats.push(new FloatingText(`APEX ANOMALY PURGED! +${rew} CR`, e.x, e.y - 20, doodle ? DOODLE_INK : GOLD));
    }

    if (e.mutation === 'SPLITTER' || e.name === 'Ink Splat') {
      const scale = (1.0 + (this.wave - 1) * 0.15) * Math.pow(1.12, this.ageIndex) * Math.pow(1.50, this.loopCount) * diffCfg.hpMult;
      const baseHp = Math.max(8, Math.floor((e.maxHp / Math.max(0.01, scale)) * 0.40));
      for (let i = 0; i < 2; i++) {
        const cE = new Enemy(
          e.path,
          {
            name: doodle ? 'Ink Droplet' : `Mini-${e.name.slice(0, 6)}`,
            hp: baseHp,
            speed: e.baseSpeed * 1.35,
            reward: Math.max(1, Math.floor(e.reward / 3)),
            color: e.color,
            size: Math.max(6, Math.floor(e.size * 0.65)),
          },
          this.wave,
          this.ageIndex,
          this.loopCount,
          null,
          true,
          diffCfg.hpMult,
        );
        cE.pathIdx = e.pathIdx;
        cE.x = e.x + (Math.random() - 0.5) * 12;
        cE.y = e.y + (Math.random() - 0.5) * 12;
        this.enemies.push(cE);
      }
    } else if (e.mutation === 'VOLATILE') {
      this.shocks.push(new ShockRing(e.x, e.y, 65, doodle ? DOODLE_INK : DANGER_RED, 4.0, 2));
      this.screenShake = Math.max(this.screenShake, 6);
      this.soundMgr.play('nuke');
      for (const nearby of this.enemies) {
        if (!nearby.dead && Math.hypot(nearby.x - e.x, nearby.y - e.y) <= 65) {
          nearby.takeDamage(60, 'splash', null, this.particles, this.activeAugments, this.floats, this.activeAnomaly);
        }
      }
    }
  }

  _processPendingShatters() {
    for (const e of this.enemies) {
      if (e._pendingShatter) {
        const sh = e._pendingShatter;
        e._pendingShatter = null;
        if (this.shocks.length < 16) {
          this.shocks.push(new ShockRing(sh.x, sh.y, 70, CYAN, 5.0, 2));
        }
        this.soundMgr.play('shatter');
        for (const other of this.enemies) {
          if (other !== e && !other.dead && Math.hypot(other.x - sh.x, other.y - sh.y) <= 70) {
            const wasDead = other.dead;
            const dealt = other.takeDamage(sh.dmg, 'splash', [other.x, other.y], this.settingParticles ? this.particles : null, this.activeAugments, this.floats, this.activeAnomaly, {
              sourceTower: sh.sourceTower,
            });
            if (sh.sourceTower && dealt) sh.sourceTower.totalDamageDealt += dealt;
            if (!wasDead && other.dead && sh.sourceTower && !other.killedBy) other.killedBy = sh.sourceTower;
          }
        }
      }
    }
  }

  step() {
    this.frame += 1;
    if (this.screenShake > 0) this.screenShake -= 1;
    if (this.slowMoTimer > 0) this.slowMoTimer -= 1;
    if (this.whiteFlash > 0) this.whiteFlash -= 1;

    const clampedSpeed = Math.max(1, Math.min(4, Number(this.speedMult) || 1));
    const effSpeedMult = this.slowMoTimer > 0 ? clampedSpeed * 0.35 : clampedSpeed;

    if (this.rewindCooldown > 0) {
      const cdRate = this.activeAnomaly === 'CHRONO_SURGE' ? 1.3 : 1.0;
      this.rewindCooldown = Math.max(0, this.rewindCooldown - effSpeedMult * cdRate);
    }

    if (this.gameState === 'INTRO') {
      this.introFrame += 1;
      if (this.introFrame === 30) this.soundMgr.play('construct');
      else if (this.introFrame === 95) {
        this.soundMgr.play('nuke');
        const [ex, ey] = this.pixelPath[this.pixelPath.length - 1];
        this.shocks.push(new ShockRing(ex, ey, 130, this.gameMode !== 'DOODLE' ? this.currentAge.ui_accent : DOODLE_INK, 6.0, 3));
      }
      for (let i = this.shocks.length - 1; i >= 0; i--) {
        this.shocks[i].update();
        if (this.shocks[i].dead) this.shocks.splice(i, 1);
      }
      if (this.introFrame >= this.introMaxFrames) {
        this.gameState = 'PLAYING';
        this.soundMgr.play('build');
        this._notifyState();
      }
      return;
    }

    if (this.gameState !== 'PLAYING' || this.gameOver || this.branchSelecting) return;

    if (this.eraTransitioning) {
      this.transitionFrame += 1;
      if (this.transitionFrame % 30 === 0) this.soundMgr.play('construct');
      if (this.transitionFrame >= this.transitionMaxFrames) {
        this.eraTransitioning = false;
        this.triggerAugmentDraft();
      }
      return;
    }

    if (this.draftingAugments) return;

    const cdRate = this.activeAnomaly === 'CHRONO_SURGE' ? 1.3 : 1.0;
    if (this.abilityCooldown > 0) this.abilityCooldown = Math.max(0, this.abilityCooldown - effSpeedMult * cdRate);
    if (this.overdriveTimer > 0) this.overdriveTimer = Math.max(0, this.overdriveTimer - effSpeedMult);

    // Aura Buffers
    const bufferKeys = ['quantum_relay', 'shaman_totem', 'cross_guard', 'war_horn', 'grimoire_sanctum', 'starlight_cathedral', 'village_bell'];
    const buffers = [];
    for (const t of this.towers.values()) {
      if (bufferKeys.some(k => k in t.traits)) buffers.push(t);
    }
    for (const t of this.towers.values()) {
      t.buffSpeed = 1.0;
      t.buffDamage = 1.0;
      t.buffRange = 1.0;
      for (const b of buffers) {
        if (b !== t && Math.hypot(t.x - b.x, t.y - b.y) <= b.range) {
          if ('shaman_totem' in b.traits || 'village_bell' in b.traits) t.buffSpeed = Math.max(t.buffSpeed, 1.30);
          if ('war_horn' in b.traits) { t.buffSpeed = Math.max(t.buffSpeed, 1.25); t.buffRange = Math.max(t.buffRange, 1.20); }
          if ('cross_guard' in b.traits) t.buffDamage = Math.max(t.buffDamage, 1.20);
          if ('grimoire_sanctum' in b.traits) { t.buffDamage = Math.max(t.buffDamage, 1.30); t.buffRange = Math.max(t.buffRange, 1.20); }
          if ('quantum_relay' in b.traits) { t.buffSpeed = Math.max(t.buffSpeed, 1.35); t.buffRange = Math.max(t.buffRange, 1.15); }
          if ('starlight_cathedral' in b.traits) t.buffSpeed = Math.max(t.buffSpeed, 1.40);
        }
      }
    }

    // Auto-skip next wave
    if (this.autoSkip && !this.waveActive) {
      this.autoTimer += 1;
      if (this.autoTimer >= 35) {
        this.autoTimer = 0;
        this.startNextWave();
      }
    } else {
      this.autoTimer = 0;
    }

    // Wave spawning & completion
    const diffCfg = this._getDifficultyConfig();
    if (this.waveActive) {
      if (this.waveQueue.length > 0) {
        this.spawnTimer -= effSpeedMult;
        if (this.spawnTimer <= 0) {
          const [spec, mut] = this.waveQueue.shift();
          const chosenP = this.gameMode === 'VILLAGE' ? this._get360VillagePath() : this.pixelPath;
          this.enemies.push(new Enemy(chosenP, spec, this.wave, this.ageIndex, this.loopCount, mut, false, diffCfg.hpMult));
          this.spawnTimer = this.gameMode === 'VILLAGE' ? 20 : 30;
        }
      } else if (this.enemies.length === 0) {
        this.waveActive = false;
        this.greedStacks = 0;
        this.credits += 50 + this.wave * 14;
        this._sanitizeCredits();
        this.soundMgr.play('build');
        if (this.activeAugments.nanite_siphon) {
          this.coreHp = Math.min(this.maxCoreHp, this.coreHp + this.activeAugments.nanite_siphon);
        }
        this._recordHighScore();
        if (this.gameMode !== 'DOODLE' && this.gameMode !== 'VILLAGE' && this.wave % (this.gameMode === 'MARATHON' ? 8 : 5) === 0) {
          if (this.ageIndex === 2 && this.timelineBranch === null) {
            this.branchSelecting = true;
            this.soundMgr.play('startup');
            this.saveRun();
          } else {
            this.advanceAge();
            this.saveRun();
          }
        } else {
          this.saveRun();
        }
        this._notifyState();
      }
    }

    // Update hazards, shocks, projectiles
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      this.hazards[i].update(
        this.enemies,
        effSpeedMult,
        this.activeAugments,
        this.floats,
        this.settingParticles ? this.particles : null,
        this.activeAnomaly,
        this.shocks,
        this.soundMgr,
      );
      if (this.hazards[i].life <= 0) this.hazards.splice(i, 1);
    }
    for (let i = this.shocks.length - 1; i >= 0; i--) {
      this.shocks[i].update(effSpeedMult);
      if (this.shocks[i].dead) this.shocks.splice(i, 1);
    }
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      this.projectiles[i].update(
        this.enemies,
        this.settingParticles ? this.particles : null,
        effSpeedMult,
        this.floats,
        this.lightningArcs,
        this.soundMgr,
        this.shocks,
      );
      if (this.projectiles[i].dead) this.projectiles.splice(i, 1);
    }
    this._processPendingShatters();

    // Update enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.update(effSpeedMult, this.towers, this.shocks, this.soundMgr, this.activeAnomaly, this.floats);
      if (e.apocalypseTriggered) {
        e.apocalypseTriggered = false;
        this.coreHp = Math.max(0, this.coreHp - 3);
        this.screenShake = 18;
        if (this.coreHp <= 0) {
          this.gameOver = true;
          this.soundMgr.play('nuke');
          this._recordHighScore();
          this.clearSavedRun();
          this._notifyState();
          return;
        }
      }
      if (e.reachedGoal) {
        this.coreHp = Math.max(0, this.coreHp - (e.isBoss ? 5 : 1));
        this.screenShake = 8;
        this.soundMgr.play('hit');
        this.enemies.splice(i, 1);
        if (this.coreHp <= 0) {
          this.gameOver = true;
          this.soundMgr.play('nuke');
          this._recordHighScore();
          this.clearSavedRun();
          this._notifyState();
          return;
        }
      } else if (e.dead) {
        this._handleEnemyDeath(e);
        this.enemies.splice(i, 1);
      }
    }

    // Update towers
    for (const t of this.towers.values()) {
      const earned = t.update(
        this.enemies,
        this.projectiles,
        this.settingParticles ? this.particles : null,
        this.hazards,
        this.shocks,
        this.soundMgr,
        this.activeAugments,
        this.overdriveTimer > 0,
        effSpeedMult,
        this.floats,
        this.activeAnomaly,
        this.waveActive,
        this.lightningArcs,
      );
      if (earned) {
        this.credits += earned;
        this._sanitizeCredits();
      }
    }
    this._processPendingShatters();

    // Update & prune lightning arcs
    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      this.lightningArcs[i].life -= effSpeedMult;
      if (this.lightningArcs[i].life <= 0) this.lightningArcs.splice(i, 1);
    }
    if (this.lightningArcs.length > 48) {
      this.lightningArcs.splice(0, this.lightningArcs.length - 48);
    }

    // Cap & update particles / floats
    if (this.particles.length > 110) this.particles.splice(0, this.particles.length - 85);
    if (this.shocks.length > 16) this.shocks.splice(0, this.shocks.length - 12);
    if (this.floats.length > 28) this.floats.splice(0, this.floats.length - 18);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update(effSpeedMult);
      if (this.particles[i].life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      this.floats[i].update(effSpeedMult);
      if (this.floats[i].life <= 0) this.floats.splice(i, 1);
    }
  }
}
