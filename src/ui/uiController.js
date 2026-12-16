import { ROLE_COLORS, rgbToCss, fmtStat } from '../game/config.js';
import {
  BRANCH_SPECS, ERA_DOSSIERS, TIMELINE_ANOMALIES, DOODLE_NOTEBOOK_EVENTS,
  REACTION_COMBOS, AUGMENT_POOL, getTimelineAges,
} from '../game/data.js';
import { Tower } from '../game/entities.js';

const MODE_CARDS = [
  {
    id: 'CLASSIC',
    name: 'CLASSIC',
    color: '#00d9f5',
    feats: ['Manual Tower Setup', 'Build Anywhere', 'Branching Era Tree', 'Dynamic Targeting'],
  },
  {
    id: 'CHRONO_FLUX',
    name: 'CHRONO_FLUX',
    color: '#f5c33b',
    feats: ['Random Materialize [D]', 'Perimeter Spawn Only', 'Equal-Level Merges (Lv.7)', '25% Prismatic Wildcard'],
  },
  {
    id: 'MARATHON',
    name: 'MARATHON',
    color: '#ff4da6',
    feats: ['7 Full Eras per Run', 'Random Timeline Anomalies', 'Splitters, Phasers & Regen', 'Boss Interrupt Mechanics'],
  },
  {
    id: 'DOODLE',
    name: 'DOODLE',
    color: '#e6e8ec',
    feats: ['Pure Tower Defense', '100% Sketchbook Ink Art', 'Stationery Arsenal', 'Classroom Desk Hazards'],
  },
  {
    id: 'VILLAGE',
    name: 'VILLAGE',
    color: '#58d64c',
    feats: ['Protect Center House', '360-Degree Raid Spawns', '3D Voxel Plains Art', 'Radial Village Defense'],
  },
];

export class UIController {
  constructor(engine, sceneMgr) {
    this.engine = engine;
    this.sceneMgr = sceneMgr;
    this.mobileDrawerOpen = false;
    this._lastTowerListKey = '';
    this._lastModalSig = '';

    this.el = {
      topHud: document.getElementById('top-hud'),
      commandDock: document.getElementById('command-dock'),
      mobileDock: document.getElementById('mobile-dock'),
      targetingBanner: document.getElementById('targeting-banner'),
      targetingText: document.getElementById('targeting-text'),
      whiteFlash: document.getElementById('white-flash'),

      hudEra: document.getElementById('hud-era'),
      hudWave: document.getElementById('hud-wave'),
      hudHp: document.getElementById('hud-hp'),
      hudCredits: document.getElementById('hud-credits'),
      hudScore: document.getElementById('hud-score'),
      hudAnomaly: document.getElementById('hud-anomaly-banner'),

      btnSpeed: document.getElementById('btn-speed'),
      btnAuto: document.getElementById('btn-auto'),
      btnCam: document.getElementById('btn-cam'),
      btnCamReset: document.getElementById('btn-cam-reset'),
      btnIndex: document.getElementById('btn-index'),
      btnPause: document.getElementById('btn-pause'),
      btnCloseDock: document.getElementById('btn-close-dock'),
      btnCancelTarget: document.getElementById('btn-cancel-target'),

      dockModeBadge: document.getElementById('dock-mode-badge'),
      waveStatusText: document.getElementById('wave-status-text'),
      greedBadge: document.getElementById('greed-badge'),
      waveProgressFill: document.getElementById('wave-progress-fill'),
      fluxPanel: document.getElementById('flux-panel'),
      btnFluxSummon: document.getElementById('btn-flux-summon'),
      fluxCostLabel: document.getElementById('flux-cost-label'),
      towerGrid: document.getElementById('tower-grid'),

      inspectorSection: document.getElementById('inspector-section'),
      inspName: document.getElementById('insp-name'),
      inspRole: document.getElementById('insp-role'),
      inspLvl: document.getElementById('insp-lvl'),
      inspStats: document.getElementById('insp-stats'),
      inspHeatWrap: document.getElementById('insp-heat-wrap'),
      inspHeatVal: document.getElementById('insp-heat-val'),
      inspHeatFill: document.getElementById('insp-heat-fill'),
      btnInspUpgrade: document.getElementById('btn-insp-upgrade'),
      btnInspTarget: document.getElementById('btn-insp-target'),
      btnInspFuse: document.getElementById('btn-insp-fuse'),
      btnInspSell: document.getElementById('btn-insp-sell'),

      augmentsStrip: document.getElementById('augments-strip'),
      btnNextWave: document.getElementById('btn-next-wave'),
      btnAbility: document.getElementById('btn-ability'),
      lblAbilityName: document.getElementById('lbl-ability-name'),
      lblAbilitySub: document.getElementById('lbl-ability-sub'),
      btnOverdrive: document.getElementById('btn-overdrive'),
      lblOverdriveSub: document.getElementById('lbl-overdrive-sub'),
      btnRewind: document.getElementById('btn-rewind'),
      lblRewindSub: document.getElementById('lbl-rewind-sub'),

      mBtnBuild: document.getElementById('m-btn-build'),
      mBtnWave: document.getElementById('m-btn-wave'),
      mBtnAbility: document.getElementById('m-btn-ability'),
      mBtnOverdrive: document.getElementById('m-btn-overdrive'),
      mBtnRewind: document.getElementById('m-btn-rewind'),

      menuOverlay: document.getElementById('menu-overlay'),
      modeOverlay: document.getElementById('mode-overlay'),
      modeGrid: document.getElementById('mode-grid'),
      branchOverlay: document.getElementById('branch-overlay'),
      branchGrid: document.getElementById('branch-grid'),
      augmentOverlay: document.getElementById('augment-overlay'),
      augmentGrid: document.getElementById('augment-grid'),
      indexOverlay: document.getElementById('index-overlay'),
      indexTabs: document.getElementById('index-tabs'),
      indexBranches: document.getElementById('index-branches'),
      indexEras: document.getElementById('index-eras'),
      indexContent: document.getElementById('index-content'),
      settingsOverlay: document.getElementById('settings-overlay'),
      pauseOverlay: document.getElementById('pause-overlay'),
      gameoverOverlay: document.getElementById('gameover-overlay'),
      gameoverStats: document.getElementById('gameover-stats'),
      cinematicOverlay: document.getElementById('cinematic-overlay'),
      cinematicKicker: document.getElementById('cinematic-kicker'),
      cinematicTitle: document.getElementById('cinematic-title'),
      cinematicSub: document.getElementById('cinematic-sub'),
      btnSkipIntro: document.getElementById('btn-skip-intro'),
    };

    this._renderModeCards();
    this._bindEvents();
    this.sync();
  }

  _isMobile() {
    return window.innerWidth <= 900;
  }

  _setMobileDrawer(open) {
    this.mobileDrawerOpen = open;
    this.el.commandDock.classList.toggle('mobile-open', open);
    this.el.mBtnBuild.textContent = open ? 'CLOSE' : (this.engine.gameMode === 'CHRONO_FLUX' ? 'FLUX' : 'BUILD');
  }

  _renderModeCards() {
    this.el.modeGrid.innerHTML = '';
    for (const m of MODE_CARDS) {
      const card = document.createElement('div');
      card.className = 'mode-card';
      card.innerHTML = `
        <div>
          <h3 style="color:${m.color}">${m.name}</h3>
          <ul>${m.feats.map(f => `<li>${f}</li>`).join('')}</ul>
        </div>
        <button class="btn-primary" style="background:${m.color};border-color:${m.color};color:#07101b">SELECT</button>
      `;
      card.addEventListener('click', () => {
        this.engine.startMode(m.id);
        this.sceneMgr.resetCamera();
        this.sync();
      });
      this.el.modeGrid.appendChild(card);
    }
  }

  _bindEvents() {
    // Menu
    document.getElementById('btn-menu-play').addEventListener('click', () => {
      this.engine.soundMgr.unlock();
      this.engine.gameState = 'MODE_SELECT';
      this.engine.soundMgr.play('build');
      this.sync();
    });
    document.getElementById('btn-menu-index').addEventListener('click', () => this.openIndex('MENU'));
    document.getElementById('btn-menu-settings').addEventListener('click', () => this.openSettings('MENU'));
    document.getElementById('btn-mode-back').addEventListener('click', () => {
      this.engine.gameState = 'MENU';
      this.sync();
    });

    // Intro Skip
    this.el.btnSkipIntro.addEventListener('click', () => this.engine.skipIntro());

    // Top HUD
    this.el.btnSpeed.addEventListener('click', () => {
      this.engine.speedMult = this.engine.speedMult === 3 ? 1 : this.engine.speedMult + 1;
      this.sync();
    });
    this.el.btnAuto.addEventListener('click', () => {
      this.engine.autoSkip = !this.engine.autoSkip;
      this.sync();
    });
    this.el.btnCam.addEventListener('click', () => {
      const top = this.sceneMgr.toggleTopDown();
      this.el.btnCam.textContent = top ? 'TOP' : '2.5D';
    });
    this.el.btnCamReset.addEventListener('click', () => this.sceneMgr.resetCamera());
    this.el.btnIndex.addEventListener('click', () => this.openIndex('PLAYING'));
    this.el.btnPause.addEventListener('click', () => {
      this.engine.gameState = 'PAUSED';
      this.engine.soundMgr.play('build');
      this.sync();
    });
    this.el.btnCloseDock.addEventListener('click', () => this._setMobileDrawer(false));
    this.el.btnCancelTarget.addEventListener('click', () => {
      this.engine.abilityTargeting = false;
      this.engine.fusionMode = false;
      this.engine.fusionSource = null;
      this.sync();
    });

    // Flux Summon
    this.el.btnFluxSummon.addEventListener('click', () => {
      this.engine.materializeFluxNode();
      if (this._isMobile()) this._setMobileDrawer(false);
    });

    // Inspector
    this.el.btnInspUpgrade.addEventListener('click', () => this.engine.upgradeTower(this.engine.selectedTower));
    this.el.btnInspTarget.addEventListener('click', () => {
      if (!this.engine.selectedTower) return;
      this.engine.selectedTower.cycleTargetMode();
      this.engine.soundMgr.play('build');
      this.sync();
    });
    this.el.btnInspFuse.addEventListener('click', () => {
      this.engine.startFusion(this.engine.selectedTower);
      if (this._isMobile()) this._setMobileDrawer(false);
    });
    this.el.btnInspSell.addEventListener('click', () => this.engine.sellTower(this.engine.selectedTower));

    // Tactical Actions
    const triggerAbilityMode = () => {
      const age = this.engine.currentAge;
      if (this.engine.abilityCooldown > 0 || this.engine.credits < age.ability_cost) {
        this.engine.soundMgr.play('hit');
        return;
      }
      this.engine.abilityTargeting = !this.engine.abilityTargeting;
      this.engine.selectedBuildKey = null;
      if (this._isMobile() && this.engine.abilityTargeting) this._setMobileDrawer(false);
      this.sync();
    };

    this.el.btnNextWave.addEventListener('click', () => this.engine.startNextWave());
    this.el.btnAbility.addEventListener('click', triggerAbilityMode);
    this.el.btnOverdrive.addEventListener('click', () => this.engine.triggerOverdrive());
    this.el.btnRewind.addEventListener('click', () => this.engine.triggerChronoRewind());

    // Mobile Bottom Dock
    this.el.mBtnBuild.addEventListener('click', () => this._setMobileDrawer(!this.mobileDrawerOpen));
    this.el.mBtnWave.addEventListener('click', () => this.engine.startNextWave());
    this.el.mBtnAbility.addEventListener('click', triggerAbilityMode);
    this.el.mBtnOverdrive.addEventListener('click', () => this.engine.triggerOverdrive());
    this.el.mBtnRewind.addEventListener('click', () => this.engine.triggerChronoRewind());

    // Settings
    const bindToggle = (id, key, onChange) => {
      const el = document.getElementById(id);
      el.addEventListener('change', () => {
        this.engine[key] = el.checked;
        if (onChange) onChange(el.checked);
      });
    };
    bindToggle('set-bloom', 'settingBloom');
    bindToggle('set-sound', 'settingSound', (v) => { this.engine.soundMgr.muted = !v; });
    bindToggle('set-particles', 'settingParticles', (v) => { this.sceneMgr.ambientPoints.visible = v && this.engine.gameMode !== 'DOODLE' && this.engine.gameMode !== 'VILLAGE'; });
    bindToggle('set-autowave', 'settingAutoWave', (v) => { this.engine.autoSkip = v; });
    document.getElementById('btn-settings-close').addEventListener('click', () => {
      this.engine.gameState = this.engine.settingsReturnState || 'MENU';
      this.sync();
    });

    // Pause
    document.getElementById('btn-pause-resume').addEventListener('click', () => {
      this.engine.gameState = 'PLAYING';
      this.sync();
    });
    document.getElementById('btn-pause-index').addEventListener('click', () => this.openIndex('PAUSED'));
    document.getElementById('btn-pause-settings').addEventListener('click', () => this.openSettings('PAUSED'));
    document.getElementById('btn-pause-restart').addEventListener('click', () => {
      this.engine.resetGame(0);
      this.engine.gameState = 'PLAYING';
      this.sync();
    });
    document.getElementById('btn-pause-menu').addEventListener('click', () => {
      this.engine.gameState = 'MENU';
      this.sync();
    });

    // Game Over
    document.getElementById('btn-go-retry').addEventListener('click', () => {
      this.engine.resetGame(0);
      this.engine.gameState = 'PLAYING';
      this.sync();
    });
    document.getElementById('btn-go-menu').addEventListener('click', () => {
      this.engine.gameState = 'MENU';
      this.sync();
    });

    // Index Close
    document.getElementById('btn-index-close').addEventListener('click', () => {
      this.engine.gameState = this.engine.indexReturnState || 'PLAYING';
      this.sync();
    });
  }

  openSettings(returnState) {
    this.engine.settingsReturnState = returnState;
    this.engine.gameState = 'SETTINGS';
    document.getElementById('set-bloom').checked = this.engine.settingBloom;
    document.getElementById('set-sound').checked = this.engine.settingSound;
    document.getElementById('set-particles').checked = this.engine.settingParticles;
    document.getElementById('set-autowave').checked = this.engine.settingAutoWave;
    this.sync();
  }

  openIndex(returnState) {
    this.engine.indexReturnState = returnState;
    this.engine.gameState = 'INDEX';
    this.engine.indexTab = 'ERAS';
    this.engine.indexEra = (this.engine.gameMode === 'DOODLE' || this.engine.gameMode === 'VILLAGE') ? 0 : this.engine.ageIndex;
    this.engine.indexBranchView = this.engine.gameMode === 'DOODLE'
      ? 'DOODLE'
      : this.engine.gameMode === 'VILLAGE'
        ? 'VILLAGE'
        : (this.engine.timelineBranch || 'TECH');
    this._renderIndex();
    this.sync();
  }

  _renderIndex() {
    const tabs = ['ERAS', 'TOWERS', 'ENEMIES', 'ANOMALIES', 'COMBOS'];
    const branches = ['TECH', 'MYSTIC', 'DOODLE', 'VILLAGE'];
    const ages = getTimelineAges(this.engine.indexBranchView);
    this.engine.indexEra = Math.max(0, Math.min(this.engine.indexEra, ages.length - 1));

    this.el.indexTabs.innerHTML = '';
    for (const t of tabs) {
      const b = document.createElement('button');
      b.className = `pill-btn ${this.engine.indexTab === t ? 'active' : ''}`;
      b.textContent = t;
      b.onclick = () => { this.engine.indexTab = t; this._renderIndex(); };
      this.el.indexTabs.appendChild(b);
    }

    this.el.indexBranches.innerHTML = '';
    for (const br of branches) {
      const b = document.createElement('button');
      b.className = `pill-btn ${this.engine.indexBranchView === br ? 'active' : ''}`;
      b.textContent = br;
      b.onclick = () => { this.engine.indexBranchView = br; this.engine.indexEra = 0; this._renderIndex(); };
      this.el.indexBranches.appendChild(b);
    }

    const showEraPills = ['ERAS', 'TOWERS', 'ENEMIES'].includes(this.engine.indexTab);
    this.el.indexEras.classList.toggle('hidden', !showEraPills);
    if (showEraPills) {
      this.el.indexEras.innerHTML = '';
      ages.forEach((ag, idx) => {
        const b = document.createElement('button');
        b.className = `pill-btn ${this.engine.indexEra === idx ? 'active' : ''}`;
        b.textContent = ag.name;
        b.onclick = () => { this.engine.indexEra = idx; this._renderIndex(); };
        this.el.indexEras.appendChild(b);
      });
    }

    const content = this.el.indexContent;
    content.innerHTML = '';
    const curAge = ages[this.engine.indexEra];

    if (this.engine.indexTab === 'ERAS') {
      const dos = ERA_DOSSIERS[curAge.name] || { lore: 'Tactical defensive sector.', doctrine: 'Adaptive defense.', boss_brief: 'High-threat apex hostiles.' };
      content.innerHTML = `
        <div class="index-item" style="grid-column: 1 / -1">
          <h4>${curAge.name}</h4>
          <p>${dos.lore}</p>
          <div class="index-kv">DOCTRINE: ${dos.doctrine}</div>
          <div class="index-kv" style="color:var(--accent-danger)">BOSS BRIEF: ${dos.boss_brief}</div>
          <div class="index-kv">ABILITY: ${curAge.ability_name} (${curAge.ability_cost} CR) — ${curAge.ability_desc}</div>
        </div>
      `;
    } else if (this.engine.indexTab === 'TOWERS') {
      for (const [, sp] of Object.entries(curAge.towers)) {
        const div = document.createElement('div');
        div.className = 'index-item';
        div.innerHTML = `
          <h4>${sp.name} <span class="role-pill">[${sp.role}]</span></h4>
          <div class="index-kv">${sp.cost} CR · DMG ${sp.damage} · RNG ${sp.range} · CD ${sp.cooldown} · LIM ${sp.limit || 6}</div>
          <p>${sp.desc || ''}</p>
        `;
        content.appendChild(div);
      }
    } else if (this.engine.indexTab === 'ENEMIES') {
      for (const [, sp] of Object.entries(curAge.enemies)) {
        const div = document.createElement('div');
        div.className = 'index-item';
        div.innerHTML = `
          <h4>${sp.name} ${sp.boss_type ? '<span class="danger-text">[BOSS]</span>' : ''}</h4>
          <div class="index-kv">HP ${sp.hp} · SPD ${sp.speed} · REW ${sp.reward} CR${sp.armor ? ` · ARM ${Math.round(sp.armor * 100)}%` : ''}${sp.shield ? ` · SHD ${sp.shield}` : ''}</div>
          <p>${sp.desc || 'Hostile timeline unit.'}</p>
        `;
        content.appendChild(div);
      }
    } else if (this.engine.indexTab === 'ANOMALIES') {
      const list = this.engine.indexBranchView === 'DOODLE' ? DOODLE_NOTEBOOK_EVENTS : TIMELINE_ANOMALIES;
      for (const a of list) {
        const div = document.createElement('div');
        div.className = 'index-item';
        div.innerHTML = `
          <h4 style="color:${rgbToCss(a.color)}">${a.name}</h4>
          <div class="index-kv">${a.tag}</div>
          <p>${a.effects.join(' ')}</p>
          <p><strong>Tactics:</strong> ${a.tactics}</p>
        `;
        content.appendChild(div);
      }
    } else if (this.engine.indexTab === 'COMBOS') {
      for (const c of REACTION_COMBOS) {
        const div = document.createElement('div');
        div.className = 'index-item';
        div.innerHTML = `
          <h4 style="color:${rgbToCss(c.color)}">${c.name}</h4>
          <div class="index-kv">${c.tag}</div>
          <p><strong>Trigger:</strong> ${c.trigger}</p>
          <p>${c.effects.join(' ')}</p>
          <div class="index-kv">${c.towers}</div>
        `;
        content.appendChild(div);
      }
    }
  }

  _renderTowerCards() {
    const age = this.engine.currentAge;
    const isFlux = this.engine.gameMode === 'CHRONO_FLUX';
    this.el.fluxPanel.classList.toggle('hidden', !isFlux);
    this.el.towerGrid.classList.toggle('hidden', isFlux);

    if (isFlux) {
      this.el.fluxCostLabel.textContent = `${this.engine.fluxSummonCost} CR`;
      return;
    }

    const keys = Object.keys(age.towers);
    const sig = `${this.engine.gameMode}:${this.engine.ageIndex}:${this.engine.timelineBranch}:${keys.join(',')}`;
    if (sig !== this._lastTowerListKey) {
      this._lastTowerListKey = sig;
      this.el.towerGrid.innerHTML = '';
      keys.forEach((k, idx) => {
        const sp = age.towers[k];
        const btn = document.createElement('button');
        btn.className = 'tower-card';
        btn.dataset.key = k;
        btn.title = sp.desc || sp.name;
        const barCol = this.engine.gameMode === 'DOODLE' ? '#191c24' : rgbToCss(ROLE_COLORS[sp.role] || sp.color);
        btn.innerHTML = `
          <div class="tower-card-bar" style="background:${barCol}"></div>
          <div class="tower-card-head">
            <span class="tower-card-name">${idx < 9 ? `[${idx + 1}] ` : ''}${sp.name}</span>
            <span class="tower-card-cost">${sp.cost}</span>
          </div>
          <div class="tower-card-meta">
            <span>${sp.role}</span>
            <span class="t-count mono">0/${sp.limit || 6}</span>
          </div>
        `;
        btn.addEventListener('click', () => {
          this.engine.selectedBuildKey = this.engine.selectedBuildKey === k ? null : k;
          this.engine.selectedTower = null;
          this.engine.abilityTargeting = false;
          this.engine.fusionMode = false;
          if (this._isMobile() && this.engine.selectedBuildKey) {
            this._setMobileDrawer(false);
          }
          this.sync();
        });
        this.el.towerGrid.appendChild(btn);
      });
    }

    // Update live counts & affordability
    for (const btn of this.el.towerGrid.children) {
      const k = btn.dataset.key;
      const sp = age.towers[k];
      if (!sp) continue;
      const cnt = this.engine.getTowerCount(k);
      const lim = sp.limit || 6;
      const canAfford = this.engine.credits >= sp.cost && cnt < lim;
      btn.querySelector('.t-count').textContent = `${cnt}/${lim}`;
      btn.classList.toggle('selected', this.engine.selectedBuildKey === k);
      btn.classList.toggle('disabled', !canAfford);
    }
  }

  _renderModals() {
    const e = this.engine;
    const isPlayingHud = e.gameState === 'PLAYING' || e.gameState === 'PAUSED';
    this.el.topHud.classList.toggle('hidden', !isPlayingHud);
    this.el.commandDock.classList.toggle('hidden', !isPlayingHud);
    this.el.mobileDock.classList.toggle('hidden', !isPlayingHud);

    this.el.menuOverlay.classList.toggle('hidden', e.gameState !== 'MENU');
    this.el.modeOverlay.classList.toggle('hidden', e.gameState !== 'MODE_SELECT');
    this.el.settingsOverlay.classList.toggle('hidden', e.gameState !== 'SETTINGS');
    this.el.indexOverlay.classList.toggle('hidden', e.gameState !== 'INDEX');
    this.el.pauseOverlay.classList.toggle('hidden', e.gameState !== 'PAUSED');
    this.el.gameoverOverlay.classList.toggle('hidden', !e.gameOver);
    this.el.branchOverlay.classList.toggle('hidden', !e.branchSelecting);
    this.el.augmentOverlay.classList.toggle('hidden', !e.draftingAugments);

    const showCinematic = e.gameState === 'INTRO' || e.eraTransitioning;
    this.el.cinematicOverlay.classList.toggle('hidden', !showCinematic);
    if (showCinematic) {
      this.el.cinematicKicker.textContent = e.eraTransitioning ? 'TIMELINE SHIFT COMPLETE' : 'TIMELINE INITIALIZATION';
      this.el.cinematicTitle.textContent = e.currentAge.name;
      this.el.cinematicSub.textContent = ERA_DOSSIERS[e.currentAge.name]?.doctrine || 'Deploying defensive perimeter...';
      this.el.btnSkipIntro.classList.toggle('hidden', e.eraTransitioning);
    }

    // Render Branch Select cards once when opened
    const modalSig = `${e.branchSelecting}:${e.draftingAugments}:${e.gameOver}:${e.draftChoices.map(d => d.id).join(',')}`;
    if (modalSig !== this._lastModalSig) {
      this._lastModalSig = modalSig;

      if (e.branchSelecting) {
        this.el.branchGrid.innerHTML = '';
        for (const key of ['TECH', 'MYSTIC']) {
          const sp = BRANCH_SPECS[key];
          const card = document.createElement('div');
          card.className = 'choice-card';
          card.innerHTML = `
            <h3 style="color:${rgbToCss(sp.color)}">${sp.title}</h3>
            <p>${sp.sub}</p>
            <div class="index-kv">${sp.eras.join(' → ')}</div>
            <p>${sp.highlights.join('<br/>')}</p>
            <button class="btn-primary" style="background:${rgbToCss(sp.color)};border-color:${rgbToCss(sp.color)}">COMMIT TO ${key}</button>
          `;
          card.onclick = () => e.chooseTimelineBranch(key);
          this.el.branchGrid.appendChild(card);
        }
      }

      if (e.draftingAugments) {
        this.el.augmentGrid.innerHTML = '';
        e.draftChoices.forEach((aug, idx) => {
          const card = document.createElement('div');
          card.className = 'choice-card';
          card.innerHTML = `
            <div class="kicker">OPTION [${idx + 1}]</div>
            <h3 style="color:${rgbToCss(aug.icon)}">${aug.name}</h3>
            <p>${aug.desc}</p>
            <button class="btn-primary">INSTALL AUGMENT</button>
          `;
          card.onclick = () => e.selectAugment(aug);
          this.el.augmentGrid.appendChild(card);
        });
      }

      if (e.gameOver) {
        this.el.gameoverStats.innerHTML = `
          <div>MODE: <b>${e.gameMode}</b></div>
          <div>ERA: <b>${e.currentAge.name}</b></div>
          <div>WAVES: <b>${e.wave}</b></div>
          <div>SCORE: <b>${fmtStat(e.score)}</b></div>
          <div>ELIMINATED: <b>${e.enemiesKilled}</b></div>
          <div>LOOPS: <b>${e.loopCount}</b></div>
        `;
      }
    }
  }

  sync() {
    const e = this.engine;

    // Theme class
    const theme = e.gameMode === 'DOODLE' ? 'theme-doodle' : (e.gameMode === 'VILLAGE' ? 'theme-village' : 'theme-chrono');
    if (document.body.className !== theme) document.body.className = theme;

    // White flash
    this.el.whiteFlash.style.opacity = e.whiteFlash > 0 ? Math.min(0.65, e.whiteFlash / 24) : 0;

    this._renderModals();
    if (e.gameState !== 'PLAYING' && e.gameState !== 'PAUSED') return;

    // Top Telemetry
    const age = e.currentAge;
    this.el.hudEra.textContent = age.name;
    this.el.hudWave.textContent = e.loopCount > 0 ? `${e.wave} (L${e.loopCount})` : `${e.wave}`;
    this.el.hudHp.textContent = `${e.coreHp}/${e.maxCoreHp}`;
    this.el.hudCredits.textContent = fmtStat(e.credits);
    this.el.hudScore.textContent = fmtStat(e.score);
    this.el.dockModeBadge.textContent = e.gameMode;

    // Anomaly banner
    if (e.activeAnomaly) {
      const pool = e.gameMode === 'DOODLE' ? DOODLE_NOTEBOOK_EVENTS : TIMELINE_ANOMALIES;
      const found = pool.find(x => x.id === e.activeAnomaly);
      this.el.hudAnomaly.textContent = found ? found.name : e.activeAnomaly;
      this.el.hudAnomaly.classList.remove('hidden');
    } else {
      this.el.hudAnomaly.classList.add('hidden');
    }

    // Speed & Auto buttons
    this.el.btnSpeed.textContent = `${e.speedMult}x`;
    this.el.btnSpeed.classList.toggle('active', e.speedMult > 1);
    this.el.btnAuto.classList.toggle('active', e.autoSkip);

    // Targeting hint banner
    const showHint = e.abilityTargeting || e.fusionMode;
    this.el.targetingBanner.classList.toggle('hidden', !showHint);
    if (e.abilityTargeting) this.el.targetingText.textContent = `TAP BATTLEFIELD TO DEPLOY ${age.ability_name}`;
    else if (e.fusionMode) this.el.targetingText.textContent = 'TAP 2ND TOWER TO FUSE CORES';

    // Wave progress
    const rem = e.waveQueue.length + e.enemies.length;
    this.el.waveStatusText.textContent = e.waveActive ? `HOSTILES REMAINING: ${rem}` : 'STANDBY — READY FOR WAVE';
    this.el.waveProgressFill.style.width = e.waveActive ? `${Math.min(100, Math.max(6, (rem / Math.max(1, 10 + e.wave * 3)) * 100))}%` : '0%';
    this.el.greedBadge.classList.toggle('hidden', e.greedStacks <= 0);
    if (e.greedStacks > 0) this.el.greedBadge.textContent = `GREED x${e.greedStacks} (+${e.greedStacks * 30}%)`;

    // Tower cards
    this._renderTowerCards();

    // Inspector
    const t = e.selectedTower;
    this.el.inspectorSection.classList.toggle('hidden', !t);
    if (t) {
      this.el.inspName.textContent = t.tier > 1 ? t.hybridName : t.name;
      this.el.inspRole.textContent = t.tier > 1 ? t.hybridRole : (t.spec.role || 'Standard');
      this.el.inspLvl.textContent = `LV.${t.level}${t.tier > 1 ? ` · T${t.tier}` : ''}`;
      this.el.inspStats.innerHTML = `
        <div>DMG <b>${t.damage > 0 ? t.damage.toFixed(1) : '—'}</b></div>
        <div>RNG <b>${Math.round(t.range)}</b></div>
        <div>CD <b>${t.maxCooldown < 900 ? t.maxCooldown : '—'}</b></div>
        <div>DEALT <b>${fmtStat(t.totalDamageDealt)}</b></div>
        <div>EARN <b>${fmtStat(t.totalCreditsEarned)}</b></div>
        <div>SELL <b>${t.getSellValue()}</b></div>
      `;

      const showHeat = t.tier > 1;
      this.el.inspHeatWrap.classList.toggle('hidden', !showHeat);
      if (showHeat) {
        this.el.inspHeatVal.textContent = t.overheated ? 'OVERHEATED!' : `${Math.round(t.heat)}%`;
        this.el.inspHeatFill.style.width = `${Math.min(100, t.heat)}%`;
      }

      if (e.gameMode === 'CHRONO_FLUX') {
        this.el.btnInspUpgrade.textContent = 'MERGE EQUAL LV';
        this.el.btnInspUpgrade.disabled = true;
      } else if (t.level >= Tower.MAX_LEVEL) {
        this.el.btnInspUpgrade.textContent = 'MAX LEVEL';
        this.el.btnInspUpgrade.disabled = true;
      } else {
        const uCost = t.getUpgradeCost();
        this.el.btnInspUpgrade.textContent = `UPGRADE (${uCost} CR)`;
        this.el.btnInspUpgrade.disabled = e.credits < uCost;
      }
      this.el.btnInspTarget.textContent = `TARGET: ${t.targetMode}`;
      this.el.btnInspSell.textContent = `SELL (+${t.getSellValue()})`;

      const canFuse = e.ageIndex === e.activeAges.length - 1 && e.gameMode !== 'DOODLE' && e.gameMode !== 'VILLAGE' && t.tier < 3;
      this.el.btnInspFuse.classList.toggle('hidden', !canFuse);
      if (canFuse) this.el.btnInspFuse.textContent = `FUSE (${t.getMergeCost()} CR)`;
    }

    // Active Augments
    const augKeys = Object.keys(e.activeAugments);
    this.el.augmentsStrip.classList.toggle('hidden', augKeys.length === 0);
    if (augKeys.length > 0) {
      this.el.augmentsStrip.innerHTML = augKeys.map(id => {
        const a = AUGMENT_POOL.find(x => x.id === id);
        return `<span class="aug-chip">${a ? a.name.split(' ')[0] : id} x${e.activeAugments[id]}</span>`;
      }).join('');
    }

    // Ability Buttons
    this.el.btnNextWave.textContent = e.waveActive ? `EARLY WAVE (+30% GREED)` : `LAUNCH WAVE ${e.wave + 1} [SPACE]`;
    this.el.mBtnWave.textContent = e.waveActive ? 'GREED+' : `W${e.wave + 1}`;

    this.el.lblAbilityName.textContent = age.ability_name.split(' ').slice(0, 2).join(' ');
    const abReady = e.abilityCooldown <= 0 && e.credits >= age.ability_cost;
    this.el.lblAbilitySub.textContent = e.abilityCooldown > 0 ? `${Math.ceil(e.abilityCooldown / 60)}s` : `${age.ability_cost} CR [F]`;
    this.el.btnAbility.classList.toggle('disabled', !abReady);
    this.el.btnAbility.classList.toggle('active-target', e.abilityTargeting);
    this.el.mBtnAbility.style.opacity = abReady ? '1' : '0.45';

    const odReady = e.overdriveTimer <= 0 && e.credits >= 80;
    this.el.lblOverdriveSub.textContent = e.overdriveTimer > 0 ? `${Math.ceil(e.overdriveTimer / 60)}s ON` : '80 CR [R]';
    this.el.btnOverdrive.classList.toggle('disabled', !odReady);
    this.el.mBtnOverdrive.style.opacity = odReady ? '1' : '0.45';

    const rwReady = e.rewindCooldown <= 0 && e.enemies.length > 0;
    this.el.lblRewindSub.textContent = e.rewindCooldown > 0 ? `${Math.ceil(e.rewindCooldown / 60)}s` : 'READY [E]';
    this.el.btnRewind.classList.toggle('disabled', !rwReady);
    this.el.mBtnRewind.style.opacity = rwReady ? '1' : '0.45';
  }
}
