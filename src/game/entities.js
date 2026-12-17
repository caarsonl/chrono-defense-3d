import {
  GRID_SIZE, PLAY_WIDTH, PLAY_HEIGHT,
  WHITE, GOLD, CYAN, PURPLE, NEON_ORANGE, NEON_YELLOW, NEON_GREEN,
  DANGER_RED, SHIELD_BLUE, DOODLE_INK, DOODLE_KEYS,
} from './config.js';

let NEXT_ID = 1;
const nextId = () => NEXT_ID++;

export class ShockRing {
  constructor(x, y, maxR, color, speed = 3.0, width = 2) {
    this.id = nextId();
    this.x = x;
    this.y = y;
    this.r = 3.0;
    this.maxR = maxR;
    this.color = color;
    this.speed = speed;
    this.width = width;
    this.dead = false;
  }

  update(speedMult = 1.0) {
    this.r += this.speed * speedMult;
    if (this.r >= this.maxR) this.dead = true;
  }
}

export class Particle {
  constructor(x, y, vx, vy, color, life, size = 3, vz = null) {
    this.id = nextId();
    this.x = x;
    this.y = y;
    this.z = 0.6;
    this.vx = vx;
    this.vy = vy;
    this.vz = vz !== null ? vz : (Math.random() * 0.14 + 0.04);
    this.color = color;
    this.life = life;
    this.maxLife = life;
    this.size = size;
  }

  update(speedMult = 1.0) {
    this.x += this.vx * speedMult;
    this.y += this.vy * speedMult;
    this.z = Math.max(0.05, this.z + this.vz * speedMult);
    this.vz -= 0.008 * speedMult;
    const damp = Math.pow(0.92, speedMult);
    this.vx *= damp;
    this.vy *= damp;
    this.life -= speedMult;
  }
}

export class GroundHazard {
  constructor(x, y, radius, damagePerSec, duration = 80, color = NEON_ORANGE, slow = 0.0, role = 'Burn', sourceTower = null) {
    this.id = nextId();
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.dps = damagePerSec;
    this.life = duration;
    this.maxLife = duration;
    this.color = color;
    this.slow = slow;
    this.role = role;
    this.sourceTower = sourceTower;
  }

  update(enemies, speedMult = 1.0, augments = null, floats = null, particles = null, anomaly = null, shocks = null, soundMgr = null) {
    this.life -= speedMult;
    const dmg = (this.dps / 60.0) * speedMult;
    const dtype = this.role.includes('Slag')
      ? 'slag'
      : (this.role.includes('Acid') || this.role.includes('Caustic'))
        ? 'acid'
        : 'thermal';

    for (const e of enemies) {
      if (!e.dead && !e.isFlying && Math.hypot(e.x - this.x, e.y - this.y) <= this.radius) {
        const wasDead = e.dead;
        const dealt = e.takeDamage(dmg, dtype, null, particles, augments, floats, anomaly, {
          enemies,
          shocks,
          soundMgr,
          sourceTower: this.sourceTower,
        });
        if (this.sourceTower && dealt) this.sourceTower.totalDamageDealt += dealt;
        if (!wasDead && e.dead && this.sourceTower && !e.killedBy) e.killedBy = this.sourceTower;
        if (this.slow > 0) {
          e.applyChill(25, this.slow, anomaly);
        }
      }
    }
  }
}

export class FloatingText {
  constructor(text, x, y, color) {
    this.id = nextId();
    this.text = text;
    this.x = x;
    this.y = y;
    this.color = color;
    this.life = 42.0;
    this.maxLife = 42.0;
  }

  update(speedMult = 1.0) {
    this.y -= 0.7 * speedMult;
    this.life -= speedMult;
  }
}

export class AutonomousDrone {
  constructor(parent, ang) {
    this.id = nextId();
    this.parent = parent;
    this.ang = ang;
    this.x = parent.x;
    this.y = parent.y;
    this.cooldown = 0;
  }

  update(enemies, projectiles, soundMgr, speedMult = 1.0, augments = null, anomaly = null, lightningArcs = null) {
    this.ang += 0.05 * speedMult;
    this.x = this.parent.x + Math.cos(this.ang) * 28;
    this.y = this.parent.y + Math.sin(this.ang) * 28;
    if (this.cooldown > 0) this.cooldown -= speedMult;
    if (this.cooldown <= 0) {
      for (const e of enemies) {
        if (!e.dead && !e.reachedGoal && Math.hypot(e.x - this.x, e.y - this.y) <= 95) {
          this.cooldown = 28;
          const sfx = this.parent.eraIndex >= 5 ? 'pulse_gatling_sfx' : 'chopper_whir';
          projectiles.push(new Projectile(
            this.x,
            this.y,
            e,
            {
              damage: this.parent.damage * 0.35,
              color: this.parent.isDoodle ? DOODLE_INK : CYAN,
              sfx,
              sourceTower: this.parent,
              isDoodle: this.parent.isDoodle,
              role: 'Drones',
            },
            soundMgr,
            augments,
            null,
            anomaly,
            lightningArcs,
          ));
          soundMgr.play(sfx);
          break;
        }
      }
    }
  }
}

export class Projectile {
  constructor(x, y, target, spec, soundMgr, augments = null, hazardsList = null, anomaly = null, lightningArcs = null) {
    this.id = nextId();
    this.x = x;
    this.y = y;
    this.target = target;
    this.damage = spec.damage ?? 15;
    this.splash = spec.splash ?? 0;
    this.pierce = Boolean(spec.pierce);
    this.slow = spec.slow ?? 0.0;
    this.color = spec.color || WHITE;
    this.role = spec.role || 'Standard';
    this.sfx = spec.sfx || '';
    this.sourceTower = spec.sourceTower || null;
    this.isDoodle = Boolean(spec.isDoodle) || Boolean(this.sourceTower?.isDoodle);
    this.isVortex = this.role === 'Vortex' || Boolean(spec.isVortex);
    this.isShock = Boolean(spec.isShock) || this.role === 'Shock' || this.sfx === 'tesla_zap';
    this.isSonic = Boolean(spec.isSonic) || this.role === 'Sonic';
    this.isEmp = Boolean(spec.isEmp) || this.role === 'Disrupt' || this.sfx.includes('emp');
    this.chainJumps = spec.chainJumps ?? (this.isShock
      ? ((this.sourceTower?.key === 'archangel_spire' || (this.sourceTower?.traits && 'archangel_spire' in this.sourceTower.traits)) ? 5 : 3)
      : 0);
    this.hasHazard = Boolean(spec.hasHazard) || ['Burn', 'Caustic', 'Acid', 'Slag', 'Napalm', 'Slow', 'Steam'].includes(this.role);
    this.speed = this.isShock ? 16.0 : 13.0;
    this.dead = false;
    this.augments = augments || {};
    this.hazardsList = hazardsList;
    this.anomaly = anomaly;
    this.soundMgr = soundMgr || null;
    this.lightningArcs = lightningArcs || spec.lightningArcs || null;
    this.arrived = false;
    this.lifetime = this.isVortex ? 140 : 999;
    this.hitEnemies = new Set();

    let basePierce = spec.pierceCount ?? 3;
    if (this.anomaly === 'GRAVITY_FLUX' && this.role === 'Kinetic') {
      this.pierce = true;
      this.speed *= 1.20;
      basePierce = Math.max(basePierce, 4);
    }
    if (this.anomaly === 'GRAVITY_FLUX' && this.splash > 0) {
      this.splash = Math.round(this.splash * 1.35);
    }

    this.pierceLeft = this.pierce ? basePierce : 1;
    this.currentDmgMult = 1.0;
    this.pierceFalloff = 0.75;

    let aimX = target ? target.x : x + 1.0;
    let aimY = target ? target.y : y;
    if (target && typeof target.angle === 'number' && typeof target.baseSpeed === 'number') {
      const travelTime = Math.hypot(target.x - x, target.y - y) / Math.max(1.0, this.speed);
      const rad = (target.angle * Math.PI) / 180;
      const leadDist = Math.min(36.0, target.baseSpeed * travelTime * 0.75);
      aimX += Math.cos(rad) * leadDist;
      aimY += Math.sin(rad) * leadDist;
    }

    this.targetLastX = aimX;
    this.targetLastY = aimY;
    const dx = aimX - this.x;
    const dy = aimY - this.y;
    const dist = Math.max(0.001, Math.hypot(dx, dy));
    this.vx = (dx / dist) * this.speed;
    this.vy = (dy / dist) * this.speed;
  }

  getDmgType() {
    if (this.isEmp) return 'emp';
    if (this.isVortex) return 'singularity';
    if (['Burn', 'Napalm', 'Solar', 'Steam'].includes(this.role)) return 'thermal';
    if (this.role === 'Slag') return 'slag';
    if (['Acid', 'Caustic'].includes(this.role)) return 'acid';
    if (this.isShock) return 'shock';
    if (this.isSonic) return 'sonic';
    if (['Arcane', 'Energy', 'Melter', 'Laser'].includes(this.role)) return 'energy';
    return this.splash > 0 ? 'splash' : 'kinetic';
  }

  _applyHit(victim, dmgAmount, dtype, hitPos, enemies, particles, floats, shocks, soundMgr, mult = 1.0) {
    if (!victim || victim.dead) return;
    const wasDead = victim.dead;
    const dealt = victim.takeDamage(dmgAmount, dtype, hitPos, particles, this.augments, floats, this.anomaly, {
      enemies,
      shocks,
      soundMgr,
      sourceTower: this.sourceTower,
    });
    if (this.sourceTower && dealt) this.sourceTower.totalDamageDealt += dealt;
    if (!wasDead && victim.dead && this.sourceTower && !victim.killedBy) {
      victim.killedBy = this.sourceTower;
    }
    if (this.slow > 0) {
      victim.applyChill(Math.floor(60 * mult), this.slow, this.anomaly);
    }
    if (this.isSonic) {
      victim.applyStun(Math.max(10, Math.round(35 * mult)), floats);
    }
    if (this.isEmp && dtype !== 'emp') {
      victim.applyEmpDisrupt(120, floats);
    }
  }

  _triggerChainLightning(primaryVictim, enemies, particles, floats, lightningArcs, soundMgr, shocks) {
    if (!this.isShock || this.chainJumps <= 0 || !primaryVictim) return;
    const arcs = lightningArcs || this.lightningArcs;
    const sfxMgr = soundMgr || this.soundMgr;
    const arcColor = this.isDoodle ? DOODLE_INK : (this.color || CYAN);

    if (arcs && this.sourceTower) {
      arcs.push({
        id: nextId(),
        x1: this.sourceTower.x,
        y1: this.sourceTower.y,
        x2: primaryVictim.x,
        y2: primaryVictim.y,
        color: arcColor,
        life: 14,
        maxLife: 14,
      });
    }

    const visited = new Set([primaryVictim]);
    let curr = primaryVictim;
    let chainDmg = this.damage;

    for (let j = 0; j < this.chainJumps; j++) {
      let best = null;
      let bestDist = 125;
      for (const e of enemies) {
        if (!e.dead && !e.reachedGoal && !visited.has(e)) {
          const d = Math.hypot(e.x - curr.x, e.y - curr.y);
          if (d <= bestDist) {
            bestDist = d;
            best = e;
          }
        }
      }
      if (!best) break;
      visited.add(best);
      chainDmg *= 0.80;
      const mult = Math.pow(0.80, j + 1);
      this._applyHit(best, chainDmg, 'shock', [best.x, best.y], enemies, particles, floats, shocks, sfxMgr, mult);
      if (arcs) {
        arcs.push({
          id: nextId(),
          x1: curr.x,
          y1: curr.y,
          x2: best.x,
          y2: best.y,
          color: arcColor,
          life: 14,
          maxLife: 14,
        });
      }
      curr = best;
    }

    if (sfxMgr && typeof sfxMgr.play === 'function') {
      sfxMgr.play('chain_lightning');
    }
  }

  update(enemies, particles, speedMult = 1.0, floats = null, lightningArcs = null, soundMgr = null, shocks = null) {
    const eff = this.speed * speedMult;
    const arcs = lightningArcs || this.lightningArcs;
    const sfxMgr = soundMgr || this.soundMgr;

    // 1. Vortex / Singularity
    if (this.isVortex) {
      if (!this.arrived) {
        const dx = this.targetLastX - this.x;
        const dy = this.targetLastY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= eff) {
          this.x = this.targetLastX;
          this.y = this.targetLastY;
          this.arrived = true;
        } else {
          this.x += (dx / Math.max(0.001, dist)) * eff;
          this.y += (dy / Math.max(0.001, dist)) * eff;
        }
      } else {
        this.lifetime -= speedMult;
        const tickDmg = Math.max(0.8, this.damage * 0.007) * speedMult;
        for (const e of enemies) {
          if (!e.dead) {
            const d = Math.hypot(e.x - this.x, e.y - this.y);
            if (d <= 130) {
              const pull = (1.0 - d / 130.0) * 2.4 * speedMult;
              e.x += ((this.x - e.x) / Math.max(0.1, d)) * pull;
              e.y += ((this.y - e.y) / Math.max(0.1, d)) * pull;
              const wasDead = e.dead;
              const dealt = e.takeDamage(tickDmg, 'singularity', null, particles, this.augments, floats, this.anomaly, {
                enemies,
                shocks,
                soundMgr: sfxMgr,
                sourceTower: this.sourceTower,
              });
              if (this.sourceTower && dealt) this.sourceTower.totalDamageDealt += dealt;
              if (!wasDead && e.dead && this.sourceTower && !e.killedBy) e.killedBy = this.sourceTower;
            }
          }
        }
        if (this.lifetime <= 0) this.dead = true;
      }
      return;
    }

    // 2. Piercing projectiles (swept segment collision)
    if (this.pierce) {
      const oldX = this.x;
      const oldY = this.y;
      this.x += this.vx * speedMult;
      this.y += this.vy * speedMult;

      const segDx = this.x - oldX;
      const segDy = this.y - oldY;
      const segLenSq = segDx * segDx + segDy * segDy;

      for (const e of enemies) {
        if (!e.dead && !this.hitEnemies.has(e)) {
          let cx = this.x;
          let cy = this.y;
          if (segLenSq > 0.001) {
            const t = Math.max(0.0, Math.min(1.0, ((e.x - oldX) * segDx + (e.y - oldY) * segDy) / segLenSq));
            cx = oldX + t * segDx;
            cy = oldY + t * segDy;
          }
          if (Math.hypot(e.x - cx, e.y - cy) <= e.size + 12) {
            this.hitEnemies.add(e);
            const actualDmg = this.damage * this.currentDmgMult;
            this._applyHit(e, actualDmg, this.getDmgType(), [cx, cy], enemies, particles, floats, shocks, sfxMgr, this.currentDmgMult);
            if (this.isShock && this.hitEnemies.size === 1) {
              this._triggerChainLightning(e, enemies, particles, floats, arcs, sfxMgr, shocks);
            }

            this.currentDmgMult = Math.max(0.30, this.currentDmgMult * this.pierceFalloff);
            this.pierceLeft -= 1;
            if (this.pierceLeft <= 0) {
              this.dead = true;
              return;
            }
          }
        }
      }

      if (this.x < -20 || this.x > PLAY_WIDTH + 20 || this.y < -20 || this.y > PLAY_HEIGHT + 20) {
        this.dead = true;
      }
      return;
    }

    // 3. Direct-fire & Splash bullets
    const oldX = this.x;
    const oldY = this.y;

    if (!this.target || this.target.dead || this.target.reachedGoal) {
      let best = null;
      let bestD = Infinity;
      for (const e of enemies) {
        if (!e.dead && !e.reachedGoal) {
          const d = Math.hypot(e.x - this.x, e.y - this.y);
          if (d < bestD) { bestD = d; best = e; }
        }
      }
      if (best) this.target = best;
    }

    if (this.target && !this.target.dead && !this.target.reachedGoal) {
      this.targetLastX = this.target.x;
      this.targetLastY = this.target.y;
    }

    const dx = this.targetLastX - this.x;
    const dy = this.targetLastY - this.y;
    const dist = Math.hypot(dx, dy);
    const moveDist = Math.min(dist, eff);

    if (dist > 0.001) {
      this.x += (dx / dist) * moveDist;
      this.y += (dy / dist) * moveDist;
      this.vx = (dx / dist) * this.speed;
      this.vy = (dy / dist) * this.speed;
    } else {
      this.x = this.targetLastX;
      this.y = this.targetLastY;
    }

    const segDx = this.x - oldX;
    const segDy = this.y - oldY;
    const segLenSq = segDx * segDx + segDy * segDy;

    if (this.splash === 0) {
      let intercepted = null;
      for (const e of enemies) {
        if (!e.dead && !e.reachedGoal) {
          let cx = this.x;
          let cy = this.y;
          if (segLenSq > 0.001) {
            const t = Math.max(0.0, Math.min(1.0, ((e.x - oldX) * segDx + (e.y - oldY) * segDy) / segLenSq));
            cx = oldX + t * segDx;
            cy = oldY + t * segDy;
          }
          if (Math.hypot(e.x - cx, e.y - cy) <= e.size + 10) {
            intercepted = e;
            break;
          }
        }
      }
      if (intercepted) {
        this.dead = true;
        this._applyHit(intercepted, this.damage, this.getDmgType(), [this.x, this.y], enemies, particles, floats, shocks, sfxMgr, 1.0);
        this._triggerChainLightning(intercepted, enemies, particles, floats, arcs, sfxMgr, shocks);
        return;
      }
    }

    if (dist <= eff || (this.target && !this.target.dead && Math.hypot(this.target.x - this.x, this.target.y - this.y) <= this.target.size + 8)) {
      this.dead = true;
      const dtype = this.getDmgType();

      if (this.splash > 0) {
        let primaryVictim = this.target && !this.target.dead ? this.target : null;
        if (this.isSonic && shocks && shocks.length < 16) {
          shocks.push(new ShockRing(this.x, this.y, this.splash, this.isDoodle ? DOODLE_INK : GOLD, 4.0, 2));
        }
        if (this.isEmp && shocks && shocks.length < 16) {
          shocks.push(new ShockRing(this.x, this.y, this.splash, this.isDoodle ? DOODLE_INK : SHIELD_BLUE, 4.5, 2));
        }
        for (const e of enemies) {
          if (!e.dead && Math.hypot(e.x - this.x, e.y - this.y) <= this.splash) {
            if (!primaryVictim) primaryVictim = e;
            this._applyHit(e, this.damage, dtype, [this.x, this.y], enemies, particles, floats, shocks, sfxMgr, 1.0);
          }
        }
        if (this.isShock && primaryVictim) {
          this._triggerChainLightning(primaryVictim, enemies, particles, floats, arcs, sfxMgr, shocks);
        }
        if (this.hazardsList && this.hasHazard) {
          const hc = this.isDoodle
            ? DOODLE_INK
            : (this.role.includes('Acid') || this.role.includes('Caustic'))
              ? NEON_GREEN
              : this.role.includes('Slow')
                ? GOLD
                : NEON_ORANGE;
          let dur = 80;
          if (this.anomaly === 'SOLAR_FLARE' && (this.role === 'Burn' || this.role === 'Napalm')) dur = 112;
          if ((this.anomaly === 'GRAVITY_FLUX' || this.anomaly === 'COFFEE_RINGS') && this.slow > 0) dur = 108;
          const hazDps = Math.max(10, this.damage * 0.45);
          if (this.hazardsList.length > 26) {
            this.hazardsList.splice(0, this.hazardsList.length - 20);
          }
          this.hazardsList.push(new GroundHazard(this.x, this.y, Math.floor(this.splash * 0.7), hazDps, dur, hc, this.slow, this.role, this.sourceTower));
        }
      } else {
        let victim = this.target && !this.target.dead ? this.target : null;
        if (!victim) {
          let bestD = 40;
          for (const e of enemies) {
            if (!e.dead) {
              const d = Math.hypot(e.x - this.x, e.y - this.y);
              if (d <= bestD) { bestD = d; victim = e; }
            }
          }
        }
        if (victim && !victim.dead) {
          this._applyHit(victim, this.damage, dtype, [this.x, this.y], enemies, particles, floats, shocks, sfxMgr, 1.0);
          this._triggerChainLightning(victim, enemies, particles, floats, arcs, sfxMgr, shocks);
        }
      }
    }
  }
}

export class Enemy {
  constructor(path, spec, wave, eraIdx, loopCount = 0, mutation = null, isChild = false, hpMult = 1.0) {
    this.id = nextId();
    this.isFlying = Boolean(spec.is_flying);
    this.path = path;
    this.name = spec.name;
    this.spec = spec;
    const scale = (1.0 + (wave - 1) * 0.15) * Math.pow(1.12, eraIdx) * Math.pow(1.50, loopCount) * (isChild ? 0.45 : 1.0) * hpMult;
    this.maxHp = Math.max(10, Math.floor(spec.hp * scale));
    this.hp = this.maxHp;
    this.maxShield = Math.floor((spec.shield || 0) * scale);
    this.shield = this.maxShield;
    this.speed = spec.speed * (1.0 + Math.min(0.35, wave * 0.01));
    this.baseSpeed = this.speed;
    this.reward = Math.max(1, Math.floor(spec.reward * (isChild ? 0.5 : 1.0)));
    this.color = spec.color;
    this.size = isChild ? Math.max(6, Math.floor(spec.size * 0.65)) : spec.size;
    this.armor = spec.armor || 0.0;
    this.isBoss = Boolean(spec.boss_type);
    this.bossType = spec.boss_type || '';
    this.isElite = ((spec.armor || 0) > 0 || (spec.hp || 0) >= 180) && !this.isBoss;
    this.mutation = mutation;
    this.pathIdx = 0;
    this.x = path[0][0];
    this.y = path[0][1];
    this.progressDist = 0;
    this.slowTimer = 0;
    this.slowFactor = 0;
    this.corrodeTimer = 0;
    this.stunTimer = 0;
    this.empDisruptTimer = 0;
    this.shatterCooldown = 0;
    this.regenCooldown = 0;
    this.phased = false;
    this.reachedGoal = false;
    this.dead = false;
    this.killedBy = null;
    this.angle = 0;
    this.animTick = Math.random() * 100;
    this.bossTimer = 180;
    this.burstTimer = 0;

    this.hasCharged = false;
    this.charging = false;
    this.chargeTimer = 0;
    this.chargeDmgTaken = 0;
    this.chargeReqDmg = 0;
    this.staggered = false;
    this.staggerTimer = 0;
    this.apocalypseTriggered = false;
    this.hitFlash = 0;

    this._bossStunCount = 0;
    this._naniteStaggerCd = 0;
    this._pendingShatter = null;
  }

  takeDamage(amount, dtype = 'normal', bulletPos = null, particleList = null, augments = null, floatList = null, anomaly = null, extra = null) {
    augments = augments || {};
    const wasDead = this.dead;
    const wasChilled = this.slowTimer > 0;
    this.regenCooldown = 120;
    this.hitFlash = 5;

    if (this.staggered) amount *= 2.0;

    if (anomaly === 'SOLAR_FLARE' && ['thermal', 'burn', 'fire', 'napalm', 'slag'].includes(dtype)) {
      amount *= 1.60;
    }
    if (anomaly === 'RED_CORRECTION') {
      if (dtype === 'kinetic') amount *= 1.35;
      if (this.isBoss || this.isElite || this.staggered || this.charging) {
        amount *= 1.25;
        if (this.charging) {
          this.chargeDmgTaken += amount * 0.25;
        }
      }
    }

    if (wasChilled && ['thermal', 'burn', 'fire', 'napalm', 'slag'].includes(dtype) && this.shatterCooldown <= 0) {
      const chunk = Math.min(this.maxHp * (this.isBoss ? 0.008 : 0.03), amount * 2.0);
      amount = amount * 1.6 + chunk;
      this.slowTimer = 0;
      this.shatterCooldown = anomaly === 'CRYO_MIST' ? 22.5 : 45.0;
      if (floatList) floatList.push(new FloatingText('SHATTER!', this.x, this.y - 12, CYAN));
      if (particleList) {
        for (let i = 0; i < 5; i++) {
          particleList.push(new Particle(this.x, this.y, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, CYAN, 18, 3));
        }
      }
      if (extra?.soundMgr && typeof extra.soundMgr.play === 'function') {
        extra.soundMgr.play('shatter');
      }
      if (anomaly === 'CRYO_MIST') {
        const splashDmg = Math.max(12, Math.round(amount * 0.55));
        if (extra?.enemies) {
          if (extra.shocks && extra.shocks.length < 16) {
            extra.shocks.push(new ShockRing(this.x, this.y, 70, CYAN, 5.0, 2));
          }
          for (const other of extra.enemies) {
            if (other !== this && !other.dead && Math.hypot(other.x - this.x, other.y - this.y) <= 70) {
              const oWasDead = other.dead;
              const oDealt = other.takeDamage(splashDmg, 'splash', [other.x, other.y], particleList, augments, floatList, anomaly, {
                sourceTower: extra.sourceTower || null,
              });
              if (extra.sourceTower && oDealt) extra.sourceTower.totalDamageDealt += oDealt;
              if (!oWasDead && other.dead && extra.sourceTower && !other.killedBy) other.killedBy = extra.sourceTower;
            }
          }
        } else {
          this._pendingShatter = { x: this.x, y: this.y, dmg: splashDmg, sourceTower: extra?.sourceTower || null };
        }
      }
    }

    if (['acid', 'caustic', 'slag'].includes(dtype)) {
      if (this.corrodeTimer <= 0 && floatList) {
        floatList.push(new FloatingText('CORRODED!', this.x, this.y - 12, NEON_GREEN));
      }
      this.corrodeTimer = anomaly === 'NANITE_FOG' ? 240 : 140;
      if (anomaly === 'NANITE_FOG' && this.armor > 0 && this._naniteStaggerCd <= 0) {
        this.applyStun(10, floatList);
        this._naniteStaggerCd = 45;
      }
    }
    if (this.corrodeTimer > 0 && dtype === 'kinetic') amount *= 1.30;
    if (augments.cryo_catalyst && wasChilled) amount *= 1.0 + 0.40 * augments.cryo_catalyst;
    if (augments.kinetic_penetrator && dtype === 'kinetic') amount *= 1.0 + 0.25 * augments.kinetic_penetrator;

    if (bulletPos && particleList && particleList.length < 120) {
      const pCol = this.shield > 0 && !['emp', 'singularity'].includes(dtype) ? SHIELD_BLUE : NEON_YELLOW;
      particleList.push(new Particle(bulletPos[0], bulletPos[1], (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4, pCol, 10, 2));
    }

    if (dtype === 'emp') {
      this.shield = 0;
      this.applyEmpDisrupt(120, floatList);
    } else if (dtype === 'singularity') {
      this.shield = 0;
    } else if (this.shield > 0) {
      if (this.shield >= amount) {
        this.shield -= amount;
        return amount;
      }
      amount -= this.shield;
      this.shield = 0;
    }

    if (dtype === 'kinetic') {
      const pen = augments.kinetic_penetrator ? Math.pow(0.5, augments.kinetic_penetrator) : 1.0;
      const curArmor = this.armor * (this.corrodeTimer > 0 ? 0.5 : 1.0) * (anomaly === 'NANITE_FOG' ? 0.70 : 1.0);
      amount *= 1.0 - Math.max(0.0, Math.min(0.95, curArmor * pen));
    }

    this.hp -= amount;

    if (this.charging) this.chargeDmgTaken += amount;

    if (this.isBoss && !this.hasCharged && this.hp <= this.maxHp * 0.5) {
      this.hasCharged = true;
      this.charging = true;
      this.chargeTimer = 200.0;
      this.chargeDmgTaken = 0.0;
      this.chargeReqDmg = Math.max(80.0, this.maxHp * 0.15);
      if (floatList) floatList.push(new FloatingText('APOCALYPSE CHARGING! STAGGER IT!', this.x, this.y - 28, DANGER_RED));
    }

    if (this.mutation === 'PHASER' && !this.phased && this.hp <= this.maxHp * 0.5) {
      this.phased = true;
      if (this.path.length === 2) {
        const [gx, gy] = this.path[1];
        this.x += (gx - this.x) * 0.28;
        this.y += (gy - this.y) * 0.28;
        const segDist = Math.hypot(gx - this.x, gy - this.y);
        this.progressDist = Math.max(0.0, 1000.0 - segDist);
      } else {
        this.pathIdx = Math.min(this.path.length - 2, this.pathIdx + 2);
        this.x = this.path[this.pathIdx][0];
        this.y = this.path[this.pathIdx][1];
        this.progressDist = this.pathIdx * 1000.0;
      }
      if (floatList) floatList.push(new FloatingText('PHASE WARP!', this.x, this.y - 14, PURPLE));
    }

    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
      if (!wasDead && extra?.sourceTower && !this.killedBy) {
        this.killedBy = extra.sourceTower;
      }
    }
    return amount;
  }

  applyChill(duration, slowFactor = 0.55, anomaly = null) {
    const mult = anomaly === 'CRYO_MIST' ? 2.0 : 1.0;
    this.slowTimer = Math.max(this.slowTimer, duration * mult);
    this.slowFactor = Math.max(this.slowFactor, slowFactor);
  }

  applyStun(duration, floatList = null) {
    if (duration <= 0) return;
    let actual = duration;
    if (this.isBoss) {
      const dim = Math.max(0.25, Math.pow(0.70, this._bossStunCount));
      actual = duration * 0.5 * dim;
      if (this.stunTimer <= 0) this._bossStunCount += 1;
    }
    const wasStunned = this.stunTimer > 0;
    this.stunTimer = Math.max(this.stunTimer, actual);
    if (!wasStunned && actual >= 5 && floatList && (this.isBoss || Math.random() < 0.35)) {
      floatList.push(new FloatingText('STUNNED!', this.x, this.y - 16, GOLD));
    }
  }

  applyEmpDisrupt(duration = 120, floatList = null) {
    const wasDisrupted = this.empDisruptTimer > 0;
    this.empDisruptTimer = Math.max(this.empDisruptTimer, duration);
    if (!wasDisrupted && floatList) {
      floatList.push(new FloatingText('EMP DISRUPT!', this.x, this.y - 18, SHIELD_BLUE));
    }
  }

  update(speedMult, towers, shocks, soundMgr, anomaly = null, floatList = null) {
    if (this.dead || this.reachedGoal) return;
    this.animTick += 0.22 * speedMult;
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - speedMult);
    if (this.shatterCooldown > 0) this.shatterCooldown = Math.max(0, this.shatterCooldown - speedMult);
    if (this.corrodeTimer > 0) this.corrodeTimer = Math.max(0, this.corrodeTimer - speedMult);
    if (this.regenCooldown > 0) this.regenCooldown = Math.max(0, this.regenCooldown - speedMult);
    if (this.stunTimer > 0) this.stunTimer = Math.max(0, this.stunTimer - speedMult);
    if (this.empDisruptTimer > 0) this.empDisruptTimer = Math.max(0, this.empDisruptTimer - speedMult);
    if (this._naniteStaggerCd > 0) this._naniteStaggerCd = Math.max(0, this._naniteStaggerCd - speedMult);

    if (this.corrodeTimer > 0 && anomaly === 'NANITE_FOG' && this.armor > 0 && this._naniteStaggerCd <= 0) {
      this.applyStun(10, floatList);
      this._naniteStaggerCd = 45;
    }

    if (this.mutation === 'REGEN' && this.regenCooldown <= 0 && this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + ((this.maxHp * 0.02) / 60.0) * speedMult);
    }

    if (anomaly === 'GRAPHITE_DUST' && !this.isFlying) {
      this.hp -= 0.08 * speedMult;
      if (this.hp <= 0) { this.hp = 0; this.dead = true; return; }
    }

    if (this.staggered) {
      this.staggerTimer -= speedMult;
      if (this.staggerTimer <= 0) this.staggered = false;
    }

    if (this.charging) {
      if (this.empDisruptTimer <= 0) {
        this.chargeTimer -= speedMult;
      }
      if (this.chargeDmgTaken >= this.chargeReqDmg) {
        this.charging = false;
        this.staggered = true;
        this.staggerTimer = 180.0;
        soundMgr.play('fusion');
        if (floatList) floatList.push(new FloatingText('INTERRUPTED! STAGGERED (2x DMG)!', this.x, this.y - 25, GOLD));
        shocks.push(new ShockRing(this.x, this.y, 110, GOLD, 5.0, 3));
      } else if (this.chargeTimer <= 0) {
        this.charging = false;
        this.apocalypseTriggered = true;
        soundMgr.play('nuke');
        if (floatList) floatList.push(new FloatingText('APOCALYPSE BURST!', this.x, this.y - 25, DANGER_RED));
        shocks.push(new ShockRing(this.x, this.y, 240, DANGER_RED, 6.0, 4));
        for (const t of towers.values()) {
          t.scrambleTimer = 160;
        }
      }
    }

    let effMult = 1.0;
    if (anomaly === 'CRYO_MIST') effMult = 0.85;
    else if (anomaly === 'CHRONO_SURGE' || anomaly === 'PAGE_CRUMPLE') effMult = 1.15;
    else if (anomaly === 'COFFEE_RINGS') effMult = 0.80;

    let effSpeed = this.baseSpeed * (this.slowTimer > 0 ? 1.0 - Math.min(0.90, this.slowFactor) : 1.0) * speedMult * effMult;
    if (this.charging || this.staggered || this.stunTimer > 0) effSpeed = 0.0;

    if (this.slowTimer > 0) {
      this.slowTimer = Math.max(0, this.slowTimer - speedMult);
    } else {
      this.slowFactor = 0.0;
    }

    if (this.isBoss && !this.charging && !this.staggered) {
      if (this.empDisruptTimer <= 0) {
        this.bossTimer -= speedMult;
      }
      if (this.burstTimer > 0) this.burstTimer = Math.max(0, this.burstTimer - speedMult);
      if (this.bossTimer <= 0) {
        const bt = this.bossType;
        if (bt === 'minotaur') {
          this.bossTimer = 200;
          this.burstTimer = 45;
          soundMgr.play('earthquake');
          shocks.push(new ShockRing(this.x, this.y, 140, GOLD, 4.5, 3));
        } else if (bt === 'emp' || bt === 'steam' || bt === 'ai') {
          this.bossTimer = 240;
          soundMgr.play(bt === 'steam' ? 'steam_hiss' : 'emp_wave_sfx');
          if (shocks.length < 16) shocks.push(new ShockRing(this.x, this.y, 160, this.color, 4.0, 2));
          for (const t of towers.values()) {
            if (Math.hypot(t.x - this.x, t.y - this.y) <= 150) t.scrambleTimer = 110;
          }
        } else if (bt === 'crush') {
          this.bossTimer = 220;
          this.burstTimer = 40;
          soundMgr.play('earthquake');
          if (shocks.length < 16) shocks.push(new ShockRing(this.x, this.y, 120, [190, 140, 90], 4.0, 3));
          for (const t of towers.values()) {
            if (Math.hypot(t.x - this.x, t.y - this.y) <= 110) t.scrambleTimer = 70;
          }
        } else if (bt === 'ram') {
          this.bossTimer = 180;
          this.burstTimer = 50;
          soundMgr.play('catapult_creak');
        } else if (bt === 'tank') {
          this.bossTimer = 260;
          soundMgr.play('flak_burst');
          const inT = [];
          for (const t of towers.values()) {
            if (Math.hypot(t.x - this.x, t.y - this.y) <= 200) inT.push(t);
          }
          if (inT.length > 0) {
            const tg = inT[Math.floor(Math.random() * inT.length)];
            tg.scrambleTimer = 120;
            if (shocks.length < 16) shocks.push(new ShockRing(tg.x, tg.y, 50, DANGER_RED, 3.0, 2));
          }
        } else if (bt === 'chrono') {
          this.bossTimer = 280;
          soundMgr.play('singularity_void');
          shocks.push(new ShockRing(this.x, this.y, 180, CYAN, 5.0, 3));
          for (const t of towers.values()) {
            if (Math.hypot(t.x - this.x, t.y - this.y) <= 180) t.cooldown += 70;
          }
        }
      }
      if (this.burstTimer > 0 && this.stunTimer <= 0) {
        effSpeed *= (this.bossType === 'ram' || this.bossType === 'minotaur') ? 2.2 : 1.8;
      }
    }

    if (this.pathIdx >= this.path.length - 1) {
      this.reachedGoal = true;
      this.dead = true;
      return;
    }

    const [tx, ty] = this.path[this.pathIdx + 1];
    const dx = tx - this.x;
    const dy = ty - this.y;
    const dist = Math.hypot(dx, dy);
    this.angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (dist <= effSpeed) {
      this.x = tx;
      this.y = ty;
      this.pathIdx += 1;
      this.progressDist = this.pathIdx * 1000.0;
      if (this.pathIdx >= this.path.length - 1) {
        this.reachedGoal = true;
        this.dead = true;
      }
    } else if (effSpeed > 0) {
      this.x += (dx / Math.max(0.001, dist)) * effSpeed;
      this.y += (dy / Math.max(0.001, dist)) * effSpeed;
      this.progressDist = this.pathIdx * 1000.0 + Math.max(0.0, 1000.0 - dist);
    }
  }
}

export class Tower {
  static TARGET_MODES = ['FIRST', 'STRONGEST', 'WEAKEST', 'ELITE'];
  static MAX_LEVEL = 5;

  constructor(gx, gy, towerKey, spec, eraIndex) {
    this.id = nextId();
    this.gx = gx;
    this.gy = gy;
    this.x = gx * GRID_SIZE + GRID_SIZE / 2;
    this.y = gy * GRID_SIZE + GRID_SIZE / 2;
    this.key = towerKey;
    this.spec = { ...spec };
    this.eraIndex = eraIndex;
    this.name = spec.name;
    this.cost = spec.cost;
    this.totalInvested = spec.cost;
    this.baseRange = spec.range;
    this.baseMaxCooldown = spec.cooldown;
    this.baseDamage = spec.damage;
    this.color = spec.color;
    this.splash = spec.splash || 0;
    this.baseIncome = spec.income || 0;
    this.level = 1;
    this.tier = 1;
    this.targetMode = 'FIRST';
    this.cooldown = 0;
    this.angle = 0;
    this.recoil = 0;
    this.heat = 0;
    this.incomeCooldown = 180.0;
    this.maxHeat = 100.0;
    this.overheated = false;
    this.ventTimer = 0;
    this.scrambleTimer = 0;
    this.rampMultiplier = 1.0;
    this.buffSpeed = 1.0;
    this.buffDamage = 1.0;
    this.buffRange = 1.0;
    this.target = null;
    this.beamTarget = null;
    this.traits = { [towerKey]: { ...spec } };
    this.hybridName = spec.name;
    this.hybridRole = spec.role || 'Standard';
    this.isDoodle = DOODLE_KEYS.has(towerKey);

    const droneKeys = ['nanite_hive', 'drone_hangar', 'homunculus_vat', 'seraph_drones'];
    this.drones = droneKeys.includes(towerKey)
      ? [0, 1, 2].map(i => new AutonomousDrone(this, i * ((2 * Math.PI) / 3)))
      : [];
    this.totalDamageDealt = 0;
    this.totalCreditsEarned = 0;
    this.kills = 0;
  }

  get range() {
    return Math.max(10, Math.min(380, this.baseRange * (1.0 + (this.level - 1) * 0.06) * (1.0 + (this.tier - 1) * 0.10) * this.buffRange));
  }

  get damage() {
    return this.baseDamage * (1.0 + (this.level - 1) * 0.35) * (1.0 + (this.tier - 1) * 0.30) * this.buffDamage;
  }

  get maxCooldown() {
    const cadenceFactor = Math.max(0.55, 1.0 - (this.level - 1) * 0.07);
    return Math.max(1, Math.floor((this.baseMaxCooldown * cadenceFactor) / this.buffSpeed));
  }

  getDps() {
    if (this.baseDamage <= 0 || this.baseMaxCooldown >= 900) return 0;
    let dps = this.spec.cooldown === 1
      ? this.damage * 9.0 * this.buffSpeed
      : (this.damage * 60.0) / Math.max(1, this.maxCooldown);
    if (this.drones && this.drones.length > 0) {
      dps += this.drones.length * ((this.damage * 0.35 * 60.0) / 28.0);
    }
    return Math.round(dps * 10) / 10;
  }

  cycleTargetMode() {
    const idx = Tower.TARGET_MODES.indexOf(this.targetMode);
    this.targetMode = Tower.TARGET_MODES[(idx + 1) % Tower.TARGET_MODES.length];
  }

  upgrade() {
    if (this.level >= Tower.MAX_LEVEL) return;
    this.totalInvested += this.getUpgradeCost();
    this.level += 1;
  }

  getUpgradeCost() {
    if (this.level >= Tower.MAX_LEVEL) return 999999;
    const costMult = Math.pow(1.45, this.level - 1);
    return Math.floor(this.cost * 0.95 * costMult * (1.0 + (this.tier - 1) * 0.30));
  }

  getSellValue() {
    return Math.floor(this.totalInvested * 0.70);
  }

  getMergeCost() {
    return this.tier === 1 ? 140 : 240;
  }

  _recomputeMergedStats() {
    const keys = Object.keys(this.traits);
    const traitVals = Object.values(this.traits);
    this.tier = Math.min(3, Math.max(1, keys.length));
    if (this.tier <= 1) {
      this.hybridName = this.spec.name;
      this.hybridRole = this.spec.role || 'Standard';
      return;
    }

    const cdmg = traitVals.map(s => s.damage || 0).filter(d => d > 0);
    this.baseDamage = cdmg.length ? Math.max(...cdmg) : 0;
    this.baseRange = Math.max(...traitVals.map(s => s.range || 120));
    const allCds = traitVals.map(s => s.cooldown || 35).filter(c => c >= 1 && c < 900);
    const nonBeamCds = allCds.filter(c => c > 1);
    const cds = nonBeamCds.length ? nonBeamCds : allCds;
    this.baseMaxCooldown = cds.length ? Math.min(...cds) : 999;
    this.baseIncome = Math.max(0, ...traitVals.map(s => s.income || 0));
    this.incomeCooldown = 180.0;
    const dominant = traitVals.reduce((a, b) => ((b.damage || 0) > (a.damage || 0) ? b : a), traitVals[0]);
    this.spec = { ...dominant, cooldown: this.baseMaxCooldown };

    const tn = traitVals.map(s => (s.name || 'Unit').slice(0, 4));
    this.hybridName = this.tier === 2 ? `Dual-${tn[0]}-${tn[1]}` : `Tri-${tn[0]}-${tn[1]}-${tn[2]}`;
    this.hybridRole = this.tier === 2 ? 'Dual-Core Hybrid' : 'Tri-Core Saturated [MAX]';
    this.color = this.tier === 2 ? GOLD : PURPLE;
    this.isDoodle = keys.some(k => DOODLE_KEYS.has(k));

    const droneKeys = ['nanite_hive', 'drone_hangar', 'homunculus_vat', 'seraph_drones'];
    if (keys.some(k => droneKeys.includes(k)) && this.drones.length === 0) {
      this.drones = [0, 1, 2].map(i => new AutonomousDrone(this, i * ((2 * Math.PI) / 3)));
    }
  }

  fuseWith(other) {
    this.totalInvested += other.totalInvested + this.getMergeCost();
    this.totalDamageDealt += other.totalDamageDealt;
    this.totalCreditsEarned += other.totalCreditsEarned;
    this.kills += other.kills || 0;
    const merged = { ...this.traits, ...other.traits };
    const keys = Object.keys(merged).slice(0, 3);
    const newTraits = {};
    for (const k of keys) newTraits[k] = merged[k];
    this.traits = newTraits;
    this.level = Math.max(this.level, other.level) + 1;
    this._recomputeMergedStats();
  }

  update(enemies, projectiles, particles, hazards, shocks, soundMgr, augments = null, overdriveActive = false, speedMult = 1.0, floats = null, anomaly = null, waveActive = false, lightningArcs = null) {
    augments = augments || {};
    const heatMult = augments.superconductors ? Math.pow(0.60, augments.superconductors) : 1.0;
    const coolMult = (augments.superconductors ? 1.50 * augments.superconductors : 1.0) * (anomaly === 'SOLAR_FLARE' ? 0.75 : 1.0);
    const cooling = 0.95 * speedMult * coolMult;

    if (this.overheated) {
      this.ventTimer -= speedMult * coolMult;
      if (this.ventTimer <= 0) {
        this.overheated = false;
        this.heat = 0.0;
      }
      return 0;
    }

    this.heat = Math.max(0.0, this.heat - cooling);
    if (this.scrambleTimer > 0) {
      this.scrambleTimer = Math.max(0, this.scrambleTimer - speedMult);
      this.beamTarget = null;
      return 0;
    }

    let rate = (overdriveActive ? 2.0 : 1.0) * ((anomaly === 'CHRONO_SURGE' || anomaly === 'PAGE_CRUMPLE') ? 1.25 : 1.0);
    if (anomaly === 'GRAPHITE_DUST' && (this.key === 'pencil_turret' || this.key === 'ruler_launcher')) {
      rate *= 1.15;
    }

    if (this.cooldown > 0) this.cooldown -= rate * speedMult;
    if (this.recoil > 0) this.recoil = Math.max(0.0, this.recoil - 0.8 * speedMult);

    for (const d of this.drones) {
      d.update(enemies, projectiles, soundMgr, speedMult, augments, anomaly, lightningArcs);
    }

    let earned = 0;
    const traitVals = Object.values(this.traits);
    const isEcon = this.baseIncome > 0 || traitVals.some(s => s.role === 'Economy');

    if (isEcon && waveActive) {
      this.incomeCooldown -= rate * speedMult;
      if (this.incomeCooldown <= 0) {
        this.incomeCooldown = 180.0;
        const bInc = Math.max(this.baseIncome, ...traitVals.map(s => s.income || 12));
        earned = Math.floor(bInc * (1.0 + (this.level - 1) * 0.40) * (1.0 + (this.tier - 1) * 0.35));
        this.totalCreditsEarned += earned;
        if (floats) floats.push(new FloatingText(`+${earned} CR`, this.x, this.y - 12, this.isDoodle ? DOODLE_INK : GOLD));
        if (particles && particles.length < 120) {
          for (let i = 0; i < 4; i++) {
            particles.push(new Particle(this.x, this.y, (Math.random() - 0.5) * 3, Math.random() * 2.5 - 2, this.isDoodle ? DOODLE_INK : GOLD, 18, 2));
          }
        }
        soundMgr.play(this.eraIndex < 4 ? 'bell_chime' : 'relay_chime');
      }
    }

    if (this.baseDamage <= 0 || this.baseMaxCooldown >= 900) return earned;

    const inRange = enemies.filter(e => !e.dead && Math.hypot(e.x - this.x, e.y - this.y) <= this.range);
    if (inRange.length === 0) {
      this.target = null;
      this.beamTarget = null;
      this.rampMultiplier = 1.0;
      if (this.cooldown < 0) this.cooldown = 0;
      return earned;
    }

    inRange.sort((a, b) => {
      if (this.targetMode === 'STRONGEST') return (b.hp - a.hp) || (b.progressDist - a.progressDist);
      if (this.targetMode === 'WEAKEST') return (a.hp - b.hp) || (b.progressDist - a.progressDist);
      if (this.targetMode === 'ELITE') {
        const ab = a.isBoss ? 0 : 1;
        const bb = b.isBoss ? 0 : 1;
        if (ab !== bb) return ab - bb;
        const ae = a.isElite ? 0 : 1;
        const be = b.isElite ? 0 : 1;
        if (ae !== be) return ae - be;
        return b.progressDist - a.progressDist;
      }
      return b.progressDist - a.progressDist;
    });

    const curr = inRange[0];
    this.rampMultiplier = curr === this.target ? Math.min(3.5, this.rampMultiplier + 0.04 * speedMult) : 1.0;
    this.target = curr;
    this.angle = (Math.atan2(this.target.y - this.y, this.target.x - this.x) * 180) / Math.PI;

    if (this.spec.cooldown === 1) {
      this.beamTarget = this.target;
      const beamDtype = this.spec.role === 'Solar' ? 'thermal' : 'energy';
      const wasDead = this.target.dead;
      const dealt = this.target.takeDamage(
        this.damage * this.rampMultiplier * 0.15 * rate * this.buffSpeed * speedMult,
        beamDtype,
        [this.target.x, this.target.y],
        particles,
        augments,
        floats,
        anomaly,
        { enemies, shocks, soundMgr, sourceTower: this },
      );
      if (dealt) this.totalDamageDealt += dealt;
      if (!wasDead && this.target.dead && !this.target.killedBy) this.target.killedBy = this;
      if (Math.random() < 0.12) soundMgr.play(this.spec.sfx || 'tachyon_hum');
      if (this.tier > 1) {
        this.heat += (4.5 / 30.0) * (this.tier - 1) * speedMult * heatMult;
        if (this.heat >= this.maxHeat) {
          this.overheated = true;
          this.ventTimer = 150;
          soundMgr.play('overheat');
        }
      }
    } else {
      this.beamTarget = null;
      let shots = 0;
      const hasShock = traitVals.some(s => s.role === 'Shock');
      const hasSonic = traitVals.some(s => s.role === 'Sonic');
      const hasEmp = traitVals.some(s => s.role === 'Disrupt' || (s.sfx && s.sfx.includes('emp')));
      const role = traitVals.some(s => s.role === 'Vortex')
        ? 'Vortex'
        : hasEmp
          ? 'Disrupt'
          : hasShock
            ? 'Shock'
            : hasSonic
              ? 'Sonic'
              : this.hybridRole;

      while (this.cooldown <= 0 && shots < 4) {
        shots += 1;
        this.cooldown += this.maxCooldown;
        this.recoil = Math.min(6.0, this.recoil + 4.0);
        if (this.tier > 1) {
          this.heat += 4.5 * (this.tier - 1) * heatMult;
          if (this.heat >= this.maxHeat) {
            this.overheated = true;
            this.ventTimer = 150;
            soundMgr.play('overheat');
            break;
          }
        }
        soundMgr.play(this.spec.sfx || 'bow_twang');

        const projSpec = {
          damage: this.damage,
          color: this.isDoodle ? DOODLE_INK : this.color,
          splash: Math.max(0, ...traitVals.map(s => s.splash || 0)),
          slow: Math.max(0.0, ...traitVals.map(s => s.slow || 0.0)),
          pierce: traitVals.some(s => Boolean(s.pierce)),
          role,
          isShock: hasShock,
          isSonic: hasSonic,
          isEmp: hasEmp,
          chainJumps: hasShock ? (('archangel_spire' in this.traits || this.key === 'archangel_spire') ? 5 : 3) : 0,
          hasHazard: traitVals.some(s => ['Burn', 'Caustic', 'Acid', 'Slag', 'Napalm', 'Slow', 'Steam'].includes(s.role)),
          sfx: this.spec.sfx || '',
          sourceTower: this,
          isDoodle: this.isDoodle,
          lightningArcs,
        };
        projectiles.push(new Projectile(this.x, this.y, this.target, projSpec, soundMgr, augments, hazards, anomaly, lightningArcs));
      }
      if (this.cooldown < 0) this.cooldown = 0;
    }

    return earned;
  }
}
