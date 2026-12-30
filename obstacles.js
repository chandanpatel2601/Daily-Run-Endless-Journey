// ============================================================
// obstacles.js — Auto-Rickshaws, Wooden Barricades & Hanging Banners
// Smart fair wave spawner guarantees solvable paths at all speeds.
// ============================================================
import * as THREE from 'three';
import { GAME_CONFIG, createCanvasTexture } from './config.js?v=theme4';

export class ObstacleManager {
  constructor(scene) {
    this.scene = scene;
    this.active = [];
    this.smashedOut = []; // flying knocked-away rickshaws/obstacles
    this.spawnCooldown = 1.6;
    this.lastPatternHint = null;

    this._initTexturesAndMaterials();
    this._tempBox = new THREE.Box3();
  }

  _initTexturesAndMaterials() {
    // Diagonal warning stripes for Wooden Barricades
    const stripeTex = createCanvasTexture(256, 64, (ctx, w, h) => {
      ctx.fillStyle = '#e07a16';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fff5dc';
      for (let x = -64; x < w + 64; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 22, 0);
        ctx.lineTo(x - 10, h);
        ctx.lineTo(x - 32, h);
        ctx.closePath();
        ctx.fill();
      }
      // Subtle wood grain
      ctx.fillStyle = 'rgba(70, 35, 10, 0.12)';
      for (let y = 0; y < h; y += 8) {
        ctx.fillRect(0, y, w, 2);
      }
    });

    // Festive embroidered Hanging Banner / Toran texture
    const bannerTex = createCanvasTexture(256, 128, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, '#c1121f');
      grad.addColorStop(0.5, '#e85d04');
      grad.addColorStop(1, '#c1121f');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 8;
      ctx.strokeRect(6, 6, w - 12, h - 12);

      // Decorative diamond/mandala motif
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.moveTo(w / 2, 22);
      ctx.lineTo(w / 2 + 28, h / 2);
      ctx.lineTo(w / 2, h - 22);
      ctx.lineTo(w / 2 - 28, h / 2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 11, 0, Math.PI * 2);
      ctx.fill();

      // Side lotus circles
      for (const cx of [52, w - 52]) {
        ctx.fillStyle = '#d63384';
        ctx.beginPath(); ctx.arc(cx, h / 2, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.arc(cx, h / 2, 8, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Classic Indian Auto-Rickshaw License Plate
    const plateTex = createCanvasTexture(128, 48, (ctx, w, h) => {
      ctx.fillStyle = '#ffd100';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 4;
      ctx.strokeRect(3, 3, w - 6, h - 6);
      ctx.fillStyle = '#111';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('DL 1R 26', w / 2, h / 2 + 1);
    });

    this.mats = {
      rickGreen: new THREE.MeshStandardMaterial({ color: 0x0f8a4b, roughness: 0.42, metalness: 0.15 }),
      rickYellow: new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.38, metalness: 0.12 }),
      rickBlack: new THREE.MeshStandardMaterial({ color: 0x1c1c20, roughness: 0.85 }),
      rickGlass: new THREE.MeshStandardMaterial({ color: 0x8ad8ff, roughness: 0.15, metalness: 0.65, transparent: true, opacity: 0.78 }),
      rickLight: new THREE.MeshBasicMaterial({ color: 0xfff3b0 }),
      rickPlate: new THREE.MeshBasicMaterial({ map: plateTex }),
      woodBar: new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.72 }),
      woodLeg: new THREE.MeshStandardMaterial({ color: 0x6c4627, roughness: 0.9 }),
      beacon: new THREE.MeshBasicMaterial({ color: 0xff3b30 }),
      bannerFabric: new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.6, side: THREE.DoubleSide }),
      bamboo: new THREE.MeshStandardMaterial({ color: 0x9b6b32, roughness: 0.8 }),
      marigold: new THREE.MeshStandardMaterial({ color: 0xff9f1c, roughness: 0.7 }),
      brass: new THREE.MeshStandardMaterial({ color: 0xd9a13b, metalness: 0.75, roughness: 0.25 }),
    };
  }

  // ----------------------------------------------------------
  // 1. Iconic Indian Auto-Rickshaw (Dodge lane! Bike deflects safely)
  // ----------------------------------------------------------
  _createRickshaw() {
    const g = new THREE.Group();
    const m = this.mats;

    // Lower green body tub
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.88, 2.75), m.rickGreen);
    lowerBody.position.set(0, 0.78, 0.08);
    lowerBody.castShadow = true;
    lowerBody.receiveShadow = true;
    g.add(lowerBody);

    // Classic yellow front cowl & windshield frame
    const frontCowl = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.72, 0.82), m.rickYellow);
    frontCowl.position.set(0, 1.38, 1.05);
    frontCowl.castShadow = true;
    g.add(frontCowl);

    // Windshield facing player (+Z)
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.64, 0.1), m.rickGlass);
    windshield.position.set(0, 1.82, 1.28);
    windshield.rotation.x = -0.14;
    g.add(windshield);

    // Yellow middle trim stripe
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.16, 2.78), m.rickYellow);
    trim.position.set(0, 1.22, 0.08);
    g.add(trim);

    // Rounded black soft-top canopy roof
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.36, 2.45), m.rickBlack);
    canopy.position.set(0, 2.28, 0.1);
    canopy.castShadow = true;
    g.add(canopy);

    const canopyTop = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 2.38, 12, 1, false, 0, Math.PI), m.rickBlack);
    canopyTop.rotation.z = Math.PI / 2;
    canopyTop.rotation.y = Math.PI / 2;
    canopyTop.scale.set(1, 0.25, 1);
    canopyTop.position.set(0, 2.44, 0.1);
    g.add(canopyTop);

    // Support pillars
    for (const sx of [-0.78, 0.78]) {
      for (const sz of [-0.95, 0.9]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.05, 6), m.rickBlack);
        p.position.set(sx, 1.75, sz);
        g.add(p);
      }
    }

    // Center round headlight facing player (+Z)
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 12), m.rickLight);
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(0, 1.02, 1.5);
    g.add(lamp);

    // Side yellow turn indicators
    for (const sx of [-0.62, 0.62]) {
      const ind = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.08), m.rickYellow);
      ind.position.set(sx, 1.18, 1.48);
      g.add(ind);
    }

    // License plate
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.24), m.rickPlate);
    plate.position.set(0, 0.66, 1.47);
    g.add(plate);

    // 3 chunky wheels (1 front toward player, 2 rear)
    const wheels = [];
    const wheelCoords = [
      [0, 0.34, 1.15],
      [-0.86, 0.34, -0.78],
      [0.86, 0.34, -0.78],
    ];
    for (const [wx, wy, wz] of wheelCoords) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 12), m.rickBlack);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, wy, wz);
      w.castShadow = true;
      g.add(w);
      wheels.push(w);
    }

    g.userData = {
      type: 'rickshaw',
      small: false, // big obstacle (ends bike boost safely instead of insta-kill)
      wheels,
      halfW: 0.88,
      halfZ: 1.32,
      minY: 0,
      maxY: 2.55,
      debrisColors: [0x0f8a4b, 0xf4c430, 0x1c1c20],
    };
    return g;
  }

  // ----------------------------------------------------------
  // 2. Wooden Road Barricade (Jump over, dodge, or SMASH on Bullet Bike!)
  // ----------------------------------------------------------
  _createBarricade() {
    const g = new THREE.Group();
    const m = this.mats;

    // Twin A-frame wooden sawhorse legs
    for (const sx of [-0.95, 0.95]) {
      const legF = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.28, 0.16), m.woodLeg);
      legF.position.set(sx, 0.6, 0.2);
      legF.rotation.x = -0.24;
      legF.castShadow = true;
      g.add(legF);

      const legB = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.28, 0.16), m.woodLeg);
      legB.position.set(sx, 0.6, -0.2);
      legB.rotation.x = 0.24;
      legB.castShadow = true;
      g.add(legB);
    }

    // Two diagonal-striped warning planks
    const plankTop = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.36, 0.14), m.woodBar);
    plankTop.position.set(0, 0.96, 0);
    plankTop.castShadow = true;
    g.add(plankTop);

    const plankLow = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.28, 0.12), m.woodBar);
    plankLow.position.set(0, 0.44, 0);
    plankLow.castShadow = true;
    g.add(plankLow);

    // Glowing red safety beacon on center top
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), m.beacon);
    beacon.position.set(0, 1.24, 0);
    g.add(beacon);

    g.userData = {
      type: 'barricade',
      small: true, // Bullet Bike smashes cleanly for +50 SMASH!
      beacon,
      halfW: 1.08,
      halfZ: 0.28,
      minY: 0,
      maxY: 1.18,
      debrisColors: [0xe07a16, 0xfff5dc, 0x6c4627],
    };
    return g;
  }

  // ----------------------------------------------------------
  // 3. Hanging Festive Banner (Slide under, dodge, or SMASH on Bullet Bike!)
  // ----------------------------------------------------------
  _createBanner() {
    const g = new THREE.Group();
    const m = this.mats;

    // Twin side bamboo/brass posts
    for (const sx of [-1.25, 1.25]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.6, 8), m.bamboo);
      pole.position.set(sx, 1.8, 0);
      pole.castShadow = true;
      g.add(pole);

      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), m.brass);
      finial.position.set(sx, 3.65, 0);
      g.add(finial);
    }

    // Overhead crossbar
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.75, 8), m.brass);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 3.3, 0);
    g.add(bar);

    // Low hanging embroidered fabric banner (clearance from y=0 to y=1.32 -> must SLIDE!)
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.88, 0.1), m.bannerFabric);
    cloth.position.set(0, 2.28, 0);
    cloth.castShadow = true;
    g.add(cloth);

    // Marigold tassel garlands along bottom edge
    for (let i = -4; i <= 4; i++) {
      const marigold = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 7), m.marigold);
      marigold.position.set(i * 0.26, 1.28, 0.06);
      g.add(marigold);
    }

    g.userData = {
      type: 'banner',
      small: true, // Bullet Bike bursts safely through hanging banner!
      cloth,
      halfW: 1.15,
      halfZ: 0.24,
      minY: 1.24, // safe to slide underneath (player slide maxY ~0.98)
      maxY: 3.3,
      debrisColors: [0xc1121f, 0xe85d04, 0xffd166],
    };
    return g;
  }

  // ----------------------------------------------------------
  // Smart Fair Wave Spawner
  // ----------------------------------------------------------
  _spawnWave(distanceMeters) {
    const z = GAME_CONFIG.SPAWN_Z_OFFSET + 35;
    const difficulty = Math.min(1, distanceMeters / 950);
    const lanes = [0, 1, 2];

    // Pick wave pattern ensuring at least 1 lane is always clearly open or solvable
    const roll = Math.random();
    const patternHint = { z, safeLanes: [], jumpLanes: [], slideLanes: [] };

    if (roll < 0.28) {
      // Single barricade + jump coin arc
      const lane = lanes[Math.floor(Math.random() * 3)];
      this._place('barricade', lane, z);
      patternHint.jumpLanes.push(lane);
      patternHint.safeLanes = lanes.filter((l) => l !== lane);
    } else if (roll < 0.50) {
      // Single hanging banner + slide coins underneath
      const lane = lanes[Math.floor(Math.random() * 3)];
      this._place('banner', lane, z);
      patternHint.slideLanes.push(lane);
      patternHint.safeLanes = lanes.filter((l) => l !== lane);
    } else if (roll < 0.72) {
      // Auto-rickshaw approaching in 1 or 2 lanes (leaving at least 1 open!)
      const count = difficulty > 0.25 && Math.random() < 0.45 + difficulty * 0.3 ? 2 : 1;
      const shuffled = [...lanes].sort(() => Math.random() - 0.5);
      for (let i = 0; i < count; i++) {
        this._place('rickshaw', shuffled[i], z);
      }
      patternHint.safeLanes = shuffled.slice(count);
    } else {
      // Exciting mixed combo: 1 open lane, 1 rickshaw, 1 barricade or banner!
      const shuffled = [...lanes].sort(() => Math.random() - 0.5);
      this._place('rickshaw', shuffled[0], z);
      const secondType = Math.random() < 0.55 ? 'barricade' : 'banner';
      this._place(secondType, shuffled[1], z);
      if (secondType === 'barricade') patternHint.jumpLanes.push(shuffled[1]);
      else patternHint.slideLanes.push(shuffled[1]);
      patternHint.safeLanes = [shuffled[2]];
    }

    this.lastPatternHint = patternHint;
  }

  _place(type, laneIndex, zPos) {
    let mesh;
    if (type === 'rickshaw') mesh = this._createRickshaw();
    else if (type === 'barricade') mesh = this._createBarricade();
    else mesh = this._createBanner();

    mesh.position.set(GAME_CONFIG.LANES[laneIndex], 0, zPos);
    mesh.userData.laneIndex = laneIndex;
    mesh.userData.active = true;
    this.scene.add(mesh);
    this.active.push(mesh);
  }

  consumeSpawnPatternHint() {
    const hint = this.lastPatternHint;
    this.lastPatternHint = null;
    return hint;
  }

  clearNearby(zCenter, radius = 26) {
    for (let i = this.active.length - 1; i >= 0; i--) {
      const obs = this.active[i];
      if (Math.abs(obs.position.z - zCenter) < radius) {
        this._knockAway(obs);
        this.active.splice(i, 1);
      }
    }
  }

  _knockAway(obs) {
    obs.userData.active = false;
    obs.userData.vx = (Math.random() < 0.5 ? -1 : 1) * (12 + Math.random() * 8);
    obs.userData.vy = 14 + Math.random() * 6;
    obs.userData.vz = -10 + Math.random() * 14;
    obs.userData.rotX = (Math.random() - 0.5) * 9;
    obs.userData.rotY = (Math.random() - 0.5) * 10;
    obs.userData.life = 1.1;
    this.smashedOut.push(obs);
  }

  // ----------------------------------------------------------
  // Collision Check against Player AABB
  // ----------------------------------------------------------
  checkCollisions(playerBox, playerIsRidingBike) {
    for (let i = this.active.length - 1; i >= 0; i--) {
      const obs = this.active[i];
      if (!obs.userData.active) continue;

      const d = obs.userData;
      const p = obs.position;
      this._tempBox.min.set(p.x - d.halfW, p.y + d.minY, p.z - d.halfZ);
      this._tempBox.max.set(p.x + d.halfW, p.y + d.maxY, p.z + d.halfZ);

      if (playerBox.intersectsBox(this._tempBox)) {
        const hitPos = p.clone();
        hitPos.y += d.type === 'banner' ? 1.8 : 1.0;

        if (playerIsRidingBike && d.small) {
          // Smash small obstacle safely!
          this.scene.remove(obs);
          this.active.splice(i, 1);
          return {
            hit: true,
            smashed: true,
            type: d.type,
            pos: hitPos,
            debrisColors: d.debrisColors,
          };
        }

        // Remove or knock away non-small obstacle (caller handles shield / bike deflect / crash)
        this._knockAway(obs);
        this.active.splice(i, 1);
        return {
          hit: true,
          smashed: false,
          type: d.type,
          pos: hitPos,
          debrisColors: d.debrisColors,
        };
      }
    }
    return { hit: false };
  }

  // ----------------------------------------------------------
  // Reset & Frame Update
  // ----------------------------------------------------------
  reset() {
    for (const obs of this.active) this.scene.remove(obs);
    for (const obs of this.smashedOut) this.scene.remove(obs);
    this.active = [];
    this.smashedOut = [];
    this.spawnCooldown = 1.1;
    this.lastPatternHint = null;
  }

  update(dt, forwardSpeed, distanceMeters, time, isPlaying = true) {
    if (!isPlaying) return;

    // Move active obstacles toward player
    for (let i = this.active.length - 1; i >= 0; i--) {
      const obs = this.active[i];
      // Rickshaws drive gently toward player for lively motion
      const extra = obs.userData.type === 'rickshaw' ? 5.5 : 0;
      obs.position.z += (forwardSpeed + extra) * dt;

      if (obs.userData.wheels) {
        obs.userData.wheels.forEach((w) => (w.rotation.x += dt * 10));
      }
      if (obs.userData.beacon) {
        obs.userData.beacon.visible = Math.floor(time * 8) % 2 === 0;
      }
      if (obs.userData.cloth) {
        obs.userData.cloth.rotation.x = Math.sin(time * 6 + obs.position.z * 0.1) * 0.08;
      }

      if (obs.position.z > GAME_CONFIG.DESPAWN_Z) {
        this.scene.remove(obs);
        this.active.splice(i, 1);
      }
    }

    // Update knocked-away flying obstacles
    for (let i = this.smashedOut.length - 1; i >= 0; i--) {
      const obs = this.smashedOut[i];
      const u = obs.userData;
      u.life -= dt;
      u.vy -= 36 * dt;
      obs.position.x += u.vx * dt;
      obs.position.y += u.vy * dt;
      obs.position.z += (forwardSpeed * 0.35 + u.vz) * dt;
      obs.rotation.x += u.rotX * dt;
      obs.rotation.y += u.rotY * dt;
      if (u.life <= 0) {
        this.scene.remove(obs);
        this.smashedOut.splice(i, 1);
      }
    }

    // Spawn rhythm adapts smoothly with speed
    this.spawnCooldown -= dt;
    if (this.spawnCooldown <= 0) {
      this._spawnWave(distanceMeters);
      const difficulty = Math.min(1, distanceMeters / 1000);
      const spacing = THREE.MathUtils.lerp(42, 31, difficulty);
      this.spawnCooldown = Math.max(0.55, spacing / Math.max(18, forwardSpeed));
    }
  }
}
