import * as THREE from 'three';
import { rgbToInt, ROLE_COLORS, GOLD, PURPLE, CYAN, DANGER_RED, DOODLE_INK, DOODLE_PAPER } from '../game/config.js';

const SHARED_GEO = {
  box1: new THREE.BoxGeometry(1, 1, 1),
  cyl1: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
  cone1: new THREE.ConeGeometry(0.5, 1, 8),
  sphere1: new THREE.SphereGeometry(0.5, 14, 10),
  oct1: new THREE.OctahedronGeometry(0.5),
  torus1: new THREE.TorusGeometry(0.65, 0.08, 8, 24),
  ring1: new THREE.RingGeometry(0.75, 0.95, 24),
};

function makeMat(color, opts = {}) {
  const { isDoodle = false, emissive = 0x000000, emissiveIntensity = 0.0, roughness = 0.45, metalness = 0.35, flatShading = false, transparent = false, opacity = 1.0 } = opts;
  if (isDoodle) {
    return new THREE.MeshStandardMaterial({
      color: opts.doodleFill ?? rgbToInt(DOODLE_PAPER),
      roughness: 0.92,
      metalness: 0.0,
      transparent,
      opacity,
    });
  }
  return new THREE.MeshStandardMaterial({
    color: typeof color === 'number' ? color : rgbToInt(color),
    emissive,
    emissiveIntensity,
    roughness,
    metalness,
    flatShading,
    transparent,
    opacity,
  });
}

function addInkOutline(mesh, color = 0x191c24) {
  const edges = new THREE.EdgesGeometry(mesh.geometry, 20);
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color }));
  mesh.add(line);
  return mesh;
}

export function createTowerMesh(tower, gameMode) {
  const root = new THREE.Group();
  const isDoodle = gameMode === 'DOODLE' || tower.isDoodle;
  const isVillage = gameMode === 'VILLAGE';
  const colInt = rgbToInt(tower.color);
  const role = tower.spec?.role || tower.hybridRole || 'Kinetic';
  const accentCol = rgbToInt(ROLE_COLORS[role] || tower.color);

  // Pedestal base
  const baseMat = isDoodle
    ? makeMat(DOODLE_PAPER, { isDoodle: true })
    : isVillage
      ? makeMat(0x7c7c80, { roughness: 0.85, metalness: 0.05 })
      : makeMat(0x1f2838, { roughness: 0.5, metalness: 0.6 });

  const baseGeo = isVillage
    ? new THREE.BoxGeometry(1.55, 0.42, 1.55)
    : new THREE.CylinderGeometry(0.72, 0.86, 0.38, isDoodle ? 8 : 8);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = 0.19;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  if (isDoodle) addInkOutline(baseMesh);
  root.add(baseMesh);

  // Accent rim ring
  const rimMat = makeMat(accentCol, {
    isDoodle,
    doodleFill: rgbToInt(DOODLE_INK),
    emissive: isDoodle ? 0x000000 : accentCol,
    emissiveIntensity: isDoodle ? 0 : 0.45,
    roughness: 0.3,
    metalness: 0.6,
  });
  const rimMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 0.08, 8), rimMat);
  rimMesh.position.y = 0.38;
  root.add(rimMesh);

  // Rotating turret group
  const turret = new THREE.Group();
  turret.position.y = 0.42;
  root.add(turret);

  const bodyMat = makeMat(colInt, {
    isDoodle,
    roughness: isVillage ? 0.85 : 0.35,
    metalness: isVillage ? 0.1 : 0.5,
    emissive: isDoodle ? 0 : colInt,
    emissiveIntensity: isDoodle ? 0 : 0.14,
  });
  const darkMat = makeMat(0x232a36, { isDoodle, doodleFill: 0x353b47, roughness: 0.4, metalness: 0.7 });
  const glowMat = makeMat(accentCol, {
    isDoodle,
    doodleFill: rgbToInt(DOODLE_INK),
    emissive: isDoodle ? 0 : accentCol,
    emissiveIntensity: isDoodle ? 0 : 0.9,
    roughness: 0.2,
    metalness: 0.2,
  });

  // Role-specific 3D silhouettes
  if (role === 'Economy') {
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), glowMat);
    core.position.y = 0.75;
    core.castShadow = true;
    if (isDoodle) addInkOutline(core);
    turret.add(core);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.16), bodyMat);
      pillar.position.set(Math.cos(a) * 0.48, 0.35, Math.sin(a) * 0.48);
      if (isDoodle) addInkOutline(pillar);
      turret.add(pillar);
    }
    turret.userData.spinCrystal = core;
  } else if (role === 'Buffer' || role === 'Support') {
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.25, 6), bodyMat);
    spire.position.y = 0.62;
    spire.castShadow = true;
    if (isDoodle) addInkOutline(spire);
    turret.add(spire);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 20), glowMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.95;
    turret.add(halo);
    turret.userData.spinRing = halo;
  } else if (role === 'Vortex') {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12), makeMat(0x140826, { emissive: 0x7b2cff, emissiveIntensity: 0.9 }));
    orb.position.y = 0.9;
    turret.add(orb);
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 8, 24), glowMat);
    r1.position.y = 0.9;
    r1.rotation.x = 0.6;
    turret.add(r1);
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.05, 8, 24), makeMat(rgbToInt(GOLD), { emissive: rgbToInt(GOLD), emissiveIntensity: 0.8 }));
    r2.position.y = 0.9;
    r2.rotation.y = 0.8;
    turret.add(r2);
    turret.userData.spinRing = r1;
    turret.userData.spinCrystal = r2;
  } else if (role === 'Solar' || role === 'Melter' || role === 'Energy' || role === 'Arcane') {
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 0.65, 8), bodyMat);
    mount.position.y = 0.35;
    mount.castShadow = true;
    if (isDoodle) addInkOutline(mount);
    turret.add(mount);
    const dish = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.35, 10), glowMat);
    dish.rotation.z = -Math.PI / 2;
    dish.position.set(0.32, 0.72, 0);
    if (isDoodle) addInkOutline(dish);
    turret.add(dish);
    const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), glowMat);
    emitter.position.set(0.52, 0.72, 0);
    turret.add(emitter);
  } else if (role === 'Artillery' || role === 'Splash' || role === 'Ordnance' || role === 'Missile' || role === 'Demolition') {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.9), bodyMat);
    hull.position.y = 0.32;
    hull.castShadow = true;
    if (isDoodle) addInkOutline(hull);
    turret.add(hull);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 1.05, 10), darkMat);
    barrel.rotation.z = -Math.PI / 3;
    barrel.position.set(0.35, 0.72, 0);
    barrel.castShadow = true;
    if (isDoodle) addInkOutline(barrel);
    turret.add(barrel);
    const muzzle = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 6, 12), glowMat);
    muzzle.rotation.y = Math.PI / 2;
    muzzle.position.set(0.76, 0.96, 0);
    turret.add(muzzle);
  } else if (role === 'Rapid' || role === 'Gatling' || role === 'Rotary') {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.5, 0.75), bodyMat);
    housing.position.y = 0.32;
    housing.castShadow = true;
    if (isDoodle) addInkOutline(housing);
    turret.add(housing);
    for (const oz of [-0.16, 0.16]) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.05, 8), darkMat);
      b.rotation.z = -Math.PI / 2;
      b.position.set(0.5, 0.42, oz);
      if (isDoodle) addInkOutline(b);
      turret.add(b);
    }
    const topB = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.05, 8), glowMat);
    topB.rotation.z = -Math.PI / 2;
    topB.position.set(0.5, 0.56, 0);
    turret.add(topB);
  } else if (role === 'Sniper' || role === 'Railgun' || role === 'Piercing') {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.45, 0.62), bodyMat);
    housing.position.y = 0.34;
    housing.castShadow = true;
    if (isDoodle) addInkOutline(housing);
    turret.add(housing);
    const longBarrel = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.16, 0.18), darkMat);
    longBarrel.position.set(0.68, 0.46, 0);
    longBarrel.castShadow = true;
    if (isDoodle) addInkOutline(longBarrel);
    turret.add(longBarrel);
    const railStrip = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.06, 0.22), glowMat);
    railStrip.position.set(0.68, 0.54, 0);
    turret.add(railStrip);
  } else if (role === 'Slow' || role === 'Freeze' || role === 'Acid' || role === 'Caustic' || role === 'Burn' || role === 'Napalm' || role === 'Slag' || role === 'Steam') {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.72, 10), bodyMat);
    tank.position.y = 0.4;
    tank.castShadow = true;
    if (isDoodle) addInkOutline(tank);
    turret.add(tank);
    const vat = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), glowMat);
    vat.position.y = 0.76;
    turret.add(vat);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.62, 8), darkMat);
    nozzle.rotation.z = -Math.PI / 2;
    nozzle.position.set(0.45, 0.48, 0);
    if (isDoodle) addInkOutline(nozzle);
    turret.add(nozzle);
  } else if (role === 'Drones') {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.64, 0.35, 6), bodyMat);
    pad.position.y = 0.22;
    pad.castShadow = true;
    if (isDoodle) addInkOutline(pad);
    turret.add(pad);
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.85, 6), glowMat);
    beacon.position.y = 0.6;
    turret.add(beacon);
  } else {
    // Kinetic / Heavy / Shock / Disrupt / Wildcard
    const head = new THREE.Mesh(isVillage ? new THREE.BoxGeometry(0.85, 0.75, 0.85) : new THREE.CylinderGeometry(0.45, 0.55, 0.62, 8), bodyMat);
    head.position.y = 0.36;
    head.castShadow = true;
    if (isDoodle) addInkOutline(head);
    turret.add(head);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.88, 8), darkMat);
    barrel.rotation.z = -Math.PI / 2;
    barrel.position.set(0.48, 0.46, 0);
    barrel.castShadow = true;
    if (isDoodle) addInkOutline(barrel);
    turret.add(barrel);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), glowMat);
    tip.position.set(0.9, 0.46, 0);
    turret.add(tip);
  }

  // Fusion tier ring (shown when tier >= 2)
  const tierRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.88, 0.055, 8, 24),
    makeMat(rgbToInt(GOLD), { emissive: rgbToInt(GOLD), emissiveIntensity: 0.85 }),
  );
  tierRing.rotation.x = Math.PI / 2;
  tierRing.position.y = 0.14;
  tierRing.visible = tower.tier > 1;
  root.add(tierRing);

  // Scramble / Overheat indicator halo
  const alertRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.06, 6, 18),
    makeMat(rgbToInt(DANGER_RED), { emissive: rgbToInt(DANGER_RED), emissiveIntensity: 1.0 }),
  );
  alertRing.rotation.x = Math.PI / 2;
  alertRing.position.y = 1.45;
  alertRing.visible = false;
  root.add(alertRing);

  // Selection ring
  const selectRing = new THREE.Mesh(
    new THREE.RingGeometry(0.88, 1.04, 28),
    new THREE.MeshBasicMaterial({ color: isDoodle ? 0x191c24 : 0x00f0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }),
  );
  selectRing.rotation.x = -Math.PI / 2;
  selectRing.position.y = 0.05;
  selectRing.visible = false;
  root.add(selectRing);

  // Level pips group
  const levelPips = new THREE.Group();
  levelPips.position.y = 0.44;
  root.add(levelPips);

  root.userData = {
    turret,
    tierRing,
    alertRing,
    selectRing,
    levelPips,
    lastLevel: -1,
    lastTier: -1,
  };

  syncTowerVisuals(root, tower, isDoodle);
  return root;
}

export function syncTowerVisuals(root, tower, isDoodle) {
  const ud = root.userData;
  if (ud.lastLevel !== tower.level || ud.lastTier !== tower.tier) {
    ud.lastLevel = tower.level;
    ud.lastTier = tower.tier;
    // Rebuild level pips around base
    while (ud.levelPips.children.length) ud.levelPips.remove(ud.levelPips.children[0]);
    const pipCol = tower.level >= 5 ? 0xffd22d : (isDoodle ? 0x191c24 : 0x00f0ff);
    const pipMat = new THREE.MeshBasicMaterial({ color: pipCol });
    const count = Math.min(7, tower.level);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const pip = new THREE.Mesh(SHARED_GEO.oct1, pipMat);
      pip.scale.setScalar(0.18);
      pip.position.set(Math.cos(a) * 0.78, 0.04, Math.sin(a) * 0.78);
      ud.levelPips.add(pip);
    }
    const scaleBoost = 1.0 + Math.min(0.28, (tower.level - 1) * 0.05 + (tower.tier - 1) * 0.08);
    ud.turret.scale.setScalar(scaleBoost);
    ud.tierRing.visible = tower.tier > 1;
    if (tower.tier === 3) {
      ud.tierRing.material.color.setHex(rgbToInt(PURPLE));
      ud.tierRing.material.emissive.setHex(rgbToInt(PURPLE));
    } else if (tower.tier === 2) {
      ud.tierRing.material.color.setHex(rgbToInt(GOLD));
      ud.tierRing.material.emissive.setHex(rgbToInt(GOLD));
    }
  }
}

export function createEnemyMesh(enemy, gameMode) {
  const root = new THREE.Group();
  const isDoodle = gameMode === 'DOODLE';
  const isVillage = gameMode === 'VILLAGE';
  const colInt = rgbToInt(enemy.color);
  const scale = Math.max(0.45, enemy.size / 14);

  const bodyMat = makeMat(colInt, {
    isDoodle,
    doodleFill: enemy.name.includes('Red Ink') ? 0xd22d37 : rgbToInt(DOODLE_PAPER),
    emissive: isDoodle ? 0 : colInt,
    emissiveIntensity: enemy.isBoss ? 0.32 : 0.14,
    roughness: isVillage ? 0.85 : 0.38,
    metalness: enemy.armor > 0 ? 0.7 : 0.25,
    flatShading: true,
  });

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  if (enemy.isFlying) {
    // Origami plane / VTOL glider
    const wingGeo = new THREE.ConeGeometry(0.75 * scale, 1.55 * scale, 3);
    wingGeo.rotateX(Math.PI / 2);
    wingGeo.scale(1.4, 0.22, 1.0);
    const plane = new THREE.Mesh(wingGeo, bodyMat);
    plane.castShadow = true;
    if (isDoodle) addInkOutline(plane);
    bodyGroup.add(plane);
  } else if (enemy.isBoss) {
    // Imposing multi-part boss dreadnought
    const core = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85 * scale), bodyMat);
    core.position.y = 0.95 * scale;
    core.castShadow = true;
    if (isDoodle) addInkOutline(core);
    bodyGroup.add(core);

    const crown = new THREE.Mesh(
      new THREE.TorusGeometry(0.95 * scale, 0.12 * scale, 8, 16),
      makeMat(rgbToInt(GOLD), { isDoodle, doodleFill: rgbToInt(DOODLE_INK), emissive: isDoodle ? 0 : rgbToInt(GOLD), emissiveIntensity: 0.75 }),
    );
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 1.4 * scale;
    bodyGroup.add(crown);

    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.55 * scale, 0.7 * scale, 0.75 * scale), bodyMat);
      pauldron.position.set(0, 0.9 * scale, side * 0.95 * scale);
      pauldron.castShadow = true;
      if (isDoodle) addInkOutline(pauldron);
      bodyGroup.add(pauldron);
    }
    root.userData.bossCrown = crown;
  } else if (isVillage) {
    // Voxel Minecraft mob silhouette
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.65 * scale, 0.85 * scale, 0.45 * scale), bodyMat);
    torso.position.y = 0.55 * scale;
    torso.castShadow = true;
    bodyGroup.add(torso);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.52 * scale, 0.52 * scale, 0.52 * scale), bodyMat);
    head.position.y = 1.18 * scale;
    head.castShadow = true;
    bodyGroup.add(head);
  } else if (enemy.armor > 0 || enemy.isElite) {
    // Heavy armored tank / mech / knight
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.05 * scale, 0.7 * scale, 0.85 * scale), bodyMat);
    chassis.position.y = 0.45 * scale;
    chassis.castShadow = true;
    if (isDoodle) addInkOutline(chassis);
    bodyGroup.add(chassis);
    const turret = new THREE.Mesh(new THREE.OctahedronGeometry(0.42 * scale), makeMat(0xffffff, { isDoodle, emissive: colInt, emissiveIntensity: 0.45 }));
    turret.position.y = 0.98 * scale;
    if (isDoodle) addInkOutline(turret);
    bodyGroup.add(turret);
  } else {
    // Nimble scout / runner
    const torso = new THREE.Mesh(new THREE.ConeGeometry(0.48 * scale, 1.05 * scale, 6), bodyMat);
    torso.rotation.z = -Math.PI / 2;
    torso.position.y = 0.48 * scale;
    torso.castShadow = true;
    if (isDoodle) addInkOutline(torso);
    bodyGroup.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28 * scale, 8, 8), bodyMat);
    head.position.set(0.35 * scale, 0.65 * scale, 0);
    if (isDoodle) addInkOutline(head);
    bodyGroup.add(head);
  }

  // Energy Shield bubble
  const shieldMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.12 * scale, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0x3cafff, transparent: true, opacity: 0.28, wireframe: true }),
  );
  shieldMesh.position.y = 0.7 * scale;
  shieldMesh.visible = enemy.shield > 0;
  root.add(shieldMesh);

  // Boss charge / stagger warning ring
  const statusRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.25 * scale, 0.09, 6, 24),
    new THREE.MeshBasicMaterial({ color: 0xff324b }),
  );
  statusRing.rotation.x = Math.PI / 2;
  statusRing.position.y = 0.12;
  statusRing.visible = false;
  root.add(statusRing);

  root.userData = {
    ...root.userData,
    bodyGroup,
    bodyMat,
    baseColor: colInt,
    shieldMesh,
    statusRing,
    scale,
  };
  return root;
}

export function createDroneMesh(isDoodle) {
  const g = new THREE.Group();
  const mat = makeMat(0x6effcd, { isDoodle, emissive: isDoodle ? 0 : 0x6effcd, emissiveIntensity: 0.8 });
  const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), mat);
  if (isDoodle) addInkOutline(body);
  g.add(body);
  return g;
}

export function createProjectileMesh(proj) {
  const colInt = rgbToInt(proj.color);
  const isDoodle = proj.isDoodle;
  if (proj.isVortex) {
    const g = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 14, 12),
      new THREE.MeshBasicMaterial({ color: isDoodle ? 0x191c24 : 0x120024 }),
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.1, 8, 24),
      new THREE.MeshBasicMaterial({ color: isDoodle ? 0x191c24 : 0xffd22d }),
    );
    ring.rotation.x = Math.PI / 2;
    g.add(core, ring);
    g.userData.ring = ring;
    return g;
  }
  if (proj.pierce) {
    const geo = new THREE.CylinderGeometry(0.08, 0.08, 1.15, 6);
    geo.rotateZ(Math.PI / 2);
    return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: isDoodle ? 0x191c24 : colInt }));
  }
  const rad = proj.splash > 0 ? 0.28 : 0.18;
  return new THREE.Mesh(
    new THREE.SphereGeometry(rad, 8, 8),
    new THREE.MeshBasicMaterial({ color: isDoodle ? 0x191c24 : colInt }),
  );
}
