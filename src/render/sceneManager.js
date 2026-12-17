import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {
  GRID_COLS, GRID_ROWS, PLAY_WIDTH, PLAY_HEIGHT, WORLD_WIDTH, WORLD_HEIGHT,
  gameToWorld, gridToWorld, worldToGrid, worldToGamePx, rgbToInt, DOODLE_PAPER,
} from '../game/config.js';
import { buildTerrainGroup } from './terrainBuilder.js';
import { createTowerMesh, syncTowerVisuals, createEnemyMesh, createDroneMesh, createProjectileMesh } from './meshFactory.js';
import { VFXManager } from './vfxManager.js';

const TEXTURE_SLOTS = ['map', 'alphaMap', 'emissiveMap', 'roughnessMap', 'metalnessMap', 'normalMap', 'aoMap'];

export class SceneManager {
  constructor(canvas, vfxOverlay, engine) {
    this.canvas = canvas;
    this.engine = engine;
    this.isTopDown = false;
    this.hoverCell = null;
    this._lastTimeSec = 0;
    this._viewW = 48;
    this._viewH = 36;
    this._insets = { dockRight: 0, hudTop: 64, hudBottom: 10, sidePad: 12 };

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0c121e);

    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;

    // Locked 2.5D Orthographic Camera (zero 3D perspective distortion!)
    this.camera = new THREE.OrthographicCamera(-24, 24, 18, -18, 1, 180);
    this._updateOrthoFrustum(w, h);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.NoToneMapping;

    // Optional subtle Bloom for glowing beams & shockwaves
    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(this.renderPass);
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.22, 0.45, 0.82);
    this.composer.addPass(this.bloomPass);

    // 2D Pan & Zoom ONLY (3D rotation completely disabled!)
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableRotate = false;
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.1;
    this.controls.screenSpacePanning = false; // Lock panning strictly to XZ ground plane (y = 0)
    this.controls.minZoom = 0.72;
    this.controls.maxZoom = 2.6;
    this.controls.mouseButtons = {
      LEFT: null, // Left-click reserved for crisp tower placement / selection
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.PAN,
    };
    this.controls.touches = {
      ONE: THREE.TOUCH.PAN,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };

    // Raycasting plane at y = 0
    this.raycaster = new THREE.Raycaster();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this._hitPt = new THREE.Vector3();

    // Entity containers
    this.terrainGroup = null;
    this.towerMeshes = new Map();
    this.droneMeshes = new Map();
    this.enemyMeshes = new Map();
    this.projMeshes = new Map();
    this.vfx = new VFXManager(this.scene, vfxOverlay);

    // Multi-touch pointer state
    this._activePointers = new Map();
    this._hadMultiTouch = false;

    // Subtle 2D ambient dust overlay
    this._buildAmbientParticles();
    this.resetCamera();
    this.rebuildEnvironment();
    this._bindPointerEvents();

    window.addEventListener('resize', () => this.resize());
  }

  _disposeObject3D(obj) {
    if (!obj) return;
    obj.traverse((child) => {
      if (child.geometry && !child.geometry.userData?.shared) {
        child.geometry.dispose();
      }
      if (child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const mat of mats) {
          if (!mat || mat.userData?.shared) continue;
          for (const slot of TEXTURE_SLOTS) {
            const tex = mat[slot];
            if (tex && !tex.userData?.shared) {
              tex.dispose();
            }
          }
          mat.dispose();
        }
      }
    });
  }

  _getViewportInsets(w, h) {
    if (h <= 540) {
      // Landscape mobile & short viewports: matches @media (max-height: 540px)
      return {
        dockRight: 0,
        hudTop: 82,
        hudBottom: 64,
        sidePad: 14,
      };
    }
    if (w > 900) {
      return {
        dockRight: Math.min(352, Math.round(w * 0.34)),
        hudTop: h <= 640 ? 64 : 74,
        hudBottom: 12,
        sidePad: 14,
      };
    }
    // Portrait mobile & tablet: account for wrapped top HUD + wave-intel strip + bottom dock + floating bar
    return {
      dockRight: 0,
      hudTop: w <= 520 ? 138 : 96,
      hudBottom: 118,
      sidePad: 10,
    };
  }

  _updateOrthoFrustum(w, h) {
    const safeW = Math.max(1, w);
    const safeH = Math.max(1, h);
    const aspect = Math.max(0.25, safeW / safeH);
    const insets = this._getViewportInsets(safeW, safeH);
    this._insets = insets;

    const isDesktop = safeW > 900 && safeH > 540;
    const usableW = Math.max(safeW * 0.45, safeW - insets.dockRight - insets.sidePad);
    const usableH = Math.max(safeH * 0.45, safeH - insets.hudTop - insets.hudBottom);
    const fracW = usableW / safeW;
    const fracH = usableH / safeH;

    const marginW = isDesktop ? 4.2 : 3.6;
    const marginH = isDesktop ? 5.0 : 4.2;
    const reqW = (WORLD_WIDTH + marginW) / fracW;
    const reqH = (WORLD_HEIGHT + marginH) / fracH;

    let viewH = reqH;
    let viewW = viewH * aspect;
    if (viewW < reqW) {
      viewW = reqW;
      viewH = viewW / aspect;
    }

    this._viewW = viewW;
    this._viewH = viewH;

    this.camera.left = -viewW / 2;
    this.camera.right = viewW / 2;
    this.camera.top = viewH / 2;
    this.camera.bottom = -viewH / 2;
    this.camera.updateProjectionMatrix();
  }

  _clampCameraTarget() {
    if (!this.controls) return;
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    const isDesktop = w > 900 && h > 540;
    const minX = -(WORLD_WIDTH * 0.5 + 4);
    const maxX = WORLD_WIDTH * 0.5 + (isDesktop ? 11 : 4);
    const minZ = -(WORLD_HEIGHT * 0.5 + 4);
    const maxZ = WORLD_HEIGHT * 0.5 + 5;

    const t = this.controls.target;
    const clampedX = Math.max(minX, Math.min(maxX, t.x));
    const clampedY = 0;
    const clampedZ = Math.max(minZ, Math.min(maxZ, t.z));

    const dx = clampedX - t.x;
    const dy = clampedY - t.y;
    const dz = clampedZ - t.z;

    if (dx !== 0 || dy !== 0 || dz !== 0) {
      t.set(clampedX, clampedY, clampedZ);
      this.camera.position.x += dx;
      this.camera.position.y += dy;
      this.camera.position.z += dz;
      this.camera.updateMatrixWorld();
    }
  }

  _buildAmbientParticles() {
    const count = 90;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * (WORLD_WIDTH + 8);
      pos[i * 3 + 1] = 3.2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * (WORLD_HEIGHT + 8);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0x66e8ff, size: 3.0, sizeAttenuation: false, transparent: true, opacity: 0.4 });
    this.ambientPoints = new THREE.Points(geo, mat);
    this.scene.add(this.ambientPoints);
  }

  resetCamera() {
    const parent = this.canvas.parentElement;
    const w = (parent ? parent.clientWidth : this.canvas.clientWidth) || window.innerWidth;
    const h = (parent ? parent.clientHeight : this.canvas.clientHeight) || window.innerHeight;
    this._updateOrthoFrustum(w, h);

    const ins = this._insets;
    const offsetX = ((ins.dockRight - ins.sidePad) * 0.5 / Math.max(1, w)) * this._viewW;
    const offsetZ = -((ins.hudTop - ins.hudBottom) * 0.5 / Math.max(1, h)) * this._viewH;

    // Classic 2.5D orthographic pitch (~74 deg: flat crisp 2D ground + upright 2.5D sprites!)
    const zTilt = this.isTopDown ? 2.5 : 15.0;
    this.camera.position.set(offsetX, 55, offsetZ + zTilt);
    this.camera.zoom = 1.0;
    this.camera.updateProjectionMatrix();
    if (this.controls) {
      this.controls.target.set(offsetX, 0, offsetZ);
      this.controls.update();
      this._clampCameraTarget();
    } else {
      this.camera.lookAt(offsetX, 0, offsetZ);
    }
  }

  toggleTopDown() {
    this.isTopDown = !this.isTopDown;
    this.resetCamera();
    return this.isTopDown;
  }

  rebuildEnvironment() {
    if (this.terrainGroup) {
      this.scene.remove(this.terrainGroup);
      this._disposeObject3D(this.terrainGroup);
      this.terrainGroup = null;
    }
    this.clearEntities();
    this.terrainGroup = buildTerrainGroup(this.engine);
    this.scene.add(this.terrainGroup);

    const age = this.engine.currentAge;
    const mode = this.engine.gameMode;
    if (mode === 'DOODLE') {
      this.scene.background = new THREE.Color(rgbToInt(DOODLE_PAPER));
      this.ambientPoints.visible = false;
    } else if (mode === 'VILLAGE') {
      this.scene.background = new THREE.Color(0x478529);
      this.ambientPoints.visible = false;
    } else {
      const bg = new THREE.Color(rgbToInt(age.bg_color)).multiplyScalar(0.85);
      this.scene.background = bg;
      this.ambientPoints.material.color.setHex(rgbToInt(age.ui_accent));
      this.ambientPoints.visible = this.engine.settingParticles;
    }
  }

  clearEntities() {
    for (const m of this.towerMeshes.values()) {
      this.scene.remove(m);
      this._disposeObject3D(m);
    }
    for (const m of this.droneMeshes.values()) {
      this.scene.remove(m);
      this._disposeObject3D(m);
    }
    for (const m of this.enemyMeshes.values()) {
      this.scene.remove(m);
      this._disposeObject3D(m);
    }
    for (const m of this.projMeshes.values()) {
      this.scene.remove(m);
      this._disposeObject3D(m);
    }
    this.towerMeshes.clear();
    this.droneMeshes.clear();
    this.enemyMeshes.clear();
    this.projMeshes.clear();
    this.vfx.clearAll();
  }

  _raycastGround(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera({ x: ndcX, y: ndcY }, this.camera);
    if (this.raycaster.ray.intersectPlane(this.groundPlane, this._hitPt)) {
      const { gx, gy } = worldToGrid(this._hitPt.x, this._hitPt.z);
      const { x: px, y: py } = worldToGamePx(this._hitPt.x, this._hitPt.z);
      const inBounds = gx >= 0 && gx < GRID_COLS && gy >= 0 && gy < GRID_ROWS;
      return { gx, gy, px, py, inBounds };
    }
    return null;
  }

  _bindPointerEvents() {
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.button === 2 || e.button === 1) return;
      if (e.pointerType === 'touch') {
        this.hoverCell = null;
      }
      this._activePointers.set(e.pointerId, {
        startX: e.clientX,
        startY: e.clientY,
        maxDist: 0,
        pointerType: e.pointerType,
      });
      if (this._activePointers.size > 1) {
        this._hadMultiTouch = true;
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'touch') {
        this.hoverCell = this._raycastGround(e.clientX, e.clientY);
      }
    });

    this.canvas.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'touch') {
        this.hoverCell = null;
      }
    });

    window.addEventListener('pointermove', (e) => {
      const pt = this._activePointers.get(e.pointerId);
      if (pt) {
        const d = Math.hypot(e.clientX - pt.startX, e.clientY - pt.startY);
        if (d > pt.maxDist) pt.maxDist = d;
      }
    });

    const finishPointer = (e) => {
      const pt = this._activePointers.get(e.pointerId);
      if (!pt) return;

      const dist = Math.max(pt.maxDist, Math.hypot(e.clientX - pt.startX, e.clientY - pt.startY));
      const wasMulti = this._hadMultiTouch || this._activePointers.size > 1;
      this._activePointers.delete(e.pointerId);
      if (this._activePointers.size === 0) {
        this._hadMultiTouch = false;
      }

      if (e.type === 'pointerup' && !wasMulti && dist < 14 && e.button !== 2 && e.button !== 1) {
        const hit = this._raycastGround(e.clientX, e.clientY);
        if (hit && hit.inBounds) {
          this.engine.soundMgr?.unlock?.();
          const isTouch = (e.pointerType || pt.pointerType) === 'touch';
          this.engine.handleCellClick(hit.gx, hit.gy, hit.px, hit.py, {
            isTouch,
            shiftKey: Boolean(e.shiftKey),
          });
        }
      }
    };

    window.addEventListener('pointerup', finishPointer);
    window.addEventListener('pointercancel', finishPointer);
    window.addEventListener('blur', () => {
      this._activePointers.clear();
      this._hadMultiTouch = false;
      this.hoverCell = null;
    });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  getHoverGamePx() {
    if (this.hoverCell && this.hoverCell.inBounds) {
      return { x: this.hoverCell.px, y: this.hoverCell.py };
    }
    return { x: PLAY_WIDTH / 2, y: PLAY_HEIGHT / 2 };
  }

  resize() {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this._updateOrthoFrustum(w, h);
    this._clampCameraTarget();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
  }

  syncAndRender(timeSec) {
    const dtSec = this._lastTimeSec > 0 ? Math.min(0.1, Math.max(0.001, timeSec - this._lastTimeSec)) : 0.016;
    this._lastTimeSec = timeSec;

    this.controls.update();
    this._clampCameraTarget();

    // Gentle 2.5D floating bob on Core Reactor
    if (this.terrainGroup?.userData?.reactor?.userData?.sprite) {
      this.terrainGroup.userData.reactor.userData.sprite.position.y = 0.08 + Math.sin(timeSec * 2.8) * 0.14;
    }

    const isDoodle = this.engine.gameMode === 'DOODLE';

    // Sync Towers & Drones
    const activeTowers = new Set();
    const activeDrones = new Set();
    for (const t of this.engine.towers.values()) {
      activeTowers.add(t.id);
      let mesh = this.towerMeshes.get(t.id);
      if (!mesh) {
        mesh = createTowerMesh(t, this.engine.gameMode);
        const pos = gridToWorld(t.gx, t.gy, 0);
        mesh.position.set(pos.x, 0, pos.z);
        this.scene.add(mesh);
        this.towerMeshes.set(t.id, mesh);
      }
      syncTowerVisuals(mesh, t, isDoodle);
      const ud = mesh.userData;
      ud.turret.rotation.y = -(t.angle * Math.PI) / 180;
      const rec = t.recoil * 0.045;
      ud.turret.position.x = -Math.cos((t.angle * Math.PI) / 180) * rec;
      ud.turret.position.z = -Math.sin((t.angle * Math.PI) / 180) * rec;
      ud.alertRing.visible = t.overheated || t.scrambleTimer > 0;
      ud.selectRing.visible = this.engine.selectedTower === t || this.engine.fusionSource === t;

      // Upgrade / Fusion pulse animation
      if (ud.upgradePulse > 0) {
        ud.upgradePulse = Math.max(0, ud.upgradePulse - dtSec * 2.3);
        const p = ud.upgradePulse;
        const bs = ud.baseScaleBoost || 1.0;
        const bounce = 1.0 + Math.sin(p * Math.PI) * 0.24;
        ud.baseSprite.scale.set(2.35 * bs * bounce, 2.35 * bs * bounce, 1);
        ud.turret.scale.setScalar(bs * bounce);
        if (ud.upgradeRing) {
          ud.upgradeRing.visible = p > 0.02;
          ud.upgradeRing.scale.setScalar(1.0 + (1.0 - p) * 0.95);
          ud.upgradeRing.material.opacity = p * 0.95;
        }
      } else if (ud.upgradeRing && ud.upgradeRing.visible) {
        ud.upgradeRing.visible = false;
        const bs = ud.baseScaleBoost || 1.0;
        ud.baseSprite.scale.set(2.35 * bs, 2.35 * bs, 1);
        ud.turret.scale.setScalar(bs);
      }

      // Subtle 2.5D depth ordering
      ud.baseSprite.renderOrder = 10 + Math.round(mesh.position.z * 2);

      for (const d of t.drones) {
        activeDrones.add(d.id);
        let dMesh = this.droneMeshes.get(d.id);
        if (!dMesh) {
          dMesh = createDroneMesh(isDoodle || t.isDoodle);
          this.scene.add(dMesh);
          this.droneMeshes.set(d.id, dMesh);
        }
        const dp = gameToWorld(d.x, d.y, 0);
        dMesh.position.set(dp.x, Math.sin(timeSec * 4 + d.ang) * 0.15, dp.z);
      }
    }
    for (const [id, mesh] of this.towerMeshes) {
      if (!activeTowers.has(id)) {
        this.scene.remove(mesh);
        this._disposeObject3D(mesh);
        this.towerMeshes.delete(id);
      }
    }
    for (const [id, mesh] of this.droneMeshes) {
      if (!activeDrones.has(id)) {
        this.scene.remove(mesh);
        this._disposeObject3D(mesh);
        this.droneMeshes.delete(id);
      }
    }

    // Sync Enemies (2.5D standees with lively walk bob, directional facing & rich status feedback)
    const activeEnemies = new Set();
    for (const e of this.engine.enemies) {
      activeEnemies.add(e.id);
      let mesh = this.enemyMeshes.get(e.id);
      if (!mesh) {
        mesh = createEnemyMesh(e, this.engine.gameMode);
        this.scene.add(mesh);
        this.enemyMeshes.set(e.id, mesh);
      }
      const ep = gameToWorld(e.x, e.y, 0);
      mesh.position.set(ep.x, 0, ep.z);

      const ud = mesh.userData;
      const isStunned = (e.stunTimer || 0) > 0;
      const isEmp = (e.empDisruptTimer || 0) > 0;
      const isChilled = e.slowTimer > 0;
      const isCorroded = e.corrodeTimer > 0;

      const bob = e.isFlying
        ? 1.85 + Math.sin(e.animTick * 0.45) * 0.22
        : 0.05 + (isStunned ? 0 : Math.abs(Math.sin(e.animTick)) * 0.18);
      ud.sprite.position.y = bob;

      // Face left or right based on travel angle
      const rad = (e.angle * Math.PI) / 180;
      const dirX = Math.cos(rad) < -0.15 ? -1 : 1;
      ud.sprite.scale.set(ud.spriteSize * dirX, ud.spriteSize, 1);
      ud.sprite.renderOrder = 20 + Math.round(ep.z * 2) + (e.isFlying ? 40 : 0);

      ud.shieldMesh.visible = e.shield > 0;
      ud.statusRing.visible = e.charging || e.staggered;
      if (e.charging) {
        ud.statusRing.material.color.setHex(0xff324b);
        ud.statusRing.scale.setScalar(1.0 + 0.08 * Math.sin(timeSec * 12));
      } else if (e.staggered) {
        ud.statusRing.material.color.setHex(0xffd22d);
        ud.statusRing.scale.setScalar(1.0);
      }

      if (ud.stunRing) {
        ud.stunRing.visible = isStunned;
        if (isStunned) {
          const sp = 0.5 + 0.5 * Math.sin(timeSec * 18 + e.id);
          ud.stunRing.scale.setScalar(0.95 + sp * 0.14);
          ud.stunRing.material.opacity = 0.6 + sp * 0.4;
        }
      }
      if (ud.stunHalo) {
        ud.stunHalo.visible = isStunned;
        if (isStunned) {
          ud.stunHalo.rotation.z = timeSec * 6.0;
          ud.stunHalo.position.y = (e.isFlying ? 3.2 : Math.max(1.65, 1.85 * ud.scale)) + Math.sin(timeSec * 10) * 0.08;
        }
      }
      if (ud.empRing) {
        ud.empRing.visible = isEmp;
        if (isEmp) {
          ud.empRing.rotation.z = timeSec * 9.0;
          ud.empRing.material.opacity = 0.45 + 0.5 * Math.abs(Math.sin(timeSec * 24 + e.id));
        }
      }

      // Status tint on sprite material (works across all themes including Doodle)
      if (e.hitFlash > 0) {
        ud.spMat.color.setHex(0xffc2c2);
      } else if (isStunned && Math.sin(timeSec * 20 + e.id) > 0) {
        ud.spMat.color.setHex(0xffe66b);
      } else if (isChilled && isCorroded) {
        ud.spMat.color.setHex(0x74ffbe);
      } else if (isChilled) {
        ud.spMat.color.setHex(0x72f3ff);
      } else if (isCorroded) {
        ud.spMat.color.setHex(0x7aff70);
      } else if (isEmp) {
        ud.spMat.color.setHex(0x8cd0ff);
      } else {
        ud.spMat.color.setHex(0xffffff);
      }
    }
    for (const [id, mesh] of this.enemyMeshes) {
      if (!activeEnemies.has(id)) {
        this.scene.remove(mesh);
        this._disposeObject3D(mesh);
        this.enemyMeshes.delete(id);
      }
    }

    // Sync Projectiles
    const activeProjs = new Set();
    for (const p of this.engine.projectiles) {
      activeProjs.add(p.id);
      let mesh = this.projMeshes.get(p.id);
      if (!mesh) {
        mesh = createProjectileMesh(p);
        this.scene.add(mesh);
        this.projMeshes.set(p.id, mesh);
      }
      const wp = gameToWorld(p.x, p.y, p.isVortex ? 0.15 : 1.15);
      mesh.position.set(wp.x, wp.y, wp.z);
      if (p.isVortex && mesh.userData.ring) {
        mesh.userData.ring.rotation.z = timeSec * 6.0;
      } else if (p.pierce) {
        mesh.rotation.y = -Math.atan2(p.vy, p.vx);
      }
    }
    for (const [id, mesh] of this.projMeshes) {
      if (!activeProjs.has(id)) {
        this.scene.remove(mesh);
        this._disposeObject3D(mesh);
        this.projMeshes.delete(id);
      }
    }

    // Screen Shake offset
    let shakeX = 0, shakeZ = 0;
    if (this.engine.screenShake > 0) {
      const mag = this.engine.screenShake * 0.04;
      shakeX = (Math.random() - 0.5) * mag;
      shakeZ = (Math.random() - 0.5) * mag;
      this.camera.position.x += shakeX;
      this.camera.position.z += shakeZ;
    }

    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.vfx.update(this.engine, this.camera, w, h, this.hoverCell, timeSec);

    const useBloom = this.engine.settingBloom && !isDoodle;
    if (useBloom) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    if (shakeX !== 0 || shakeZ !== 0) {
      this.camera.position.x -= shakeX;
      this.camera.position.z -= shakeZ;
    }
  }
}
