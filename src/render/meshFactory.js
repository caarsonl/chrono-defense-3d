import * as THREE from 'three';
import { rgbToCss, rgbToInt, ROLE_COLORS, GOLD, PURPLE, DOODLE_INK, DOODLE_PAPER } from '../game/config.js';

const TEX_CACHE = new Map();

function getCachedCanvasTex(key, size, drawFn) {
  if (TEX_CACHE.has(key)) return TEX_CACHE.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData = { ...(tex.userData || {}), shared: true };
  TEX_CACHE.set(key, tex);
  return tex;
}

function makeGroundShadow(radius) {
  const geo = new THREE.CircleGeometry(radius, 20);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.36, depthWrite: false });
  const m = new THREE.Mesh(geo, mat);
  m.position.y = 0.025;
  return m;
}

function drawTowerBase25D(ctx, s, role, colCss, accentCss, isDoodle, isVillage) {
  const cx = s / 2;
  const strokeCol = isDoodle ? rgbToCss(DOODLE_INK) : '#111622';
  const fillBody = isDoodle ? rgbToCss(DOODLE_PAPER) : colCss;
  const fillAccent = isDoodle ? rgbToCss(DOODLE_INK) : accentCss;

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 2.5D octagonal/stone pedestal
  ctx.fillStyle = isDoodle ? '#ece8dc' : (isVillage ? '#7d8088' : '#253147');
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(cx, s * 0.80, 48, 20, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Pedestal side skirt for 2.5D thickness
  ctx.fillStyle = isDoodle ? '#f6f4ee' : (isVillage ? '#9498a1' : '#32415c');
  ctx.beginPath();
  ctx.roundRect(cx - 40, s * 0.42, 80, s * 0.38, 12);
  ctx.fill(); ctx.stroke();

  // Accent energy trim band
  ctx.fillStyle = fillAccent;
  ctx.fillRect(cx - 36, s * 0.66, 72, 9);

  // Role-specific 2.5D architectural silhouette
  ctx.fillStyle = fillBody;
  if (role === 'Economy') {
    // Glowing vault crystal spire
    ctx.beginPath();
    ctx.moveTo(cx, s * 0.10);
    ctx.lineTo(cx + 28, s * 0.38);
    ctx.lineTo(cx, s * 0.62);
    ctx.lineTo(cx - 28, s * 0.38);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = isDoodle ? '#191c24' : '#ffffff';
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(cx, s * 0.16);
    ctx.lineTo(cx + 12, s * 0.38);
    ctx.lineTo(cx, s * 0.50);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (role === 'Buffer' || role === 'Support') {
    // Tall aura totem/spire with halo
    ctx.beginPath();
    ctx.moveTo(cx, s * 0.10);
    ctx.lineTo(cx + 24, s * 0.58);
    ctx.lineTo(cx - 24, s * 0.58);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = fillAccent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(cx, s * 0.28, 36, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (role === 'Vortex') {
    // Cosmic black-hole obelisk
    ctx.fillStyle = isDoodle ? '#191c24' : '#16092c';
    ctx.beginPath(); ctx.arc(cx, s * 0.36, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = fillAccent;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(cx, s * 0.36, 42, 16, -0.3, 0, Math.PI * 2); ctx.stroke();
  } else if (role === 'Drones') {
    // Hex landing pad + beacon
    ctx.beginPath();
    ctx.roundRect(cx - 34, s * 0.30, 68, 28, 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = fillAccent;
    ctx.beginPath(); ctx.arc(cx, s * 0.44, 10, 0, Math.PI * 2); ctx.fill();
  } else {
    // Fortified turret bastion with battlements & inner core
    ctx.beginPath();
    ctx.roundRect(cx - 32, s * 0.28, 64, 34, 8);
    ctx.fill(); ctx.stroke();
    // Battlement notches
    for (const ox of [-26, -6, 14]) {
      ctx.fillRect(cx + ox, s * 0.20, 12, 12);
      ctx.strokeRect(cx + ox, s * 0.20, 12, 12);
    }
    // Center emblem
    ctx.fillStyle = fillAccent;
    ctx.beginPath(); ctx.arc(cx, s * 0.46, 11, 0, Math.PI * 2); ctx.fill();
  }
}

function drawTurretTop25D(ctx, s, role, colCss, accentCss, isDoodle) {
  const cx = s / 2;
  const cy = s / 2;
  const strokeCol = isDoodle ? rgbToCss(DOODLE_INK) : '#111622';
  const fillBody = isDoodle ? rgbToCss(DOODLE_PAPER) : colCss;
  const fillAccent = isDoodle ? rgbToCss(DOODLE_INK) : accentCss;

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 5;

  // Barrel(s) pointing +X (right)
  if (role === 'Rapid' || role === 'Gatling' || role === 'Rotary') {
    ctx.fillStyle = '#333d4f';
    ctx.fillRect(cx + 6, cy - 16, 46, 10); ctx.strokeRect(cx + 6, cy - 16, 46, 10);
    ctx.fillRect(cx + 6, cy + 6, 46, 10); ctx.strokeRect(cx + 6, cy + 6, 46, 10);
    ctx.fillStyle = fillAccent;
    ctx.fillRect(cx + 10, cy - 5, 44, 10); ctx.strokeRect(cx + 10, cy - 5, 44, 10);
  } else if (role === 'Sniper' || role === 'Railgun' || role === 'Piercing') {
    ctx.fillStyle = '#2b3445';
    ctx.fillRect(cx + 4, cy - 7, 56, 14); ctx.strokeRect(cx + 4, cy - 7, 56, 14);
    ctx.fillStyle = fillAccent;
    ctx.fillRect(cx + 12, cy - 3, 46, 6);
  } else if (role === 'Artillery' || role === 'Splash' || role === 'Ordnance' || role === 'Missile' || role === 'Demolition') {
    ctx.fillStyle = '#2d3544';
    ctx.fillRect(cx + 2, cy - 14, 44, 28); ctx.strokeRect(cx + 2, cy - 14, 44, 28);
    ctx.fillStyle = fillAccent;
    ctx.fillRect(cx + 38, cy - 16, 10, 32); ctx.strokeRect(cx + 38, cy - 16, 10, 32);
  } else if (role === 'Solar' || role === 'Melter' || role === 'Energy' || role === 'Arcane') {
    ctx.fillStyle = fillAccent;
    ctx.beginPath();
    ctx.moveTo(cx + 44, cy);
    ctx.lineTo(cx + 6, cy - 20);
    ctx.lineTo(cx + 6, cy + 20);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else {
    ctx.fillStyle = '#333d4f';
    ctx.fillRect(cx + 4, cy - 9, 44, 18); ctx.strokeRect(cx + 4, cy - 9, 44, 18);
    ctx.fillStyle = fillAccent;
    ctx.beginPath(); ctx.arc(cx + 48, cy, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Turret cap
  ctx.fillStyle = fillBody;
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  ctx.fillStyle = fillAccent;
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();
}

export function createTowerMesh(tower, gameMode) {
  const root = new THREE.Group();
  const isDoodle = gameMode === 'DOODLE' || tower.isDoodle;
  const isVillage = gameMode === 'VILLAGE';
  const role = tower.spec?.role || tower.hybridRole || 'Kinetic';
  const colCss = rgbToCss(tower.color);
  const accentCss = rgbToCss(ROLE_COLORS[role] || tower.color);

  // Soft 2.5D ground shadow
  root.add(makeGroundShadow(0.95));

  // Upright 2.5D Tower Standee Sprite
  const baseKey = `tbase:${tower.key}:${role}:${colCss}:${isDoodle}:${isVillage}`;
  const baseTex = getCachedCanvasTex(baseKey, 160, (ctx, s) => {
    drawTowerBase25D(ctx, s, role, colCss, accentCss, isDoodle, isVillage);
  });
  const baseSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: baseTex, transparent: true, depthWrite: false }));
  baseSprite.center.set(0.5, 0.12);
  baseSprite.scale.set(2.35, 2.35, 1);
  baseSprite.position.y = 0.05;
  root.add(baseSprite);

  // Rotating 2.5D Turret Weapon Plane (sits on top of tower, rotates smoothly toward target!)
  const turret = new THREE.Group();
  turret.position.y = 1.15;
  const hasTurret = !['Economy', 'Buffer', 'Support', 'Vortex', 'Drones'].includes(role);
  if (hasTurret) {
    const turKey = `ttop:${role}:${colCss}:${isDoodle}`;
    const turTex = getCachedCanvasTex(turKey, 128, (ctx, s) => {
      drawTurretTop25D(ctx, s, role, colCss, accentCss, isDoodle);
    });
    const tGeo = new THREE.PlaneGeometry(1.75, 1.75);
    tGeo.rotateX(-Math.PI / 2);
    const tMesh = new THREE.Mesh(tGeo, new THREE.MeshBasicMaterial({ map: turTex, transparent: true, depthWrite: false }));
    turret.add(tMesh);
  }
  root.add(turret);

  // Fusion tier ring (flat on ground)
  const tierRing = new THREE.Mesh(
    new THREE.RingGeometry(0.92, 1.06, 28),
    new THREE.MeshBasicMaterial({ color: rgbToInt(GOLD), side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false }),
  );
  tierRing.rotation.x = -Math.PI / 2;
  tierRing.position.y = 0.05;
  tierRing.visible = tower.tier > 1;
  root.add(tierRing);

  // Overheat / Scramble alert ring
  const alertRing = new THREE.Mesh(
    new THREE.RingGeometry(0.82, 0.96, 24),
    new THREE.MeshBasicMaterial({ color: 0xff324b, side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false }),
  );
  alertRing.rotation.x = -Math.PI / 2;
  alertRing.position.y = 1.35;
  alertRing.visible = false;
  root.add(alertRing);

  // Selection ring
  const selectRing = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.12, 32),
    new THREE.MeshBasicMaterial({ color: isDoodle ? 0x191c24 : 0x00f0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false }),
  );
  selectRing.rotation.x = -Math.PI / 2;
  selectRing.position.y = 0.06;
  selectRing.visible = false;
  root.add(selectRing);

  // Upgrade / Fusion pulse ring
  const upgradeRing = new THREE.Mesh(
    new THREE.RingGeometry(0.86, 1.10, 32),
    new THREE.MeshBasicMaterial({ color: isDoodle ? 0x191c24 : 0x16e08b, side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false }),
  );
  upgradeRing.rotation.x = -Math.PI / 2;
  upgradeRing.position.y = 0.07;
  upgradeRing.visible = false;
  root.add(upgradeRing);

  // Level pips group (flat glowing gems along front edge of pedestal)
  const levelPips = new THREE.Group();
  levelPips.position.y = 0.08;
  root.add(levelPips);

  root.userData = {
    baseSprite,
    turret,
    tierRing,
    alertRing,
    selectRing,
    upgradeRing,
    levelPips,
    lastLevel: -1,
    lastTier: -1,
    upgradePulse: 0,
    baseScaleBoost: 1.0,
  };

  syncTowerVisuals(root, tower, isDoodle);
  return root;
}

const PIP_GEO = new THREE.CircleGeometry(0.11, 6);
PIP_GEO.rotateX(-Math.PI / 2);
PIP_GEO.userData = { ...(PIP_GEO.userData || {}), shared: true };

export function syncTowerVisuals(root, tower, isDoodle) {
  const ud = root.userData;
  if (ud.lastLevel !== tower.level || ud.lastTier !== tower.tier) {
    const upgraded = ud.lastLevel > 0 && (tower.level > ud.lastLevel || tower.tier > ud.lastTier);
    ud.lastLevel = tower.level;
    ud.lastTier = tower.tier;

    const oldMats = new Set();
    while (ud.levelPips.children.length) {
      const ch = ud.levelPips.children[0];
      if (ch.material) oldMats.add(ch.material);
      ud.levelPips.remove(ch);
    }
    for (const m of oldMats) m.dispose();

    const pipCol = tower.level >= 5 ? 0xffd22d : (isDoodle ? 0x191c24 : 0x00f0ff);
    const pipMat = new THREE.MeshBasicMaterial({ color: pipCol, depthWrite: false });
    const count = Math.min(7, tower.level);
    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * 0.26;
      const pip = new THREE.Mesh(PIP_GEO, pipMat);
      pip.position.set(offset, 0, 0.85);
      ud.levelPips.add(pip);
    }
    const scaleBoost = 1.0 + Math.min(0.24, (tower.level - 1) * 0.045 + (tower.tier - 1) * 0.07);
    ud.baseScaleBoost = scaleBoost;
    ud.baseSprite.scale.set(2.35 * scaleBoost, 2.35 * scaleBoost, 1);
    ud.turret.scale.setScalar(scaleBoost);
    ud.tierRing.visible = tower.tier > 1;
    if (tower.tier === 3) ud.tierRing.material.color.setHex(rgbToInt(PURPLE));
    else if (tower.tier === 2) ud.tierRing.material.color.setHex(rgbToInt(GOLD));

    if (upgraded && ud.upgradeRing) {
      ud.upgradePulse = 1.0;
      ud.upgradeRing.material.color.setHex(tower.tier > 1 ? rgbToInt(GOLD) : (isDoodle ? 0x191c24 : 0x16e08b));
    }
  }
}

function drawEnemy25D(ctx, s, enemy, isDoodle, isVillage) {
  const cx = s / 2;
  const strokeCol = isDoodle ? rgbToCss(DOODLE_INK) : '#0d111a';
  const fillCol = isDoodle
    ? (enemy.name.includes('Red Ink') ? '#d22d37' : rgbToCss(DOODLE_PAPER))
    : rgbToCss(enemy.color);

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 5;

  if (enemy.isFlying) {
    // 2.5D Folded Origami Plane / VTOL Glider
    ctx.fillStyle = fillCol;
    ctx.beginPath();
    ctx.moveTo(cx + 46, s * 0.45);
    ctx.lineTo(cx - 40, s * 0.20);
    ctx.lineTo(cx - 22, s * 0.48);
    ctx.lineTo(cx - 40, s * 0.74);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 46, s * 0.45);
    ctx.lineTo(cx - 22, s * 0.48);
    ctx.stroke();
  } else if (enemy.isBoss) {
    // Massive 2.5D Boss Titan with shoulder armor & crown
    ctx.fillStyle = fillCol;
    ctx.beginPath();
    ctx.roundRect(cx - 44, s * 0.26, 88, 66, 16);
    ctx.fill(); ctx.stroke();
    // Glowing core / visor
    ctx.fillStyle = isDoodle ? '#d22d37' : '#ffd22d';
    ctx.fillRect(cx - 26, s * 0.42, 52, 16);
    ctx.strokeRect(cx - 26, s * 0.42, 52, 16);
    // Boss golden crown
    ctx.fillStyle = isDoodle ? '#191c24' : '#ffd22d';
    ctx.beginPath();
    ctx.moveTo(cx - 32, s * 0.26);
    ctx.lineTo(cx - 24, s * 0.08);
    ctx.lineTo(cx - 8, s * 0.20);
    ctx.lineTo(cx, s * 0.05);
    ctx.lineTo(cx + 8, s * 0.20);
    ctx.lineTo(cx + 24, s * 0.08);
    ctx.lineTo(cx + 32, s * 0.26);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (isVillage) {
    // 2.5D Minecraft Mob (Zombie / Spider / Pillager)
    ctx.fillStyle = fillCol;
    ctx.fillRect(cx - 22, s * 0.46, 44, 46);
    ctx.strokeRect(cx - 22, s * 0.46, 44, 46);
    ctx.fillRect(cx - 20, s * 0.16, 40, 34);
    ctx.strokeRect(cx - 20, s * 0.16, 40, 34);
    // Eyes
    ctx.fillStyle = '#111111';
    ctx.fillRect(cx - 10, s * 0.28, 7, 7);
    ctx.fillRect(cx + 5, s * 0.28, 7, 7);
  } else if (enemy.armor > 0 || enemy.isElite) {
    // 2.5D Heavy Armored Knight / Tank / Mech
    ctx.fillStyle = fillCol;
    ctx.beginPath();
    ctx.roundRect(cx - 34, s * 0.34, 68, 54, 12);
    ctx.fill(); ctx.stroke();
    // Visor helmet / turret dome
    ctx.fillStyle = isDoodle ? '#ece8dc' : '#d8e4f2';
    ctx.beginPath(); ctx.arc(cx, s * 0.32, 22, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isDoodle ? '#191c24' : '#00f0ff';
    ctx.fillRect(cx - 12, s * 0.24, 24, 7);
  } else {
    // 2.5D Nimble Scout / Runner / Stickman
    ctx.fillStyle = fillCol;
    ctx.beginPath();
    ctx.roundRect(cx - 20, s * 0.42, 40, 44, 14);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 4, s * 0.28, 18, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = isDoodle ? '#191c24' : '#ffffff';
    ctx.beginPath(); ctx.arc(cx + 12, s * 0.26, 4, 0, Math.PI * 2); ctx.fill();
  }
}

export function createEnemyMesh(enemy, gameMode) {
  const root = new THREE.Group();
  const isDoodle = gameMode === 'DOODLE';
  const isVillage = gameMode === 'VILLAGE';
  const scale = Math.max(0.55, enemy.size / 13.5);
  const spriteSize = 1.9 * scale;

  // Ground shadow stays at y = 0.025 (even for flying units!)
  const shadow = makeGroundShadow(0.65 * scale);
  root.add(shadow);

  const eKey = `enemy:${enemy.name}:${enemy.isBoss}:${enemy.isFlying}:${enemy.armor}:${isDoodle}:${isVillage}`;
  const tex = getCachedCanvasTex(eKey, 128, (ctx, s) => {
    drawEnemy25D(ctx, s, enemy, isDoodle, isVillage);
  });

  const spMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(spMat);
  sprite.center.set(0.5, 0.1);
  sprite.scale.set(spriteSize, spriteSize, 1);
  sprite.position.y = enemy.isFlying ? 1.85 : 0.05;
  root.add(sprite);

  // Energy Shield ring around unit
  const shieldMesh = new THREE.Mesh(
    new THREE.RingGeometry(0.72 * scale, 0.88 * scale, 24),
    new THREE.MeshBasicMaterial({ color: 0x3cafff, side: THREE.DoubleSide, transparent: true, opacity: 0.7, depthWrite: false }),
  );
  shieldMesh.rotation.x = -Math.PI / 2;
  shieldMesh.position.y = 0.08;
  shieldMesh.visible = enemy.shield > 0;
  root.add(shieldMesh);

  // Boss charge / stagger warning ring
  const statusRing = new THREE.Mesh(
    new THREE.RingGeometry(1.05 * scale, 1.22 * scale, 28),
    new THREE.MeshBasicMaterial({ color: 0xff324b, side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false }),
  );
  statusRing.rotation.x = -Math.PI / 2;
  statusRing.position.y = 0.09;
  statusRing.visible = false;
  root.add(statusRing);

  // Sonic / Nanite Stun golden ring + overhead halo
  const stunRing = new THREE.Mesh(
    new THREE.RingGeometry(0.84 * scale, 1.00 * scale, 16),
    new THREE.MeshBasicMaterial({ color: 0xffd22d, side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false }),
  );
  stunRing.rotation.x = -Math.PI / 2;
  stunRing.position.y = 0.11;
  stunRing.visible = false;
  root.add(stunRing);

  const stunHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.28 * scale, 0.42 * scale, 12),
    new THREE.MeshBasicMaterial({ color: 0xffdf4d, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false }),
  );
  stunHalo.rotation.x = -Math.PI / 2;
  stunHalo.position.y = enemy.isFlying ? 3.2 : Math.max(1.65, 1.85 * scale);
  stunHalo.visible = false;
  root.add(stunHalo);

  // EMP Disrupted electric blue static ring (octagonal for jagged static feel)
  const empRing = new THREE.Mesh(
    new THREE.RingGeometry(0.92 * scale, 1.08 * scale, 8),
    new THREE.MeshBasicMaterial({ color: 0x2fb8ff, side: THREE.DoubleSide, transparent: true, opacity: 0.88, depthWrite: false }),
  );
  empRing.rotation.x = -Math.PI / 2;
  empRing.position.y = 0.10;
  empRing.visible = false;
  root.add(empRing);

  root.userData = {
    sprite,
    spMat,
    spriteSize,
    shieldMesh,
    statusRing,
    stunRing,
    stunHalo,
    empRing,
    scale,
  };
  return root;
}

export function createDroneMesh(isDoodle) {
  const g = new THREE.Group();
  g.add(makeGroundShadow(0.28));
  const tex = getCachedCanvasTex(`drone:${isDoodle}`, 64, (ctx, s) => {
    const cx = s / 2;
    ctx.fillStyle = isDoodle ? '#f6f4ee' : '#6effcd';
    ctx.strokeStyle = '#191c24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, 10); ctx.lineTo(s - 10, cx); ctx.lineTo(cx, s - 10); ctx.lineTo(10, cx);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(0.85, 0.85, 1);
  sp.position.y = 1.65;
  g.add(sp);
  return g;
}

export function createProjectileMesh(proj) {
  const colInt = rgbToInt(proj.color);
  const isDoodle = proj.isDoodle;
  if (proj.isVortex) {
    const g = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.CircleGeometry(0.65, 20),
      new THREE.MeshBasicMaterial({ color: isDoodle ? 0x191c24 : 0x120024, depthWrite: false }),
    );
    core.rotation.x = -Math.PI / 2;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.72, 1.02, 24),
      new THREE.MeshBasicMaterial({ color: isDoodle ? 0x191c24 : 0xffd22d, side: THREE.DoubleSide, depthWrite: false }),
    );
    ring.rotation.x = -Math.PI / 2;
    g.add(core, ring);
    g.userData.ring = ring;
    return g;
  }
  if (proj.pierce) {
    const geo = new THREE.PlaneGeometry(1.2, 0.22);
    geo.rotateX(-Math.PI / 2);
    return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: isDoodle ? 0x191c24 : colInt, depthWrite: false }));
  }
  const rad = proj.splash > 0 ? 0.32 : 0.22;
  const geo = new THREE.CircleGeometry(rad, 12);
  geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: isDoodle ? 0x191c24 : colInt, depthWrite: false }));
}
