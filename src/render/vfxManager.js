import * as THREE from 'three';
import { GRID_SIZE, CELL_WORLD, gameToWorld, rgbToInt, rgbToCss, DOODLE_INK } from '../game/config.js';

const VIEW_UP_NORMAL = new THREE.Vector3(0, 0.964, 0.263).normalize();

function makeLightningRibbonGeo(points, halfWidth) {
  const count = points.length;
  const positions = new Float32Array(count * 2 * 3);
  const indices = [];
  const segDir = new THREE.Vector3();
  const perp = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    const pCurr = points[i];
    const pPrev = points[Math.max(0, i - 1)];
    const pNext = points[Math.min(count - 1, i + 1)];
    segDir.subVectors(pNext, pPrev);
    if (segDir.lengthSq() < 1e-6) segDir.set(1, 0, 0);
    else segDir.normalize();

    perp.crossVectors(segDir, VIEW_UP_NORMAL);
    if (perp.lengthSq() < 1e-6) perp.set(1, 0, 0);
    else perp.normalize();

    const taper = i === 0 || i === count - 1 ? 0.45 : 1.0;
    const hw = halfWidth * taper;
    const vi = i * 6;
    positions[vi] = pCurr.x - perp.x * hw;
    positions[vi + 1] = pCurr.y - perp.y * hw;
    positions[vi + 2] = pCurr.z - perp.z * hw;
    positions[vi + 3] = pCurr.x + perp.x * hw;
    positions[vi + 4] = pCurr.y + perp.y * hw;
    positions[vi + 5] = pCurr.z + perp.z * hw;
  }

  for (let i = 0; i < count - 1; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  return geo;
}

export class VFXManager {
  constructor(scene, overlayContainer) {
    this.scene = scene;
    this.overlay = overlayContainer;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.shockMeshes = new Map();
    this.hazardMeshes = new Map();
    this.particleMeshes = new Map();
    this.beamMeshes = new Map();
    this.lightningMeshes = new Map();
    this.floatEls = new Map();
    this.barEls = new Map();

    // Shared geometries (never disposed per-instance)
    this.ringGeo = new THREE.RingGeometry(0.86, 1.0, 28);
    this.ringGeo.rotateX(-Math.PI / 2);
    this.ringGeo.userData = { shared: true };

    this.discGeo = new THREE.CircleGeometry(1.0, 24);
    this.discGeo.rotateX(-Math.PI / 2);
    this.discGeo.userData = { shared: true };

    this.partGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
    this.partGeo.userData = { shared: true };

    // Selected tower / preview range indicator
    this.rangeRing = new THREE.Mesh(
      new THREE.RingGeometry(0.96, 1.0, 48),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.7, depthWrite: false }),
    );
    this.rangeRing.rotation.x = -Math.PI / 2;
    this.rangeRing.position.y = 0.09;
    this.rangeRing.visible = false;
    this.group.add(this.rangeRing);

    this.rangeFill = new THREE.Mesh(
      new THREE.CircleGeometry(1.0, 48),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.1, depthWrite: false }),
    );
    this.rangeFill.rotation.x = -Math.PI / 2;
    this.rangeFill.position.y = 0.08;
    this.rangeFill.visible = false;
    this.group.add(this.rangeFill);

    // Hover / pending placement tile indicator (flat 2D highlight on ground)
    const hoverGeo = new THREE.PlaneGeometry(CELL_WORLD * 0.94, CELL_WORLD * 0.94);
    hoverGeo.rotateX(-Math.PI / 2);
    this.hoverTile = new THREE.Mesh(
      hoverGeo,
      new THREE.MeshBasicMaterial({ color: 0x00ff8c, transparent: true, opacity: 0.38, depthWrite: false }),
    );
    this.hoverTile.position.y = 0.04;
    this.hoverTile.visible = false;
    this.group.add(this.hoverTile);

    // Crisp pulsing frame outline for touch tap-to-preview placement
    this.pendingOutline = new THREE.Group();
    const outlineMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.92, depthWrite: false });
    const sideLen = CELL_WORLD * 0.98;
    const barThick = 0.12;
    const hBarGeo = new THREE.PlaneGeometry(sideLen, barThick);
    hBarGeo.rotateX(-Math.PI / 2);
    const vBarGeo = new THREE.PlaneGeometry(barThick, sideLen);
    vBarGeo.rotateX(-Math.PI / 2);
    const topBar = new THREE.Mesh(hBarGeo, outlineMat);
    topBar.position.z = -sideLen * 0.5 + barThick * 0.5;
    const botBar = new THREE.Mesh(hBarGeo, outlineMat);
    botBar.position.z = sideLen * 0.5 - barThick * 0.5;
    const leftBar = new THREE.Mesh(vBarGeo, outlineMat);
    leftBar.position.x = -sideLen * 0.5 + barThick * 0.5;
    const rightBar = new THREE.Mesh(vBarGeo, outlineMat);
    rightBar.position.x = sideLen * 0.5 - barThick * 0.5;
    this.pendingOutline.add(topBar, botBar, leftBar, rightBar);
    this.pendingOutline.position.y = 0.065;
    this.pendingOutline.visible = false;
    this.pendingOutline.userData = { mat: outlineMat };
    this.group.add(this.pendingOutline);

    this._tmpVec = new THREE.Vector3();
  }

  _disposeMeshTree(obj) {
    if (!obj) return;
    obj.traverse((child) => {
      if (child.geometry && !child.geometry.userData?.shared) {
        child.geometry.dispose();
      }
      if (child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const mat of mats) {
          if (mat && !mat.userData?.shared) mat.dispose();
        }
      }
    });
  }

  _createLightningArcMesh(arc, isDoodle) {
    const p1 = gameToWorld(arc.x1, arc.y1, 1.12);
    const p2 = gameToWorld(arc.x2, arc.y2, 0.90);
    const v1 = new THREE.Vector3(p1.x, p1.y, p1.z);
    const v2 = new THREE.Vector3(p2.x, p2.y, p2.z);

    const delta = new THREE.Vector3().subVectors(v2, v1);
    const len = Math.max(0.2, delta.length());
    const dir = delta.clone().divideScalar(len);
    const lat = new THREE.Vector3(-dir.z, 0, dir.x).normalize();

    let seed = ((arc.id || 1) * 48271) % 2147483647;
    if (seed <= 0) seed += 2147483646;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const segments = 7;
    const pts = [];
    const jitterAmp = Math.min(0.65, Math.max(0.18, len * 0.14));
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const pt = new THREE.Vector3().lerpVectors(v1, v2, t);
      if (i > 0 && i < segments) {
        const offsetLat = (rand() - 0.5) * 2 * jitterAmp;
        const offsetY = Math.sin(t * Math.PI) * 0.35 + (rand() - 0.5) * 0.25;
        pt.addScaledVector(lat, offsetLat);
        pt.y += offsetY;
      }
      pts.push(pt);
    }

    const colInt = isDoodle
      ? rgbToInt(DOODLE_INK)
      : (arc.color ? rgbToInt(arc.color) : 0x78c8ff);

    const outerGeo = makeLightningRibbonGeo(pts, 0.18);
    const outerMat = new THREE.MeshBasicMaterial({
      color: colInt,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    outerMesh.renderOrder = 55;

    const innerGeo = makeLightningRibbonGeo(pts, 0.065);
    const innerMat = new THREE.MeshBasicMaterial({
      color: isDoodle ? 0x191c24 : 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    innerMesh.position.y = 0.02;
    innerMesh.renderOrder = 56;

    const g = new THREE.Group();
    g.add(outerMesh, innerMesh);
    g.userData = { outerMat, innerMat };
    return g;
  }

  clearAll() {
    for (const m of this.shockMeshes.values()) {
      this.group.remove(m);
      this._disposeMeshTree(m);
    }
    for (const m of this.hazardMeshes.values()) {
      this.group.remove(m);
      this._disposeMeshTree(m);
    }
    for (const m of this.particleMeshes.values()) {
      this.group.remove(m);
      this._disposeMeshTree(m);
    }
    for (const m of this.beamMeshes.values()) {
      this.group.remove(m);
      this._disposeMeshTree(m);
    }
    for (const m of this.lightningMeshes.values()) {
      this.group.remove(m);
      this._disposeMeshTree(m);
    }
    this.shockMeshes.clear();
    this.hazardMeshes.clear();
    this.particleMeshes.clear();
    this.beamMeshes.clear();
    this.lightningMeshes.clear();

    for (const el of this.floatEls.values()) el.remove();
    for (const el of this.barEls.values()) el.remove();
    this.floatEls.clear();
    this.barEls.clear();
  }

  _project(wx, wy, wz, camera, width, height) {
    this._tmpVec.set(wx, wy, wz).project(camera);
    if (this._tmpVec.z > 1) return null;
    return {
      x: (this._tmpVec.x * 0.5 + 0.5) * width,
      y: (-this._tmpVec.y * 0.5 + 0.5) * height,
    };
  }

  update(engine, camera, width, height, hoverCell, timeSec = performance.now() * 0.001) {
    const isDoodle = engine.gameMode === 'DOODLE';
    const scaleFactor = CELL_WORLD / GRID_SIZE;

    // 1. ShockRings
    const activeShocks = new Set();
    for (const s of engine.shocks) {
      activeShocks.add(s.id);
      let mesh = this.shockMeshes.get(s.id);
      if (!mesh) {
        mesh = new THREE.Mesh(
          this.ringGeo,
          new THREE.MeshBasicMaterial({ color: rgbToInt(s.color), side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false }),
        );
        this.group.add(mesh);
        this.shockMeshes.set(s.id, mesh);
      }
      const p = gameToWorld(s.x, s.y, 0.16);
      mesh.position.set(p.x, p.y, p.z);
      const rWorld = Math.max(0.1, s.r * scaleFactor);
      mesh.scale.set(rWorld, 1, rWorld);
      mesh.material.opacity = Math.max(0.05, 1.0 - s.r / Math.max(1, s.maxR));
    }
    for (const [id, mesh] of this.shockMeshes) {
      if (!activeShocks.has(id)) {
        this.group.remove(mesh);
        this._disposeMeshTree(mesh);
        this.shockMeshes.delete(id);
      }
    }

    // 2. GroundHazards
    const activeHaz = new Set();
    for (const h of engine.hazards) {
      activeHaz.add(h.id);
      let mesh = this.hazardMeshes.get(h.id);
      if (!mesh) {
        mesh = new THREE.Mesh(
          this.discGeo,
          new THREE.MeshBasicMaterial({ color: rgbToInt(h.color), transparent: true, opacity: 0.42, depthWrite: false }),
        );
        this.group.add(mesh);
        this.hazardMeshes.set(h.id, mesh);
      }
      const p = gameToWorld(h.x, h.y, 0.12);
      mesh.position.set(p.x, p.y, p.z);
      const fac = Math.max(0.25, h.life / Math.max(1, h.maxLife));
      const rWorld = h.radius * scaleFactor * fac;
      mesh.scale.set(rWorld, 1, rWorld);
      mesh.material.opacity = 0.45 * fac;
    }
    for (const [id, mesh] of this.hazardMeshes) {
      if (!activeHaz.has(id)) {
        this.group.remove(mesh);
        this._disposeMeshTree(mesh);
        this.hazardMeshes.delete(id);
      }
    }

    // 3. Particles
    const activeParts = new Set();
    if (engine.settingParticles) {
      for (const pt of engine.particles) {
        activeParts.add(pt.id);
        let mesh = this.particleMeshes.get(pt.id);
        if (!mesh) {
          mesh = new THREE.Mesh(
            this.partGeo,
            new THREE.MeshBasicMaterial({ color: rgbToInt(pt.color), transparent: true, opacity: 0.9, depthWrite: false }),
          );
          this.group.add(mesh);
          this.particleMeshes.set(pt.id, mesh);
        }
        const p = gameToWorld(pt.x, pt.y, pt.z);
        mesh.position.set(p.x, p.y, p.z);
        const s = Math.max(0.15, (pt.size / 3) * (pt.life / Math.max(1, pt.maxLife)));
        mesh.scale.setScalar(s);
        mesh.material.opacity = Math.max(0.1, pt.life / Math.max(1, pt.maxLife));
      }
    }
    for (const [id, mesh] of this.particleMeshes) {
      if (!activeParts.has(id)) {
        this.group.remove(mesh);
        this._disposeMeshTree(mesh);
        this.particleMeshes.delete(id);
      }
    }

    // 4. Tower Beams (Solar / Tachyon / Melter / Highlighter)
    const activeBeams = new Set();
    for (const t of engine.towers.values()) {
      if (t.beamTarget && !t.beamTarget.dead) {
        activeBeams.add(t.id);
        let line = this.beamMeshes.get(t.id);
        if (!line) {
          const geo = new THREE.CylinderGeometry(0.11, 0.11, 1, 6);
          geo.rotateX(Math.PI / 2);
          const col = isDoodle ? rgbToInt(DOODLE_INK) : rgbToInt(t.color);
          line = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, depthWrite: false }));
          this.group.add(line);
          this.beamMeshes.set(t.id, line);
        }
        const p1 = gameToWorld(t.x, t.y, 1.15);
        const p2 = gameToWorld(t.beamTarget.x, t.beamTarget.y, t.beamTarget.isFlying ? 2.5 : 0.75);
        const v1 = new THREE.Vector3(p1.x, p1.y, p1.z);
        const v2 = new THREE.Vector3(p2.x, p2.y, p2.z);
        const dist = v1.distanceTo(v2);
        line.position.copy(v1).lerp(v2, 0.5);
        line.lookAt(v2);
        const thick = 0.75 + (t.rampMultiplier - 1) * 0.45;
        line.scale.set(thick, thick, Math.max(0.01, dist));
      }
    }
    for (const [id, mesh] of this.beamMeshes) {
      if (!activeBeams.has(id)) {
        this.group.remove(mesh);
        this._disposeMeshTree(mesh);
        this.beamMeshes.delete(id);
      }
    }

    // 4b. 2.5D Chain Lightning Jagged Arcs
    const activeArcs = new Set();
    const arcs = engine.lightningArcs || [];
    for (const arc of arcs) {
      activeArcs.add(arc.id);
      let mesh = this.lightningMeshes.get(arc.id);
      if (!mesh) {
        mesh = this._createLightningArcMesh(arc, isDoodle);
        this.group.add(mesh);
        this.lightningMeshes.set(arc.id, mesh);
      }
      const lifeRatio = Math.max(0, Math.min(1, (arc.life || 0) / Math.max(1, arc.maxLife || 14)));
      const flicker = 0.72 + 0.28 * Math.abs(Math.sin(timeSec * 45 + arc.id));
      mesh.userData.outerMat.opacity = lifeRatio * 0.9 * flicker;
      mesh.userData.innerMat.opacity = lifeRatio * flicker;
    }
    for (const [id, mesh] of this.lightningMeshes) {
      if (!activeArcs.has(id)) {
        this.group.remove(mesh);
        this._disposeMeshTree(mesh);
        this.lightningMeshes.delete(id);
      }
    }

    // 5. Range ring, Desktop Hover, and Touch Tap-to-Preview Ghost
    let showRange = false;
    let rangePos = null;
    let rangeVal = 0;
    let rangeColor = isDoodle ? 0x191c24 : 0x00f0ff;
    let isPendingPreview = false;

    if (engine.abilityTargeting && hoverCell && hoverCell.inBounds) {
      const p = gameToWorld(hoverCell.px, hoverCell.py, 0.1);
      rangePos = p;
      rangeVal = engine.gameMode === 'VILLAGE' ? 140 : 110;
      rangeColor = 0xff5032;
      showRange = true;
      this.hoverTile.visible = false;
      this.pendingOutline.visible = false;
    } else if (engine.selectedBuildKey) {
      const pending = engine.pendingBuildCell;
      const cell = pending || (hoverCell && hoverCell.inBounds ? hoverCell : null);
      if (cell) {
        isPendingPreview = Boolean(pending);
        const spec = engine.currentAge.towers[engine.selectedBuildKey];
        const ck = `${cell.gx},${cell.gy}`;
        const underCap = engine.getTowerCount ? engine.getTowerCount(engine.selectedBuildKey) < (spec?.limit || 6) : true;
        const valid = !engine.pathCells.has(ck) && !engine.towers.has(ck) && engine.credits >= (spec?.cost || 0) && underCap;
        const p = gameToWorld(cell.gx * GRID_SIZE + GRID_SIZE / 2, cell.gy * GRID_SIZE + GRID_SIZE / 2, 0.12);
        const tileCol = valid ? (isDoodle ? 0x191c24 : 0x00ff8c) : 0xff324b;

        this.hoverTile.position.set(p.x, 0.05, p.z);
        this.hoverTile.material.color.setHex(tileCol);
        this.hoverTile.visible = true;

        if (isPendingPreview) {
          const pulse = 0.5 + 0.5 * Math.sin(timeSec * 7.5);
          this.hoverTile.scale.setScalar(0.92 + pulse * 0.08);
          this.hoverTile.material.opacity = 0.36 + pulse * 0.26;
          this.pendingOutline.position.set(p.x, 0.075, p.z);
          this.pendingOutline.scale.setScalar(0.98 + pulse * 0.05);
          this.pendingOutline.userData.mat.color.setHex(valid ? (isDoodle ? 0x191c24 : 0x00f0ff) : 0xff324b);
          this.pendingOutline.userData.mat.opacity = 0.65 + pulse * 0.35;
          this.pendingOutline.visible = true;
        } else {
          this.hoverTile.scale.set(1, 1, 1);
          this.hoverTile.material.opacity = 0.38;
          this.pendingOutline.visible = false;
        }

        if (spec) {
          rangePos = p;
          rangeVal = spec.range;
          rangeColor = valid ? (isDoodle ? 0x191c24 : 0x00f0ff) : 0xff324b;
          showRange = true;
        }
      } else {
        this.hoverTile.visible = false;
        this.pendingOutline.visible = false;
      }
    } else {
      this.hoverTile.visible = false;
      this.pendingOutline.visible = false;
      if (engine.selectedTower) {
        const p = gameToWorld(engine.selectedTower.x, engine.selectedTower.y, 0.1);
        rangePos = p;
        rangeVal = engine.selectedTower.range;
        rangeColor = isDoodle ? 0x191c24 : 0x00f0ff;
        showRange = true;
      }
    }

    this.rangeRing.visible = showRange;
    this.rangeFill.visible = showRange;
    if (showRange && rangePos) {
      const rw = rangeVal * scaleFactor;
      const ringPulse = isPendingPreview ? (0.65 + 0.30 * Math.sin(timeSec * 6.0)) : 0.72;
      this.rangeRing.position.set(rangePos.x, 0.14, rangePos.z);
      this.rangeRing.scale.set(rw, rw, 1);
      this.rangeRing.material.color.setHex(rangeColor);
      this.rangeRing.material.opacity = ringPulse;
      this.rangeFill.position.set(rangePos.x, 0.13, rangePos.z);
      this.rangeFill.scale.set(rw, rw, 1);
      this.rangeFill.material.color.setHex(rangeColor);
      this.rangeFill.material.opacity = isPendingPreview ? 0.14 : 0.10;
    }

    // 6. Projected HTML Floating Texts
    const activeFloats = new Set();
    for (const f of engine.floats) {
      activeFloats.add(f.id);
      let el = this.floatEls.get(f.id);
      if (!el) {
        el = document.createElement('div');
        el.className = 'vfx-float';
        el.textContent = f.text;
        el.style.color = rgbToCss(f.color);
        this.overlay.appendChild(el);
        this.floatEls.set(f.id, el);
      }
      const p = gameToWorld(f.x, f.y, 2.0 + (1 - f.life / f.maxLife) * 1.4);
      const scr = this._project(p.x, p.y, p.z, camera, width, height);
      if (scr) {
        el.style.display = 'block';
        el.style.transform = `translate3d(${scr.x}px, ${scr.y}px, 0) translate(-50%, -50%)`;
        el.style.opacity = Math.max(0, Math.min(1, f.life / (f.maxLife * 0.6)));
      } else {
        el.style.display = 'none';
      }
    }
    for (const [id, el] of this.floatEls) {
      if (!activeFloats.has(id)) {
        el.remove();
        this.floatEls.delete(id);
      }
    }

    // 7. Projected Enemy HP / Shield / Charge / Status Bars
    const activeBars = new Set();
    for (const e of engine.enemies) {
      const isStunned = (e.stunTimer || 0) > 0;
      const isEmp = (e.empDisruptTimer || 0) > 0;
      const isChilled = e.slowTimer > 0;
      const isCorroded = e.corrodeTimer > 0;
      const hasStatus = isStunned || isEmp || e.charging || e.staggered;

      if (e.dead || (!e.isBoss && e.hp >= e.maxHp && e.shield >= e.maxShield && !hasStatus)) continue;
      activeBars.add(e.id);
      let el = this.barEls.get(e.id);
      if (!el) {
        el = document.createElement('div');
        el.className = e.isBoss ? 'vfx-bar boss' : 'vfx-bar';
        if (e.isBoss) el.style.width = '104px';
        el.innerHTML = `${e.isBoss ? '<div class="vfx-bar-title" style="display:flex;justify-content:space-between;align-items:center;gap:4px;font-family:\'JetBrains Mono\',monospace;font-size:9px;font-weight:700;color:#ffd248;text-shadow:0 1px 3px rgba(0,0,0,0.95);margin-bottom:2px;white-space:nowrap;"></div>' : ''}<div class="vfx-bar-shield"></div><div class="vfx-bar-hp"><div class="vfx-bar-hp-fill"></div></div><div class="vfx-bar-charge"></div><div class="vfx-bar-tags" style="display:flex;justify-content:center;gap:2px;margin-top:2px;flex-wrap:wrap;"></div>`;
        this.overlay.appendChild(el);
        this.barEls.set(e.id, el);
      }
      const p = gameToWorld(e.x, e.y, (e.isFlying ? 3.2 : (e.isBoss ? 3.55 : 1.75)));
      const scr = this._project(p.x, p.y, p.z, camera, width, height);
      if (scr) {
        el.style.display = 'block';
        el.style.transform = `translate3d(${scr.x}px, ${scr.y}px, 0) translate(-50%, -100%)`;
        const hpPct = Math.max(0, Math.min(100, (e.hp / Math.max(1, e.maxHp)) * 100));
        const fill = el.querySelector('.vfx-bar-hp-fill');
        fill.style.width = `${hpPct}%`;
        fill.style.background = e.isBoss
          ? (hpPct > 50 ? 'linear-gradient(90deg,#f59e0b,#ffd22d)' : (hpPct > 25 ? '#ff7a29' : '#ff2a55'))
          : (hpPct > 50 ? '#00ff8c' : (hpPct > 25 ? '#ffeb14' : '#ff2a78'));

        if (e.isBoss) {
          const titleEl = el.querySelector('.vfx-bar-title');
          if (titleEl) {
            const shortName = (e.name || 'BOSS').slice(0, 14).toUpperCase();
            titleEl.textContent = `${shortName} ${Math.ceil(hpPct)}%`;
          }
        }

        const shEl = el.querySelector('.vfx-bar-shield');
        if (e.maxShield > 0 && e.shield > 0) {
          shEl.style.display = 'block';
          shEl.style.width = `${Math.max(0, Math.min(100, (e.shield / e.maxShield) * 100))}%`;
        } else {
          shEl.style.display = 'none';
        }

        const chEl = el.querySelector('.vfx-bar-charge');
        if (e.charging) {
          chEl.style.display = 'block';
          const pct = Math.max(0, Math.min(100, (e.chargeDmgTaken / Math.max(1, e.chargeReqDmg)) * 100));
          chEl.style.background = `linear-gradient(90deg, rgba(255,210,72,0.55) ${pct}%, rgba(30,10,16,0.92) ${pct}%)`;
          chEl.style.color = '#ffd248';
          chEl.style.border = '1px solid rgba(255,80,100,0.75)';
          chEl.textContent = `STAGGER ${Math.floor(pct)}%`;
        } else if (e.staggered) {
          chEl.style.display = 'block';
          chEl.style.background = 'rgba(255,210,45,0.92)';
          chEl.style.color = '#120e05';
          chEl.style.border = '1px solid #fff3a6';
          chEl.textContent = 'STAGGERED 2x';
        } else {
          chEl.style.display = 'none';
        }

        const tagsEl = el.querySelector('.vfx-bar-tags');
        if (tagsEl) {
          let tagsHtml = '';
          if (isStunned) tagsHtml += '<span style="background:rgba(255,210,45,0.92);color:#141004;font:700 8px/1.2 \'JetBrains Mono\',monospace;padding:1px 3px;border-radius:2px;">STUN</span>';
          if (isEmp) tagsHtml += '<span style="background:rgba(47,184,255,0.92);color:#041524;font:700 8px/1.2 \'JetBrains Mono\',monospace;padding:1px 3px;border-radius:2px;">EMP</span>';
          if (isChilled) tagsHtml += '<span style="background:rgba(110,244,255,0.88);color:#041b20;font:700 8px/1.2 \'JetBrains Mono\',monospace;padding:1px 3px;border-radius:2px;">ICE</span>';
          if (isCorroded) tagsHtml += '<span style="background:rgba(110,255,104,0.88);color:#062006;font:700 8px/1.2 \'JetBrains Mono\',monospace;padding:1px 3px;border-radius:2px;">ACID</span>';
          if (tagsEl._lastHtml !== tagsHtml) {
            tagsEl._lastHtml = tagsHtml;
            tagsEl.innerHTML = tagsHtml;
          }
          tagsEl.style.display = tagsHtml ? 'flex' : 'none';
        }
      } else {
        el.style.display = 'none';
      }
    }
    for (const [id, el] of this.barEls) {
      if (!activeBars.has(id)) {
        el.remove();
        this.barEls.delete(id);
      }
    }
  }
}
