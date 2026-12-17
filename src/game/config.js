// Core geometry & palette constants (1:1 coordinate parity with original 22x18 grid)
export const GRID_SIZE = 40;
export const GRID_COLS = 22;
export const GRID_ROWS = 18;
export const PLAY_WIDTH = GRID_COLS * GRID_SIZE;   // 880
export const PLAY_HEIGHT = GRID_ROWS * GRID_SIZE; // 720

// 3D world mapping: 1 grid cell = 2.0 world units, centered at (0, 0, 0)
export const CELL_WORLD = 2.0;
export const WORLD_WIDTH = GRID_COLS * CELL_WORLD;   // 44
export const WORLD_HEIGHT = GRID_ROWS * CELL_WORLD; // 36

export function gameToWorld(gxPx, gyPx, y = 0) {
  const wx = (gxPx / GRID_SIZE - GRID_COLS / 2) * CELL_WORLD;
  const wz = (gyPx / GRID_SIZE - GRID_ROWS / 2) * CELL_WORLD;
  return { x: wx, y, z: wz };
}

export function gridToWorld(gx, gy, y = 0) {
  const wx = (gx + 0.5 - GRID_COLS / 2) * CELL_WORLD;
  const wz = (gy + 0.5 - GRID_ROWS / 2) * CELL_WORLD;
  return { x: wx, y, z: wz };
}

export function worldToGrid(wx, wz) {
  const gx = Math.floor(wx / CELL_WORLD + GRID_COLS / 2);
  const gy = Math.floor(wz / CELL_WORLD + GRID_ROWS / 2);
  return { gx, gy };
}

export function worldToGamePx(wx, wz) {
  const px = (wx / CELL_WORLD + GRID_COLS / 2) * GRID_SIZE;
  const py = (wz / CELL_WORLD + GRID_ROWS / 2) * GRID_SIZE;
  return { x: px, y: py };
}

export function rgbToHex(rgb) {
  if (typeof rgb === 'string') return rgb;
  const [r, g, b] = rgb;
  return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}

export function rgbToInt(rgb) {
  if (typeof rgb === 'number') return rgb;
  const [r, g, b] = rgb;
  return ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
}

export function rgbToCss(rgb, alpha = 1) {
  if (typeof rgb === 'string') return rgb;
  const [r, g, b] = rgb;
  return alpha < 1 ? `rgba(${r}, ${g}, ${b}, ${alpha})` : `rgb(${r}, ${g}, ${b})`;
}

export const WHITE = [245, 250, 255];
export const GOLD = [255, 210, 45];
export const CYAN = [0, 240, 255];
export const MAGENTA = [255, 0, 130];
export const NEON_GREEN = [0, 255, 140];
export const NEON_YELLOW = [255, 235, 20];
export const NEON_ORANGE = [255, 115, 0];
export const PURPLE = [175, 85, 255];
export const DANGER_RED = [255, 50, 75];
export const SHIELD_BLUE = [60, 175, 255];
export const TEXT_MUTED = [115, 140, 168];
export const DOODLE_INK = [25, 28, 36];
export const DOODLE_PAPER = [246, 244, 238];

export const DOODLE_KEYS = new Set([
  'coin_stamp', 'pencil_turret', 'ink_fountain', 'clip_gatling',
  'ruler_launcher', 'ruler_catapult', 'block_eraser', 'highlighter', 'drafting_compass',
]);

export const ROLE_COLORS = {
  Economy: GOLD,
  Kinetic: [210, 215, 225],
  Slow: CYAN,
  Rapid: NEON_YELLOW,
  Buffer: GOLD,
  Piercing: [240, 170, 80],
  Burn: NEON_ORANGE,
  Heavy: [195, 185, 175],
  Splash: [255, 140, 60],
  Arcane: PURPLE,
  Caustic: [140, 210, 60],
  Acid: NEON_GREEN,
  Sonic: [230, 220, 120],
  Ordnance: [220, 100, 50],
  Steam: [200, 225, 240],
  Gatling: [235, 190, 90],
  Shock: [120, 200, 255],
  Flak: [210, 120, 80],
  Artillery: [245, 85, 45],
  Slag: [255, 105, 30],
  Demolition: [255, 60, 40],
  Missile: [130, 220, 110],
  Jammer: [90, 160, 220],
  Sniper: [160, 235, 240],
  Energy: [0, 240, 200],
  Napalm: [255, 80, 20],
  Rotary: [190, 205, 220],
  Drones: [110, 255, 205],
  Railgun: PURPLE,
  Disrupt: NEON_GREEN,
  Melter: [255, 60, 185],
  Freeze: [120, 220, 255],
  Support: NEON_YELLOW,
  Vortex: GOLD,
  Wildcard: WHITE,
  Time: [180, 240, 255],
  Solar: [255, 190, 40],
};

export const DIFFICULTY_CONFIGS = {
  STANDARD: {
    label: 'STANDARD',
    hpMult: 1.0,
    startCredits: 450,
    coreHp: 20,
    scoreMult: 1.0,
    desc: 'Balanced timeline defense. Standard hostile vitality and 20 Core HP.',
  },
  VETERAN: {
    label: 'VETERAN',
    hpMult: 1.35,
    startCredits: 420,
    coreHp: 15,
    scoreMult: 1.35,
    desc: '+35% enemy HP, 15 Core HP, tighter starting budget. +35% Score.',
  },
  NIGHTMARE: {
    label: 'NIGHTMARE',
    hpMult: 1.75,
    startCredits: 390,
    coreHp: 10,
    scoreMult: 1.85,
    desc: '+75% enemy HP, 10 Core HP, ruthless economy. +85% Score.',
  },
};

export function fmtStat(val) {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 10_000) return `${(val / 1_000).toFixed(1)}k`;
  return Math.floor(val).toLocaleString();
}
