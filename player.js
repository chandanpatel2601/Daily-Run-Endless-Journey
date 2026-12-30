// ============================================================
// player.js — Character rig, Bullet Bike vehicle, Shield & Magnet auras
// ============================================================
import * as THREE from 'three';
import { GAME_CONFIG, CHARACTERS, VEHICLE_SKINS, COSTUMES, VEHICLES, POWERUP_CONFIG } from './config.js?v=theme4';

// Shared 3-band Anime Cel-Shading Gradient Map
let _animeGradMap = null;
function getAnimeGradientMap() {
  if (_animeGradMap) return _animeGradMap;
  const data = new Uint8Array([
    118, 118, 118, 255,
    198, 198, 198, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  _animeGradMap = tex;
  return tex;
}

function makeToonMat(color, opts = {}) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: getAnimeGradientMap(),
    ...opts,
  });
}

// Crisp inverted-hull ink outline for authentic 3D Anime look
let _outlineMat = null;
function addAnimeOutline(mesh, scale = 1.07) {
  if (!_outlineMat) {
    _outlineMat = new THREE.MeshBasicMaterial({
      color: 0x180e1c,
      side: THREE.BackSide,
    });
  }
  const outline = new THREE.Mesh(mesh.geometry, _outlineMat);
  outline.scale.setScalar(scale);
  mesh.add(outline);
  return mesh;
}

// High-res procedural Anime Face Texture (glossy multi-layer eyes, lashes, blush, brows, smile)
function createAnimeFaceTexture(cfg, isEnemy = false) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Smooth warm skin base
  const skinHex = '#' + cfg.skin.toString(16).padStart(6, '0');
  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle soft cheek blush
  if (!isEnemy) {
    ctx.fillStyle = cfg.gender === 'girl' ? 'rgba(255, 110, 145, 0.34)' : 'rgba(255, 130, 110, 0.18)';
    ctx.beginPath(); ctx.ellipse(76, 152, 22, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(180, 152, 22, 12, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Iris color matched to each hero's signature palette
  const irisMap = {
    khushi: '#be185d',
    pari: '#7e22ce',
    purv: '#1d4ed8',
    ved: '#047857',
    personal_chandan: '#d97706',
  };
  const irisColor = isEnemy ? '#dc2626' : (irisMap[cfg.id] || '#3b82f6');

  const drawEye = (cx, flip) => {
    // White sclera
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(cx, 120, 26, isEnemy ? 16 : 27, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glossy anime iris
    const grad = ctx.createLinearGradient(cx, 96, cx, 146);
    grad.addColorStop(0, '#1e1024');
    grad.addColorStop(0.35, irisColor);
    grad.addColorStop(1, '#ffe4e6');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, 122, 17, isEnemy ? 13 : 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark pupil
    ctx.fillStyle = '#120814';
    ctx.beginPath();
    ctx.ellipse(cx, 122, 8, isEnemy ? 7 : 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Twin crisp starlight specular highlights!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx - 7, 110, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 8, 130, 3.2, 0, Math.PI * 2); ctx.fill();

    // Thick dark curved anime upper eyelash
    ctx.strokeStyle = '#160c18';
    ctx.lineWidth = cfg.gender === 'girl' ? 7 : 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, 122, 26, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    // Extra cute outer lash flick for Khushi & Pari
    if (cfg.gender === 'girl' && !isEnemy) {
      ctx.beginPath();
      ctx.moveTo(cx + flip * 24, 110);
      ctx.lineTo(cx + flip * 33, 102);
      ctx.stroke();
    }
  };

  drawEye(84, -1);
  drawEye(172, 1);

  // Expressive Eyebrows
  ctx.strokeStyle = '#1f1419';
  ctx.lineWidth = isEnemy ? 7 : 4.5;
  ctx.lineCap = 'round';
  if (isEnemy) {
    ctx.beginPath(); ctx.moveTo(54, 82); ctx.lineTo(106, 98); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(202, 82); ctx.lineTo(150, 98); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(60, 84); ctx.quadraticCurveTo(84, 72, 108, 82); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(148, 82); ctx.quadraticCurveTo(172, 72, 196, 84); ctx.stroke();
  }

  // Subtle cute bindi for Khushi & Pari
  if (cfg.gender === 'girl' && !isEnemy) {
    ctx.fillStyle = '#e11d48';
    ctx.beginPath(); ctx.arc(128, 92, 5.5, 0, Math.PI * 2); ctx.fill();
  }

  // Minimal clean anime nose highlight
  ctx.fillStyle = 'rgba(120, 60, 40, 0.35)';
  ctx.beginPath(); ctx.arc(128, 152, 3, 0, Math.PI * 2); ctx.fill();

  // Confident Anime Mouth
  ctx.strokeStyle = '#5c2128';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  if (isEnemy) {
    ctx.moveTo(106, 186); ctx.quadraticCurveTo(128, 174, 150, 186);
  } else {
    ctx.moveTo(108, 178); ctx.quadraticCurveTo(128, 196, 148, 178);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  if ('SRGBColorSpace' in THREE) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export class PlayerController {
  constructor(scene, initialCharacterId = CHARACTERS[0].id, initialBikeId = BIKES[0].id) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    // Sub-groups for clean transforms (lean, squash, tilt)
    this.bodyTiltGroup = new THREE.Group();
    this.group.add(this.bodyTiltGroup);

    this.charGroup = new THREE.Group();
    this.bodyTiltGroup.add(this.charGroup);

    this.bikeGroup = new THREE.Group();
    this.bikeGroup.visible = false;
    this.bodyTiltGroup.add(this.bikeGroup);

    this.scootyGroup = new THREE.Group();
    this.scootyGroup.visible = false;
    this.bodyTiltGroup.add(this.scootyGroup);

    this.carGroup = new THREE.Group();
    this.carGroup.visible = false;
    this.bodyTiltGroup.add(this.carGroup);

    this.cartGroup = new THREE.Group();
    this.cartGroup.visible = false;
    this.bodyTiltGroup.add(this.cartGroup);

    // Combination Energy Attack Shockwave Ring (blasts backward into enemies!)
    this.comboWave = new THREE.Mesh(
      new THREE.TorusGeometry(1.1, 0.24, 12, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffd166,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.comboWave.position.set(0, 1.35, 0.5);
    this.comboWave.visible = false;
    this.scene.add(this.comboWave);
    this.comboWaveTimer = 0;

    // Grounded contact shadow (stays on y=0.03 even when jumping)
    const shadowGeo = new THREE.CircleGeometry(0.95, 24);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x0a050c,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowMesh.position.y = 0.03;
    this.scene.add(this.shadowMesh);

    // Active configuration
    this.characterConfig = CHARACTERS.find((c) => c.id === initialCharacterId) || CHARACTERS[0];
    this.costumeConfig = COSTUMES[0];
    this.bikeConfig = VEHICLE_SKINS.find((b) => b.id === initialBikeId) || VEHICLE_SKINS[0];
    this.personalPhotoTexture = null;

    // State
    this.laneIndex = 1;
    this.targetX = GAME_CONFIG.LANES[1];
    this.posY = 0;
    this.velY = 0;
    this.isGrounded = true;
    this.slideTimer = 0;
    this.runCycle = 0;
    this.currentLean = 0;
    this.squashY = 1;

    // Power-up / Temporary Vehicle states
    this.activeVehicleType = null; // null | 'motorcycle' | 'scooty' | 'car' | 'bullock_cart'
    this.bikeTimer = 0;
    this.bikeDuration = POWERUP_CONFIG.bulletBike.duration;
    this.magnetTimer = 0;
    this.magnetDuration = POWERUP_CONFIG.coinMagnet.duration;
    this.sprintTimer = 0;
    this.sprintDuration = 6.5;
    this.shieldActive = false;
    this.invulnTimer = 0;

    // Rig references for animation
    this.rig = {};
    this.bikeWheels = [];
    this.bikeFlames = [];
    this.scootyWheels = [];
    this.carWheels = [];
    this.cartWheels = [];
    this.cartOxLegs = [];
    this.headlightGlow = null;

    this._buildCharacter();
    this._buildBulletBike();
    this._buildScooty();
    this._buildCar();
    this._buildBullockCart();
    this._buildAuras();

    this.box = new THREE.Box3();
    this._boxMin = new THREE.Vector3();
    this._boxMax = new THREE.Vector3();
  }

  // ----------------------------------------------------------
  // Build High-Quality Cel-Shaded 3D ANIME Indian Hero Character
  // ----------------------------------------------------------
  _buildCharacter() {
    while (this.charGroup.children.length > 0) {
      this.charGroup.remove(this.charGroup.children[0]);
    }
    const cfg = this.characterConfig;
    const isGirl = cfg.gender === 'girl';

    const tunicColor = (this.costumeConfig && this.costumeConfig.tunic !== null)
      ? this.costumeConfig.tunic
      : cfg.tunic;
    const scarfColor = (this.costumeConfig && this.costumeConfig.scarf !== null)
      ? this.costumeConfig.scarf
      : cfg.scarf;

    const skinMat = makeToonMat(cfg.skin);
    const hairMat = makeToonMat(cfg.hair);
    const tunicMat = makeToonMat(tunicColor);
    const pantsMat = makeToonMat(cfg.pants);
    const scarfMat = makeToonMat(scarfColor, { emissive: scarfColor, emissiveIntensity: 0.14 });
    const shoeMat = makeToonMat(cfg.shoes);
    const whiteMat = makeToonMat(0xffffff);
    const goldMat = makeToonMat(0xffd166, { emissive: 0xf59e0b, emissiveIntensity: 0.18 });
    const accentMat = makeToonMat(cfg.headgearColor || scarfColor);

    // Torso (Tapered athletic anime silhouette)
    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = 1.48;
    this.charGroup.add(torsoGroup);

    const chestW = isGirl ? 0.56 : 0.66;
    const chest = addAnimeOutline(
      new THREE.Mesh(new THREE.CylinderGeometry(chestW * 0.54, chestW * 0.42, 0.72, 12), tunicMat),
      1.07
    );
    chest.scale.set(1.12, 1, 0.72);
    chest.castShadow = true;
    torsoGroup.add(chest);

    // Flared anime kurti / jacket hem
    const kurtaHem = addAnimeOutline(
      new THREE.Mesh(new THREE.CylinderGeometry(chestW * 0.42, isGirl ? 0.48 : 0.39, 0.48, 12), tunicMat),
      1.07
    );
    kurtaHem.position.y = -0.44;
    kurtaHem.castShadow = true;
    torsoGroup.add(kurtaHem);

    // Stylish collar / gold zipper trim
    const placket = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.44), goldMat);
    placket.position.set(0, 0.12, 0);
    torsoGroup.add(placket);

    const collar = addAnimeOutline(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.05, 8, 14), scarfMat), 1.08);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.34;
    torsoGroup.add(collar);

    // Waist sash / trendy belt
    const belt = addAnimeOutline(new THREE.Mesh(new THREE.CylinderGeometry(chestW * 0.44, chestW * 0.46, 0.12, 12), scarfMat), 1.07);
    belt.scale.set(1.08, 1, 0.76);
    belt.position.y = -0.18;
    torsoGroup.add(belt);

    // Billowing dynamic anime scarf / dupatta ribbons
    const scarfTailL = addAnimeOutline(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.96), scarfMat), 1.08);
    scarfTailL.position.set(-0.22, 0.28, 0.56);
    scarfTailL.castShadow = true;
    torsoGroup.add(scarfTailL);

    const scarfTailR = addAnimeOutline(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.05, 0.82), scarfMat), 1.08);
    scarfTailR.position.set(0.22, 0.22, 0.48);
    scarfTailR.castShadow = true;
    torsoGroup.add(scarfTailR);

    if (cfg.hasCape) {
      const cape = addAnimeOutline(
        new THREE.Mesh(
          new THREE.BoxGeometry(0.82, 1.18, 0.06),
          makeToonMat(scarfColor, { side: THREE.DoubleSide, emissive: scarfColor, emissiveIntensity: 0.16 })
        ),
        1.04
      );
      cape.position.set(0, -0.08, 0.28);
      cape.rotation.x = 0.28;
      cape.castShadow = true;
      torsoGroup.add(cape);
    }

    // Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.18, 10), skinMat);
    neck.position.y = 0.42;
    torsoGroup.add(neck);

    // ---- Expressive Larger Anime Head ----
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.72, 0);
    torsoGroup.add(headGroup);

    const head = addAnimeOutline(new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 18), skinMat), 1.05);
    head.scale.set(0.98, 1.02, 0.94);
    head.castShadow = true;
    headGroup.add(head);

    // High-res curved Anime Face Panel facing -Z (forward down highway)
    const faceTex = createAnimeFaceTexture(cfg, false);
    const faceMat = new THREE.MeshBasicMaterial({ map: faceTex, transparent: true });
    const facePlate = new THREE.Mesh(
      new THREE.SphereGeometry(0.364, 20, 16, Math.PI * 1.18, Math.PI * 0.64, Math.PI * 0.22, Math.PI * 0.62),
      faceMat
    );
    facePlate.scale.set(0.98, 1.02, 0.94);
    headGroup.add(facePlate);

    // Ears
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), skinMat);
      ear.position.set(side * 0.34, -0.02, 0.02);
      headGroup.add(ear);
    }

    // ---- Distinct Multi-Layered Anime Hair Styles ----
    // Base upper hair crown
    const hairCrown = addAnimeOutline(
      new THREE.Mesh(new THREE.SphereGeometry(0.39, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat),
      1.05
    );
    hairCrown.position.y = 0.04;
    headGroup.add(hairCrown);

    // Swept back hair volume
    const backHair = addAnimeOutline(new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), hairMat), 1.05);
    backHair.scale.set(0.98, 0.95, 0.92);
    backHair.position.set(0, 0.02, 0.14);
    headGroup.add(backHair);

    // Layered anime forehead bangs (framing face sharply!)
    for (let i = -2; i <= 2; i++) {
      const bang = addAnimeOutline(new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 6), hairMat), 1.06);
      bang.position.set(i * 0.115, 0.24 - Math.abs(i) * 0.025, -0.29 + Math.abs(i) * 0.03);
      bang.rotation.x = Math.PI + 0.32;
      bang.rotation.z = -i * 0.16;
      headGroup.add(bang);
    }

    // Side framing cheek locks
    for (const side of [-1, 1]) {
      const lock = addAnimeOutline(new THREE.Mesh(new THREE.ConeGeometry(0.085, isGirl ? 0.56 : 0.34, 6), hairMat), 1.06);
      lock.position.set(side * 0.32, isGirl ? -0.14 : -0.02, -0.16);
      lock.rotation.x = Math.PI - 0.12;
      lock.rotation.z = side * 0.12;
      headGroup.add(lock);
    }

    if (cfg.id === 'khushi') {
      // Khushi: Tall dynamic flowing Anime Ponytail + Gold Bow Ribbon!
      const bow = addAnimeOutline(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.045, 8, 12), goldMat), 1.08);
      bow.position.set(0, 0.2, 0.36);
      headGroup.add(bow);
      const ponytail = addAnimeOutline(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.88, 10), hairMat), 1.06);
      ponytail.position.set(0, -0.06, 0.56);
      ponytail.rotation.x = 1.98;
      headGroup.add(ponytail);
    } else if (cfg.id === 'pari') {
      // Pari: Long glamorous flowing Anime Back Hair + Sparkling Headband!
      const headband = addAnimeOutline(new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.038, 8, 22, Math.PI), accentMat), 1.08);
      headband.rotation.z = 0;
      headband.position.set(0, 0.12, -0.04);
      headGroup.add(headband);
      for (const hx of [-0.14, 0, 0.14]) {
        const sheet = addAnimeOutline(new THREE.Mesh(new THREE.ConeGeometry(0.17, 1.08, 8), hairMat), 1.05);
        sheet.position.set(hx, -0.34, 0.34);
        sheet.rotation.x = Math.PI + 0.32;
        headGroup.add(sheet);
      }
    } else if (cfg.id === 'purv') {
      // Purv: Spiky windswept Anime Hero Hair + Gold Headband Crest!
      for (let i = 0; i < 6; i++) {
        const a = (i - 2.5) * 0.42;
        const spike = addAnimeOutline(new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.44, 6), hairMat), 1.06);
        spike.position.set(Math.sin(a) * 0.28, 0.38, Math.cos(a) * 0.12 + 0.04);
        spike.rotation.z = -a * 0.9;
        spike.rotation.x = -0.38;
        headGroup.add(spike);
      }
      const band = addAnimeOutline(new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 8, 22), goldMat), 1.07);
      band.rotation.x = Math.PI / 2 - 0.1;
      band.position.y = 0.15;
      headGroup.add(band);
    } else if (cfg.id === 'ved') {
      // Ved: Swept Cool Anime Hair + Bright Emerald Accent Streak!
      for (let i = -2; i <= 2; i++) {
        const spike = addAnimeOutline(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 6), i === 0 ? accentMat : hairMat), 1.06);
        spike.position.set(i * 0.13, 0.36, 0.14);
        spike.rotation.x = -0.82;
        spike.rotation.z = -i * 0.22;
        headGroup.add(spike);
      }
    } else {
      // My Avatar: Spiky Hero Hair + Golden Anime Crown!
      const crownBand = addAnimeOutline(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 8, 18), goldMat), 1.08);
      crownBand.rotation.x = Math.PI / 2;
      crownBand.position.y = 0.28;
      headGroup.add(crownBand);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        const sp = addAnimeOutline(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 4), goldMat), 1.08);
        sp.position.set(Math.cos(a) * 0.3, 0.42, Math.sin(a) * 0.3);
        headGroup.add(sp);
      }
    }

    // ---- Sleek Anime Arms ----
    const makeArm = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * (isGirl ? 0.38 : 0.44), 0.28, 0);
      const sleeve = addAnimeOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.088, 0.48, 10), tunicMat), 1.08);
      sleeve.position.y = -0.22;
      sleeve.castShadow = true;
      pivot.add(sleeve);

      const forearm = addAnimeOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.064, 0.36, 10), skinMat), 1.08);
      forearm.position.y = -0.56;
      forearm.castShadow = true;
      pivot.add(forearm);

      const cuff = addAnimeOutline(new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.022, 6, 12), goldMat), 1.08);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.46;
      pivot.add(cuff);

      const hand = addAnimeOutline(new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), skinMat), 1.08);
      hand.position.y = -0.76;
      pivot.add(hand);

      torsoGroup.add(pivot);
      return pivot;
    };

    const armL = makeArm(-1);
    const armR = makeArm(1);

    // ---- Sleek Anime Legs & Stylish Sneakers ----
    const makeLeg = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.17, 1.0, 0);
      const leg = addAnimeOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.82, 10), pantsMat), 1.08);
      leg.position.y = -0.41;
      leg.castShadow = true;
      pivot.add(leg);

      const shoe = addAnimeOutline(new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.15, 0.38), shoeMat), 1.08);
      shoe.position.set(0, -0.86, -0.06);
      shoe.castShadow = true;
      pivot.add(shoe);

      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.055, 0.4), whiteMat);
      sole.position.set(0, -0.94, -0.06);
      pivot.add(sole);

      this.charGroup.add(pivot);
      return pivot;
    };

    const legL = makeLeg(-1);
    const legR = makeLeg(1);

    // Personal Photo Medallion on back/crest if photo uploaded
    if (cfg.isPersonal && this.personalPhotoTexture) {
      const badge = new THREE.Mesh(
        new THREE.CircleGeometry(0.28, 20),
        new THREE.MeshBasicMaterial({ map: this.personalPhotoTexture, side: THREE.DoubleSide })
      );
      badge.position.set(0, 0.08, 0.25);
      torsoGroup.add(badge);
    }

    this.rig = { torsoGroup, headGroup, armL, armR, legL, legR, scarfTailL, scarfTailR };
  }

  // ----------------------------------------------------------
  // Build Detailed Royal Enfield-inspired Bullet Motorcycle
  // ----------------------------------------------------------
  _buildBulletBike() {
    while (this.bikeGroup.children.length > 0) {
      this.bikeGroup.remove(this.bikeGroup.children[0]);
    }
    this.bikeWheels = [];
    this.bikeFlames = [];

    const b = this.bikeConfig;
    const frameMat = new THREE.MeshStandardMaterial({ color: b.bodyColor, metalness: 0.45, roughness: 0.35 });
    const tankMat = new THREE.MeshStandardMaterial({ color: b.tankColor, metalness: 0.65, roughness: 0.22 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: b.chromeColor, metalness: 0.9, roughness: 0.15 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x151517, roughness: 0.92 });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: b.stripeColor,
      metalness: 0.75,
      roughness: 0.25,
      emissive: b.stripeColor,
      emissiveIntensity: 0.2,
    });
    const seatMat = new THREE.MeshStandardMaterial({ color: b.seatColor, roughness: 0.78 });

    // Wheels (front at -Z, rear at +Z)
    const createWheel = (zPos) => {
      const wheelPivot = new THREE.Group();
      wheelPivot.position.set(0, 0.56, zPos);

      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.125, 10, 22), tireMat);
      tire.rotation.y = Math.PI / 2;
      tire.castShadow = true;
      wheelPivot.add(tire);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 8, 18), chromeMat);
      rim.rotation.y = Math.PI / 2;
      wheelPivot.add(rim);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 10), chromeMat);
      hub.rotation.z = Math.PI / 2;
      wheelPivot.add(hub);

      // Spokes for visible rotation blur
      for (let i = 0; i < 4; i++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.68, 0.03), chromeMat);
        spoke.rotation.x = (i * Math.PI) / 4;
        wheelPivot.add(spoke);
      }

      this.bikeGroup.add(wheelPivot);
      this.bikeWheels.push(wheelPivot);
    };

    createWheel(-1.18); // Front wheel
    createWheel(1.08);  // Rear wheel

    // Main Chassis / Cradle Frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 1.75), frameMat);
    frame.position.set(0, 0.78, -0.05);
    frame.castShadow = true;
    this.bikeGroup.add(frame);

    // Gleaming Chrome Engine Block
    const engine = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.46, 0.68), chromeMat);
    engine.position.set(0, 0.68, -0.18);
    engine.castShadow = true;
    this.bikeGroup.add(engine);

    // Iconic Bullet Teardrop Fuel Tank
    const tank = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), tankMat);
    tank.scale.set(0.76, 0.68, 1.38);
    tank.position.set(0, 1.24, -0.32);
    tank.castShadow = true;
    this.bikeGroup.add(tank);

    // Gold Pinstripes on Tank
    for (const side of [-1, 1]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.09, 0.76), stripeMat);
      stripe.position.set(side * 0.31, 1.26, -0.3);
      this.bikeGroup.add(stripe);
    }

    // Classic Leather Saddle
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.92), seatMat);
    seat.position.set(0, 1.07, 0.48);
    seat.castShadow = true;
    this.bikeGroup.add(seat);

    // Mudguards
    const frontFender = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.08, 8, 14, Math.PI * 0.75), frameMat);
    frontFender.rotation.y = Math.PI / 2;
    frontFender.rotation.z = Math.PI * 0.18;
    frontFender.position.set(0, 0.56, -1.18);
    this.bikeGroup.add(frontFender);

    const rearFender = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.09, 8, 14, Math.PI * 0.8), frameMat);
    rearFender.rotation.y = Math.PI / 2;
    rearFender.rotation.z = Math.PI * 0.14;
    rearFender.position.set(0, 0.56, 1.08);
    this.bikeGroup.add(rearFender);

    // Front Chrome Forks
    for (const side of [-1, 1]) {
      const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.12, 8), chromeMat);
      fork.position.set(side * 0.22, 0.98, -1.0);
      fork.rotation.x = 0.28;
      this.bikeGroup.add(fork);
    }

    // Wide Classic Handlebars
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.26, 8), chromeMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.54, -0.78);
    this.bikeGroup.add(bar);

    for (const side of [-1, 1]) {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.22, 8), tireMat);
      grip.rotation.z = Math.PI / 2;
      grip.position.set(side * 0.56, 1.54, -0.74);
      this.bikeGroup.add(grip);
    }

    // Iconic Round Bullet Headlight + Warm Glow
    const lampHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.28, 14), chromeMat);
    lampHousing.rotation.x = Math.PI / 2;
    lampHousing.position.set(0, 1.32, -1.16);
    this.bikeGroup.add(lampHousing);

    const lampLens = new THREE.Mesh(
      new THREE.CircleGeometry(0.16, 14),
      new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
    );
    lampLens.rotation.y = Math.PI;
    lampLens.position.set(0, 1.32, -1.31);
    this.bikeGroup.add(lampLens);

    // Light beam cone projecting onto track ahead
    const beamGeo = new THREE.ConeGeometry(1.7, 7.5, 14, 1, true);
    beamGeo.rotateX(Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffdf80,
      transparent: true,
      opacity: 0.13,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.headlightGlow = new THREE.Mesh(beamGeo, beamMat);
    this.headlightGlow.position.set(0, 1.0, -4.9);
    this.bikeGroup.add(this.headlightGlow);

    // Rear Brake Tail Light
    const tailLight = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.12, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xff2a2a })
    );
    tailLight.position.set(0, 1.0, 1.58);
    this.bikeGroup.add(tailLight);

    // Twin Exhaust Pipes + Animated Boost Flames
    const flameMat = new THREE.MeshBasicMaterial({
      color: b.flameColor,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    for (const side of [-1, 1]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 1.55, 8), chromeMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(side * 0.34, 0.56, 0.62);
      this.bikeGroup.add(pipe);

      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.95, 8), flameMat.clone());
      flame.rotation.x = Math.PI / 2;
      flame.position.set(side * 0.34, 0.56, 1.82);
      this.bikeGroup.add(flame);
      this.bikeFlames.push(flame);
    }
  }

  // ----------------------------------------------------------
  // Build Temporary Vehicle #2: Indian Scooty
  // ----------------------------------------------------------
  _buildScooty() {
    while (this.scootyGroup.children.length > 0) this.scootyGroup.remove(this.scootyGroup.children[0]);
    this.scootyWheels = [];
    const primary = new THREE.MeshStandardMaterial({ color: this.bikeConfig.tankColor === 0x20252b ? 0x06b6d4 : this.bikeConfig.tankColor, roughness: 0.28, metalness: 0.45 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.4 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x151517, roughness: 0.9 });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });

    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 1.55), cream);
    deck.position.set(0, 0.46, 0.05);
    this.scootyGroup.add(deck);
    const frontShield = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.95, 0.36), primary);
    frontShield.position.set(0, 0.92, -0.68);
    frontShield.rotation.x = -0.18;
    this.scootyGroup.add(frontShield);
    const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.56, 1.15), primary);
    rearBody.position.set(0, 0.72, 0.58);
    this.scootyGroup.add(rearBody);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.92), tireMat);
    seat.position.set(0, 1.05, 0.5);
    this.scootyGroup.add(seat);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.05, 8), chrome);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.38, -0.62);
    this.scootyGroup.add(bar);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
    lamp.position.set(0, 1.32, -0.82);
    this.scootyGroup.add(lamp);

    for (const wz of [-0.88, 0.88]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.18, 12), tireMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(0, 0.34, wz);
      this.scootyGroup.add(w);
      this.scootyWheels.push(w);
    }
  }

  // ----------------------------------------------------------
  // Build Temporary Vehicle #3: Sleek Indian Highway Car / SUV
  // ----------------------------------------------------------
  _buildCar() {
    while (this.carGroup.children.length > 0) this.carGroup.remove(this.carGroup.children[0]);
    this.carWheels = [];
    const paint = new THREE.MeshStandardMaterial({ color: this.bikeConfig.tankColor === 0x20252b ? 0xe63946 : this.bikeConfig.tankColor, roughness: 0.25, metalness: 0.55 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.1, metalness: 0.75, transparent: true, opacity: 0.78 });
    const stripe = new THREE.MeshStandardMaterial({ color: this.bikeConfig.stripeColor, metalness: 0.7, roughness: 0.25 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x121214, roughness: 0.92 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.82, 3.6), paint);
    body.position.set(0, 0.72, 0);
    body.castShadow = true;
    this.carGroup.add(body);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.68, 1.95), paint);
    cabin.position.set(0, 1.44, 0.12);
    this.carGroup.add(cabin);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.52, 2.02), glass);
    windshield.position.set(0, 1.44, 0.12);
    this.carGroup.add(windshield);
    const racingStripe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.84, 3.64), stripe);
    racingStripe.position.set(0, 0.73, 0);
    this.carGroup.add(racingStripe);

    for (const sx of [-0.66, 0.66]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
      hl.position.set(sx, 0.78, -1.82);
      this.carGroup.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), new THREE.MeshBasicMaterial({ color: 0xff2a2a }));
      tl.position.set(sx, 0.78, 1.82);
      this.carGroup.add(tl);
    }

    for (const [wx, wz] of [[-0.98, -1.12], [0.98, -1.12], [-0.98, 1.12], [0.98, 1.12]]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 14), tireMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.38, wz);
      w.castShadow = true;
      this.carGroup.add(w);
      this.carWheels.push(w);
    }
  }

  // ----------------------------------------------------------
  // Build Temporary Vehicle #4: Iconic Indian Bullock Cart (बैलगाड़ी)
  // ----------------------------------------------------------
  _buildBullockCart() {
    while (this.cartGroup.children.length > 0) this.cartGroup.remove(this.cartGroup.children[0]);
    this.cartWheels = [];
    this.cartOxLegs = [];
    const wood = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.88 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0xf4e4c1, roughness: 0.85, side: THREE.DoubleSide });
    const oxMat = new THREE.MeshStandardMaterial({ color: 0xc29368, roughness: 0.82 });
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xf8f3e6, roughness: 0.4 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5b942, metalness: 0.75, roughness: 0.25 });

    // Wooden cart bed
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.22, 2.2), wood);
    bed.position.set(0, 0.86, 0.65);
    bed.castShadow = true;
    this.cartGroup.add(bed);
    for (const sx of [-0.82, 0.82]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 2.2), wood);
      rail.position.set(sx, 1.22, 0.65);
      this.cartGroup.add(rail);
    }
    // Traditional arched bamboo cloth canopy over cart
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 2.0, 12, 1, true, 0, Math.PI), canopyMat);
    canopy.rotation.z = Math.PI / 2;
    canopy.rotation.y = Math.PI / 2;
    canopy.position.set(0, 1.48, 0.7);
    this.cartGroup.add(canopy);

    // Large traditional spoked wooden wheels
    for (const sx of [-1.02, 1.02]) {
      const pivot = new THREE.Group();
      pivot.position.set(sx, 0.78, 0.65);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.085, 8, 18), wood);
      rim.rotation.y = Math.PI / 2;
      rim.castShadow = true;
      pivot.add(rim);
      for (let s = 0; s < 4; s++) {
        const sp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.32, 0.06), wood);
        sp.rotation.x = (s * Math.PI) / 4;
        pivot.add(sp);
      }
      this.cartGroup.add(pivot);
      this.cartWheels.push(pivot);
    }

    // Wooden yoke poles connecting to two animated oxen ahead
    for (const sx of [-0.52, 0.52]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), wood);
      pole.rotation.x = Math.PI / 2;
      pole.position.set(sx, 0.92, -1.05);
      this.cartGroup.add(pole);
    }

    // Two iconic white/brown Indian Oxen (बैल)
    for (const oxX of [-0.62, 0.62]) {
      const ox = new THREE.Group();
      ox.position.set(oxX, 0.86, -1.75);
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.58, 1.12), oxMat);
      torso.castShadow = true;
      ox.add(torso);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.36, 0.44), oxMat);
      head.position.set(0, 0.16, -0.68);
      ox.add(head);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), goldMat);
      bell.position.set(0, -0.14, -0.58);
      ox.add(bell);
      for (const hs of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.32, 6), hornMat);
        horn.position.set(hs * 0.18, 0.42, -0.72);
        horn.rotation.z = -hs * 0.5;
        ox.add(horn);
      }
      for (const [lx, lz] of [[-0.18, -0.36], [0.18, -0.36], [-0.18, 0.36], [0.18, 0.36]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.62, 6), oxMat);
        leg.position.set(lx, -0.52, lz);
        ox.add(leg);
        this.cartOxLegs.push({ mesh: leg, phase: lz < 0 ? 0 : Math.PI });
      }
      this.cartGroup.add(ox);
    }
  }

  // ----------------------------------------------------------
  // Build Shield Bubble & Coin Magnet Aura
  // ----------------------------------------------------------
  _buildAuras() {
    // Shield Bubble
    this.shieldGroup = new THREE.Group();
    this.shieldGroup.visible = false;
    this.shieldGroup.position.y = 1.25;

    const shellGeo = new THREE.IcosahedronGeometry(1.48, 1);
    const shellMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.2,
      wireframe: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    this.shieldGroup.add(shell);

    const wireGeo = new THREE.IcosahedronGeometry(1.5, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xa5f3fc,
      transparent: true,
      opacity: 0.45,
      wireframe: true,
      depthWrite: false,
    });
    this.shieldWire = new THREE.Mesh(wireGeo, wireMat);
    this.shieldGroup.add(this.shieldWire);

    const ringGeo = new THREE.TorusGeometry(1.65, 0.05, 8, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf5b942,
      transparent: true,
      opacity: 0.8,
    });
    this.shieldRing = new THREE.Mesh(ringGeo, ringMat);
    this.shieldRing.rotation.x = Math.PI / 2;
    this.shieldGroup.add(this.shieldRing);

    this.group.add(this.shieldGroup);

    // Magnet Aura Ring
    this.magnetRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.055, 8, 28),
      new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.magnetRing.rotation.x = Math.PI / 2;
    this.magnetRing.position.y = 1.3;
    this.magnetRing.visible = false;
    this.group.add(this.magnetRing);
  }

  // ----------------------------------------------------------
  // Public API
  // ----------------------------------------------------------
  setCharacter(id) {
    const found = CHARACTERS.find((c) => c.id === id);
    if (!found || found.id === this.characterConfig.id) return;
    this.characterConfig = found;
    this._buildCharacter();
  }

  setBike(id) {
    const found = VEHICLE_SKINS.find((b) => b.id === id);
    if (!found || found.id === this.bikeConfig.id) return;
    this.bikeConfig = found;
    this.bikeDuration = found.duration || POWERUP_CONFIG.bulletBike.duration;
    this._buildBulletBike();
    this._buildScooty();
    this._buildCar();
  }

  setCostume(id) {
    const found = COSTUMES.find((c) => c.id === id) || COSTUMES[0];
    this.costumeConfig = found;
    this._buildCharacter();
  }

  setPersonalPhoto(dataUrl) {
    if (!dataUrl) {
      this.personalPhotoTexture = null;
      if (this.characterConfig.isPersonal) this._buildCharacter();
      return;
    }
    const img = new Image();
    img.onload = () => {
      const tex = new THREE.Texture(img);
      tex.needsUpdate = true;
      if ('SRGBColorSpace' in THREE) tex.colorSpace = THREE.SRGBColorSpace;
      this.personalPhotoTexture = tex;
      if (this.characterConfig.isPersonal) this._buildCharacter();
    };
    img.src = dataUrl;
  }

  triggerCombinationWave() {
    this.comboWaveTimer = 0.72;
    this.comboWave.visible = true;
    this.comboWave.position.set(this.group.position.x, this.group.position.y + 1.35, this.group.position.z + 0.6);
    this.comboWave.scale.setScalar(0.5);
    this.comboWave.material.opacity = 1.0;
  }

  _hideAllVehicles() {
    this.bikeGroup.visible = false;
    this.scootyGroup.visible = false;
    this.carGroup.visible = false;
    this.cartGroup.visible = false;
    this.charGroup.visible = true;
  }

  reset() {
    this.laneIndex = 1;
    this.targetX = GAME_CONFIG.LANES[1];
    this.group.position.set(0, 0, 0);
    this.posY = 0;
    this.velY = 0;
    this.isGrounded = true;
    this.slideTimer = 0;
    this.runCycle = 0;
    this.currentLean = 0;
    this.squashY = 1;
    this.activeVehicleType = null;
    this.bikeTimer = 0;
    this.magnetTimer = 0;
    this.sprintTimer = 0;
    this.shieldActive = false;
    this.invulnTimer = 0;
    this.comboWaveTimer = 0;
    this.comboWave.visible = false;
    this._hideAllVehicles();
    this.shieldGroup.visible = false;
    this.magnetRing.visible = false;
    this.charGroup.position.set(0, 0, 0);
    this.charGroup.scale.set(1, 1, 1);
    this.bodyTiltGroup.rotation.set(0, 0, 0);
  }

  moveLeft() {
    if (this.laneIndex > 0) {
      this.laneIndex -= 1;
      this.targetX = GAME_CONFIG.LANES[this.laneIndex];
      return true;
    }
    return false;
  }

  moveRight() {
    if (this.laneIndex < GAME_CONFIG.LANES.length - 1) {
      this.laneIndex += 1;
      this.targetX = GAME_CONFIG.LANES[this.laneIndex];
      return true;
    }
    return false;
  }

  jump() {
    if (this.isGrounded) {
      this.slideTimer = 0; // cancel slide immediately for snappy Temple Run feel
      this.velY = GAME_CONFIG.JUMP_FORCE * (this.isRidingBike() ? 0.92 : 1);
      this.isGrounded = false;
      this.squashY = 1.2;
      return true;
    }
    return false;
  }

  slide() {
    if (this.isRidingBike()) {
      // Allow ducking briefly on the bike to clear banners stylishly
      if (!this.isGrounded) {
        this.velY = Math.min(this.velY, GAME_CONFIG.FAST_FALL_SPEED);
      }
      this.slideTimer = GAME_CONFIG.SLIDE_DURATION * 0.8;
      return true;
    }
    if (!this.isGrounded) {
      // Fast-fall straight into slide!
      this.velY = Math.min(this.velY, GAME_CONFIG.FAST_FALL_SPEED);
    }
    this.slideTimer = GAME_CONFIG.SLIDE_DURATION;
    return true;
  }

  activateVehicle(type = 'motorcycle', duration = null) {
    const vCfg = VEHICLES.find((v) => v.id === type) || VEHICLES[0];
    this._hideAllVehicles();
    this.activeVehicleType = vCfg.id;
    this.bikeDuration = duration || vCfg.duration || 8.0;
    this.bikeTimer = this.bikeDuration;
    this.slideTimer = 0;

    if (vCfg.id === 'motorcycle') this.bikeGroup.visible = true;
    else if (vCfg.id === 'scooty') this.scootyGroup.visible = true;
    else if (vCfg.id === 'car') {
      this.carGroup.visible = true;
      this.charGroup.visible = false; // driver inside car!
    } else if (vCfg.id === 'bullock_cart') this.cartGroup.visible = true;
  }

  activateBike(duration = this.bikeConfig.duration || POWERUP_CONFIG.bulletBike.duration) {
    this.activateVehicle('motorcycle', duration);
  }

  endBike(withInvuln = false) {
    this.activeVehicleType = null;
    this.bikeTimer = 0;
    this._hideAllVehicles();
    this.charGroup.position.set(0, 0, 0);
    if (withInvuln) {
      this.triggerInvulnerability(1.3);
    }
  }

  getActiveVehicleType() {
    return this.activeVehicleType;
  }

  activateSprint(duration = 6.5) {
    this.sprintDuration = duration;
    this.sprintTimer = duration;
    this.triggerInvulnerability(duration);
  }

  isSprinting() {
    return this.sprintTimer > 0;
  }

  activateMagnet(duration = POWERUP_CONFIG.coinMagnet.duration) {
    this.magnetDuration = duration;
    this.magnetTimer = duration;
    this.magnetRing.visible = true;
  }

  activateShield() {
    this.shieldActive = true;
    this.shieldGroup.visible = true;
  }

  consumeShield() {
    if (!this.shieldActive) return false;
    this.shieldActive = false;
    this.shieldGroup.visible = false;
    this.triggerInvulnerability(POWERUP_CONFIG.shield.invulnAfterBreak);
    return true;
  }

  triggerInvulnerability(seconds) {
    this.invulnTimer = Math.max(this.invulnTimer, seconds);
  }

  isRidingBike() {
    return this.bikeTimer > 0;
  }

  isSliding() {
    return this.slideTimer > 0;
  }

  isJumping() {
    return !this.isGrounded;
  }

  isInvulnerable() {
    return this.invulnTimer > 0;
  }

  hasShield() {
    return this.shieldActive;
  }

  isMagnetActive() {
    return this.magnetTimer > 0;
  }

  getSpeedMultiplier() {
    if (this.isRidingBike()) {
      if (this.activeVehicleType === 'motorcycle') {
        return this.bikeConfig.speedMultiplier || POWERUP_CONFIG.bulletBike.speedMultiplier;
      }
      const vCfg = VEHICLES.find((v) => v.id === this.activeVehicleType);
      return vCfg ? vCfg.speedMultiplier : 2.2;
    }
    if (this.isSprinting()) return 2.15;
    return 1.0;
  }

  getPosition() {
    return this.group.position;
  }

  getExhaustWorldPosition() {
    return new THREE.Vector3(this.group.position.x, this.group.position.y + 0.56, this.group.position.z + 1.55);
  }

  setNightIntensity(nightFactor) {
    if (this.headlightGlow) {
      this.headlightGlow.material.opacity = 0.11 + nightFactor * 0.28;
    }
  }

  getBoundingBox() {
    const x = this.group.position.x;
    const y = this.group.position.y;
    const z = this.group.position.z;

    if (this.isRidingBike()) {
      const duck = this.isSliding();
      this._boxMin.set(x - 0.58, y + 0.05, z - 1.15);
      this._boxMax.set(x + 0.58, y + (duck ? 1.45 : 2.15), z + 1.05);
    } else if (this.isSliding()) {
      this._boxMin.set(x - 0.44, y + 0.05, z - 0.55);
      this._boxMax.set(x + 0.44, y + 0.98, z + 0.55);
    } else {
      this._boxMin.set(x - 0.42, y + 0.05, z - 0.38);
      this._boxMax.set(x + 0.42, y + 2.18, z + 0.38);
    }

    this.box.set(this._boxMin, this._boxMax);
    return this.box;
  }

  // ----------------------------------------------------------
  // Frame Update
  // ----------------------------------------------------------
  update(dt, forwardSpeed, time, isPlaying = true) {
    // 1. Timers
    if (isPlaying) {
      if (this.bikeTimer > 0) {
        this.bikeTimer = Math.max(0, this.bikeTimer - dt);
        if (this.bikeTimer === 0) {
          this.activeVehicleType = null;
          this._hideAllVehicles();
          this.charGroup.position.set(0, 0, 0);
        }
      }
      if (this.comboWaveTimer > 0) {
        this.comboWaveTimer = Math.max(0, this.comboWaveTimer - dt);
        const progress = 1 - this.comboWaveTimer / 0.72;
        this.comboWave.position.z = this.group.position.z + 0.6 + progress * 14;
        this.comboWave.scale.setScalar(0.6 + progress * 5.2);
        this.comboWave.material.opacity = Math.max(0, 1 - progress);
        if (this.comboWaveTimer === 0) this.comboWave.visible = false;
      }
      if (this.magnetTimer > 0) {
        this.magnetTimer = Math.max(0, this.magnetTimer - dt);
        if (this.magnetTimer === 0) {
          this.magnetRing.visible = false;
        }
      }
      if (this.sprintTimer > 0) {
        this.sprintTimer = Math.max(0, this.sprintTimer - dt);
      }
      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
        // Only blink during brief post-hit recovery (never blink during Khushi's Sprint Dash or riding vehicles!)
        this.bodyTiltGroup.visible = (this.isSprinting() || this.isRidingBike())
          ? true
          : (Math.floor(time * 18) % 2 === 0);
      } else {
        this.bodyTiltGroup.visible = true;
      }
      if (this.slideTimer > 0) {
        this.slideTimer = Math.max(0, this.slideTimer - dt);
      }
    }

    // 2. Smooth Horizontal Lane Movement + Dynamic Lean
    const dx = this.targetX - this.group.position.x;
    this.group.position.x += dx * Math.min(1, dt * GAME_CONFIG.LANE_SWITCH_SPEED);
    const targetLean = THREE.MathUtils.clamp(-dx * 0.14, -0.34, 0.34);
    this.currentLean = THREE.MathUtils.lerp(this.currentLean, targetLean, Math.min(1, dt * 14));
    this.bodyTiltGroup.rotation.z = this.currentLean;

    // 3. Vertical Physics (Jump / Gravity / Fast-Fall)
    if (!this.isGrounded || this.velY > 0) {
      this.velY -= GAME_CONFIG.GRAVITY * dt;
      this.posY += this.velY * dt;
      if (this.posY <= 0) {
        this.posY = 0;
        this.velY = 0;
        this.isGrounded = true;
        this.squashY = 0.82; // soft landing squash
      }
    }
    this.group.position.y = this.posY;

    // Recover squash & stretch smoothly
    this.squashY = THREE.MathUtils.lerp(this.squashY, 1.0, Math.min(1, dt * 14));
    const xzScale = 1 / Math.sqrt(this.squashY);

    // 4. Ground Shadow follows X and scales down with height
    this.shadowMesh.position.x = this.group.position.x;
    const hFactor = THREE.MathUtils.clamp(1 - this.posY * 0.14, 0.35, 1.0);
    const bikeScale = this.isRidingBike() ? 1.45 : 1.0;
    this.shadowMesh.scale.set(hFactor * bikeScale, 1, hFactor * (this.isRidingBike() ? 2.1 : 1.0));
    this.shadowMesh.material.opacity = 0.42 * hFactor;

    // 5. Character / Bike Pose Animation
    const { torsoGroup, headGroup, armL, armR, legL, legR, scarfTailL, scarfTailR } = this.rig;

    if (this.isRidingBike()) {
      // Rider seated & leaning forward gripping handlebars
      const duck = this.isSliding() ? 0.35 : 0;
      this.charGroup.scale.set(xzScale, this.squashY, xzScale);
      this.charGroup.position.set(0, 0.38 - duck * 0.45, 0.36);
      torsoGroup.position.y = 1.38;
      torsoGroup.rotation.x = 0.38 + duck * 0.5;
      headGroup.rotation.x = -0.26 - duck * 0.2;
      armL.rotation.set(-1.12, 0.22, 0.12);
      armR.rotation.set(-1.12, -0.22, -0.12);
      legL.rotation.set(0.32, 0, -0.28);
      legR.rotation.set(0.32, 0, 0.28);
      legL.position.y = 0.92;
      legR.position.y = 0.92;

      // Wild wind-blown scarf behind the speeding Bullet
      scarfTailL.rotation.x = -0.2 + Math.sin(time * 28) * 0.18;
      scarfTailR.rotation.x = -0.15 + Math.cos(time * 24) * 0.2;

      // Spin active vehicle wheels & animate oxen legs!
      const wheelSpin = dt * forwardSpeed * 2.2;
      if (this.activeVehicleType === 'motorcycle') {
        this.bikeWheels.forEach((w) => (w.rotation.x -= wheelSpin));
        this.bikeFlames.forEach((f, i) => {
          const flicker = 0.8 + Math.sin(time * 50 + i * 2) * 0.35;
          f.scale.set(1, flicker, 1);
        });
        this.bikeGroup.position.y = Math.sin(time * 42) * 0.018;
      } else if (this.activeVehicleType === 'scooty') {
        this.scootyWheels.forEach((w) => (w.rotation.x -= wheelSpin * 1.2));
        this.charGroup.position.set(0, 0.36 - duck * 0.4, 0.42);
      } else if (this.activeVehicleType === 'car') {
        this.carWheels.forEach((w) => (w.rotation.x -= wheelSpin));
        this.carGroup.position.y = Math.sin(time * 36) * 0.015;
      } else if (this.activeVehicleType === 'bullock_cart') {
        this.cartWheels.forEach((w) => (w.rotation.x -= wheelSpin * 0.65));
        this.cartOxLegs.forEach((ol) => (ol.mesh.rotation.x = Math.sin(time * 12 + ol.phase) * 0.55));
        this.charGroup.position.set(0, 0.42 - duck * 0.35, 0.55);
      }
      if (this.headlightGlow) {
        this.headlightGlow.material.opacity = 0.11 + Math.sin(time * 20) * 0.025;
      }
      this.bodyTiltGroup.rotation.x = this.isGrounded ? 0 : THREE.MathUtils.clamp(this.velY * 0.015, -0.22, 0.26);
    } else if (this.isSliding()) {
      // Low athletic slide pose
      this.charGroup.position.set(0, -0.15, 0);
      this.charGroup.scale.set(1.06, 0.62, 1.15);
      torsoGroup.position.y = 1.2;
      torsoGroup.rotation.x = -0.82;
      headGroup.rotation.x = 0.52;
      armL.rotation.set(-0.7, 0, -0.35);
      armR.rotation.set(-0.7, 0, 0.35);
      legL.position.y = 0.82;
      legR.position.y = 0.82;
      legL.rotation.set(1.25, 0, 0.12);
      legR.rotation.set(1.05, 0, -0.12);
      this.bodyTiltGroup.rotation.x = 0;
    } else {
      // Dynamic running cycle on foot
      this.charGroup.position.set(0, 0, 0);
      this.charGroup.scale.set(xzScale, this.squashY, xzScale);
      const speedFactor = isPlaying ? Math.max(1.0, forwardSpeed / 22) : 0.85;
      this.runCycle += dt * 13.5 * speedFactor;

      if (this.isGrounded) {
        const swing = Math.sin(this.runCycle);
        const bob = Math.abs(Math.cos(this.runCycle)) * 0.11;
        torsoGroup.position.y = 1.48 + bob;
        torsoGroup.rotation.x = 0.16;
        headGroup.rotation.x = -0.12;
        armL.rotation.set(swing * 0.92, 0, -0.12);
        armR.rotation.set(-swing * 0.92, 0, 0.12);
        legL.position.y = 1.0 + bob * 0.4;
        legR.position.y = 1.0 + bob * 0.4;
        legL.rotation.set(-swing * 0.95, 0, 0);
        legR.rotation.set(swing * 0.95, 0, 0);
        scarfTailL.rotation.x = -0.2 + Math.sin(this.runCycle * 1.1) * 0.16;
        scarfTailR.rotation.x = -0.18 + Math.cos(this.runCycle * 1.1) * 0.18;
      } else {
        // Mid-air athletic jump pose
        torsoGroup.position.y = 1.5;
        torsoGroup.rotation.x = 0.12;
        headGroup.rotation.x = -0.1;
        armL.rotation.set(-0.9, 0, -0.3);
        armR.rotation.set(-0.7, 0, 0.3);
        legL.rotation.set(0.65, 0, 0);
        legR.rotation.set(-0.55, 0, 0);
        scarfTailL.rotation.x = -0.45;
        scarfTailR.rotation.x = -0.38;
      }
      this.bodyTiltGroup.rotation.x = 0;
    }

    // 6. Animate Shield & Magnet Auras
    if (this.shieldGroup.visible) {
      this.shieldWire.rotation.y += dt * 1.4;
      this.shieldWire.rotation.x += dt * 0.5;
      this.shieldRing.rotation.z -= dt * 2.2;
      const pulse = 1 + Math.sin(time * 6) * 0.04;
      this.shieldGroup.scale.setScalar(pulse);
    }
    if (this.magnetRing.visible) {
      this.magnetRing.rotation.z += dt * 4.5;
      const mPulse = 0.95 + Math.sin(time * 10) * 0.14;
      this.magnetRing.scale.setScalar(mPulse);
      this.magnetRing.position.y = 1.15 + Math.sin(time * 8) * 0.12;
    }
  }
}

// ============================================================
// PursuerController — Royal Heritage Palace Guard Chasing Behind Player
// Positioned between player (z = 0) and camera (z ≈ 11.2), e.g., z = 3.8..4.5
// ============================================================
export class PursuerController {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.position.set(0, 0, 3.8);
    this.scene.add(this.group);

    this.bodyGroup = new THREE.Group();
    this.group.add(this.bodyGroup);

    // Contact shadow right under the pursuer
    const shadowGeo = new THREE.CircleGeometry(1.05, 20);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x0a050c,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowMesh.position.y = 0.03;
    this.scene.add(this.shadowMesh);

    this.runCycle = 0;
    this.targetZ = 3.8;
    this.pushBackTimer = 0;
    this.caughtPlayer = false;
    this.rig = {};

    this._buildPursuer();
  }

  _buildPursuer() {
    // Pursuer Anime Cel-Shaded Materials + Crisp Outlines
    const uniformMat = makeToonMat(0x7f1d1d);
    const darkMat = makeToonMat(0x1f141a);
    const dhotiMat = makeToonMat(0xf5e8d0);
    const goldMat = makeToonMat(0xffd166, { emissive: 0xd97706, emissiveIntensity: 0.14 });
    const skinMat = makeToonMat(0xb97d56);
    const capeMat = makeToonMat(0xb91c1c, { side: THREE.DoubleSide });
    const woodMat = makeToonMat(0x7c4a21);
    const lanternGlow = new THREE.MeshBasicMaterial({ color: 0xffd166 });

    // Broad muscular torso
    const torso = new THREE.Group();
    torso.position.y = 1.56;
    this.bodyGroup.add(torso);

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.88, 0.48), uniformMat);
    chest.castShadow = true;
    torso.add(chest);

    // Crossed gold bandolier sash across back & chest
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.96, 0.52), goldMat);
    sash.rotation.z = 0.55;
    torso.add(sash);

    // Wide belt
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.52), darkMat);
    belt.position.y = -0.32;
    torso.add(belt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.55), goldMat);
    buckle.position.y = -0.32;
    torso.add(buckle);

    // Flowing royal cape trailing behind (+Z toward camera)
    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.15, 0.08), capeMat);
    cape.position.set(0, -0.05, 0.34);
    cape.rotation.x = 0.28;
    cape.castShadow = true;
    torso.add(cape);

    // Head + Tall Royal Turban + Brass Plume
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.68, 0);
    torso.add(headGroup);

    const head = addAnimeOutline(new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), skinMat), 1.06);
    head.castShadow = true;
    headGroup.add(head);

    const enemyFaceMat = new THREE.MeshBasicMaterial({
      map: createAnimeFaceTexture({ id: 'enemy', skin: 0xb97d56, gender: 'boy' }, true),
      transparent: true,
    });
    const eFace = new THREE.Mesh(
      new THREE.SphereGeometry(0.325, 16, 12, Math.PI * 1.18, Math.PI * 0.64, Math.PI * 0.22, Math.PI * 0.62),
      enemyFaceMat
    );
    headGroup.add(eFace);

    const beard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.22), darkMat);
    beard.position.set(0, -0.14, -0.18);
    headGroup.add(beard);

    const turban = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), uniformMat);
    turban.scale.set(1.08, 0.88, 1.12);
    turban.position.set(0, 0.16, 0);
    turban.castShadow = true;
    headGroup.add(turban);

    const turbanBand = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.065, 8, 16), goldMat);
    turbanBand.rotation.x = Math.PI / 2 - 0.12;
    turbanBand.position.y = 0.14;
    headGroup.add(turbanBand);

    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 6), goldMat);
    plume.position.set(0, 0.56, -0.06);
    plume.rotation.x = -0.25;
    headGroup.add(plume);

    // Arms (Right raises wooden lathi baton; Left swings glowing brass lantern)
    const makeArm = (side, prop) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.56, 0.32, 0);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.58, 8), uniformMat);
      sleeve.position.y = -0.28;
      sleeve.castShadow = true;
      pivot.add(sleeve);

      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.38, 8), skinMat);
      forearm.position.y = -0.66;
      pivot.add(forearm);

      if (prop === 'lathi') {
        const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.55, 8), woodMat);
        staff.position.set(0, -0.82, -0.58);
        staff.rotation.x = 1.25;
        staff.castShadow = true;
        pivot.add(staff);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), goldMat);
        tip.position.set(0, -1.06, -1.32);
        pivot.add(tip);
      } else if (prop === 'lantern') {
        const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.25, 6), goldMat);
        chain.position.set(0, -0.92, -0.1);
        pivot.add(chain);
        const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), lanternGlow);
        lantern.position.set(0, -1.16, -0.1);
        pivot.add(lantern);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.14, 6), goldMat);
        cap.position.set(0, -0.98, -0.1);
        pivot.add(cap);
      }

      torso.add(pivot);
      return pivot;
    };

    const armL = makeArm(-1, 'lantern');
    const armR = makeArm(1, 'lathi');

    // Legs
    const makeLeg = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.22, 1.06, 0);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.9, 8), dhotiMat);
      leg.position.y = -0.45;
      leg.castShadow = true;
      pivot.add(leg);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.42), darkMat);
      boot.position.set(0, -0.94, -0.06);
      boot.castShadow = true;
      pivot.add(boot);
      this.bodyGroup.add(pivot);
      return pivot;
    };

    const legL = makeLeg(-1);
    const legR = makeLeg(1);

    // Build 2 Flanking Pursuers to form an exciting 3-Enemy Chase Squad!
    this.flankers = [];
    for (const fx of [-1.75, 1.75]) {
      const f = this.bodyGroup.clone();
      f.scale.setScalar(0.86);
      f.position.set(fx, 0, 1.05);
      this.group.add(f);
      this.flankers.push(f);
    }

    this.rig = { torso, headGroup, armL, armR, legL, legR, cape };
  }

  reset() {
    this.caughtPlayer = false;
    this.pushBackTimer = 0;
    this.targetZ = 3.8;
    this.group.position.set(0, 0, 3.8);
    this.shadowMesh.position.set(0, 0.03, 3.8);
    this.bodyGroup.rotation.set(0, 0, 0);
  }

  pushBack(duration = 6.0) {
    // Drop the pursuer far behind the player/camera for a while when any power-up is activated
    this.pushBackTimer = Math.max(this.pushBackTimer, duration);
  }

  triggerCatch() {
    this.caughtPlayer = true;
    this.pushBackTimer = 0;
    this.targetZ = 1.65;
  }

  update(dt, playerPos, forwardSpeed, time, playerRidingBike = false, isPlaying = true) {
    if (isPlaying && this.pushBackTimer > 0) {
      this.pushBackTimer = Math.max(0, this.pushBackTimer - dt);
    }

    // Keep pursuer between player (z = 0) and camera (z ≈ 11.2), or leave him far behind on power-up
    let zLerpSpeed = 4.5;
    if (this.caughtPlayer) {
      this.targetZ = 1.65;
      zLerpSpeed = 7.0;
    } else if (this.pushBackTimer > 0 || playerRidingBike) {
      this.targetZ = 14.5; // smoothly falls behind the camera so enemy is left behind!
      zLerpSpeed = 2.6;
    } else {
      this.targetZ = 3.7 + Math.sin(time * 1.8) * 0.28;
      zLerpSpeed = 3.2; // sprints smoothly back into view when power-up lead ends
    }

    // Smoothly track player's X lane with slight dramatic lag
    const followRate = Math.min(1, dt * (this.caughtPlayer ? 10 : 5.4));
    this.group.position.x = THREE.MathUtils.lerp(this.group.position.x, playerPos.x, followRate);
    this.group.position.z = THREE.MathUtils.lerp(this.group.position.z, this.targetZ, Math.min(1, dt * zLerpSpeed));

    // Lean slightly into turns
    const dx = playerPos.x - this.group.position.x;
    this.bodyGroup.rotation.z = THREE.MathUtils.lerp(
      this.bodyGroup.rotation.z,
      THREE.MathUtils.clamp(-dx * 0.14, -0.28, 0.28),
      Math.min(1, dt * 10)
    );

    // Ground contact shadow stays directly underneath pursuer
    this.shadowMesh.position.x = this.group.position.x;
    this.shadowMesh.position.z = this.group.position.z;

    // Animated furious running cycle
    const { torso, armL, armR, legL, legR, cape } = this.rig;
    const speedFactor = isPlaying ? Math.max(1.05, forwardSpeed / 22) : 0.9;
    this.runCycle += dt * 14.5 * speedFactor;

    const swing = this.caughtPlayer ? Math.sin(time * 4) * 0.2 : Math.sin(this.runCycle);
    const bob = this.caughtPlayer ? 0 : Math.abs(Math.cos(this.runCycle)) * 0.12;

    torso.position.y = 1.56 + bob;
    torso.rotation.x = this.caughtPlayer ? 0.08 : 0.22;
    armL.rotation.set(-0.55 + swing * 0.48, 0, -0.15);
    armR.rotation.set(-1.15 - swing * 0.55, 0, 0.18); // swings lathi menacingly
    legL.position.y = 1.06 + bob * 0.4;
    legR.position.y = 1.06 + bob * 0.4;
    legL.rotation.set(-swing * 0.95, 0, 0);
    legR.rotation.set(swing * 0.95, 0, 0);
    cape.rotation.x = 0.34 + Math.sin(this.runCycle * 1.1) * 0.18;

    // Gentle dynamic bobbing on flanking enemies
    if (this.flankers) {
      this.flankers.forEach((f, idx) => {
        f.position.y = Math.abs(Math.cos(this.runCycle + idx * 1.6)) * 0.12;
        f.rotation.z = this.bodyGroup.rotation.z * 0.85;
      });
    }
  }
}
