import * as THREE from 'three';
import {
  GRID_COLS, GRID_ROWS, WORLD_WIDTH, WORLD_HEIGHT, CELL_WORLD,
  gridToWorld, rgbToCss, DOODLE_INK, DOODLE_PAPER,
} from '../game/config.js';

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Draws the entire 2D battlefield background (ground, biome details, grid,
 * illustrated 2D road/paths, direction chevrons, spawn/exit pads) onto a single
 * crisp high-resolution 2D CanvasTexture. Zero 3D geometry on the background!
 */
function create2DBattlefieldCanvas(engine) {
  const CELL_PX = 64;
  const W = GRID_COLS * CELL_PX; // 1408
  const H = GRID_ROWS * CELL_PX; // 1152
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const age = engine.currentAge;
  const mode = engine.gameMode;
  const isDoodle = mode === 'DOODLE';
  const isVillage = mode === 'VILLAGE';
  const rand = seededRand((engine.ageIndex + 1) * 7919 + (isDoodle ? 13 : isVillage ? 29 : 1));

  // 1. Base 2D Ground Paint
  if (isDoodle) {
    ctx.fillStyle = rgbToCss(DOODLE_PAPER);
    ctx.fillRect(0, 0, W, H);

    // Subtle paper grain
    ctx.fillStyle = 'rgba(180, 172, 156, 0.14)';
    for (let i = 0; i < 600; i++) {
      ctx.fillRect(rand() * W, rand() * H, 2, 2);
    }

    // Notebook horizontal & vertical faint blue lines
    ctx.strokeStyle = 'rgba(110, 165, 220, 0.42)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= W; x += CELL_PX) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += CELL_PX) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Double red notebook margin line
    ctx.strokeStyle = 'rgba(218, 72, 82, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(CELL_PX * 1.15, 0); ctx.lineTo(CELL_PX * 1.15, H); ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(CELL_PX * 1.24, 0); ctx.lineTo(CELL_PX * 1.24, H); ctx.stroke();

    // Binder punch holes on left margin
    for (let i = 0; i < 4; i++) {
      const hy = H * (0.16 + i * 0.225);
      ctx.fillStyle = '#d4d0c5';
      ctx.beginPath(); ctx.arc(CELL_PX * 0.55, hy, 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(25,28,36,0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  } else if (isVillage) {
    // Rich 2D Minecraft Plains grass tiles
    const shades = ['#5da838', '#549c31', '#65b33e', '#4f942c', '#6ab942'];
    for (let gx = 0; gx < GRID_COLS; gx++) {
      for (let gy = 0; gy < GRID_ROWS; gy++) {
        const px = gx * CELL_PX;
        const py = gy * CELL_PX;
        ctx.fillStyle = shades[(gx * 5 + gy * 11) % shades.length];
        ctx.fillRect(px, py, CELL_PX, CELL_PX);
        // Pixelated grass flecks inside each tile
        for (let k = 0; k < 6; k++) {
          ctx.fillStyle = k % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(20,50,10,0.09)';
          ctx.fillRect(px + Math.floor(rand() * 8) * 8, py + Math.floor(rand() * 8) * 8, 8, 8);
        }
        // Subtle flowers on non-path grass
        if (gx !== 11 && gy !== 9 && rand() < 0.08) {
          const fx = px + 14 + rand() * 36;
          const fy = py + 14 + rand() * 36;
          ctx.fillStyle = rand() < 0.5 ? '#ffeb3b' : '#ff5252';
          ctx.fillRect(fx, fy, 6, 6);
        }
      }
    }
    // Crisp tile grid
    ctx.strokeStyle = 'rgba(30, 62, 16, 0.22)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= W; x += CELL_PX) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += CELL_PX) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  } else {
    // Era-specific illustrated 2D terrain
    const [br, bg, bb] = age.bg_color;
    const r = Math.min(255, Math.round(br * 1.55 + 22));
    const g = Math.min(255, Math.round(bg * 1.55 + 22));
    const b = Math.min(255, Math.round(bb * 1.55 + 26));

    // Radial vignette background gradient
    const grad = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.1, W * 0.5, H * 0.5, W * 0.72);
    grad.addColorStop(0, `rgb(${Math.min(255, r + 14)}, ${Math.min(255, g + 14)}, ${Math.min(255, b + 16)})`);
    grad.addColorStop(1, `rgb(${Math.max(0, r - 18)}, ${Math.max(0, g - 18)}, ${Math.max(0, b - 18)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle biome texture patches (stones, foliage patches, circuit traces)
    for (let i = 0; i < 240; i++) {
      const px = rand() * W;
      const py = rand() * H;
      const rad = 10 + rand() * 34;
      const delta = i % 2 === 0 ? 12 : -12;
      ctx.fillStyle = `rgba(${Math.max(0, Math.min(255, r + delta))}, ${Math.max(0, Math.min(255, g + delta))}, ${Math.max(0, Math.min(255, b + delta))}, 0.22)`;
      ctx.beginPath();
      ctx.ellipse(px, py, rad, rad * 0.75, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sci-fi / Cyber / Astral circuit lines for late eras
    const [ar, ag, ab] = age.ui_accent;
    if (engine.ageIndex >= 4) {
      ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.14)`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 28; i++) {
        const sx = Math.floor(rand() * GRID_COLS) * CELL_PX;
        const sy = Math.floor(rand() * GRID_ROWS) * CELL_PX;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + (rand() < 0.5 ? CELL_PX * 2 : -CELL_PX * 2), sy);
        ctx.lineTo(sx + (rand() < 0.5 ? CELL_PX * 2 : -CELL_PX * 2), sy + CELL_PX);
        ctx.stroke();
      }
    }

    // Crisp buildable grid lines
    ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.22)`;
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= W; x += CELL_PX) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += CELL_PX) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  }

  // 2. Illustrated 2D Road / Path
  if (isVillage) {
    // 4-way Minecraft dirt paths meeting at center (11, 9)
    const drawDirtTile = (gx, gy) => {
      const px = gx * CELL_PX;
      const py = gy * CELL_PX;
      ctx.fillStyle = '#c2985c';
      ctx.fillRect(px + 2, py + 2, CELL_PX - 4, CELL_PX - 4);
      ctx.strokeStyle = '#8c693a';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 2, py + 2, CELL_PX - 4, CELL_PX - 4);
      for (let k = 0; k < 5; k++) {
        ctx.fillStyle = k % 2 === 0 ? '#a87f47' : '#d4ac70';
        ctx.fillRect(px + 8 + ((gx * 13 + k * 19) % 44), py + 8 + ((gy * 17 + k * 23) % 44), 6, 6);
      }
    };
    for (let x = 0; x < GRID_COLS; x++) drawDirtTile(x, 9);
    for (let y = 0; y < GRID_ROWS; y++) drawDirtTile(11, y);

    // Center house cobblestone plaza
    ctx.fillStyle = '#8b8e96';
    ctx.fillRect(10 * CELL_PX, 8 * CELL_PX, CELL_PX * 2, CELL_PX * 3);
    ctx.strokeStyle = '#5a5d66';
    ctx.lineWidth = 3;
    ctx.strokeRect(10 * CELL_PX, 8 * CELL_PX, CELL_PX * 2, CELL_PX * 3);
  } else {
    const [pr, pg, pb] = age.path_color;
    const [ar, ag, ab] = age.ui_accent;

    // Continuous smooth 2D road stroke along waypoints
    if (engine.pathWaypoints.length >= 2) {
      const tracePath = () => {
        ctx.beginPath();
        engine.pathWaypoints.forEach(([gx, gy], idx) => {
          const cx = (gx + 0.5) * CELL_PX;
          const cy = (gy + 0.5) * CELL_PX;
          if (idx === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        });
      };

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (isDoodle) {
        // Outer ink border + inner shaded paper path + dashed pencil center
        tracePath();
        ctx.strokeStyle = rgbToCss(DOODLE_INK);
        ctx.lineWidth = CELL_PX * 0.92;
        ctx.stroke();

        tracePath();
        ctx.strokeStyle = '#ece7db';
        ctx.lineWidth = CELL_PX * 0.80;
        ctx.stroke();

        tracePath();
        ctx.setLineDash([10, 10]);
        ctx.strokeStyle = 'rgba(25, 28, 36, 0.45)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        // Outer rim / glow border
        tracePath();
        ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.55)`;
        ctx.lineWidth = CELL_PX * 0.94;
        ctx.stroke();

        // Road surface
        tracePath();
        ctx.strokeStyle = `rgb(${Math.min(255, Math.round(pr * 1.25 + 14))}, ${Math.min(255, Math.round(pg * 1.25 + 14))}, ${Math.min(255, Math.round(pb * 1.25 + 14))})`;
        ctx.lineWidth = CELL_PX * 0.80;
        ctx.stroke();

        // Center dashed lane guide
        tracePath();
        ctx.setLineDash([12, 14]);
        ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.35)`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // 2D Direction chevrons along ordered path cells
    for (let i = 1; i < engine.orderedPathCells.length - 1; i += 3) {
      const [gx, gy] = engine.orderedPathCells[i];
      const [nx, ny] = engine.orderedPathCells[i + 1];
      const cx = (gx + 0.5) * CELL_PX;
      const cy = (gy + 0.5) * CELL_PX;
      const ang = Math.atan2(ny - gy, nx - gx);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.fillStyle = isDoodle ? 'rgba(25,28,36,0.7)' : `rgba(${ar}, ${ag}, ${ab}, 0.82)`;
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(-7, -7);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-7, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Spawn & Core pads painted cleanly on 2D map
    if (engine.pathWaypoints.length > 0) {
      const [sx, sy] = engine.pathWaypoints[0];
      const scx = (sx + 0.5) * CELL_PX;
      const scy = (sy + 0.5) * CELL_PX;
      ctx.strokeStyle = isDoodle ? '#c92a35' : '#ff324b';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(scx, scy, 22, 0, Math.PI * 2); ctx.stroke();

      const [ex, ey] = engine.pathWaypoints[engine.pathWaypoints.length - 1];
      const ecx = (ex + 0.5) * CELL_PX;
      const ecy = (ey + 0.5) * CELL_PX;
      ctx.strokeStyle = isDoodle ? rgbToCss(DOODLE_INK) : `rgb(${ar}, ${ag}, ${ab})`;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(ecx, ecy, 25, 0, Math.PI * 2); ctx.stroke();
    }
  }

  // Outer crisp 2D frame border
  ctx.strokeStyle = isDoodle ? rgbToCss(DOODLE_INK) : (isVillage ? '#3c6b22' : rgbToCss(age.ui_accent, 0.7));
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, W - 6, H - 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Helper to create a 2.5D upright billboard sprite from a 2D canvas drawing function.
 */
function make25DSprite(sizePx, drawFn, worldW, worldH, shadowScale = 1.0) {
  const canvas = document.createElement('canvas');
  canvas.width = sizePx;
  canvas.height = sizePx;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, sizePx);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const group = new THREE.Group();

  if (shadowScale > 0) {
    const shGeo = new THREE.CircleGeometry(worldW * 0.42 * shadowScale, 20);
    shGeo.rotateX(-Math.PI / 2);
    const shMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false });
    const sh = new THREE.Mesh(shGeo, shMat);
    sh.position.y = 0.02;
    group.add(sh);
  }

  const spMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(spMat);
  sprite.center.set(0.5, 0.08);
  sprite.scale.set(worldW, worldH, 1);
  sprite.position.y = 0.04;
  group.add(sprite);
  group.userData.sprite = sprite;
  return group;
}

function build25DCoreReactor(accentCss, isDoodle) {
  return make25DSprite(192, (ctx, s) => {
    const cx = s / 2;
    // Pedestal
    ctx.fillStyle = isDoodle ? '#f6f4ee' : '#1a2436';
    ctx.strokeStyle = isDoodle ? '#191c24' : accentCss;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(cx, s * 0.78, 52, 22, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Glowing crystal spire
    ctx.fillStyle = isDoodle ? '#191c24' : accentCss;
    ctx.beginPath();
    ctx.moveTo(cx, s * 0.12);
    ctx.lineTo(cx + 32, s * 0.48);
    ctx.lineTo(cx, s * 0.76);
    ctx.lineTo(cx - 32, s * 0.48);
    ctx.closePath();
    ctx.fill();

    // Inner highlight facet
    ctx.fillStyle = isDoodle ? '#f6f4ee' : 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.moveTo(cx, s * 0.18);
    ctx.lineTo(cx + 14, s * 0.48);
    ctx.lineTo(cx, s * 0.62);
    ctx.lineTo(cx - 10, s * 0.48);
    ctx.closePath();
    ctx.fill();

    // Orbiting energy ring
    ctx.strokeStyle = isDoodle ? '#191c24' : '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, s * 0.48, 56, 18, -0.25, 0, Math.PI * 2);
    ctx.stroke();
  }, 3.6, 3.6, 1.1);
}

function build25DVillageHouse() {
  return make25DSprite(224, (ctx, s) => {
    const cx = s / 2;
    // Cobblestone base
    ctx.fillStyle = '#7e818a';
    ctx.strokeStyle = '#2d3038';
    ctx.lineWidth = 5;
    ctx.fillRect(cx - 62, s * 0.56, 124, 58);
    ctx.strokeRect(cx - 62, s * 0.56, 124, 58);

    // Oak plank upper wall
    ctx.fillStyle = '#c49a60';
    ctx.fillRect(cx - 56, s * 0.34, 112, 54);
    ctx.strokeRect(cx - 56, s * 0.34, 112, 54);

    // Corner oak beams
    ctx.fillStyle = '#6f4c2b';
    ctx.fillRect(cx - 62, s * 0.34, 16, 80);
    ctx.fillRect(cx + 46, s * 0.34, 16, 80);

    // Wooden door & glowing window
    ctx.fillStyle = '#5c3c20';
    ctx.fillRect(cx - 16, s * 0.62, 32, 52);
    ctx.strokeRect(cx - 16, s * 0.62, 32, 52);
    ctx.fillStyle = '#ffe27a';
    ctx.fillRect(cx - 40, s * 0.42, 22, 20);
    ctx.fillRect(cx + 18, s * 0.42, 22, 20);

    // Pitched voxel roof
    ctx.fillStyle = '#8f6238';
    ctx.beginPath();
    ctx.moveTo(cx - 76, s * 0.38);
    ctx.lineTo(cx, s * 0.08);
    ctx.lineTo(cx + 76, s * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sunlit roof slope
    ctx.fillStyle = '#ab7948';
    ctx.beginPath();
    ctx.moveTo(cx - 70, s * 0.36);
    ctx.lineTo(cx, s * 0.12);
    ctx.lineTo(cx, s * 0.36);
    ctx.closePath();
    ctx.fill();
  }, 4.8, 4.8, 1.15);
}

function build25DProp(mode, ageIndex, idx, accentCss) {
  return make25DSprite(128, (ctx, s) => {
    const cx = s / 2;
    if (mode === 'VILLAGE') {
      // 2.5D Minecraft Oak Tree
      ctx.fillStyle = '#6b4928';
      ctx.strokeStyle = '#2d1e10';
      ctx.lineWidth = 4;
      ctx.fillRect(cx - 12, s * 0.56, 24, 46);
      ctx.strokeRect(cx - 12, s * 0.56, 24, 46);
      ctx.fillStyle = '#3f8f2d';
      ctx.fillRect(cx - 38, s * 0.16, 76, 48);
      ctx.strokeRect(cx - 38, s * 0.16, 76, 48);
      ctx.fillStyle = '#53ad3d';
      ctx.fillRect(cx - 30, s * 0.22, 28, 22);
    } else if (mode === 'DOODLE') {
      // Sketchy paper doodle icon
      ctx.fillStyle = '#f6f4ee';
      ctx.strokeStyle = '#191c24';
      ctx.lineWidth = 4;
      ctx.beginPath();
      if (idx % 2 === 0) {
        ctx.moveTo(cx, s * 0.18);
        ctx.lineTo(cx + 30, s * 0.82);
        ctx.lineTo(cx - 30, s * 0.82);
      } else {
        ctx.rect(cx - 24, s * 0.28, 48, 52);
      }
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (ageIndex <= 2) {
      // Layered 2.5D Pine Tree
      ctx.fillStyle = '#5c3c24';
      ctx.fillRect(cx - 8, s * 0.68, 16, 28);
      ctx.fillStyle = ageIndex === 1 ? '#5b7d4a' : '#2e5c3c';
      ctx.strokeStyle = '#14261a';
      ctx.lineWidth = 3;
      for (let t = 0; t < 2; t++) {
        const y = s * (0.22 + t * 0.22);
        const w = 28 + t * 12;
        ctx.beginPath();
        ctx.moveTo(cx, y - 16);
        ctx.lineTo(cx + w, y + 32);
        ctx.lineTo(cx - w, y + 32);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    } else {
      // Sci-fi / Mystic 2.5D Obelisk Pylon
      ctx.fillStyle = '#172033';
      ctx.strokeStyle = accentCss;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 18, s * 0.86);
      ctx.lineTo(cx - 12, s * 0.22);
      ctx.lineTo(cx, s * 0.10);
      ctx.lineTo(cx + 12, s * 0.22);
      ctx.lineTo(cx + 18, s * 0.86);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = accentCss;
      ctx.fillRect(cx - 4, s * 0.30, 8, 36);
    }
  }, 2.4, 2.4, 0.85);
}

export function buildTerrainGroup(engine) {
  const group = new THREE.Group();
  const age = engine.currentAge;
  const mode = engine.gameMode;
  const isDoodle = mode === 'DOODLE';
  const isVillage = mode === 'VILLAGE';
  const accentCss = rgbToCss(age.ui_accent);

  // Pure flat 2D battlefield plane (y = 0)
  const bgTex = create2DBattlefieldCanvas(engine);
  const planeGeo = new THREE.PlaneGeometry(WORLD_WIDTH, WORLD_HEIGHT);
  planeGeo.rotateX(-Math.PI / 2);
  const planeMat = new THREE.MeshBasicMaterial({ map: bgTex });
  const groundPlane = new THREE.Mesh(planeGeo, planeMat);
  groundPlane.position.y = 0;
  group.add(groundPlane);

  // 2.5D Core Reactor OR 2.5D Village House standing upright on the 2D ground
  if (isVillage) {
    const hp = gridToWorld(11, 9, 0);
    const house = build25DVillageHouse();
    house.position.set(hp.x, 0, hp.z);
    group.add(house);
    group.userData.villageHouse = house;
  } else if (engine.pathWaypoints.length > 0) {
    const [ex, ey] = engine.pathWaypoints[engine.pathWaypoints.length - 1];
    const ep = gridToWorld(ex, ey, 0);
    const reactor = build25DCoreReactor(accentCss, isDoodle);
    reactor.position.set(ep.x, 0, ep.z);
    group.add(reactor);
    group.userData.reactor = reactor;
  }

  // 2.5D perimeter decorative standees framing the 2D board
  for (let i = 0; i < 18; i++) {
    const side = i % 4;
    const t = ((i * 43 + 11) % 100) / 100;
    let wx, wz;
    if (side === 0) { wx = (t - 0.5) * (WORLD_WIDTH + 3); wz = -(WORLD_HEIGHT / 2 + 1.5); }
    else if (side === 1) { wx = (t - 0.5) * (WORLD_WIDTH + 3); wz = WORLD_HEIGHT / 2 + 1.5; }
    else if (side === 2) { wx = -(WORLD_WIDTH / 2 + 1.6); wz = (t - 0.5) * (WORLD_HEIGHT + 2); }
    else { wx = WORLD_WIDTH / 2 + 1.6; wz = (t - 0.5) * (WORLD_HEIGHT + 2); }

    const prop = build25DProp(mode, engine.ageIndex, i, accentCss);
    prop.position.set(wx, 0, wz);
    group.add(prop);
  }

  return group;
}
