/* ============================================================================
   MeloPuf — Custom Sub-Stepped 2D Circle Physics Engine
   Tuned specifically for Suika-style weighty rolling, soft bounce, and chain merges
   ============================================================================ */
(function (global) {
  'use strict';

  const WORLD_W = 416;
  const WORLD_H = 584;
  const JAR_LEFT = 8;
  const JAR_RIGHT = 408;   // Inner width = 400
  const JAR_TOP = 114;
  const JAR_BOTTOM = 572;  // Inner height = 458
  const DANGER_Y = 132;    // Tighter Suika stack headroom = 440px
  const DROP_Y = 64;
  const CORNER_R = 22;

  const GRAVITY = 1380;
  const SUBSTEPS = 12; // Extra substeps keep heavy-on-light fruit stacks rock-solid
  const RESTITUTION_BODY = 0.15;
  const RESTITUTION_WALL = 0.16;
  const FRICTION_BODY = 0.17;
  const FRICTION_WALL = 0.17;
  const MAX_SPEED = 1180;
  const DANGER_LIMIT = 2.4; // Snappier high-stakes grace timer

  let nextBodyId = 1;

  class PhysicsWorld {
    constructor(callbacks) {
      this.callbacks = callbacks || {};
      this.bodies = [];
      this.overflowTimer = 0;
      this.dangerProximity = 0; // 0..1 glow intensity
      this.isOverflowing = false;
      this.gameOver = false;
      this.shakeAnim = 0;       // visual shake timer
      this.lastWarningSec = 0;
    }

    reset() {
      this.bodies = [];
      this.overflowTimer = 0;
      this.dangerProximity = 0;
      this.isOverflowing = false;
      this.gameOver = false;
      this.shakeAnim = 0;
      this.lastWarningSec = 0;
    }

    spawnFruit(tier, x, y, opts) {
      const radii = global.MeloCatalog.TIER_RADII;
      const weights = global.MeloCatalog.TIER_WEIGHTS;
      const r = radii[tier];
      const clampedX = Math.max(JAR_LEFT + r, Math.min(JAR_RIGHT - r, x));
      const clampedY = Math.min(JAR_BOTTOM - r, y);

      // True 3D volumetric weight: big fruits feel heavy, small fruits feel nimble
      const mass = (weights && weights[tier]) ? weights[tier] : (r * r * r * 0.00025);
      // Heavy fruits also have higher rotational inertia (roll slower & weightier)
      const inertiaFactor = 0.40 + tier * 0.014;
      const inertia = inertiaFactor * mass * r * r;
      // Gentle positional weight prevents giant fruits from crushing pinned tiny fruits through the floor
      const posInvMass = 1 / Math.pow(mass, 0.72);
      const o = opts || {};

      const body = {
        id: nextBodyId++,
        tier: tier,
        r: r,
        x: clampedX,
        y: clampedY,
        vx: o.vx || 0,
        vy: o.vy || 0,
        angle: o.angle !== undefined ? o.angle : (Math.random() - 0.5) * 0.18,
        omega: o.omega || 0,
        mass: mass,
        invMass: 1 / mass,
        posInvMass: posInvMass,
        inertia: inertia,
        invInertia: 1 / inertia,
        age: o.age || 0,
        merging: false,
        // Visual juice state
        scale: o.scale !== undefined ? o.scale : 1,
        scaleVel: o.scaleVel || 0,
        squish: 0,
        happyTimer: o.happyTimer || 0,
        blinkTimer: 1.4 + Math.random() * 4.2,
        blinkDur: 0,
        panic: 0,
        contacts: 0
      };

      this.bodies.push(body);
      return body;
    }

    applyJarShake() {
      this.shakeAnim = 0.42;
      for (let i = 0; i < this.bodies.length; i++) {
        const b = this.bodies[i];
        // Weight-realistic jar shake: light berries hop eagerly, giant melons shift heavily
        const weightFactor = Math.max(0.28, Math.min(1.15, 1.35 / Math.pow(b.mass, 0.22)));
        const dir = (i % 2 === 0 ? 1 : -1) * (0.65 + Math.random() * 0.55);
        b.vx += dir * 165 * weightFactor;
        b.vy -= (125 + Math.random() * 80) * weightFactor;
        b.omega += dir * (1.3 + Math.random() * 1.2) * weightFactor;
      }
    }

    getDropLandingY(x, radius) {
      let landingY = JAR_BOTTOM - radius;
      for (let i = 0; i < this.bodies.length; i++) {
        const b = this.bodies[i];
        const dx = b.x - x;
        const sumR = radius + b.r;
        if (Math.abs(dx) < sumR) {
          const dy = Math.sqrt(sumR * sumR - dx * dx);
          const candidateY = b.y - dy;
          if (candidateY < landingY) {
            landingY = candidateY;
          }
        }
      }
      return Math.max(DROP_Y + radius, landingY);
    }

    step(dt) {
      if (this.gameOver) {
        // Still animate subtle visual springs after game over
        this._updateVisualTimers(dt);
        return;
      }

      const subDt = dt / SUBSTEPS;

      if (this.shakeAnim > 0) {
        this.shakeAnim = Math.max(0, this.shakeAnim - dt);
      }

      for (let s = 0; s < SUBSTEPS; s++) {
        this._substep(subDt);
      }

      this._updateVisualTimers(dt);
      this._checkDangerZone(dt);
    }

    _substep(dt) {
      const bodies = this.bodies;
      const n = bodies.length;

      // 1. Integrate gravity & velocities
      for (let i = 0; i < n; i++) {
        const b = bodies[i];
        b.contacts = 0;
        b.vy += GRAVITY * dt;

        // Smooth subtle rolling without excessive sliding or spin
        b.vx *= 0.9994;
        b.vy *= 0.9994;
        b.omega *= 0.9982;

        // Clamp speed for stability
        const speedSq = b.vx * b.vx + b.vy * b.vy;
        if (speedSq > MAX_SPEED * MAX_SPEED) {
          const scale = MAX_SPEED / Math.sqrt(speedSq);
          b.vx *= scale;
          b.vy *= scale;
        }

        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.angle += b.omega * dt;
        b.age += dt;
      }

      // 2. Pairwise circle-circle collisions & merge detection
      const merges = [];
      for (let i = 0; i < n; i++) {
        const a = bodies[i];
        if (a.merging) continue;

        for (let j = i + 1; j < n; j++) {
          const b = bodies[j];
          if (b.merging) continue;

          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDist = a.r + b.r;
          const distSq = dx * dx + dy * dy;

          if (distSq >= minDist * minDist) continue;

          // Same tier -> queue merge!
          if (a.tier === b.tier) {
            a.merging = true;
            b.merging = true;
            merges.push({ a: a, b: b });
            continue;
          }

          a.contacts++;
          b.contacts++;

          let dist = Math.sqrt(distSq);
          let nx, ny;
          if (dist < 0.0001) {
            nx = (Math.random() - 0.5) * 0.2;
            ny = -1;
            dist = 0.0001;
          } else {
            nx = dx / dist;
            ny = dy / dist;
          }

          const pen = minDist - dist;

          // Positional correction (uses damped weight ratio so giant fruits never crush pinned tiny fruits)
          const slop = 0.12;
          const percent = 0.80;
          const invMassSum = a.invMass + b.invMass;
          const posInvSum = a.posInvMass + b.posInvMass;
          const corrMag = (Math.max(pen - slop, 0) / posInvSum) * percent;
          a.x -= nx * corrMag * a.posInvMass;
          a.y -= ny * corrMag * a.posInvMass;
          b.x += nx * corrMag * b.posInvMass;
          b.y += ny * corrMag * b.posInvMass;

          // Relative velocity at contact point (including spin!)
          const rAx = nx * a.r;
          const rAy = ny * a.r;
          const rBx = -nx * b.r;
          const rBy = -ny * b.r;

          const vAx = a.vx - a.omega * rAy;
          const vAy = a.vy + a.omega * rAx;
          const vBx = b.vx - b.omega * rBy;
          const vBy = b.vy + b.omega * rBx;

          const rvx = vBx - vAx;
          const rvy = vBy - vAy;
          const velAlongNormal = rvx * nx + rvy * ny;

          if (velAlongNormal > 0) continue;

          // Soft bounce only on noticeable impacts
          const e = velAlongNormal < -42 ? RESTITUTION_BODY : 0;
          const jn = (-(1 + e) * velAlongNormal) / invMassSum;

          const impX = jn * nx;
          const impY = jn * ny;

          a.vx -= impX * a.invMass;
          a.vy -= impY * a.invMass;
          b.vx += impX * b.invMass;
          b.vy += impY * b.invMass;

          // Impact juice callback
          if (-velAlongNormal > 195) {
            const strength = Math.min(1, (-velAlongNormal - 195) / 520);
            a.squish = Math.max(a.squish, strength * 0.16);
            b.squish = Math.max(b.squish, strength * 0.16);
            if (this.callbacks.onBump) {
              this.callbacks.onBump(strength);
            }
          }

          // Tangential friction -> realistic rolling & face spinning!
          const tx = -ny;
          const ty = nx;
          const velAlongTangent = rvx * tx + rvy * ty;
          const denomT =
            invMassSum +
            (a.r * a.r) * a.invInertia +
            (b.r * b.r) * b.invInertia;

          let jt = -velAlongTangent / denomT;
          const maxJt = jn * FRICTION_BODY;
          if (jt > maxJt) jt = maxJt;
          if (jt < -maxJt) jt = -maxJt;

          const fX = jt * tx;
          const fY = jt * ty;

          a.vx -= fX * a.invMass;
          a.vy -= fY * a.invMass;
          b.vx += fX * b.invMass;
          b.vy += fY * b.invMass;

          a.omega -= (rAx * fY - rAy * fX) * a.invInertia;
          b.omega += (rBx * fY - rBy * fX) * b.invInertia;
        }
      }

      // 3. Process merges cleanly
      if (merges.length > 0) {
        this._processMerges(merges);
      }

      // 4. Jar walls, floor & rounded bottom corners
      for (let i = 0; i < this.bodies.length; i++) {
        this._constrainToJar(this.bodies[i]);
      }
    }

    _processMerges(merges) {
      const toRemove = new Set();
      for (let i = 0; i < merges.length; i++) {
        toRemove.add(merges[i].a.id);
        toRemove.add(merges[i].b.id);
      }

      this.bodies = this.bodies.filter((b) => !toRemove.has(b.id));

      const radii = global.MeloCatalog.TIER_RADII;
      const maxTier = radii.length - 1;

      for (let i = 0; i < merges.length; i++) {
        const a = merges[i].a;
        const b = merges[i].b;
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;

        if (a.tier >= maxTier) {
          // Two Tier-11 giant fruits -> SUPERNOVA vanish + massive space clear!
          this._applyRadialNudge(mx, my, 240, 145);
          if (this.callbacks.onMerge) {
            this.callbacks.onMerge({
              supernova: true,
              tier: maxTier,
              x: mx,
              y: my,
              body: null
            });
          }
          continue;
        }

        const nextTier = a.tier + 1;
        const nextR = radii[nextTier];
        const spawnX = Math.max(JAR_LEFT + nextR, Math.min(JAR_RIGHT - nextR, mx));
        const spawnY = Math.max(JAR_TOP - 8, Math.min(JAR_BOTTOM - nextR, my));

        const newBody = this.spawnFruit(nextTier, spawnX, spawnY, {
          vx: (a.vx + b.vx) * 0.22,
          vy: Math.min((a.vy + b.vy) * 0.22, -45),
          angle: (a.angle + b.angle) * 0.25,
          omega: (a.omega + b.omega) * 0.2,
          age: 0.42,
          scale: 0.64,
          scaleVel: 6.4,
          happyTimer: 1.35
        });

        // Balanced Suika merge wave: gently shifts neighbors without flinging them around
        const waveRadius = nextR * 2.25;
        const waveStrength = Math.min(145, 54 + nextTier * 9.5);
        this._applyRadialNudge(spawnX, spawnY, waveRadius, waveStrength, newBody.id);

        if (this.callbacks.onMerge) {
          this.callbacks.onMerge({
            supernova: false,
            tier: nextTier,
            x: spawnX,
            y: spawnY,
            body: newBody
          });
        }
      }
    }

    _applyRadialNudge(cx, cy, radius, strength, excludeId) {
      for (let i = 0; i < this.bodies.length; i++) {
        const b = this.bodies[i];
        if (b.id === excludeId) continue;
        const dx = b.x - cx;
        const dy = b.y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 0.1 && dist < radius + b.r) {
          const falloff = 1 - dist / (radius + b.r);
          // Lighter fruits get pushed cleanly out of the way; massive fruits resist!
          const weightRes = Math.max(0.20, Math.min(1.30, 1.55 / Math.pow(b.mass, 0.28)));
          const push = strength * falloff * weightRes;
          b.vx += (dx / dist) * push;
          // Dampen upward pop so merges nudge nicely without launching fruits
          b.vy += Math.max(-push * 0.70, (dy / dist) * push);
        }
      }
    }

    _constrainToJar(b) {
      // Left wall
      if (b.x - b.r < JAR_LEFT) {
        b.x = JAR_LEFT + b.r;
        if (b.vx < 0) {
          if (-b.vx > 200 && this.callbacks.onBump) {
            this.callbacks.onBump(Math.min(1, (-b.vx - 200) / 500));
          }
          b.vx = -b.vx * RESTITUTION_WALL;
          b.vy *= 1 - FRICTION_WALL * 0.08;
        }
      }

      // Right wall
      if (b.x + b.r > JAR_RIGHT) {
        b.x = JAR_RIGHT - b.r;
        if (b.vx > 0) {
          if (b.vx > 200 && this.callbacks.onBump) {
            this.callbacks.onBump(Math.min(1, (b.vx - 200) / 500));
          }
          b.vx = -b.vx * RESTITUTION_WALL;
          b.vy *= 1 - FRICTION_WALL * 0.08;
        }
      }

      // Floor
      if (b.y + b.r > JAR_BOTTOM) {
        b.y = JAR_BOTTOM - b.r;
        if (b.vy > 0) {
          if (b.vy > 210) {
            b.squish = Math.max(b.squish, Math.min(0.18, (b.vy - 210) / 1400));
            if (this.callbacks.onBump) {
              this.callbacks.onBump(Math.min(1, (b.vy - 210) / 550));
            }
          }
          b.vy = b.vy > 48 ? -b.vy * RESTITUTION_WALL : 0;
          // Floor rolling friction (smooth grounded roll)
          const vContact = b.vx - b.omega * b.r;
          const jt = -vContact * 0.13;
          b.vx += jt * 0.52;
          b.omega -= (jt * 0.88) / Math.max(10, b.r);
        }
      }

      // Smooth rounded bottom corners (keeps small fruits snugly inside the glass silhouette)
      if (b.r < CORNER_R && b.y > JAR_BOTTOM - CORNER_R) {
        if (b.x < JAR_LEFT + CORNER_R) {
          this._constrainCorner(b, JAR_LEFT + CORNER_R, JAR_BOTTOM - CORNER_R);
        } else if (b.x > JAR_RIGHT - CORNER_R) {
          this._constrainCorner(b, JAR_RIGHT - CORNER_R, JAR_BOTTOM - CORNER_R);
        }
      }
    }

    _constrainCorner(b, cornerCx, cornerCy) {
      // Only enforce if body center is in the corner quadrant outside the inner circle
      const maxDist = Math.max(0.5, CORNER_R - b.r);
      const dx = b.x - cornerCx;
      const dy = b.y - cornerCy;
      // Only push if pushing outward into the corner
      if ((cornerCx < WORLD_W * 0.5 && dx < 0 && dy > 0) ||
          (cornerCx > WORLD_W * 0.5 && dx > 0 && dy > 0)) {
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > maxDist && dist > 0.001) {
          const nx = dx / dist;
          const ny = dy / dist;
          b.x = cornerCx + nx * maxDist;
          b.y = cornerCy + ny * maxDist;
          const vn = b.vx * nx + b.vy * ny;
          if (vn > 0) {
            b.vx -= (1 + RESTITUTION_WALL) * vn * nx;
            b.vy -= (1 + RESTITUTION_WALL) * vn * ny;
          }
        }
      }
    }

    _updateVisualTimers(dt) {
      for (let i = 0; i < this.bodies.length; i++) {
        const b = this.bodies[i];

        // Elastic spring for merge pop scale
        const springK = 220;
        const damping = 16;
        const force = (1 - b.scale) * springK - b.scaleVel * damping;
        b.scaleVel += force * dt;
        b.scale += b.scaleVel * dt;
        if (Math.abs(1 - b.scale) < 0.002 && Math.abs(b.scaleVel) < 0.01) {
          b.scale = 1;
          b.scaleVel = 0;
        }

        // Decay impact squish
        if (b.squish > 0) {
          b.squish = Math.max(0, b.squish - dt * 1.4);
        }

        // Happy post-merge timer
        if (b.happyTimer > 0) {
          b.happyTimer = Math.max(0, b.happyTimer - dt);
        }

        // Organic blinking
        if (b.blinkDur > 0) {
          b.blinkDur = Math.max(0, b.blinkDur - dt);
        } else {
          b.blinkTimer -= dt;
          if (b.blinkTimer <= 0) {
            b.blinkDur = 0.13;
            b.blinkTimer = 2.4 + Math.random() * 4.4;
          }
        }
      }
    }

    _checkDangerZone(dt) {
      let highestTop = JAR_BOTTOM;
      let anyOverflow = false;

      for (let i = 0; i < this.bodies.length; i++) {
        const b = this.bodies[i];
        // Ignore freshly dropped fruits passing the top line for the first 1.15s
        if (b.age < 1.15) {
          b.panic = Math.max(0, b.panic - dt * 3);
          continue;
        }

        const topEdge = b.y - b.r;
        if (topEdge < highestTop) {
          highestTop = topEdge;
        }

        if (topEdge < DANGER_Y) {
          anyOverflow = true;
          b.panic = Math.min(1, b.panic + dt * 3.5);
        } else if (topEdge < DANGER_Y + 46) {
          b.panic = Math.min(0.6, b.panic + dt * 1.8);
        } else {
          b.panic = Math.max(0, b.panic - dt * 2.5);
        }
      }

      const proximity = Math.max(0, Math.min(1, (DANGER_Y + 72 - highestTop) / 72));
      this.dangerProximity += (proximity - this.dangerProximity) * Math.min(1, dt * 8);
      this.isOverflowing = anyOverflow;

      if (anyOverflow) {
        this.overflowTimer += dt;
        const sec = Math.floor(this.overflowTimer);
        if (sec > this.lastWarningSec && this.overflowTimer < DANGER_LIMIT) {
          this.lastWarningSec = sec;
          if (this.callbacks.onWarningTick) {
            this.callbacks.onWarningTick(DANGER_LIMIT - sec);
          }
        }
        if (this.overflowTimer >= DANGER_LIMIT) {
          this.gameOver = true;
          if (this.callbacks.onGameOver) {
            this.callbacks.onGameOver();
          }
        }
      } else {
        this.overflowTimer = Math.max(0, this.overflowTimer - dt * 1.35);
        if (this.overflowTimer < 0.2) {
          this.lastWarningSec = 0;
        }
      }
    }
  }

  global.MeloPhysics = {
    WORLD_W: WORLD_W,
    WORLD_H: WORLD_H,
    JAR_LEFT: JAR_LEFT,
    JAR_RIGHT: JAR_RIGHT,
    JAR_TOP: JAR_TOP,
    JAR_BOTTOM: JAR_BOTTOM,
    DANGER_Y: DANGER_Y,
    DROP_Y: DROP_Y,
    CORNER_R: CORNER_R,
    DANGER_LIMIT: DANGER_LIMIT,
    PhysicsWorld: PhysicsWorld
  };
})(window);
