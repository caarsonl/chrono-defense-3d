import * as THREE from 'three';
import { GRID_SIZE, CELL_WORLD, gameToWorld, rgbToInt, rgbToCss, DOODLE_INK } from '../game/config.js';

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
    this.floatEls = new Map();
    this.barEls = new Map();

    // Shared geometries
    this.ringGeo = new THREE.RingGeometry(0.86, 1.0, 28);
    this.ringGeo.rotateX(-Math.PI / 2);
    this.discGeo = new THREE.CircleGeometry(1.0, 24);
    this.discGeo.rotateX(-Math.PI / 2);
    this.partGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);

    // Selected tower range indicator
    this.rangeRing = new THREE.Mesh(
      new THREE.RingGeometry(0.96, 1.0, 48),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.7 }),
    );
    this.rangeRing.rotation.x = -Math.PI / 2;
    this.rangeRing.position.y = 0.09;
    this.rangeRing.visible = false;
    this.group.add(this.rangeRing);

    this.rangeFill = new THREE.Mesh(
      new THREE.CircleGeometry(1.0, 48),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.1 }),
    );
    this.rangeFill.rotation.x = -Math.PI / 2;
    this.rangeFill.position.y = 0.08;
    this.rangeFill.visible = false;
    this.group.add(this.rangeFill);

    // Hover placement tile indicator (flat 2D highlight on ground)
    const hoverGeo = new THREE.PlaneGeometry(CELL_WORLD * 0.94, CELL_WORLD * 0.94);
    hoverGeo.rotateX(-Math.PI / 2);
    this.hoverTile = new THREE.Mesh(
      hoverGeo,
      new THREE.MeshBasicMaterial({ color: 0x00ff8c, transparent: true, opacity: 0.38, depthWrite: false }),
    );
    this.hoverTile.position.y = 0.04;
    this.hoverTile.visible = false;
    this.group.add(this.hoverTile);

    this._tmpVec = new THREE.Vector3();
  }

  clearAll() {
    for (const m of this.shockMeshes.values()) this.group.remove(m);
    for (const m of this.hazardMeshes.values()) this.group.remove(m);
    for (const m of this.particleMeshes.values()) this.group.remove(m);
    for (const m of this.beamMeshes.values()) this.group.remove(m);
    this.shockMeshes.clear();
    this.hazardMeshes.clear();
    this.particleMeshes.clear();
    this.beamMeshes.clear();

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

  update(engine, camera, width, height, hoverCell) {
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
          new THREE.MeshBasicMaterial({ color: rgbToInt(s.color), side: THREE.DoubleSide, transparent: true, opacity: 0.85 }),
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
        mesh.material.dispose();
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
          new THREE.MeshBasicMaterial({ color: rgbToInt(h.color), transparent: true, opacity: 0.42 }),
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
        mesh.material.dispose();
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
            new THREE.MeshBasicMaterial({ color: rgbToInt(pt.color), transparent: true, opacity: 0.9 }),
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
        mesh.material.dispose();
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
          line = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9 }));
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
        mesh.geometry.dispose();
        mesh.material.dispose();
        this.beamMeshes.delete(id);
      }
    }

    // 5. Range ring & Hover placement preview
    let showRange = false;
    let rangePos = null;
    let rangeVal = 0;
    let rangeColor = isDoodle ? 0x191c24 : 0x00f0ff;

    if (engine.abilityTargeting && hoverCell) {
      const p = gameToWorld(hoverCell.px, hoverCell.py, 0.1);
      rangePos = p;
      rangeVal = engine.gameMode === 'VILLAGE' ? 140 : 110;
      rangeColor = 0xff5032;
      showRange = true;
      this.hoverTile.visible = false;
    } else if (engine.selectedBuildKey && hoverCell && hoverCell.inBounds) {
      const spec = engine.currentAge.towers[engine.selectedBuildKey];
      const ck = `${hoverCell.gx},${hoverCell.gy}`;
      const valid = !engine.pathCells.has(ck) && !engine.towers.has(ck) && engine.credits >= (spec?.cost || 0);
      const p = gameToWorld(hoverCell.gx * GRID_SIZE + GRID_SIZE / 2, hoverCell.gy * GRID_SIZE + GRID_SIZE / 2, 0.12);
      this.hoverTile.position.set(p.x, p.y, p.z);
      this.hoverTile.material.color.setHex(valid ? (isDoodle ? 0x191c24 : 0x00ff8c) : 0xff324b);
      this.hoverTile.visible = true;
      if (spec) {
        rangePos = p;
        rangeVal = spec.range;
        rangeColor = valid ? (isDoodle ? 0x191c24 : 0x00f0ff) : 0xff324b;
        showRange = true;
      }
    } else {
      this.hoverTile.visible = false;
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
      this.rangeRing.position.set(rangePos.x, 0.14, rangePos.z);
      this.rangeRing.scale.set(rw, rw, 1);
      this.rangeRing.material.color.setHex(rangeColor);
      this.rangeFill.position.set(rangePos.x, 0.13, rangePos.z);
      this.rangeFill.scale.set(rw, rw, 1);
      this.rangeFill.material.color.setHex(rangeColor);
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

    // 7. Projected Enemy HP / Shield / Charge Bars
    const activeBars = new Set();
    for (const e of engine.enemies) {
      if (e.dead || (!e.isBoss && e.hp >= e.maxHp && e.shield >= e.maxShield && !e.charging)) continue;
      activeBars.add(e.id);
      let el = this.barEls.get(e.id);
      if (!el) {
        el = document.createElement('div');
        el.className = e.isBoss ? 'vfx-bar boss' : 'vfx-bar';
        el.innerHTML = `<div class="vfx-bar-shield"></div><div class="vfx-bar-hp"><div class="vfx-bar-hp-fill"></div></div><div class="vfx-bar-charge"></div>`;
        this.overlay.appendChild(el);
        this.barEls.set(e.id, el);
      }
      const p = gameToWorld(e.x, e.y, (e.isFlying ? 3.2 : (e.isBoss ? 3.4 : 1.7)));
      const scr = this._project(p.x, p.y, p.z, camera, width, height);
      if (scr) {
        el.style.display = 'block';
        el.style.transform = `translate3d(${scr.x}px, ${scr.y}px, 0) translate(-50%, -100%)`;
        const hpPct = Math.max(0, Math.min(100, (e.hp / Math.max(1, e.maxHp)) * 100));
        const fill = el.querySelector('.vfx-bar-hp-fill');
        fill.style.width = `${hpPct}%`;
        fill.style.background = hpPct > 50 ? '#00ff8c' : (hpPct > 25 ? '#ffeb14' : '#ff2a78');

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
          chEl.textContent = `STAGGER ${Math.floor(pct)}%`;
        } else if (e.staggered) {
          chEl.style.display = 'block';
          chEl.textContent = 'STAGGERED 2x';
        } else {
          chEl.style.display = 'none';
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
