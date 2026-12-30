// ============================================================
// powerups.js — Coins, Bullet Bike, Coin Magnet, Shield & Particle Pool
// ============================================================
import * as THREE from 'three';
import { GAME_CONFIG, POWERUP_CONFIG, createCanvasTexture } from './config.js?v=theme4';

export class PowerupManager {
  constructor(scene) {
    this.scene = scene;
    this.coins = [];
    this.pickups = [];
    this.particles = [];

    this.powerupCooldown = 8.5; // First powerup arrives quickly for instant excitement!
    this.lastPowerupType = null;
    this._freeCoinCooldown = 0.7;

    this._initAssets();
  }

  _initAssets() {
    // Embossed gold ₹ coin texture
    const coinFaceTex = createCanvasTexture(128, 128, (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w * 0.42, h * 0.38, 10, w / 2, h / 2, w / 2);
      grad.addColorStop(0, '#fff3a8');
      grad.addColorStop(0.55, '#f5b942');
      grad.addColorStop(1, '#c97a10');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2 - 2, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = '#8c5206';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2 - 12, 0, Math.PI * 2); ctx.stroke();

      ctx.fillStyle = '#5c3100';
      ctx.font = 'bold 58px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('₹', w / 2, h / 2 + 4);
    });

    this.coinGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.12, 16);
    this.coinGeo.rotateX(Math.PI / 2);
    this.coinSideMat = new THREE.MeshStandardMaterial({
      color: 0xf5b942,
      metalness: 0.85,
      roughness: 0.22,
      emissive: 0xd97706,
      emissiveIntensity: 0.25,
    });
    this.coinFaceMat = new THREE.MeshStandardMaterial({
      map: coinFaceTex,
      metalness: 0.72,
      roughness: 0.22,
      emissive: 0xaa6608,
      emissiveIntensity: 0.18,
    });
    this.coinMats = [this.coinSideMat, this.coinFaceMat, this.coinFaceMat];

    this.particleGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
    this.exhaustGeo = new THREE.SphereGeometry(0.18, 6, 6);
  }

  // ----------------------------------------------------------
  // Coin Spawning Aligned With Obstacles
  // ----------------------------------------------------------
  _spawnCoin(x, y, z) {
    const coin = new THREE.Mesh(this.coinGeo, this.coinMats);
    coin.position.set(x, y, z);
    coin.userData = {
      baseY: y,
      phase: z * 0.25,
      magnetized: false,
    };
    this.scene.add(coin);
    this.coins.push(coin);
  }

  spawnCoinsForPattern(hint) {
    if (!hint) return;

    if (hint.jumpLanes && hint.jumpLanes.length > 0 && Math.random() < 0.78) {
      // Rewarding arc jumping right over a barricade!
      const x = GAME_CONFIG.LANES[hint.jumpLanes[0]];
      const offsets = [-4.2, -2.1, 0, 2.1, 4.2];
      offsets.forEach((dz, i) => {
        const arcY = 1.15 + Math.sin((i / (offsets.length - 1)) * Math.PI) * 2.1;
        this._spawnCoin(x, arcY, hint.z + dz);
      });
    } else if (hint.slideLanes && hint.slideLanes.length > 0 && Math.random() < 0.78) {
      // Low coin ribbon guiding player to slide underneath hanging banner
      const x = GAME_CONFIG.LANES[hint.slideLanes[0]];
      for (let dz = -5; dz <= 5; dz += 2.5) {
        this._spawnCoin(x, 0.65, hint.z + dz);
      }
    } else if (hint.safeLanes && hint.safeLanes.length > 0) {
      // Clean coin line along open safe lane
      const lane = hint.safeLanes[Math.floor(Math.random() * hint.safeLanes.length)];
      const x = GAME_CONFIG.LANES[lane];
      for (let dz = -6; dz <= 6; dz += 3.0) {
        this._spawnCoin(x, 1.15, hint.z + dz);
      }
    }

    // Spawn an occasional floating power-up in one of the open lanes
    if (this.powerupCooldown <= 0 && hint.safeLanes && hint.safeLanes.length > 0) {
      const lane = hint.safeLanes[Math.floor(Math.random() * hint.safeLanes.length)];
      this._spawnPowerup(lane, hint.z - 10);
      this.powerupCooldown = 14 + Math.random() * 8;
    }
  }

  // ----------------------------------------------------------
  // Build Distinct, Unmistakable 3D Power-up Pickups
  // ----------------------------------------------------------
  _pickNextPowerupType() {
    const entries = [
      { type: 'bulletBike', weight: POWERUP_CONFIG.bulletBike.spawnWeight },
      { type: 'scooty', weight: POWERUP_CONFIG.scooty.spawnWeight },
      { type: 'car', weight: POWERUP_CONFIG.car.spawnWeight },
      { type: 'bullock_cart', weight: POWERUP_CONFIG.bullock_cart.spawnWeight },
      { type: 'coinMagnet', weight: POWERUP_CONFIG.coinMagnet.spawnWeight },
      { type: 'shield', weight: POWERUP_CONFIG.shield.spawnWeight },
    ];
    // Slightly reduce back-to-back repeats
    const adjusted = entries.map((e) => ({
      ...e,
      weight: e.type === this.lastPowerupType ? e.weight * 0.45 : e.weight,
    }));
    const sum = adjusted.reduce((acc, e) => acc + e.weight, 0);
    let r = Math.random() * sum;
    for (const e of adjusted) {
      r -= e.weight;
      if (r <= 0) {
        this.lastPowerupType = e.type;
        return e.type;
      }
    }
    return 'bulletBike';
  }

  _spawnPowerup(laneIndex, zPos) {
    const type = this._pickNextPowerupType();
    const g = new THREE.Group();
    g.position.set(GAME_CONFIG.LANES[laneIndex], 1.55, zPos);

    let ringColor = 0xff7a18;
    if (type === 'bulletBike' || type === 'scooty' || type === 'car' || type === 'bullock_cart') {
      ringColor = type === 'scooty' ? 0x06b6d4 : type === 'car' ? 0xf43f5e : type === 'bullock_cart' ? 0xd97706 : 0xff7a18;
      // Stylized mini vehicle pickup icon
      const metal = new THREE.MeshStandardMaterial({ color: 0x22262b, metalness: 0.7, roughness: 0.25 });
      const gold = new THREE.MeshStandardMaterial({ color: ringColor, metalness: 0.65, roughness: 0.25, emissive: ringColor, emissiveIntensity: 0.25 });
      const tireMat = new THREE.MeshStandardMaterial({ color: 0x151517, roughness: 0.9 });

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(type === 'car' ? 0.72 : 0.44, 0.36, type === 'car' ? 1.15 : 0.95),
        gold
      );
      body.position.y = 0.08;
      g.add(body);
      const top = new THREE.Mesh(
        new THREE.BoxGeometry(type === 'car' ? 0.56 : 0.32, 0.26, type === 'car' ? 0.62 : 0.44),
        type === 'bullock_cart' ? new THREE.MeshStandardMaterial({ color: 0xf4e4c1 }) : metal
      );
      top.position.set(0, 0.32, 0.05);
      g.add(top);
      const wheelF = new THREE.Mesh(new THREE.TorusGeometry(type === 'bullock_cart' ? 0.3 : 0.22, 0.065, 8, 14), tireMat);
      wheelF.rotation.y = Math.PI / 2;
      wheelF.position.set(0, -0.18, -0.45);
      g.add(wheelF);
      const wheelR = wheelF.clone();
      wheelR.position.z = 0.45;
      g.add(wheelR);
    } else if (type === 'coinMagnet') {
      ringColor = 0x38bdf8;
      // Classic Red & Silver Horseshoe Magnet
      const redMat = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.3, metalness: 0.35, emissive: 0x8a0014, emissiveIntensity: 0.25 });
      const silverMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.2, metalness: 0.85 });

      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.14, 10, 20, Math.PI), redMat);
      arc.rotation.z = Math.PI;
      arc.position.y = -0.05;
      g.add(arc);
      for (const sx of [-0.42, 0.42]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.45, 10), redMat);
        leg.position.set(sx, 0.15, 0);
        g.add(leg);
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.18, 10), silverMat);
        tip.position.set(sx, 0.42, 0);
        g.add(tip);
      }
    } else {
      ringColor = 0x38bdf8;
      // Radiant Lotus Shield Emblem
      const shieldMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.45,
        metalness: 0.65,
        roughness: 0.2,
      });
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), shieldMat);
      gem.scale.set(0.95, 1.15, 0.42);
      g.add(gem);
      const border = new THREE.Mesh(
        new THREE.TorusGeometry(0.58, 0.06, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xffd166 })
      );
      g.add(border);
    }

    // Glowing beacon outer halo ring
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.065, 8, 24),
      new THREE.MeshBasicMaterial({ color: ringColor, transparent: true, opacity: 0.85 })
    );
    g.add(halo);

    // Subtle vertical light beam column for easy long-range readability
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52, 0.72, 6, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: ringColor,
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    beam.position.y = 1.5;
    g.add(beam);

    g.userData = {
      type,
      baseY: 1.55,
      halo,
      phase: Math.random() * Math.PI * 2,
    };
    this.scene.add(g);
    this.pickups.push(g);
  }

  // ----------------------------------------------------------
  // Particle Bursts, Debris & Bullet Bike Exhaust
  // ----------------------------------------------------------
  spawnBurst(pos, color = 0xffd166, count = 12, speed = 8, gravity = 16) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(this.particleGeo, mat);
      mesh.position.copy(pos);
      const scale = 0.55 + Math.random() * 0.8;
      mesh.scale.setScalar(scale);
      this.scene.add(mesh);
      const angle = Math.random() * Math.PI * 2;
      const mag = (0.4 + Math.random() * 0.75) * speed;
      this.particles.push({
        mesh,
        vx: Math.cos(angle) * mag,
        vy: (0.45 + Math.random() * 0.7) * speed,
        vz: Math.sin(angle) * mag,
        gravity,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75,
        rotSpeed: (Math.random() - 0.5) * 14,
      });
    }
  }

  spawnDebris(pos, colors = [0xe07a16, 0xfff5dc], count = 16) {
    for (let i = 0; i < count; i++) {
      const color = colors[i % colors.length];
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.65, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(this.particleGeo, mat);
      mesh.position.copy(pos);
      mesh.scale.set(0.8 + Math.random() * 1.1, 0.35 + Math.random() * 0.5, 0.8 + Math.random() * 1.4);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vx: (Math.random() - 0.5) * 16,
        vy: 5 + Math.random() * 11,
        vz: (Math.random() - 0.25) * 18,
        gravity: 34,
        life: 0.75 + Math.random() * 0.35,
        maxLife: 1.1,
        rotSpeed: (Math.random() - 0.5) * 18,
      });
    }
  }

  spawnExhaust(pos, color = 0xff9f1c) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.65 });
    const mesh = new THREE.Mesh(this.exhaustGeo, mat);
    mesh.position.copy(pos);
    mesh.position.x += (Math.random() - 0.5) * 0.65;
    this.scene.add(mesh);
    this.particles.push({
      mesh,
      vx: (Math.random() - 0.5) * 1.4,
      vy: 1.0 + Math.random() * 1.6,
      vz: 6 + Math.random() * 5,
      gravity: -2,
      life: 0.32,
      maxLife: 0.32,
      rotSpeed: 0,
    });
  }

  // ----------------------------------------------------------
  // Reset & Frame Update
  // ----------------------------------------------------------
  reset() {
    for (const c of this.coins) this.scene.remove(c);
    for (const p of this.pickups) this.scene.remove(p);
    for (const pt of this.particles) this.scene.remove(pt.mesh);
    this.coins = [];
    this.pickups = [];
    this.particles = [];
    this.powerupCooldown = 8.5;
    this._freeCoinCooldown = 0.7;

    // Seed welcoming starter coin trail straight ahead of the player!
    for (let i = 0; i < 6; i++) {
      this._spawnCoin(0, 1.15, -18 - i * 3.2);
    }
  }

  update(dt, forwardSpeed, playerPos, magnetActive, time, isPlaying, onCoin, onPowerup) {
    // Update particles even on game over so crash bursts finish gracefully
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.scene.remove(pt.mesh);
        if (pt.mesh.material) pt.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      pt.vy -= pt.gravity * dt;
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y += pt.vy * dt;
      pt.mesh.position.z += pt.vz * dt;
      pt.mesh.rotation.x += pt.rotSpeed * dt;
      pt.mesh.rotation.y += pt.rotSpeed * dt;
      const ratio = pt.life / pt.maxLife;
      pt.mesh.material.opacity = ratio;
      if (pt.rotSpeed === 0) {
        pt.mesh.scale.setScalar(1 + (1 - ratio) * 1.6);
      }
    }

    if (!isPlaying) return;

    this.powerupCooldown -= dt;
    this._freeCoinCooldown -= dt;

    // Update & collect coins (with smooth Coin Magnet pull from all 3 lanes!)
    const magnetRadiusSq = POWERUP_CONFIG.coinMagnet.pullRadius * POWERUP_CONFIG.coinMagnet.pullRadius;
    const playerChestY = playerPos.y + 1.25;

    for (let i = this.coins.length - 1; i >= 0; i--) {
      const coin = this.coins[i];
      coin.rotation.y += dt * 3.8;

      if (magnetActive) {
        const dx = playerPos.x - coin.position.x;
        const dy = playerChestY - coin.position.y;
        const dz = playerPos.z - coin.position.z;
        const distSq = dx * dx + dy * dy + dz * dz;
        if (distSq < magnetRadiusSq && coin.position.z < playerPos.z + 4) {
          coin.userData.magnetized = true;
        }
      }

      const prevZ = coin.position.z;
      if (coin.userData.magnetized) {
        const dx = playerPos.x - coin.position.x;
        const dy = playerChestY - coin.position.y;
        const dz = playerPos.z - coin.position.z;
        const dist = Math.max(0.01, Math.sqrt(dx * dx + dy * dy + dz * dz));
        const pull = POWERUP_CONFIG.coinMagnet.pullSpeed * dt;
        coin.position.x += (dx / dist) * pull;
        coin.position.y += (dy / dist) * pull;
        coin.position.z += (dz / dist) * pull;
      } else {
        coin.position.z += forwardSpeed * dt;
        coin.position.y = coin.userData.baseY + Math.sin(time * 4 + coin.userData.phase) * 0.14;
      }

      // Generous pickup check + swept Z crossing (prevents tunneling at 2.5x Bullet Bike speed!)
      const cdx = Math.abs(coin.position.x - playerPos.x);
      const cdy = Math.abs(coin.position.y - playerChestY);
      const cdz = Math.abs(coin.position.z - playerPos.z);
      const sweptZ = prevZ <= playerPos.z + 1.5 && coin.position.z >= playerPos.z - 1.5;
      if (cdx < 1.35 && cdy < 2.2 && (cdz < 1.65 || sweptZ)) {
        this.spawnBurst(coin.position, 0xffd166, 6, 5.5, 10);
        this.scene.remove(coin);
        this.coins.splice(i, 1);
        onCoin();
        continue;
      }

      if (coin.position.z > GAME_CONFIG.DESPAWN_Z) {
        this.scene.remove(coin);
        this.coins.splice(i, 1);
      }
    }

    // Update & collect power-ups
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pu = this.pickups[i];
      pu.position.z += forwardSpeed * dt;
      pu.rotation.y += dt * 2.4;
      pu.position.y = pu.userData.baseY + Math.sin(time * 3.8 + pu.userData.phase) * 0.24;
      if (pu.userData.halo) {
        pu.userData.halo.rotation.x += dt * 3.2;
      }

      const pdx = Math.abs(pu.position.x - playerPos.x);
      const pdy = Math.abs(pu.position.y - playerChestY);
      const pdz = Math.abs(pu.position.z - playerPos.z);
      if (pdx < 1.55 && pdy < 2.0 && pdz < 1.8) {
        const type = pu.userData.type;
        const burstColor = type === 'bulletBike' ? 0xff7a18 : 0x38bdf8;
        this.spawnBurst(pu.position, burstColor, 18, 10, 12);
        this.scene.remove(pu);
        this.pickups.splice(i, 1);
        onPowerup(type);
        continue;
      }

      if (pu.position.z > GAME_CONFIG.DESPAWN_Z) {
        this.scene.remove(pu);
        this.pickups.splice(i, 1);
      }
    }
  }
}
