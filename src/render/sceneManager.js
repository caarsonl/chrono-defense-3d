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

export class SceneManager {
  constructor(canvas, vfxOverlay, engine) {
    this.canvas = canvas;
    this.engine = engine;
    this.isTopDown = false;
    this.hoverCell = null;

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
    this.controls.screenSpacePanning = true;
    this.controls.minZoom = 0.72;
    this.controls.maxZoom = 2.4;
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

    // Subtle 2D ambient dust overlay
    this._buildAmbientParticles();
    this.resetCamera();
    this.rebuildEnvironment();
    this._bindPointerEvents();

    window.addEventListener('resize', () => this.resize());
  }

  _updateOrthoFrustum(w, h) {
    const aspect = Math.max(0.25, w / Math.max(1, h));
    // Account for desktop right sidebar (~340px) so the 2D board centers cleanly in visible space
    const isDesktop = w > 900;
    const padW = (WORLD_WIDTH + 6) * (isDesktop ? 1.24 : 1.06);
    const padH = (WORLD_HEIGHT + 7) * (isDesktop ? 1.16 : 1.28);

    let viewH = padH;
    let viewW = viewH * aspect;
    if (viewW < padW) {
      viewW = padW;
      viewH = viewW / aspect;
    }

    this.camera.left = -viewW / 2;
    this.camera.right = viewW / 2;
    this.camera.top = viewH / 2;
    this.camera.bottom = -viewH / 2;
    this.camera.updateProjectionMatrix();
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
    const w = this.canvas.clientWidth || window.innerWidth;
    const isDesktop = w > 900;
    // Slight rightward target offset on desktop so the 2D map sits neatly to the left of the command dock
    const offsetX = isDesktop ? 5.2 : 0;
    const offsetZ = isDesktop ? -0.8 : 0.8;
    // Classic 2.5D orthographic pitch (~74 deg: flat crisp 2D ground + upright 2.5D sprites!)
    const zTilt = this.isTopDown ? 2.5 : 15.0;
    this.camera.position.set(offsetX, 55, offsetZ + zTilt);
    this.camera.zoom = 1.0;
    this.camera.updateProjectionMatrix();
    if (this.controls) {
      this.controls.target.set(offsetX, 0, offsetZ);
      this.controls.update();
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
    for (const m of this.towerMeshes.values()) this.scene.remove(m);
    for (const m of this.droneMeshes.values()) this.scene.remove(m);
    for (const m of this.enemyMeshes.values()) this.scene.remove(m);
    for (const m of this.projMeshes.values()) this.scene.remove(m);
    this.towerMeshes.clear();
    this.droneMeshes.clear();
    this.enemyMeshes.clear();
    this.projMeshes.clear();
    this.vfx.clearAll();
  }

  _raycastGround(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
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
    let downPos = null;

    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.button === 2) return;
      downPos = { x: e.clientX, y: e.clientY };
    });

    this.canvas.addEventListener('pointermove', (e) => {
      this.hoverCell = this._raycastGround(e.clientX, e.clientY);
    });

    window.addEventListener('pointerup', (e) => {
      if (!downPos) return;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (dist < 14 && e.button !== 2) {
        const hit = this._raycastGround(e.clientX, e.clientY);
        if (hit && hit.inBounds) {
          this.engine.soundMgr.unlock();
          this.engine.handleCellClick(hit.gx, hit.gy, hit.px, hit.py);
        }
      }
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
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
  }

  syncAndRender(timeSec) {
    this.controls.update();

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
        this.towerMeshes.delete(id);
      }
    }
    for (const [id, mesh] of this.droneMeshes) {
      if (!activeDrones.has(id)) {
        this.scene.remove(mesh);
        this.droneMeshes.delete(id);
      }
    }

    // Sync Enemies (2.5D standees with lively walk bob & directional facing!)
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
      const bob = e.isFlying
        ? 1.85 + Math.sin(e.animTick * 0.45) * 0.22
        : 0.05 + Math.abs(Math.sin(e.animTick)) * 0.18;
      ud.sprite.position.y = bob;

      // Face left or right based on travel angle
      const rad = (e.angle * Math.PI) / 180;
      const dirX = Math.cos(rad) < -0.15 ? -1 : 1;
      ud.sprite.scale.set(ud.spriteSize * dirX, ud.spriteSize, 1);
      ud.sprite.renderOrder = 20 + Math.round(ep.z * 2) + (e.isFlying ? 40 : 0);

      ud.shieldMesh.visible = e.shield > 0;
      ud.statusRing.visible = e.charging || e.staggered;
      if (e.charging) ud.statusRing.material.color.setHex(0xff324b);
      else if (e.staggered) ud.statusRing.material.color.setHex(0xffd22d);

      // Status tint on sprite material
      if (!isDoodle) {
        if (e.hitFlash > 0) ud.spMat.color.setHex(0xffcccc);
        else if (e.slowTimer > 0) ud.spMat.color.setHex(0x88f4ff);
        else if (e.corrodeTimer > 0) ud.spMat.color.setHex(0x88ffaa);
        else ud.spMat.color.setHex(0xffffff);
      }
    }
    for (const [id, mesh] of this.enemyMeshes) {
      if (!activeEnemies.has(id)) {
        this.scene.remove(mesh);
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
    this.vfx.update(this.engine, this.camera, w, h, this.hoverCell);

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
