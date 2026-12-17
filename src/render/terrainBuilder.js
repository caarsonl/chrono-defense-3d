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
function drawMysticRuneCircle(ctx, cx, cy, r, strokeCss, rand) {
  ctx.save();
  ctx.strokeStyle = strokeCss;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  // Inscribed geometric star / triangle
  const sides = rand() < 0.5 ? 3 : 4;
  const rot = rand() * Math.PI;
  ctx.beginPath();
  for (let i = 0; i <= sides; i++) {
    const a = rot + (i / sides) * Math.PI * 2;
    const px = cx + Math.cos(a) * r * 0.88;
    const py = cy + Math.sin(a) * r * 0.88;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Small cardinal rune dots
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + rot;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * r * 0.52, cy + Math.sin(a) * r * 0.52, 2.0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function create2DBattlefieldCanvas(engine) {
  const CELL_PX = 64;
  const W = GRID_COLS * CELL_PX; // 1408
  const H = GRID_ROWS * CELL_PX; // 1152
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const age = engine.currentAge;
  const ageName = (age?.name || '').toUpperCase();
  const mode = engine.gameMode;
  const isDoodle = mode === 'DOODLE';
  const isVillage = mode === 'VILLAGE';
  const rand = seededRand((engine.ageIndex + 1) * 7919 + (isDoodle ? 13 : isVillage ? 29 : (ageName.length * 97)));

  // 1. Base 2D Ground Paint
  if (isDoodle) {
    ctx.fillStyle = rgbToCss(DOODLE_PAPER);
    ctx.fillRect(0, 0, W, H);

    // Subtle paper grain
    ctx.fillStyle = 'rgba(180, 172, 156, 0.14)';
    for (let i = 0; i < 650; i++) {
      ctx.fillRect(rand() * W, rand() * H, 2, 2);
    }

    // Faint coffee ring watermark in corner
    ctx.strokeStyle = 'rgba(165, 118, 72, 0.08)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(W * 0.86, H * 0.18, 58, 0, Math.PI * 2);
    ctx.stroke();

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
        // Subtle flowers on non-path / non-plaza grass
        const inPlaza = gx >= 10 && gx <= 12 && gy >= 8 && gy <= 10;
        if (!inPlaza && gx !== 11 && gy !== 9 && rand() < 0.08) {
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
    const [ar, ag, ab] = age.ui_accent;
    const r = Math.min(255, Math.round(br * 1.55 + 22));
    const g = Math.min(255, Math.round(bg * 1.55 + 22));
    const b = Math.min(255, Math.round(bb * 1.55 + 26));

    // Radial vignette background gradient
    const grad = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.1, W * 0.5, H * 0.5, W * 0.72);
    grad.addColorStop(0, `rgb(${Math.min(255, r + 14)}, ${Math.min(255, g + 14)}, ${Math.min(255, b + 16)})`);
    grad.addColorStop(1, `rgb(${Math.max(0, r - 18)}, ${Math.max(0, g - 18)}, ${Math.max(0, b - 18)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle organic tonal patches across all eras
    for (let i = 0; i < 180; i++) {
      const px = rand() * W;
      const py = rand() * H;
      const rad = 12 + rand() * 36;
      const delta = i % 2 === 0 ? 11 : -11;
      ctx.fillStyle = `rgba(${Math.max(0, Math.min(255, r + delta))}, ${Math.max(0, Math.min(255, g + delta))}, ${Math.max(0, Math.min(255, b + delta))}, 0.20)`;
      ctx.beginPath();
      ctx.ellipse(px, py, rad, rad * 0.72, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Era-distinct flat 2D surface illustration
    if (ageName.includes('STONE')) {
      // Rough strata contours & scattered flint/river stones
      ctx.strokeStyle = 'rgba(215, 165, 105, 0.10)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        const y0 = rand() * H;
        ctx.beginPath();
        ctx.moveTo(0, y0);
        ctx.bezierCurveTo(W * 0.3, y0 + (rand() - 0.5) * 90, W * 0.7, y0 + (rand() - 0.5) * 90, W, y0 + (rand() - 0.5) * 60);
        ctx.stroke();
      }
      for (let i = 0; i < 75; i++) {
        const sx = rand() * W;
        const sy = rand() * H;
        const sw = 4 + rand() * 8;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(130, 120, 108, 0.24)' : 'rgba(65, 52, 38, 0.28)';
        ctx.beginPath();
        ctx.ellipse(sx, sy, sw, sw * 0.68, rand() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (ageName.includes('CLASSICAL')) {
      // Classical marble flagstones & subtle gold/cream marble veining
      for (let gx = 0; gx < GRID_COLS; gx++) {
        for (let gy = 0; gy < GRID_ROWS; gy++) {
          const px = gx * CELL_PX;
          const py = gy * CELL_PX;
          if ((gx + gy) % 2 === 0) {
            ctx.fillStyle = 'rgba(245, 226, 188, 0.05)';
            ctx.fillRect(px + 2, py + 2, CELL_PX - 4, CELL_PX - 4);
          }
          if (rand() < 0.35) {
            ctx.strokeStyle = 'rgba(242, 222, 178, 0.10)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(px + rand() * 18, py + rand() * CELL_PX);
            ctx.quadraticCurveTo(px + CELL_PX * 0.5, py + rand() * CELL_PX, px + CELL_PX - rand() * 14, py + rand() * CELL_PX);
            ctx.stroke();
          }
        }
      }
      // Subtle Greek meander corner inlays
      ctx.strokeStyle = 'rgba(235, 180, 50, 0.16)';
      ctx.lineWidth = 2;
      for (const [mx, my] of [[CELL_PX * 1.5, CELL_PX * 1.5], [W - CELL_PX * 1.5, CELL_PX * 1.5], [CELL_PX * 1.5, H - CELL_PX * 1.5], [W - CELL_PX * 1.5, H - CELL_PX * 1.5]]) {
        ctx.strokeRect(mx - 22, my - 22, 44, 44);
        ctx.strokeRect(mx - 12, my - 12, 24, 24);
      }
    } else if (ageName.includes('MEDIEVAL')) {
      // Forest meadow flagstones & moss tufts
      for (let i = 0; i < 65; i++) {
        const fx = Math.floor(rand() * GRID_COLS) * CELL_PX + 10 + rand() * 24;
        const fy = Math.floor(rand() * GRID_ROWS) * CELL_PX + 10 + rand() * 24;
        ctx.fillStyle = 'rgba(135, 145, 148, 0.18)';
        ctx.beginPath();
        ctx.roundRect(fx, fy, 12 + rand() * 12, 9 + rand() * 9, 4);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(85, 145, 82, 0.18)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 90; i++) {
        const gx = rand() * W;
        const gy = rand() * H;
        ctx.beginPath();
        ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy - 7);
        ctx.moveTo(gx, gy); ctx.lineTo(gx + 3, gy - 8);
        ctx.stroke();
      }
    } else if (ageName.includes('INDUSTRIAL')) {
      // Riveted iron floor plates & subtle metallic sheen
      for (let gx = 0; gx < GRID_COLS; gx++) {
        for (let gy = 0; gy < GRID_ROWS; gy++) {
          const px = gx * CELL_PX;
          const py = gy * CELL_PX;
          ctx.fillStyle = (gx + gy) % 2 === 0 ? 'rgba(255, 255, 255, 0.028)' : 'rgba(0, 0, 0, 0.05)';
          ctx.fillRect(px + 2, py + 2, CELL_PX - 4, CELL_PX - 4);
          ctx.strokeStyle = 'rgba(165, 155, 145, 0.13)';
          ctx.lineWidth = 1;
          ctx.strokeRect(px + 3, py + 3, CELL_PX - 6, CELL_PX - 6);
          // 4 corner rivets
          ctx.fillStyle = 'rgba(215, 140, 75, 0.22)';
          for (const [rx, ry] of [[px + 7, py + 7], [px + CELL_PX - 9, py + 7], [px + 7, py + CELL_PX - 9], [px + CELL_PX - 9, py + CELL_PX - 9]]) {
            ctx.fillRect(rx, ry, 2.5, 2.5);
          }
        }
      }
    } else if (ageName.includes('MODERN')) {
      // Clean tactical tarmac / concrete slabs & survey crosshairs
      ctx.strokeStyle = 'rgba(170, 195, 225, 0.09)';
      ctx.lineWidth = 1.5;
      for (let gx = 0; gx < GRID_COLS; gx += 2) {
        for (let gy = 0; gy < GRID_ROWS; gy += 2) {
          const px = gx * CELL_PX;
          const py = gy * CELL_PX;
          ctx.strokeRect(px + 1, py + 1, CELL_PX * 2 - 2, CELL_PX * 2 - 2);
          ctx.fillStyle = 'rgba(65, 160, 240, 0.18)';
          ctx.fillRect(px - 4, py - 1, 8, 2);
          ctx.fillRect(px - 1, py - 4, 2, 8);
        }
      }
    } else if (ageName.includes('CYBERNETIC')) {
      // Cyber neon PCB circuit traces + solder node pads
      ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.18)`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 34; i++) {
        const sx = Math.floor(rand() * GRID_COLS) * CELL_PX + CELL_PX * 0.5;
        const sy = Math.floor(rand() * GRID_ROWS) * CELL_PX + CELL_PX * 0.5;
        const dx = (rand() < 0.5 ? 1 : -1) * CELL_PX * (1 + Math.floor(rand() * 2));
        const dy = (rand() < 0.5 ? 1 : -1) * CELL_PX;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + dx, sy);
        ctx.lineTo(sx + dx, sy + dy);
        ctx.stroke();
        ctx.fillStyle = i % 2 === 0 ? 'rgba(0, 240, 255, 0.28)' : `rgba(${ar}, ${ag}, ${ab}, 0.30)`;
        ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(sx + dx, sy + dy, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (ageName.includes('ASTRAL')) {
      // Deep cosmic nebula washes, starfield & faint constellations
      for (let n = 0; n < 4; n++) {
        const nx = W * (0.18 + rand() * 0.64);
        const ny = H * (0.18 + rand() * 0.64);
        const nr = 180 + rand() * 140;
        const ng = ctx.createRadialGradient(nx, ny, 10, nx, ny, nr);
        ng.addColorStop(0, n % 2 === 0 ? 'rgba(0, 215, 255, 0.11)' : 'rgba(140, 75, 255, 0.11)');
        ng.addColorStop(1, 'rgba(6, 9, 18, 0)');
        ctx.fillStyle = ng;
        ctx.fillRect(0, 0, W, H);
      }
      const stars = [];
      for (let i = 0; i < 140; i++) {
        const sx = rand() * W;
        const sy = rand() * H;
        const sr = 0.8 + rand() * 1.9;
        stars.push([sx, sy, sr]);
        ctx.fillStyle = i % 5 === 0 ? 'rgba(0, 243, 255, 0.55)' : 'rgba(235, 248, 255, 0.45)';
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
        if (i % 14 === 0) {
          ctx.strokeStyle = 'rgba(180, 245, 255, 0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sx - 6, sy); ctx.lineTo(sx + 6, sy);
          ctx.moveTo(sx, sy - 6); ctx.lineTo(sx, sy + 6);
          ctx.stroke();
        }
      }
      ctx.strokeStyle = 'rgba(0, 243, 255, 0.10)';
      ctx.lineWidth = 1;
      for (let i = 0; i < stars.length - 1; i += 7) {
        const [x1, y1] = stars[i];
        const [x2, y2] = stars[i + 1];
        if (Math.hypot(x2 - x1, y2 - y1) < 220) {
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        }
      }
    } else if (ageName.includes('ALCHEMICAL')) {
      // Brass gears & copper alchemical pipe lines
      ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.14)`;
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 10; i++) {
        const gx = Math.floor(rand() * (GRID_COLS - 2) + 1) * CELL_PX;
        const gy = Math.floor(rand() * (GRID_ROWS - 2) + 1) * CELL_PX;
        const gr = 18 + rand() * 14;
        ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(gx, gy, gr * 0.45, 0, Math.PI * 2); ctx.stroke();
      }
    } else {
      // Mystic branch (Occult Renaissance, Celestial Pantheon, Void Divinity): Mystic runes + starlight
      for (let i = 0; i < 65; i++) {
        ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, 0.30)`;
        ctx.beginPath();
        ctx.arc(rand() * W, rand() * H, 1 + rand() * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 10; i++) {
        const rx = (2 + Math.floor(rand() * (GRID_COLS - 4))) * CELL_PX;
        const ry = (2 + Math.floor(rand() * (GRID_ROWS - 4))) * CELL_PX;
        drawMysticRuneCircle(ctx, rx, ry, 22 + rand() * 16, `rgba(${ar}, ${ag}, ${ab}, 0.16)`, rand);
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

    // Center 3x3 cobblestone plaza covering cells (10..12, 8..10), centered on (11, 9)
    const plazaX = 10 * CELL_PX;
    const plazaY = 8 * CELL_PX;
    const plazaSize = CELL_PX * 3; // 192x192 covering cols 10, 11, 12 and rows 8, 9, 10

    ctx.fillStyle = 'rgba(20, 34, 12, 0.36)';
    ctx.fillRect(plazaX - 4, plazaY - 4, plazaSize + 8, plazaSize + 8);

    ctx.fillStyle = '#7e818a';
    ctx.fillRect(plazaX, plazaY, plazaSize, plazaSize);

    // Crisp staggered 2D cobblestone pavers across the 3x3 plaza
    const stoneShades = ['#8e929c', '#747882', '#848892', '#6a6e78'];
    const rowH = 16;
    const rows = plazaSize / rowH;
    for (let rIdx = 0; rIdx < rows; rIdx++) {
      const sy = plazaY + rIdx * rowH;
      const offset = (rIdx % 2) * 12;
      for (let sx = plazaX - offset; sx < plazaX + plazaSize; sx += 24) {
        const bx = Math.max(plazaX + 2, sx + 1);
        const bw = Math.min(plazaX + plazaSize - 2, sx + 23) - bx;
        if (bw <= 2) continue;
        ctx.fillStyle = stoneShades[(rIdx * 3 + Math.floor((sx - plazaX) / 24) * 5 + 16) % stoneShades.length];
        ctx.fillRect(bx, sy + 1, bw, rowH - 2);
      }
    }

    // Inner plaza highlight & crisp stone curb border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(plazaX + 3, plazaY + 3, plazaSize - 6, plazaSize - 6);

    ctx.strokeStyle = '#4c5059';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(plazaX, plazaY, plazaSize, plazaSize);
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
        ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.62)`;
        ctx.lineWidth = CELL_PX * 0.94;
        ctx.stroke();

        // Road surface
        tracePath();
        ctx.strokeStyle = `rgb(${Math.min(255, Math.round(pr * 1.25 + 14))}, ${Math.min(255, Math.round(pg * 1.25 + 14))}, ${Math.min(255, Math.round(pb * 1.25 + 14))})`;
        ctx.lineWidth = CELL_PX * 0.80;
        ctx.stroke();

        // Era-distinct road details
        if (ageName.includes('MEDIEVAL') || ageName.includes('CLASSICAL')) {
          // Cobblestone / ashlar stone joints along ordered path cells
          for (let i = 0; i < engine.orderedPathCells.length; i++) {
            const [gx, gy] = engine.orderedPathCells[i];
            const cx = (gx + 0.5) * CELL_PX;
            const cy = (gy + 0.5) * CELL_PX;
            ctx.strokeStyle = ageName.includes('CLASSICAL') ? 'rgba(235, 200, 120, 0.24)' : 'rgba(30, 35, 42, 0.34)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.roundRect(cx - 18, cy - 16, 16, 13, 4);
            ctx.roundRect(cx + 2, cy - 14, 16, 12, 4);
            ctx.roundRect(cx - 14, cy + 3, 18, 13, 4);
            ctx.stroke();
          }
        } else if (ageName.includes('INDUSTRIAL') || ageName.includes('ALCHEMICAL')) {
          // Iron / bronze cross-ties along road
          tracePath();
          ctx.setLineDash([4, 16]);
          ctx.strokeStyle = 'rgba(220, 165, 95, 0.30)';
          ctx.lineWidth = CELL_PX * 0.68;
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (ageName.includes('MODERN')) {
          // Crisp dual highway shoulder stripes
          tracePath();
          ctx.strokeStyle = 'rgba(220, 236, 255, 0.26)';
          ctx.lineWidth = CELL_PX * 0.66;
          ctx.stroke();
          tracePath();
          ctx.strokeStyle = `rgb(${Math.min(255, Math.round(pr * 1.25 + 14))}, ${Math.min(255, Math.round(pg * 1.25 + 14))}, ${Math.min(255, Math.round(pb * 1.25 + 14))})`;
          ctx.lineWidth = CELL_PX * 0.58;
          ctx.stroke();
        } else if (ageName.includes('CYBERNETIC') || ageName.includes('ASTRAL') || ageName.includes('VOID')) {
          // Inner neon data-bus glow rail
          tracePath();
          ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.22)`;
          ctx.lineWidth = CELL_PX * 0.44;
          ctx.stroke();
        }

        // Center dashed lane guide
        tracePath();
        ctx.setLineDash([12, 14]);
        ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.40)`;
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
      ctx.fillStyle = isDoodle ? 'rgba(25,28,36,0.72)' : `rgba(${ar}, ${ag}, ${ab}, 0.85)`;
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
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(scx, scy, 14, 0, Math.PI * 2); ctx.stroke();

      const [ex, ey] = engine.pathWaypoints[engine.pathWaypoints.length - 1];
      const ecx = (ex + 0.5) * CELL_PX;
      const ecy = (ey + 0.5) * CELL_PX;
      ctx.strokeStyle = isDoodle ? rgbToCss(DOODLE_INK) : `rgb(${ar}, ${ag}, ${ab})`;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(ecx, ecy, 25, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ecx, ecy, 16, 0, Math.PI * 2); ctx.stroke();
    }
  }

  // Outer crisp 2D frame border
  ctx.strokeStyle = isDoodle ? rgbToCss(DOODLE_INK) : (isVillage ? '#3c6b22' : rgbToCss(age.ui_accent, 0.72));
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

function build25DProp(mode, ageIndex, idx, accentCss, ageName = '') {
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
    } else if (ageName.includes('CLASSICAL')) {
      // Classical marble column or Mediterranean cypress
      if (idx % 2 === 0) {
        ctx.fillStyle = '#ddd4bc';
        ctx.strokeStyle = '#4a3d28';
        ctx.lineWidth = 3.5;
        ctx.fillRect(cx - 18, s * 0.78, 36, 14); ctx.strokeRect(cx - 18, s * 0.78, 36, 14);
        ctx.fillRect(cx - 12, s * 0.24, 24, 54); ctx.strokeRect(cx - 12, s * 0.24, 24, 54);
        ctx.fillRect(cx - 20, s * 0.16, 40, 12); ctx.strokeRect(cx - 20, s * 0.16, 40, 12);
      } else {
        ctx.fillStyle = '#5c3c24';
        ctx.fillRect(cx - 7, s * 0.72, 14, 22);
        ctx.fillStyle = '#3d6e46';
        ctx.strokeStyle = '#192e1d';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx, s * 0.44, 18, 36, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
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
      // Sci-fi / Industrial / Mystic 2.5D Obelisk Pylon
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

    const prop = build25DProp(mode, engine.ageIndex, i, accentCss, (age.name || '').toUpperCase());
    prop.position.set(wx, 0, wz);
    group.add(prop);
  }

  return group;
}
