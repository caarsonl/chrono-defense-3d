import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {
  GRID_COLS, GRID_ROWS, PLAY_WIDTH, PLAY_HEIGHT,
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
    this.scene.background = new THREE.Color(0x080d16);

    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.5, 220);
    this._applyDefaultCamera();

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    // Post-processing Bloom
    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(this.renderPass);
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.35, 0.55, 0.72);
    this.composer.addPass(this.bloomPass);

    // Controls (Desktop right-drag/wheel + Mobile 1-finger pan / 2-finger pinch-zoom)
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.44;
    this.controls.minPolarAngle = 0.15;
    this.controls.minDistance = 16;
    this.controls.maxDistance = 78;
    this.controls.mouseButtons = {
      LEFT: null, // Reserve left-click for crisp tower placement / selection!
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.ROTATE,
    };
    this.controls.touches = {
      ONE: THREE.TOUCH.PAN,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };

    // Lighting
    this.hemiLight = new THREE.HemisphereLight(0xcbe8ff, 0x1b2334, 0.9);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xffffff, 1.35);
    this.dirLight.position.set(18, 34, 20);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.camera.near = 5;
    this.dirLight.shadow.camera.far = 95;
    const d = 28;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.scene.add(this.dirLight);

    this.accentLight = new THREE.PointLight(0x00f0ff, 2.5, 40);
    this.accentLight.position.set(0, 8, 0);
    this.scene.add(this.accentLight);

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

    // Ambient floating stars/dust in 3D space
    this._buildAmbientParticles();
    this.rebuildEnvironment();
    this._bindPointerEvents();

    window.addEventListener('resize', () => this.resize());
  }

  _buildAmbientParticles() {
    const count = 180;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 85;
      pos[i * 3 + 1] = Math.random() * 22 + 1;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 75;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0x66e8ff, size: 0.25, transparent: true, opacity: 0.5 });
    this.ambientPoints = new THREE.Points(geo, mat);
    this.scene.add(this.ambientPoints);
  }

  _applyDefaultCamera() {
    const aspect = (this.canvas.clientWidth || window.innerWidth) / Math.max(1, this.canvas.clientHeight || window.innerHeight);
    const mobileBoost = aspect < 0.9 ? 1.55 : (aspect < 1.25 ? 1.22 : 1.0);
    if (this.isTopDown) {
      this.camera.position.set(0, 48 * mobileBoost, 6 * mobileBoost);
    } else {
      this.camera.position.set(0, 34 * mobileBoost, 28 * mobileBoost);
    }
    this.camera.lookAt(0, 0, 0);
  }

  resetCamera() {
    this._applyDefaultCamera();
    this.controls.target.set(0, 0, 0);
    this.controls.update();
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
      this.scene.fog = new THREE.Fog(rgbToInt(DOODLE_PAPER), 65, 130);
      this.hemiLight.intensity = 1.25;
      this.dirLight.intensity = 0.8;
      this.accentLight.intensity = 0;
      this.ambientPoints.visible = false;
    } else if (mode === 'VILLAGE') {
      this.scene.background = new THREE.Color(0x7cc4ff);
      this.scene.fog = new THREE.Fog(0x7cc4ff, 58, 125);
      this.hemiLight.intensity = 1.15;
      this.dirLight.intensity = 1.3;
      this.accentLight.intensity = 0.4;
      this.ambientPoints.visible = false;
    } else {
      const bg = new THREE.Color(rgbToInt(age.bg_color)).multiplyScalar(0.55);
      this.scene.background = bg;
      this.scene.fog = new THREE.Fog(bg, 52, 118);
      this.hemiLight.intensity = 1.25;
      this.dirLight.intensity = 1.65;
      this.accentLight.color.setHex(rgbToInt(age.ui_accent));
      this.accentLight.intensity = 3.2;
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
      if (e.button === 2) return; // right-click orbits
      downPos = { x: e.clientX, y: e.clientY };
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const hit = this._raycastGround(e.clientX, e.clientY);
      this.hoverCell = hit;
    });

    window.addEventListener('pointerup', (e) => {
      if (!downPos) return;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      // Treat any crisp tap/click (movement < 14px) as grid interaction!
      if (dist < 14 && e.button !== 2) {
        const hit = this._raycastGround(e.clientX, e.clientY);
        if (hit && hit.inBounds) {
          this.engine.soundMgr.unlock();
          this.engine.handleCellClick(hit.gx, hit.gy, hit.px, hit.py);
        }
      }
    });

    this.canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
    });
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
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
  }

  syncAndRender(timeSec) {
    this.controls.update();

    // Animate terrain elements (Core Reactor / Spawn Portal)
    if (this.terrainGroup?.userData?.reactor) {
      const { crystal, r1, r2 } = this.terrainGroup.userData.reactor.userData;
      crystal.rotation.y = timeSec * 1.4;
      crystal.position.y = 1.65 + Math.sin(timeSec * 2.5) * 0.16;
      r1.rotation.x = timeSec * 1.1;
      r1.rotation.y = timeSec * 0.7;
      r2.rotation.z = -timeSec * 1.3;
    }
    if (this.terrainGroup?.userData?.spawnPortal) {
      this.terrainGroup.userData.spawnPortal.rotation.z = timeSec * 1.8;
    }
    if (this.ambientPoints.visible) {
      this.ambientPoints.rotation.y = timeSec * 0.03;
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
        mesh.position.set(pos.x, pos.y, pos.z);
        this.scene.add(mesh);
        this.towerMeshes.set(t.id, mesh);
      }
      syncTowerVisuals(mesh, t, isDoodle);
      const ud = mesh.userData;
      ud.turret.rotation.y = -(t.angle * Math.PI) / 180;
      const rec = t.recoil * 0.05;
      ud.turret.position.x = -Math.cos((t.angle * Math.PI) / 180) * rec;
      ud.turret.position.z = -Math.sin((t.angle * Math.PI) / 180) * rec;
      if (ud.turret.userData.spinCrystal) ud.turret.userData.spinCrystal.rotation.y = timeSec * 2.2;
      if (ud.turret.userData.spinRing) ud.turret.userData.spinRing.rotation.z = timeSec * 1.8;
      ud.alertRing.visible = t.overheated || t.scrambleTimer > 0;
      ud.selectRing.visible = this.engine.selectedTower === t || this.engine.fusionSource === t;

      for (const d of t.drones) {
        activeDrones.add(d.id);
        let dMesh = this.droneMeshes.get(d.id);
        if (!dMesh) {
          dMesh = createDroneMesh(isDoodle || t.isDoodle);
          this.scene.add(dMesh);
          this.droneMeshes.set(d.id, dMesh);
        }
        const dp = gameToWorld(d.x, d.y, 1.9 + Math.sin(timeSec * 4 + d.ang) * 0.18);
        dMesh.position.set(dp.x, dp.y, dp.z);
        dMesh.rotation.y = timeSec * 3;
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

    // Sync Enemies
    const activeEnemies = new Set();
    for (const e of this.engine.enemies) {
      activeEnemies.add(e.id);
      let mesh = this.enemyMeshes.get(e.id);
      if (!mesh) {
        mesh = createEnemyMesh(e, this.engine.gameMode);
        this.scene.add(mesh);
        this.enemyMeshes.set(e.id, mesh);
      }
      const bob = e.isFlying ? 2.5 + Math.sin(e.animTick * 0.5) * 0.25 : Math.abs(Math.sin(e.animTick)) * 0.16;
      const ep = gameToWorld(e.x, e.y, bob);
      mesh.position.set(ep.x, ep.y, ep.z);
      mesh.rotation.y = -(e.angle * Math.PI) / 180;

      const ud = mesh.userData;
      if (ud.bossCrown) ud.bossCrown.rotation.z = timeSec * 2.5;
      ud.shieldMesh.visible = e.shield > 0;
      ud.statusRing.visible = e.charging || e.staggered;
      if (e.charging) ud.statusRing.material.color.setHex(0xff324b);
      else if (e.staggered) ud.statusRing.material.color.setHex(0xffd22d);

      if (!isDoodle) {
        if (e.hitFlash > 0) {
          ud.bodyMat.emissive.setHex(0xffffff);
          ud.bodyMat.emissiveIntensity = 0.7;
        } else if (e.slowTimer > 0) {
          ud.bodyMat.emissive.setHex(0x00f0ff);
          ud.bodyMat.emissiveIntensity = 0.45;
        } else if (e.corrodeTimer > 0) {
          ud.bodyMat.emissive.setHex(0x00ff8c);
          ud.bodyMat.emissiveIntensity = 0.45;
        } else {
          ud.bodyMat.emissive.setHex(ud.baseColor);
          ud.bodyMat.emissiveIntensity = e.isBoss ? 0.32 : 0.14;
        }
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
      const wp = gameToWorld(p.x, p.y, p.isVortex ? 0.8 : 1.05);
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
    let shakeX = 0, shakeY = 0;
    if (this.engine.screenShake > 0) {
      const mag = this.engine.screenShake * 0.04;
      shakeX = (Math.random() - 0.5) * mag;
      shakeY = (Math.random() - 0.5) * mag;
      this.camera.position.x += shakeX;
      this.camera.position.y += shakeY;
    }

    // Update 3D VFX & projected HUD elements
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.vfx.update(this.engine, this.camera, w, h, this.hoverCell);

    // Render with or without Bloom
    const useBloom = this.engine.settingBloom && !isDoodle;
    if (useBloom) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    if (shakeX !== 0 || shakeY !== 0) {
      this.camera.position.x -= shakeX;
      this.camera.position.y -= shakeY;
    }
  }
}
