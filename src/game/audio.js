// Procedural Web Audio API synthesizer porting all 50+ SOUND_DEFS from effects.py

export const SOUND_DEFS = {
  rock_throw: [180, 50, 0.14, 'noise'],
  tar_bubble: [90, 220, 0.12, 'sine'],
  sling_whistle: [750, 320, 0.08, 'saw'],
  shaman_chant: [310, 620, 0.20, 'sine'],
  spear_throw: [540, 210, 0.09, 'saw'],
  fire_whoosh: [360, 110, 0.22, 'noise'],
  bone_crack: [190, 45, 0.16, 'square'],
  catapult_creak: [240, 70, 0.22, 'square'],
  arcane_spark: [600, 1400, 0.15, 'sine'],
  bow_twang: [520, 180, 0.08, 'saw'],
  ballista_thud: [340, 90, 0.16, 'square'],
  oil_splash: [140, 80, 0.20, 'noise'],
  guard_shout: [290, 480, 0.18, 'sine'],
  potion_shatter: [820, 1250, 0.14, 'saw'],
  bell_chime: [650, 640, 0.35, 'sine'],
  cannon_boom: [110, 35, 0.30, 'square'],
  steam_hiss: [850, 400, 0.18, 'noise'],
  gatling_cycle: [420, 120, 0.06, 'square'],
  tesla_zap: [1400, 420, 0.16, 'saw'],
  flak_burst: [260, 80, 0.14, 'noise'],
  mortar_thump: [135, 45, 0.25, 'square'],
  furnace_roar: [310, 85, 0.30, 'noise'],
  dynamite_fuse: [900, 350, 0.16, 'noise'],
  rocket_launch: [160, 450, 0.25, 'noise'],
  radar_ping: [950, 1900, 0.14, 'sine'],
  sniper_crack: [1800, 75, 0.16, 'square'],
  howitzer_blast: [130, 40, 0.35, 'square'],
  laser_aa_hum: [1100, 350, 0.09, 'saw'],
  flame_hiss: [620, 220, 0.22, 'noise'],
  minigun_spool: [540, 200, 0.06, 'saw'],
  chopper_whir: [220, 310, 0.18, 'square'],
  pulse_gatling_sfx: [920, 260, 0.06, 'saw'],
  railgun_zap: [2200, 110, 0.20, 'saw'],
  plasma_mortar_sfx: [320, 45, 0.22, 'noise'],
  emp_wave_sfx: [560, 1300, 0.25, 'sine'],
  emp: [560, 1300, 0.25, 'sine'],
  tachyon_hum: [450, 680, 0.10, 'sine'],
  hive_buzz: [720, 850, 0.12, 'saw'],
  cryo_freeze: [1200, 450, 0.15, 'sine'],
  relay_chime: [800, 1600, 0.22, 'sine'],
  singularity_void: [85, 25, 0.50, 'saw'],
  hit: [220, 70, 0.04, 'noise'],
  build: [420, 920, 0.14, 'sine'],
  nuke: [200, 35, 0.40, 'noise'],
  warp: [300, 950, 0.20, 'sine'],
  fusion: [350, 1300, 0.35, 'square'],
  overheat: [180, 80, 0.30, 'saw'],
  construct: [150, 850, 0.22, 'saw'],
  earthquake: [95, 30, 0.45, 'noise'],
  startup: [140, 1200, 0.38, 'saw'],
  solar_ray: [700, 1800, 0.12, 'saw'],
  plasma_burst: [480, 140, 0.15, 'saw'],
};

export class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noiseBuffer = null;
    this.lastPlayed = new Map();
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this._createNoiseBuffer();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _createNoiseBuffer() {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
  }

  play(name) {
    if (this.muted || !SOUND_DEFS[name]) return;
    if (!this.ctx) this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return;

    // Rate-limit identical rapid SFX so high-cadence towers sound crisp, not clipped
    const now = performance.now();
    const prev = this.lastPlayed.get(name) || 0;
    if (now - prev < 35) return;
    this.lastPlayed.set(name, now);

    const [startF, endF, dur, wave] = SOUND_DEFS[name];
    const t0 = this.ctx.currentTime;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.14, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    gain.connect(this.ctx.destination);

    if (wave === 'noise' && this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(Math.max(40, startF * 2), t0);
      filter.frequency.exponentialRampToValueAtTime(Math.max(30, endF * 2), t0 + dur);
      filter.Q.value = 1.2;
      src.connect(filter);
      filter.connect(gain);
      src.start(t0);
      src.stop(t0 + dur);
    } else {
      const osc = this.ctx.createOscillator();
      osc.type = wave === 'saw' ? 'sawtooth' : wave;
      osc.frequency.setValueAtTime(Math.max(20, startF), t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endF), t0 + dur);
      osc.connect(gain);
      osc.start(t0);
      osc.stop(t0 + dur);
    }
  }
}
