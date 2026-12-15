import * as THREE from 'three';
import {
  GRID_COLS, GRID_ROWS, CELL_WORLD, WORLD_WIDTH, WORLD_HEIGHT,
  gridToWorld, rgbToInt, rgbToCss, DOODLE_INK, DOODLE_PAPER,
} from '../game/config.js';

function createGroundTexture(age, gameMode) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (gameMode === 'DOODLE') {
    ctx.fillStyle = rgbToCss(DOODLE_PAPER);
    ctx.fillRect(0, 0, 512, 512);
    // Ruled notebook grid lines
    ctx.strokeStyle = 'rgba(130, 175, 220, 0.42)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= 512; i += 32) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    }
    // Red margin line
    ctx.strokeStyle = 'rgba(220, 75, 85, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(42, 0); ctx.lineTo(42, 512); ctx.stroke();
  } else if (gameMode === 'VILLAGE') {
    ctx.fillStyle = '#58a334';
    ctx.fillRect(0, 0, 512, 512);
    // Minecraft pixelated grass noise
    const shades = ['#4e962d', '#62b03b', '#529c30', '#6bb844', '#488c28'];
    for (let x = 0; x < 512; x += 16) {
      for (let y = 0; y < 512; y += 16) {
        ctx.fillStyle = shades[(x * 7 + y * 13) % shades.length];
        ctx.fillRect(x, y, 16, 16);
      }
    }
  } else {
    // Lift 2D Pygame dark RGB values for rich, readable 3D PBR lighting
    const [br, bg, bb] = age.bg_color;
    const r = Math.min(255, Math.round(br * 1.85 + 24));
    const g = Math.min(255, Math.round(bg * 1.85 + 24));
    const b = Math.min(255, Math.round(bb * 1.85 + 28));
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.fillRect(0, 0, 512, 512);
    // Subtle organic/tactical tile texture
    for (let i = 0; i < 420; i++) {
      const x = (i * 97) % 512;
      const y = (i * 193) % 512;
      const sz = 8 + (i % 16);
      const d = (i % 2 === 0 ? 14 : -10);
      ctx.fillStyle = `rgba(${Math.max(0, Math.min(255, r + d))}, ${Math.max(0, Math.min(255, g + d))}, ${Math.max(0, Math.min(255, b + d))}, 0.45)`;
      ctx.fillRect(x, y, sz, sz);
    }
    // Crisp buildable grid lines
    const [ar, ag, ab] = age.ui_accent;
    ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.28)`;
    ctx.lineWidth = 2;
    const step = 512 / 4;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(GRID_COLS / 4, GRID_ROWS / 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildVillageHouse3D() {
  const g = new THREE.Group();
  // Cobblestone foundation
  const cobble = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 1.3, 3.4),
    new THREE.MeshStandardMaterial({ color: 0x7a7d84, roughness: 0.92 }),
  );
  cobble.position.y = 0.65;
  cobble.castShadow = true;
  cobble.receiveShadow = true;
  g.add(cobble);

  // Oak plank walls
  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 1.5, 3.1),
    new THREE.MeshStandardMaterial({ color: 0xb9915a, roughness: 0.88 }),
  );
  walls.position.y = 2.05;
  walls.castShadow = true;
  walls.receiveShadow = true;
  g.add(walls);

  // Corner oak logs
  const logMat = new THREE.MeshStandardMaterial({ color: 0x6b4b2a, roughness: 0.92 });
  for (const sx of [-1.55, 1.55]) {
    for (const sz of [-1.55, 1.55]) {
      const log = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.85, 0.45), logMat);
      log.position.set(sx, 1.42, sz);
      log.castShadow = true;
      g.add(log);
    }
  }

  // Stepped voxel pyramid roof
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x8f663c, roughness: 0.88 });
  for (let i = 0; i < 4; i++) {
    const w = 4.1 - i * 0.85;
    const tier = new THREE.Mesh(new THREE.BoxGeometry(w, 0.48, w), roofMat);
    tier.position.y = 3.0 + i * 0.46;
    tier.castShadow = true;
    g.add(tier);
  }

  // Glowing warm window & door
  const winMat = new THREE.MeshStandardMaterial({ color: 0xffe488, emissive: 0xffb830, emissiveIntensity: 0.8 });
  const win1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 0.1), winMat);
  win1.position.set(0, 2.1, 1.56);
  g.add(win1);
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.25, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.9 }),
  );
  door.position.set(0, 0.65, 1.7);
  g.add(door);

  return g;
}

function buildCoreReactor3D(accentInt, isDoodle) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.38, 0.55, 8),
    new THREE.MeshStandardMaterial({
      color: isDoodle ? rgbToInt(DOODLE_PAPER) : 0x161d2b,
      roughness: isDoodle ? 0.9 : 0.35,
      metalness: isDoodle ? 0 : 0.7,
    }),
  );
  base.position.y = 0.28;
  base.castShadow = true;
  g.add(base);

  const crystalMat = isDoodle
    ? new THREE.MeshStandardMaterial({ color: rgbToInt(DOODLE_INK), roughness: 0.8 })
    : new THREE.MeshStandardMaterial({
      color: accentInt,
      emissive: accentInt,
      emissiveIntensity: 1.15,
      roughness: 0.15,
      metalness: 0.2,
    });

  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.72), crystalMat);
  crystal.position.y = 1.65;
  crystal.castShadow = true;
  g.add(crystal);

  const ringMat = new THREE.MeshBasicMaterial({ color: isDoodle ? rgbToInt(DOODLE_INK) : accentInt });
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.06, 8, 28), ringMat);
  r1.position.y = 1.65;
  g.add(r1);

  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.05, 8, 28), ringMat);
  r2.position.y = 1.65;
  r2.rotation.x = Math.PI / 2;
  g.add(r2);

  g.userData = { crystal, r1, r2 };
  return g;
}

export function buildTerrainGroup(engine) {
  const group = new THREE.Group();
  const age = engine.currentAge;
  const mode = engine.gameMode;
  const isDoodle = mode === 'DOODLE';
  const isVillage = mode === 'VILLAGE';
  const accentInt = rgbToInt(age.ui_accent);

  // Main battlefield slab
  const groundTex = createGroundTexture(age, mode);
  const slabGeo = new THREE.BoxGeometry(WORLD_WIDTH + 2.4, 1.4, WORLD_HEIGHT + 2.4);
  const slabMat = new THREE.MeshStandardMaterial({
    map: groundTex,
    roughness: isDoodle ? 0.95 : (isVillage ? 0.88 : 0.72),
    metalness: isDoodle || isVillage ? 0.0 : 0.18,
  });
  const slab = new THREE.Mesh(slabGeo, slabMat);
  slab.position.y = -0.7;
  slab.receiveShadow = true;
  group.add(slab);

  // Outer sleek frame border
  const borderCol = isDoodle ? rgbToInt(DOODLE_INK) : (isVillage ? 0x4b7c2c : accentInt);
  const borderFrame = new THREE.Mesh(
    new THREE.BoxGeometry(WORLD_WIDTH + 3.0, 0.35, WORLD_HEIGHT + 3.0),
    new THREE.MeshStandardMaterial({
      color: isDoodle ? 0x2b303a : 0x101724,
      emissive: isDoodle || isVillage ? 0x000000 : borderCol,
      emissiveIntensity: 0.25,
      roughness: 0.6,
      metalness: 0.5,
    }),
  );
  borderFrame.position.y = -0.85;
  group.add(borderFrame);

  // Build 3D path tiles
  if (!isVillage) {
    const pathCol = rgbToInt(age.path_color);
    const pathMat = new THREE.MeshStandardMaterial({
      color: isDoodle ? 0xeae5d9 : pathCol,
      roughness: isDoodle ? 0.92 : 0.65,
      metalness: isDoodle ? 0.0 : 0.25,
    });
    const edgeMat = new THREE.MeshBasicMaterial({
      color: isDoodle ? rgbToInt(DOODLE_INK) : accentInt,
      transparent: true,
      opacity: isDoodle ? 0.85 : 0.55,
    });

    const tileGeo = new THREE.BoxGeometry(CELL_WORLD * 0.96, 0.12, CELL_WORLD * 0.96);
    const chevronGeo = new THREE.ConeGeometry(0.24, 0.45, 3);
    chevronGeo.rotateX(Math.PI / 2);

    for (let i = 0; i < engine.orderedPathCells.length; i++) {
      const [gx, gy] = engine.orderedPathCells[i];
      const pos = gridToWorld(gx, gy, 0.04);
      const tile = new THREE.Mesh(tileGeo, pathMat);
      tile.position.set(pos.x, pos.y, pos.z);
      tile.receiveShadow = true;
      if (isDoodle) {
        const edges = new THREE.EdgesGeometry(tileGeo);
        tile.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x191c24 })));
      }
      group.add(tile);

      // Direction chevron every 3rd path cell
      if (i % 3 === 1 && i < engine.orderedPathCells.length - 1) {
        const [nx, ny] = engine.orderedPathCells[i + 1];
        const chev = new THREE.Mesh(chevronGeo, edgeMat);
        chev.position.set(pos.x, 0.13, pos.z);
        chev.rotation.y = Math.atan2(nx - gx, ny - gy);
        group.add(chev);
      }
    }

    // Spawn Portal at first waypoint
    if (engine.pathWaypoints.length > 0) {
      const [sx, sy] = engine.pathWaypoints[0];
      const sp = gridToWorld(sx, sy, 0.1);
      const portal = new THREE.Mesh(
        new THREE.TorusGeometry(0.9, 0.12, 8, 20),
        new THREE.MeshBasicMaterial({ color: isDoodle ? 0xd22d37 : 0xff324b }),
      );
      portal.position.set(sp.x, 1.15, sp.z);
      portal.rotation.y = Math.PI / 2;
      group.add(portal);
      group.userData.spawnPortal = portal;
    }

    // Core Reactor at last waypoint
    if (engine.pathWaypoints.length > 0) {
      const [ex, ey] = engine.pathWaypoints[engine.pathWaypoints.length - 1];
      const ep = gridToWorld(ex, ey, 0.08);
      const reactor = buildCoreReactor3D(accentInt, isDoodle);
      reactor.position.set(ep.x, ep.y, ep.z);
      group.add(reactor);
      group.userData.reactor = reactor;
    }
  } else {
    // Minecraft Plains Village: radial dirt paths + center house
    const dirtMat = new THREE.MeshStandardMaterial({ color: 0xb88c4e, roughness: 0.92 });
    const dirtGeo = new THREE.BoxGeometry(CELL_WORLD * 0.96, 0.08, CELL_WORLD * 0.96);
    for (let x = 0; x < GRID_COLS; x++) {
      const p = gridToWorld(x, 9, 0.02);
      const t = new THREE.Mesh(dirtGeo, dirtMat);
      t.position.set(p.x, p.y, p.z);
      t.receiveShadow = true;
      group.add(t);
    }
    for (let y = 0; y < GRID_ROWS; y++) {
      const p = gridToWorld(11, y, 0.02);
      const t = new THREE.Mesh(dirtGeo, dirtMat);
      t.position.set(p.x, p.y, p.z);
      t.receiveShadow = true;
      group.add(t);
    }
    const hp = gridToWorld(11, 9, 0.05);
    const house = buildVillageHouse3D();
    house.position.set(hp.x, hp.y, hp.z);
    group.add(house);
    group.userData.villageHouse = house;
  }

  // Decorative perimeter props outside the playable grid (never obstructs placement!)
  const propCount = 26;
  for (let i = 0; i < propCount; i++) {
    const side = i % 4;
    let wx, wz;
    const t = ((i * 37) % 100) / 100;
    if (side === 0) { wx = (t - 0.5) * (WORLD_WIDTH + 6); wz = -(WORLD_HEIGHT / 2 + 2.6 + (i % 3) * 1.4); }
    else if (side === 1) { wx = (t - 0.5) * (WORLD_WIDTH + 6); wz = WORLD_HEIGHT / 2 + 2.6 + (i % 3) * 1.4; }
    else if (side === 2) { wx = -(WORLD_WIDTH / 2 + 2.6 + (i % 3) * 1.4); wz = (t - 0.5) * (WORLD_HEIGHT + 4); }
    else { wx = WORLD_WIDTH / 2 + 2.6 + (i % 3) * 1.4; wz = (t - 0.5) * (WORLD_HEIGHT + 4); }

    const prop = new THREE.Group();
    prop.position.set(wx, -0.3, wz);

    if (isVillage) {
      // Voxel Minecraft Oak Tree
      const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.0, 0.7), new THREE.MeshStandardMaterial({ color: 0x6b4b2a, roughness: 0.9 }));
      trunk.position.y = 1.0;
      const leaves = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.8, 2.1), new THREE.MeshStandardMaterial({ color: 0x3b8c2a, roughness: 0.9 }));
      leaves.position.y = 2.5;
      prop.add(trunk, leaves);
    } else if (isDoodle) {
      // Sketchy geometric polyhedra doodles in margins
      const shape = new THREE.Mesh(
        i % 2 === 0 ? new THREE.OctahedronGeometry(0.9) : new THREE.BoxGeometry(1.1, 1.1, 1.1),
        new THREE.MeshStandardMaterial({ color: rgbToInt(DOODLE_PAPER), roughness: 0.95 }),
      );
      shape.position.y = 0.8;
      shape.rotation.set(i, i * 0.7, 0);
      shape.add(new THREE.LineSegments(new THREE.EdgesGeometry(shape.geometry), new THREE.LineBasicMaterial({ color: 0x191c24 })));
      prop.add(shape);
    } else if (engine.ageIndex <= 2) {
      // Pine tree / monolith rock
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.0, 6), new THREE.MeshStandardMaterial({ color: 0x5c3c24 }));
      trunk.position.y = 0.5;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.4, 6), new THREE.MeshStandardMaterial({ color: engine.ageIndex === 1 ? 0x557748 : 0x2d5438, flatShading: true }));
      cone.position.y = 1.9;
      prop.add(trunk, cone);
    } else {
      // Sci-fi / Mystic monolith pylon
      const h = 1.8 + (i % 4) * 0.9;
      const pylon = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, h, 0.9),
        new THREE.MeshStandardMaterial({ color: 0x141b2a, roughness: 0.4, metalness: 0.7 }),
      );
      pylon.position.y = h / 2;
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(0.96, 0.22, 0.96),
        new THREE.MeshBasicMaterial({ color: accentInt }),
      );
      cap.position.y = h - 0.15;
      prop.add(pylon, cap);
    }
    group.add(prop);
  }

  return group;
}
