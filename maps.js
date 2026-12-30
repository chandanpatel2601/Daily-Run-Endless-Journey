// ============================================================
// maps.js — Iconic Indian Zone Environments & Smooth Transitions
// Zones: Jaipur Pink City -> Agra -> Varanasi Ghats -> Mumbai Marine Drive
// Easily add new zones by registering a builder in ZONE_BUILDERS below!
// ============================================================
import * as THREE from 'three';
import { GAME_CONFIG, ZONES, ZONE_ORDER, INDIAN_STATES, LANDMARKS, createCanvasTexture } from './config.js?v=theme4';

export class MapManager {
  constructor(scene) {
    this.scene = scene;
    this.chunks = [];
    this.trafficCars = [];
    this.floatingDiyas = [];
    this.activeLandmarks = [];
    this.passedLandmarkQueue = [];
    this.nextLandmarkDist = 55; // First iconic India Gate arrives right at ~55m!
    this.landmarkCycleIdx = 0;
    this.pendingTransition = null;

    this.timeMode = 'auto'; // 'auto' | 'day' | 'sunset' | 'night'
    this.dayTime = 0.08; // starts in warm crisp morning/day
    this.nightFactor = 0;

    this.currentZoneIdx = 0;
    this.lastAnnouncedZoneIdx = 0;
    this.startStateIdx = 0;
    this.currentStateIdx = 0;
    this.lastAnnouncedStateIdx = 0;

    // Reusable temp colors for smooth lerping without GC pressure
    this._cA = new THREE.Color();
    this._cB = new THREE.Color();

    this._initTextures();
    this._initMaterials();
    this._initSkyDome();
    this._initLighting();
    this._initAmbientParticles();
    this._initHorizonLandmark();
    this._buildInitialChunks();
    this._spawnLandmark(LANDMARKS[0], -88);
  }

  // ----------------------------------------------------------
  // Procedural Road & Pattern Textures for Each Indian Zone
  // ----------------------------------------------------------
  _initTextures() {
    this.roadTextures = {
      jaipur: createCanvasTexture(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#cf8566';
        ctx.fillRect(0, 0, w, h);
        // Sandstone flagstone grid
        ctx.strokeStyle = '#a3563a';
        ctx.lineWidth = 4;
        const rows = 8;
        const rowH = h / rows;
        for (let r = 0; r < rows; r++) {
          const y = r * rowH;
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
          const offset = (r % 2) * 42;
          for (let x = offset; x < w; x += 84) {
            ctx.fillStyle = ((r + Math.floor(x / 84)) % 3 === 0) ? '#d69072' : '#c67a5c';
            ctx.fillRect(x + 2, y + 2, 80, rowH - 4);
          }
        }
        // Decorative cream borders & lane dividers
        ctx.fillStyle = '#ffe5c4';
        ctx.fillRect(14, 0, 12, h);
        ctx.fillRect(w - 26, 0, 12, h);
        ctx.fillStyle = 'rgba(255, 232, 198, 0.72)';
        for (let y = 0; y < h; y += 64) {
          ctx.fillRect(w * 0.335 - 4, y + 10, 8, 36);
          ctx.fillRect(w * 0.665 - 4, y + 10, 8, 36);
        }
      }, 1, 2),

      agra: createCanvasTexture(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#f3eee7';
        ctx.fillRect(0, 0, w, h);
        // White marble veins & inlaid grid
        ctx.strokeStyle = '#d4cbc0';
        ctx.lineWidth = 3;
        for (let i = 0; i <= 4; i++) {
          ctx.beginPath(); ctx.moveTo(0, i * 128); ctx.lineTo(w, i * 128); ctx.stroke();
        }
        for (let x = 0; x <= w; x += 128) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        // Subtle pietra dura terracotta/jade side border strips
        ctx.fillStyle = '#3d7d57';
        ctx.fillRect(10, 0, 18, h);
        ctx.fillRect(w - 28, 0, 18, h);
        ctx.fillStyle = '#c45b47';
        ctx.fillRect(32, 0, 8, h);
        ctx.fillRect(w - 40, 0, 8, h);
        // Subtle gold geometric diamond lane markers
        ctx.fillStyle = '#cbb079';
        for (let y = 32; y < h; y += 128) {
          for (const lx of [w * 0.335, w * 0.665]) {
            ctx.beginPath();
            ctx.moveTo(lx, y - 16);
            ctx.lineTo(lx + 9, y);
            ctx.lineTo(lx, y + 16);
            ctx.lineTo(lx - 9, y);
            ctx.closePath();
            ctx.fill();
          }
        }
      }, 1, 2),

      varanasi: createCanvasTexture(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#9a7c62';
        ctx.fillRect(0, 0, w, h);
        // Weathered ghat stone slabs
        ctx.strokeStyle = '#5e4633';
        ctx.lineWidth = 4;
        for (let r = 0; r < 10; r++) {
          const y = (r * h) / 10;
          ctx.fillStyle = r % 2 === 0 ? '#a18266' : '#8f7258';
          ctx.fillRect(0, y + 2, w, h / 10 - 4);
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
          for (let x = (r % 2) * 32; x < w; x += 64) {
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h / 10); ctx.stroke();
          }
        }
        // Warm saffron ceremonial stripe edges & lane marks
        ctx.fillStyle = '#e07a22';
        ctx.fillRect(10, 0, 14, h);
        ctx.fillRect(w - 24, 0, 14, h);
        ctx.fillStyle = 'rgba(255, 208, 130, 0.55)';
        for (let y = 0; y < h; y += 64) {
          ctx.fillRect(w * 0.335 - 4, y + 12, 8, 30);
          ctx.fillRect(w * 0.665 - 4, y + 12, 8, 30);
        }
      }, 1, 2),

      mumbai: createCanvasTexture(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#2c333c';
        ctx.fillRect(0, 0, w, h);
        // Asphalt grit texture
        for (let i = 0; i < 1600; i++) {
          const shade = 38 + Math.floor(Math.random() * 24);
          ctx.fillStyle = `rgb(${shade},${shade + 4},${shade + 9})`;
          ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
        }
        // Yellow & black Marine Drive coastal curb accents
        for (let y = 0; y < h; y += 64) {
          ctx.fillStyle = (y / 64) % 2 === 0 ? '#f5b942' : '#181c20';
          ctx.fillRect(0, y, 18, 64);
          ctx.fillRect(w - 18, y, 18, 64);
        }
        // Crisp dashed white highway lane markings
        ctx.fillStyle = 'rgba(245, 248, 255, 0.85)';
        for (let y = 0; y < h; y += 85) {
          ctx.fillRect(w * 0.335 - 5, y + 12, 10, 44);
          ctx.fillRect(w * 0.665 - 5, y + 12, 10, 44);
        }
      }, 1, 2),
    };

    // Jaipur carved arch facade texture
    this.jaipurWallTex = createCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d46b51';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#fbe3ce';
      ctx.lineWidth = 4;
      // Decorative horizontal trim bands
      ctx.strokeRect(6, 10, w - 12, h - 20);
      ctx.fillStyle = '#f5d2b8';
      ctx.fillRect(0, 28, w, 10);
      ctx.fillRect(0, h - 42, w, 10);
      // Repeating arched jharokha niches
      for (const cx of [64, 192]) {
        ctx.fillStyle = '#6f261e';
        ctx.beginPath();
        ctx.arc(cx, 128, 28, Math.PI, 0);
        ctx.lineTo(cx + 28, 194);
        ctx.lineTo(cx - 28, 194);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffe8d6';
        ctx.lineWidth = 4;
        ctx.stroke();
        // Warm inner glow dot
        ctx.fillStyle = 'rgba(255, 196, 110, 0.55)';
        ctx.fillRect(cx - 12, 138, 24, 34);
      }
    });

    // Green Indian Highway NH-48 overhead gantry board
    this.highwaySignTex = createCanvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#0d6b3d';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 8;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#ffe066';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NH-48  •  BHARAT EXPRESSWAY', w / 2, 46);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 21px sans-serif';
      ctx.fillText('← JAIPUR   |   INDIA GATE ↑   |   AGRA →', w / 2, 92);
    }, 1, 1);

    // India Gate sandstone frieze plaque
    this.indiaGatePlaqueTex = createCanvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#c88d5b';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#8b572a';
      ctx.lineWidth = 6;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#4e2c11';
      ctx.font = 'bold 54px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('INDIA GATE', w / 2, h / 2 + 4);
    }, 1, 1);
  }

  _initMaterials() {
    this.sharedMats = {
      terracotta: new THREE.MeshStandardMaterial({ map: this.jaipurWallTex, roughness: 0.8 }),
      terracottaPlain: new THREE.MeshStandardMaterial({ color: 0xd9684b, roughness: 0.82 }),
      creamTrim: new THREE.MeshStandardMaterial({ color: 0xffe8d1, roughness: 0.72 }),
      marble: new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.35, metalness: 0.08 }),
      marbleShadow: new THREE.MeshStandardMaterial({ color: 0xdcd6cb, roughness: 0.48 }),
      gardenGrass: new THREE.MeshStandardMaterial({ color: 0x2f7d44, roughness: 0.9 }),
      cypress: new THREE.MeshStandardMaterial({ color: 0x1e5c35, roughness: 0.85 }),
      trunk: new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.92 }),
      palmLeaf: new THREE.MeshStandardMaterial({ color: 0x3f8f46, roughness: 0.8 }),
      ghatStone: new THREE.MeshStandardMaterial({ color: 0x99795b, roughness: 0.9 }),
      ghatDark: new THREE.MeshStandardMaterial({ color: 0x664935, roughness: 0.92 }),
      riverWater: new THREE.MeshStandardMaterial({
        color: 0x19314d,
        roughness: 0.16,
        metalness: 0.72,
        emissive: 0x2d1820,
        emissiveIntensity: 0.25,
      }),
      seaWater: new THREE.MeshStandardMaterial({
        color: 0x123e66,
        roughness: 0.18,
        metalness: 0.65,
        emissive: 0x0a2540,
        emissiveIntensity: 0.3,
      }),
      lanternGlow: new THREE.MeshBasicMaterial({ color: 0xffc857 }),
      lampGlow: new THREE.MeshBasicMaterial({ color: 0xffe29a }),
      brass: new THREE.MeshStandardMaterial({ color: 0xd9a13b, metalness: 0.78, roughness: 0.25 }),
      mumbaiWall: new THREE.MeshStandardMaterial({ color: 0xc5ccd4, roughness: 0.7 }),
      outerAsphalt: new THREE.MeshStandardMaterial({ color: 0x252c35, roughness: 0.85 }),
      buildingDark: new THREE.MeshStandardMaterial({ color: 0x22334a, roughness: 0.6, metalness: 0.2 }),
      windowLit: new THREE.MeshBasicMaterial({ color: 0xffdd94 }),
      poleMetal: new THREE.MeshStandardMaterial({ color: 0x2f3842, metalness: 0.6, roughness: 0.4 }),
      guardrail: new THREE.MeshStandardMaterial({ color: 0xbac4cf, metalness: 0.68, roughness: 0.32 }),
      reflectorRed: new THREE.MeshBasicMaterial({ color: 0xff3b30 }),
      reflectorGold: new THREE.MeshBasicMaterial({ color: 0xffd166 }),
      highwaySign: new THREE.MeshBasicMaterial({ map: this.highwaySignTex }),
      indiaSandstone: new THREE.MeshStandardMaterial({ color: 0xd49a6a, roughness: 0.78 }),
      indiaSandstoneDark: new THREE.MeshStandardMaterial({ color: 0xa66e40, roughness: 0.85 }),
      indiaPlaque: new THREE.MeshBasicMaterial({ map: this.indiaGatePlaqueTex }),
      gatewayStone: new THREE.MeshStandardMaterial({ color: 0xc9a86a, roughness: 0.75 }),
      redSandstone: new THREE.MeshStandardMaterial({ color: 0xa83e31, roughness: 0.78 }),
      flagSaffron: new THREE.MeshBasicMaterial({ color: 0xff7a18, side: THREE.DoubleSide }),
      flagMagenta: new THREE.MeshBasicMaterial({ color: 0xd63384, side: THREE.DoubleSide }),
      diyaFlame: new THREE.MeshBasicMaterial({ color: 0xffb703 }),
    };

    // Cached road & curb materials per zone to avoid reallocating every recycled chunk
    this.roadMats = {};
    this.curbMats = {};
    for (const zId of ZONE_ORDER) {
      this.roadMats[zId] = new THREE.MeshStandardMaterial({
        map: this.roadTextures[zId] || this.roadTextures.jaipur,
        roughness: zId === 'agra' ? 0.35 : 0.78,
        metalness: zId === 'agra' ? 0.08 : 0.04,
      });
      this.curbMats[zId] = new THREE.MeshStandardMaterial({
        color: ZONES[zId].curbColor,
        roughness: 0.72,
      });
    }

    // Infinite ground side-plane flanking the track
    const outerGeo = new THREE.PlaneGeometry(240, 360);
    outerGeo.rotateX(-Math.PI / 2);
    this.outerGroundMat = new THREE.MeshStandardMaterial({
      color: ZONES.jaipur.groundColor,
      roughness: 0.88,
    });
    const outerGround = new THREE.Mesh(outerGeo, this.outerGroundMat);
    outerGround.position.set(0, -0.45, -110);
    outerGround.receiveShadow = true;
    this.scene.add(outerGround);
  }

  // ----------------------------------------------------------
  // Smooth Gradient Sky Dome Shader
  // ----------------------------------------------------------
  _initSkyDome() {
    this.skyUniforms = {
      topColor: { value: new THREE.Color(ZONES.jaipur.skyTop) },
      horizonColor: { value: new THREE.Color(ZONES.jaipur.skyHorizon) },
      bottomColor: { value: new THREE.Color(ZONES.jaipur.skyBottom) },
    };

    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPosition = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition).y;
          vec3 col = h >= 0.0
            ? mix(horizonColor, topColor, pow(h, 0.58))
            : mix(horizonColor, bottomColor, pow(-h, 0.6));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(280, 24, 16), skyMat);
    this.scene.add(skyDome);
    this.scene.fog = new THREE.Fog(ZONES.jaipur.fogColor, ZONES.jaipur.fogNear, ZONES.jaipur.fogFar);
  }

  _initLighting() {
    this.hemiLight = new THREE.HemisphereLight(
      ZONES.jaipur.hemiSky,
      ZONES.jaipur.hemiGround,
      ZONES.jaipur.hemiIntensity
    );
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(ZONES.jaipur.sunColor, ZONES.jaipur.sunIntensity);
    this.sunLight.position.set(18, 36, 16);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 110;
    const d = 28;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0008;
    this.scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight(ZONES.jaipur.rimColor, ZONES.jaipur.rimIntensity);
    this.rimLight.position.set(-20, 14, -40);
    this.scene.add(this.rimLight);
  }

  // ----------------------------------------------------------
  // Ambient Zone Dust / Petals / Fireflies Particles
  // ----------------------------------------------------------
  _initAmbientParticles() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 32;
      positions[i * 3 + 1] = 0.8 + Math.random() * 11;
      positions[i * 3 + 2] = -Math.random() * 140 + 10;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.ambientMat = new THREE.PointsMaterial({
      color: ZONES.jaipur.particleColor,
      size: 0.28,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.ambientPoints = new THREE.Points(geo, this.ambientMat);
    this.scene.add(this.ambientPoints);
  }

  // ----------------------------------------------------------
  // Distant Iconic Horizon Silhouette (Sun/Moon + Taj Dome in Agra)
  // ----------------------------------------------------------
  _initHorizonLandmark() {
    this.horizonGroup = new THREE.Group();
    this.horizonGroup.position.set(0, 0, -210);
    this.scene.add(this.horizonGroup);

    // Warm sun / evening orb + glowing Moon + Twinkling Stars for Day/Night cycle
    this.sunOrb = new THREE.Mesh(
      new THREE.CircleGeometry(17, 28),
      new THREE.MeshBasicMaterial({ color: 0xffe4a8, fog: false, transparent: true, opacity: 0.92 })
    );
    this.sunOrb.position.set(0, 26, -10);
    this.horizonGroup.add(this.sunOrb);

    this.moonOrb = new THREE.Mesh(
      new THREE.CircleGeometry(12, 24),
      new THREE.MeshBasicMaterial({ color: 0xe2eeff, fog: false, transparent: true, opacity: 0 })
    );
    this.moonOrb.position.set(-48, 38, -12);
    this.horizonGroup.add(this.moonOrb);

    // Starfield dome (fades in smoothly during sunset & night)
    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 0.85); // upper hemisphere
      const r = 240;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 10;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starsMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1.5,
      transparent: true,
      opacity: 0,
      fog: false,
      depthWrite: false,
    });
    this.starField = new THREE.Points(starGeo, this.starsMat);
    this.scene.add(this.starField);

    // Distant Taj Mahal silhouette group (smoothly rises when in Agra!)
    this.tajGroup = new THREE.Group();
    const tajMat = new THREE.MeshBasicMaterial({ color: 0xfef5ee, transparent: true, opacity: 0.88, fog: true });
    const base = new THREE.Mesh(new THREE.BoxGeometry(36, 12, 12), tajMat);
    base.position.y = 6;
    this.tajGroup.add(base);

    const centralBlock = new THREE.Mesh(new THREE.BoxGeometry(20, 14, 14), tajMat);
    centralBlock.position.y = 14;
    this.tajGroup.add(centralBlock);

    // Onion Dome
    const dome = new THREE.Mesh(new THREE.SphereGeometry(9.5, 18, 14), tajMat);
    dome.scale.set(1, 1.15, 1);
    dome.position.y = 25;
    this.tajGroup.add(dome);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(1.1, 6, 8), tajMat);
    finial.position.y = 37;
    this.tajGroup.add(finial);

    // 4 Graceful Minarets
    for (const mx of [-24, -15, 15, 24]) {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.7, 26, 8), tajMat);
      tower.position.set(mx, 13, 2);
      this.tajGroup.add(tower);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(1.8, 8, 8), tajMat);
      cap.position.set(mx, 27, 2);
      this.tajGroup.add(cap);
    }
    this.tajGroup.position.y = -40; // hidden until Agra
    this.horizonGroup.add(this.tajGroup);
  }

  // ----------------------------------------------------------
  // Zone Chunk Builders (Modular Registry for Easy Expansion!)
  // ----------------------------------------------------------
  _buildChunkForZone(zoneId, zPos) {
    const chunk = new THREE.Group();
    chunk.position.z = zPos;
    chunk.userData.zoneId = zoneId;

    const L = GAME_CONFIG.CHUNK_LENGTH;
    const W = GAME_CONFIG.TRACK_WIDTH;

    // Road deck (reuses cached zone material)
    const roadMat = this.roadMats[zoneId] || this.roadMats.jaipur;
    const road = new THREE.Mesh(new THREE.BoxGeometry(W, 0.5, L + 0.15), roadMat);
    road.position.y = -0.25;
    road.receiveShadow = true;
    chunk.add(road);

    // Side curbs + sleek Indian Expressway steel guardrails + cat-eye reflectors
    const curbMat = this.curbMats[zoneId] || this.curbMats.jaipur;
    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.42, L + 0.15), curbMat);
      curb.position.set(side * (W * 0.5 + 0.45), 0.14, 0);
      curb.receiveShadow = true;
      curb.castShadow = true;
      chunk.add(curb);

      // Steel highway crash guardrail
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, L), this.sharedMats.guardrail);
      rail.position.set(side * (W * 0.5 + 0.85), 0.72, 0);
      chunk.add(rail);

      for (const rz of [-L * 0.33, 0, L * 0.33]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 0.14), this.sharedMats.poleMetal);
        post.position.set(side * (W * 0.5 + 0.85), 0.42, rz);
        chunk.add(post);

        // Red highway reflector chevron stud
        const ref = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.24), this.sharedMats.reflectorRed);
        ref.position.set(side * (W * 0.5 + 0.76), 0.72, rz);
        chunk.add(ref);
      }
    }

    // Glowing highway cat-eye lane studs along both lane dividers
    for (let sz = -L * 0.4; sz <= L * 0.4; sz += 6.5) {
      for (const lx of [-1.6, 1.6]) {
        const stud = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.3), this.sharedMats.reflectorGold);
        stud.position.set(lx, 0.03, sz);
        chunk.add(stud);
      }
    }

    // Occasional Green Indian Expressway Overhead Gantry Signboard (high clearance)
    if (this._gantryCounter === undefined) this._gantryCounter = 0;
    this._gantryCounter += 1;
    if (this._gantryCounter % 4 === 0) {
      const gantry = new THREE.Group();
      for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 8.2, 8), this.sharedMats.poleMetal);
        leg.position.set(side * (W * 0.5 + 1.0), 4.1, 0);
        gantry.add(leg);
      }
      const board = new THREE.Mesh(new THREE.BoxGeometry(W + 1.4, 2.2, 0.26), this.sharedMats.highwaySign);
      board.position.set(0, 7.6, 0);
      gantry.add(board);
      const back = new THREE.Mesh(new THREE.BoxGeometry(W + 1.5, 2.3, 0.14), this.sharedMats.poleMetal);
      back.position.set(0, 7.6, -0.14);
      gantry.add(back);
      chunk.add(gantry);
    }

    // Populate zone-specific architecture
    const builder = this._getZoneBuilder(zoneId);
    builder(chunk, L, W);

    this.scene.add(chunk);
    return chunk;
  }

  _getZoneBuilder(zoneId) {
    const builders = {
      jaipur: (c, L, W) => this._buildJaipurProps(c, L, W),
      agra: (c, L, W) => this._buildAgraProps(c, L, W),
      varanasi: (c, L, W) => this._buildVaranasiProps(c, L, W),
      mumbai: (c, L, W) => this._buildMumbaiProps(c, L, W),
    };
    return builders[zoneId] || builders.jaipur;
  }

  // ---- JAIPUR: Terracotta Pink Walls, Scalloped Arches, Lanterns, Flags ----
  _buildJaipurProps(chunk, L, W) {
    const m = this.sharedMats;
    const wallX = W * 0.5 + 4.4;

    for (const side of [-1, 1]) {
      // Palace Facade Block
      const wallH = 7.5 + (Math.random() * 2.2);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(4.2, wallH, L * 0.72), m.terracotta);
      wall.position.set(side * (wallX + 1.5), wallH * 0.5 - 0.3, 0);
      wall.castShadow = true;
      wall.receiveShadow = true;
      chunk.add(wall);

      // Decorative crenellated parapet
      const topTrim = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.45, L * 0.76), m.creamTrim);
      topTrim.position.set(side * (wallX + 1.5), wallH - 0.1, 0);
      chunk.add(topTrim);

      // Iconic Jaipur Chhatri Dome atop palace
      const chhatri = new THREE.Group();
      chhatri.position.set(side * (wallX + 0.6), wallH + 0.1, (side === 1 ? -3.5 : 3.5));
      for (const px of [-0.9, 0.9]) {
        for (const pz of [-0.9, 0.9]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.9, 6), m.creamTrim);
          col.position.set(px, 0.95, pz);
          chhatri.add(col);
        }
      }
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.45, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), m.terracottaPlain);
      dome.position.y = 1.85;
      chhatri.add(dome);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.9, 6), m.brass);
      spire.position.y = 3.55;
      chhatri.add(spire);
      chunk.add(chhatri);

      // Warm hanging lantern posts close to track edge
      for (const lz of [-L * 0.34, L * 0.34]) {
        const postX = side * (W * 0.5 + 1.15);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 4.4, 6), m.brass);
        post.position.set(postX, 2.2, lz);
        chunk.add(post);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.1), m.brass);
        arm.position.set(postX - side * 0.48, 4.25, lz);
        chunk.add(arm);

        const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), m.lanternGlow);
        lantern.position.set(postX - side * 0.95, 3.8, lz);
        chunk.add(lantern);
      }

      // Stylized desert palm in gaps
      const palm = this._createPalmTree();
      palm.position.set(side * (wallX - 0.6), 0, side === 1 ? L * 0.44 : -L * 0.44);
      chunk.add(palm);
    }

    // Overhead high festive arch every chunk (high enough to clear easily)
    const archH = 7.4;
    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, archH, 1.4), m.terracottaPlain);
      pillar.position.set(side * (W * 0.5 + 1.4), archH * 0.5, -L * 0.48);
      pillar.castShadow = true;
      chunk.add(pillar);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(W + 3.9, 1.2, 1.5), m.creamTrim);
    lintel.position.set(0, archH + 0.3, -L * 0.48);
    chunk.add(lintel);

    // Colorful triangular bunting string across high arch
    for (let i = -5; i <= 5; i++) {
      const flag = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.72, 3), i % 2 === 0 ? m.flagSaffron : m.flagMagenta);
      flag.rotation.z = Math.PI;
      flag.position.set(i * 1.12, archH - 0.58, -L * 0.48);
      chunk.add(flag);
    }
  }

  // ---- AGRA: White Marble Paths, Lush Gardens, Cypress Trees, Dome Balustrades ----
  _buildAgraProps(chunk, L, W) {
    const m = this.sharedMats;

    for (const side of [-1, 1]) {
      // Manicured emerald garden lawn
      const lawn = new THREE.Mesh(new THREE.BoxGeometry(12, 0.36, L), m.gardenGrass);
      lawn.position.set(side * (W * 0.5 + 7.2), -0.18, 0);
      lawn.receiveShadow = true;
      chunk.add(lawn);

      // Low carved white marble balustrade along path
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, L), m.marble);
      rail.position.set(side * (W * 0.5 + 1.1), 0.55, 0);
      rail.castShadow = true;
      chunk.add(rail);

      // Symmetrical marble pillars with lotus finials
      for (const pz of [-L * 0.36, 0, L * 0.36]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.9, 0.76), m.marble);
        pillar.position.set(side * (W * 0.5 + 1.1), 0.95, pz);
        pillar.castShadow = true;
        chunk.add(pillar);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), m.marbleShadow);
        cap.position.set(side * (W * 0.5 + 1.1), 2.1, pz);
        chunk.add(cap);
      }

      // Tall symmetrical Agra Cypress Trees
      for (const tz of [-L * 0.32, 0, L * 0.32]) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.5, 6), m.trunk);
        trunk.position.set(side * (W * 0.5 + 4.4), 0.75, tz);
        chunk.add(trunk);

        const foliage = new THREE.Mesh(new THREE.ConeGeometry(1.15, 5.4, 8), m.cypress);
        foliage.position.set(side * (W * 0.5 + 4.4), 4.0, tz);
        foliage.castShadow = true;
        chunk.add(foliage);
      }

      // Side white marble domed pavilion silhouette
      const pav = new THREE.Group();
      pav.position.set(side * (W * 0.5 + 10.5), 0, side === 1 ? -4 : 4);
      const pavBase = new THREE.Mesh(new THREE.BoxGeometry(5.5, 5.2, 7.2), m.marble);
      pavBase.position.y = 2.6;
      pav.add(pavBase);
      const pavDome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 14, 12), m.marble);
      pavDome.scale.set(1, 1.12, 1);
      pavDome.position.y = 6.2;
      pav.add(pavDome);
      chunk.add(pav);
    }
  }

  // ---- VARANASI: Stepped Stone Ghats, Reflective River, Floating Diyas, Temple Spires ----
  _buildVaranasiProps(chunk, L, W) {
    const m = this.sharedMats;

    for (const side of [-1, 1]) {
      // Stepped stone ghats descending down toward the sacred river on BOTH sides
      for (let s = 0; s < 4; s++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, L + 0.1), s % 2 === 0 ? m.ghatStone : m.ghatDark);
        step.position.set(side * (W * 0.5 + 1.5 + s * 1.4), -0.15 - s * 0.42, 0);
        step.receiveShadow = true;
        chunk.add(step);
      }

      // Dark shimmering river plane alongside the ghats
      const river = new THREE.Mesh(new THREE.PlaneGeometry(24, L + 0.2), m.riverWater);
      river.rotation.x = -Math.PI / 2;
      river.position.set(side * (W * 0.5 + 18.2), -1.65, 0);
      chunk.add(river);

      // Floating glowing Diyas bobbing gently on the Ganga river
      for (let i = 0; i < 4; i++) {
        const diya = new THREE.Group();
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.12, 8), m.terracottaPlain);
        diya.add(bowl);
        const flame = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), m.diyaFlame);
        flame.position.y = 0.2;
        diya.add(flame);
        diya.position.set(
          side * (W * 0.5 + 7.8 + Math.random() * 6.5),
          -1.56,
          (Math.random() - 0.5) * L * 0.9
        );
        diya.userData.phase = Math.random() * Math.PI * 2;
        chunk.add(diya);
        this.floatingDiyas.push(diya);
      }

      // Evening Brass Aarti Lamp Stands along the edge
      for (const az of [-L * 0.34, L * 0.34]) {
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.26, 2.2, 6), m.brass);
        stand.position.set(side * (W * 0.5 + 1.15), 1.1, az);
        chunk.add(stand);

        const glow = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), m.diyaFlame);
        glow.position.set(side * (W * 0.5 + 1.15), 2.38, az);
        chunk.add(glow);
      }

      // Distant warm temple Shikhara spire on alternating side
      if (side === (Math.random() > 0.5 ? 1 : -1)) {
        const spireGroup = new THREE.Group();
        spireGroup.position.set(side * (W * 0.5 + 14), -1.2, 0);
        const body = new THREE.Mesh(new THREE.BoxGeometry(5.5, 6.2, 5.5), m.ghatStone);
        body.position.y = 3.1;
        spireGroup.add(body);
        const tower = new THREE.Mesh(new THREE.ConeGeometry(3.4, 9.5, 4), m.terracottaPlain);
        tower.rotation.y = Math.PI / 4;
        tower.position.y = 10.6;
        spireGroup.add(tower);
        const top = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), m.brass);
        top.position.y = 15.6;
        spireGroup.add(top);
        chunk.add(spireGroup);
      }
    }
  }

  // ---- MUMBAI: Coastal Road, Queen's Necklace Streetlights, Arabian Sea & Traffic ----
  _buildMumbaiProps(chunk, L, W) {
    const m = this.sharedMats;

    // LEFT SIDE (-X): Arabian Sea + Promenade Wall + Queen's Necklace Curved Streetlights
    const promenade = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, L + 0.1), m.mumbaiWall);
    promenade.position.set(-(W * 0.5 + 2.0), 0.18, 0);
    promenade.receiveShadow = true;
    chunk.add(promenade);

    const seaWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.3, L + 0.1), m.mumbaiWall);
    seaWall.position.set(-(W * 0.5 + 3.1), 0.5, 0);
    chunk.add(seaWall);

    const sea = new THREE.Mesh(new THREE.PlaneGeometry(42, L + 0.2), m.seaWater);
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(-(W * 0.5 + 24.4), -0.9, 0);
    chunk.add(sea);

    // RIGHT SIDE (+X): Outer traffic lane + Art-Deco Marine Drive Skyline
    const outerLane = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.44, L + 0.1), m.outerAsphalt);
    outerLane.position.set(W * 0.5 + 2.9, -0.26, 0);
    chunk.add(outerLane);

    // Iconic Art-Deco / High-Rise Towers
    for (let i = 0; i < 2; i++) {
      const bh = 11 + Math.random() * 14;
      const bw = 6 + Math.random() * 3.5;
      const bld = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, L * 0.38), m.buildingDark);
      bld.position.set(W * 0.5 + 10.5 + Math.random() * 2, bh * 0.5 - 0.5, i === 0 ? -L * 0.25 : L * 0.25);
      chunk.add(bld);

      // Lit warm window bands
      for (let wy = 3; wy < bh - 1.5; wy += 2.6) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.65, L * 0.28), m.windowLit);
        strip.position.set(bld.position.x - bw * 0.5 - 0.05, wy, bld.position.z);
        chunk.add(strip);
      }
    }

    // Iconic "Queen's Necklace" Streetlights on BOTH sides
    for (const side of [-1, 1]) {
      for (const lz of [-L * 0.33, L * 0.33]) {
        const px = side === -1 ? -(W * 0.5 + 1.4) : (W * 0.5 + 5.2);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 6.2, 6), m.poleMetal);
        pole.position.set(px, 3.1, lz);
        chunk.add(pole);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.1), m.poleMetal);
        arm.position.set(px - side * 0.7, 6.1, lz);
        chunk.add(arm);

        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), m.lampGlow);
        bulb.position.set(px - side * 1.38, 5.95, lz);
        chunk.add(bulb);
      }
    }

    // Background coastal traffic car gliding along outer right lane
    const car = this._createTrafficCar();
    car.position.set(W * 0.5 + 3.0, 0.35, (Math.random() - 0.5) * L);
    car.userData.speed = 9 + Math.random() * 8;
    chunk.add(car);
    this.trafficCars.push(car);
  }

  _createPalmTree() {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 5.2, 7), this.sharedMats.trunk);
    trunk.position.y = 2.6;
    trunk.castShadow = true;
    g.add(trunk);

    for (let i = 0; i < 6; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.8, 5), this.sharedMats.palmLeaf);
      leaf.position.y = 5.1;
      leaf.rotation.z = 1.1;
      leaf.rotation.y = (i * Math.PI * 2) / 6;
      leaf.translateY(0.95);
      g.add(leaf);
    }
    return g;
  }

  _createTrafficCar() {
    const colors = [0xf4a261, 0xe76f51, 0xe9ecef, 0x38bdf8, 0xfbbf24];
    const car = new THREE.Group();
    const bodyColor = colors[Math.floor(Math.random() * colors.length)];
    const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.35, metalness: 0.45 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.68, 3.6), bodyMat);
    base.position.y = 0.35;
    car.add(base);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.58, 1.9), new THREE.MeshStandardMaterial({ color: 0x1b2430, roughness: 0.25 }));
    cabin.position.set(0, 0.92, -0.1);
    car.add(cabin);
    const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.08), new THREE.MeshBasicMaterial({ color: 0xff3b30 }));
    tailL.position.set(-0.55, 0.42, 1.82);
    car.add(tailL);
    const tailR = tailL.clone();
    tailR.position.x = 0.55;
    car.add(tailR);
    return car;
  }

  // ----------------------------------------------------------
  // Chunk Pool Lifecycle
  // ----------------------------------------------------------
  _buildInitialChunks() {
    this._clearChunks();
    const startZone = ZONE_ORDER[0];
    for (let i = 0; i < GAME_CONFIG.VISIBLE_CHUNKS; i++) {
      const z = 18 - i * GAME_CONFIG.CHUNK_LENGTH;
      const chunk = this._buildChunkForZone(startZone, z);
      this.chunks.push(chunk);
    }
  }

  _clearChunks() {
    for (const c of this.chunks) {
      this.scene.remove(c);
    }
    for (const lm of this.activeLandmarks) {
      this.scene.remove(lm.mesh);
    }
    this.chunks = [];
    this.activeLandmarks = [];
    this.passedLandmarkQueue = [];
    this.trafficCars = [];
    this.floatingDiyas = [];
  }

  // ----------------------------------------------------------
  // Iconic Pass-Through Famous Indian Monuments (Player Runs UNDER!)
  // ----------------------------------------------------------
  _buildLandmarkMesh(landmarkId) {
    const g = new THREE.Group();
    const m = this.sharedMats;
    const W = GAME_CONFIG.TRACK_WIDTH;
    const spanX = W * 0.5 + 2.4; // clears all 3 lanes & guardrails effortlessly

    if (landmarkId === 'india_gate') {
      // Soaring iconic India Gate triumphal arch
      for (const side of [-1, 1]) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(4.2, 13.5, 5.2), m.indiaSandstone);
        pier.position.set(side * (spanX + 0.2), 6.75, 0);
        pier.castShadow = true;
        pier.receiveShadow = true;
        g.add(pier);

        const base = new THREE.Mesh(new THREE.BoxGeometry(4.9, 2.2, 5.8), m.indiaSandstoneDark);
        base.position.set(side * (spanX + 0.2), 1.1, 0);
        g.add(base);

        // Warm uplight strip on inner arch wall
        const uplight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 9.2, 2.6), m.lanternGlow);
        uplight.position.set(side * (spanX - 1.92), 5.2, 0);
        g.add(uplight);
      }

      // Main spanning lintel & stepped cornice crown
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(spanX * 2 + 4.4, 3.8, 5.2), m.indiaSandstone);
      bridge.position.set(0, 11.4, 0);
      bridge.castShadow = true;
      g.add(bridge);

      const cornice = new THREE.Mesh(new THREE.BoxGeometry(spanX * 2 + 5.6, 1.0, 6.0), m.indiaSandstoneDark);
      cornice.position.set(0, 13.6, 0);
      g.add(cornice);

      const crown = new THREE.Mesh(new THREE.BoxGeometry(spanX * 2 + 2.8, 1.4, 4.4), m.indiaSandstone);
      crown.position.set(0, 14.8, 0);
      g.add(crown);

      // INDIA GATE carved plaque facing player (+Z)
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 2.4), m.indiaPlaque);
      plaque.position.set(0, 11.5, 2.66);
      g.add(plaque);

      // Inner arch decorative ring curve
      const archCurve = new THREE.Mesh(new THREE.TorusGeometry(spanX - 1.9, 0.72, 10, 22, Math.PI), m.indiaSandstoneDark);
      archCurve.position.set(0, 5.6, 0);
      g.add(archCurve);

      // Amar Jawan Jyoti eternal flame pedestal on left curb
      const pedestal = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 1.6), m.indiaSandstoneDark);
      pedestal.position.set(-spanX + 1.1, 0.55, 3.2);
      g.add(pedestal);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.95, 8), m.diyaFlame);
      flame.position.set(-spanX + 1.1, 1.6, 3.2);
      g.add(flame);
    } else if (landmarkId === 'hawa_mahal') {
      // Pink City Honeycomb Palace Arch
      for (const side of [-1, 1]) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(4.0, 12.2, 4.6), m.terracotta);
        pier.position.set(side * (spanX + 0.1), 6.1, 0);
        pier.castShadow = true;
        g.add(pier);
      }
      const facade = new THREE.Mesh(new THREE.BoxGeometry(spanX * 2 + 4.2, 4.2, 4.4), m.terracotta);
      facade.position.set(0, 10.6, 0);
      g.add(facade);
      // Row of pink scalloped domes along top
      for (let i = -3; i <= 3; i++) {
        const d = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), m.terracottaPlain);
        d.position.set(i * 2.1, 12.8, 0);
        g.add(d);
        const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.7, 6), m.brass);
        f.position.set(i * 2.1, 14.1, 0);
        g.add(f);
      }
      // Glowing festive marigold arch lights
      for (let i = -4; i <= 4; i++) {
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), m.lanternGlow);
        lamp.position.set(i * 1.45, 8.3, 2.35);
        g.add(lamp);
      }
    } else if (landmarkId === 'taj_darwaza') {
      // Red Sandstone & White Marble Mughal Darwaza
      for (const side of [-1, 1]) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(4.4, 12.8, 5.0), m.redSandstone);
        pier.position.set(side * (spanX + 0.2), 6.4, 0);
        g.add(pier);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.9, 5.2), m.marble);
        trim.position.set(side * (spanX + 0.2), 9.6, 0);
        g.add(trim);
      }
      const top = new THREE.Mesh(new THREE.BoxGeometry(spanX * 2 + 4.8, 3.8, 5.0), m.redSandstone);
      top.position.set(0, 11.2, 0);
      g.add(top);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(spanX * 2 + 5.2, 0.75, 5.2), m.marble);
      stripe.position.set(0, 9.5, 0);
      g.add(stripe);
      for (let i = -2; i <= 2; i++) {
        const chhatri = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 8), m.marble);
        chhatri.position.set(i * 2.8, 13.7, 0);
        g.add(chhatri);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 6), m.brass);
        tip.position.set(i * 2.8, 14.9, 0);
        g.add(tip);
      }
    } else if (landmarkId === 'kashi_gate') {
      // Golden Varanasi Temple Torana Arch
      for (const side of [-1, 1]) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(3.8, 11.4, 4.2), m.ghatStone);
        pier.position.set(side * (spanX + 0.1), 5.7, 0);
        g.add(pier);
        const spire = new THREE.Mesh(new THREE.ConeGeometry(1.8, 4.5, 4), m.brass);
        spire.rotation.y = Math.PI / 4;
        spire.position.set(side * (spanX + 0.1), 13.6, 0);
        g.add(spire);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(spanX * 2 + 4.2, 2.8, 4.2), m.terracottaPlain);
      beam.position.set(0, 10.6, 0);
      g.add(beam);
      const centerSpire = new THREE.Mesh(new THREE.ConeGeometry(2.4, 5.2, 4), m.brass);
      centerSpire.rotation.y = Math.PI / 4;
      centerSpire.position.set(0, 14.4, 0);
      g.add(centerSpire);
      // Glowing garland lights
      for (let i = -5; i <= 5; i++) {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), m.diyaFlame);
        bulb.position.set(i * 1.25, 9.0, 2.2);
        g.add(bulb);
      }
    } else {
      // Gateway of India (Mumbai)
      for (const side of [-1, 1]) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(4.4, 13.0, 5.2), m.gatewayStone);
        pier.position.set(side * (spanX + 0.2), 6.5, 0);
        g.add(pier);
        const turret = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.35, 16.0, 8), m.gatewayStone);
        turret.position.set(side * (spanX + 2.0), 8.0, 0);
        g.add(turret);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(1.25, 10, 8), m.brass);
        cap.position.set(side * (spanX + 2.0), 16.2, 0);
        g.add(cap);
      }
      const span = new THREE.Mesh(new THREE.BoxGeometry(spanX * 2 + 4.6, 4.0, 5.2), m.gatewayStone);
      span.position.set(0, 11.4, 0);
      g.add(span);
      const mainDome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), m.gatewayStone);
      mainDome.position.set(0, 13.4, 0);
      g.add(mainDome);
      const glowBand = new THREE.Mesh(new THREE.BoxGeometry(spanX * 2 + 2.0, 0.35, 5.4), m.lampGlow);
      glowBand.position.set(0, 9.4, 0);
      g.add(glowBand);
    }

    return g;
  }

  _spawnLandmark(landmarkData, zPos = -225) {
    const mesh = this._buildLandmarkMesh(landmarkData.id);
    mesh.position.set(0, 0, zPos);
    this.scene.add(mesh);
    this.activeLandmarks.push({
      data: landmarkData,
      mesh,
      passed: false,
    });
  }

  consumePassedLandmark() {
    if (this.passedLandmarkQueue.length === 0) return null;
    return this.passedLandmarkQueue.shift();
  }

  setTimeMode(mode) {
    this.timeMode = mode;
  }

  getTimeMode() {
    return this.timeMode;
  }

  getNightFactor() {
    return this.nightFactor;
  }

  setStartState(stateId) {
    const idx = INDIAN_STATES.findIndex((s) => s.id === stateId);
    this.startStateIdx = idx >= 0 ? idx : 0;
    this.currentStateIdx = this.startStateIdx;
    this.lastAnnouncedStateIdx = this.startStateIdx;
  }

  getCurrentState() {
    return INDIAN_STATES[this.currentStateIdx % INDIAN_STATES.length];
  }

  reset() {
    this.currentStateIdx = this.startStateIdx || 0;
    this.lastAnnouncedStateIdx = this.currentStateIdx;
    const startState = this.getCurrentState();
    const biomeIdx = Math.max(0, ZONE_ORDER.indexOf(startState.biome));
    this.currentZoneIdx = biomeIdx;
    this.lastAnnouncedZoneIdx = biomeIdx;
    this.pendingTransition = null;
    this.nextLandmarkDist = 95;
    this.landmarkCycleIdx = 1;
    this._gantryCounter = 0;
    this._applyExactZoneVisuals(ZONES[startState.biome] || ZONES.jaipur);
    this.tajGroup.position.y = -40;
    this._clearChunks();
    for (let i = 0; i < GAME_CONFIG.VISIBLE_CHUNKS; i++) {
      const z = 18 - i * GAME_CONFIG.CHUNK_LENGTH;
      this.chunks.push(this._buildChunkForZone(startState.biome, z));
    }
    // Spawn iconic India Gate straight ahead so you immediately run under it!
    this._spawnLandmark(LANDMARKS[0], -95);
  }

  getCurrentZone() {
    return ZONES[ZONE_ORDER[this.currentZoneIdx]];
  }

  getZoneIndex() {
    return this.currentZoneIdx;
  }

  consumeZoneTransitionEvent() {
    const evt = this.pendingTransition;
    this.pendingTransition = null;
    return evt;
  }

  _applyExactZoneVisuals(z) {
    this.skyUniforms.topColor.value.setHex(z.skyTop);
    this.skyUniforms.horizonColor.value.setHex(z.skyHorizon);
    this.skyUniforms.bottomColor.value.setHex(z.skyBottom);
    this.scene.fog.color.setHex(z.fogColor);
    this.scene.fog.near = z.fogNear;
    this.scene.fog.far = z.fogFar;
    this.sunLight.color.setHex(z.sunColor);
    this.sunLight.intensity = z.sunIntensity;
    this.hemiLight.color.setHex(z.hemiSky);
    this.hemiLight.groundColor.setHex(z.hemiGround);
    this.hemiLight.intensity = z.hemiIntensity;
    this.rimLight.color.setHex(z.rimColor);
    this.rimLight.intensity = z.rimIntensity;
    this.outerGroundMat.color.setHex(z.groundColor);
    this.ambientMat.color.setHex(z.particleColor);
  }

  // ----------------------------------------------------------
  // Frame Update — Smooth Zone Transitions & Streaming
  // ----------------------------------------------------------
  update(dt, forwardSpeed, distanceMeters, time) {
    // Determine active Indian State (all 28 states!) & biome blend
    const totalStates = INDIAN_STATES.length;
    const rawStateIdx = Math.floor(distanceMeters / GAME_CONFIG.ZONE_LENGTH);
    const stateIdx = (this.startStateIdx + rawStateIdx) % totalStates;
    const nextStateIdx = (stateIdx + 1) % totalStates;
    const currState = INDIAN_STATES[stateIdx];
    const nextState = INDIAN_STATES[nextStateIdx];
    const distInZone = distanceMeters % GAME_CONFIG.ZONE_LENGTH;

    if (stateIdx !== this.lastAnnouncedStateIdx && distanceMeters > 10) {
      this.lastAnnouncedStateIdx = stateIdx;
      const zBase = ZONES[currState.biome] || ZONES.jaipur;
      this.pendingTransition = {
        ...zBase,
        id: currState.id,
        name: currState.name,
        shortName: currState.name,
        subtitle: currState.locations.join(' • '),
        badgeColor: currState.accent,
        stateObj: currState,
      };
    }
    this.currentStateIdx = stateIdx;
    const zoneIdx = Math.max(0, ZONE_ORDER.indexOf(currState.biome));
    const nextZoneIdx = Math.max(0, ZONE_ORDER.indexOf(nextState.biome));
    this.currentZoneIdx = zoneIdx;

    // Look ahead zone used for seamless sky/fog transition in the last 55m
    const currZone = ZONES[currState.biome] || ZONES.jaipur;
    const nextZone = ZONES[nextState.biome] || ZONES.jaipur;

    const transStart = GAME_CONFIG.ZONE_LENGTH - GAME_CONFIG.ZONE_TRANSITION_LENGTH;
    const blend = distInZone > transStart
      ? THREE.MathUtils.clamp((distInZone - transStart) / GAME_CONFIG.ZONE_TRANSITION_LENGTH, 0, 1)
      : 0;
    const smoothT = blend * blend * (3 - 2 * blend); // smoothstep

    // Day / Night cycle computation (smooth real-time auto OR manual override)
    if (this.timeMode === 'auto') {
      this.dayTime = (this.dayTime + dt / GAME_CONFIG.DAY_NIGHT_CYCLE_SECONDS) % 1;
    } else if (this.timeMode === 'day') {
      this.dayTime = THREE.MathUtils.lerp(this.dayTime, 0.14, Math.min(1, dt * 3.5));
    } else if (this.timeMode === 'sunset') {
      this.dayTime = THREE.MathUtils.lerp(this.dayTime, 0.44, Math.min(1, dt * 3.5));
    } else if (this.timeMode === 'night') {
      this.dayTime = THREE.MathUtils.lerp(this.dayTime, 0.72, Math.min(1, dt * 3.5));
    }

    // Derive nightFactor (0 = bright day, 1 = deep starry night) & sunsetFactor
    const sunHeight = Math.sin(this.dayTime * Math.PI * 2);
    const targetNight = THREE.MathUtils.clamp((-sunHeight + 0.12) * 1.15, 0, 1);
    const sunsetFactor = Math.exp(-Math.pow(sunHeight, 2) * 10); // peaks cleanly at dusk & dawn
    this.nightFactor = THREE.MathUtils.lerp(this.nightFactor, targetNight, Math.min(1, dt * 3.0));

    // Smoothly interpolate all lighting, sky dome, fog & ambience toward blended target + Day/Night mood
    const lerpRate = Math.min(1, dt * 2.4);
    const lerpColorWithNight = (target, hexA, hexB, nightHex, sunsetHex = null, nightAmt = 0.78) => {
      this._cA.setHex(hexA).lerp(this._cB.setHex(hexB), smoothT);
      if (sunsetHex !== null) {
        this._cB.setHex(sunsetHex);
        this._cA.lerp(this._cB, sunsetFactor * 0.42);
      }
      this._cB.setHex(nightHex);
      this._cA.lerp(this._cB, this.nightFactor * nightAmt);
      target.lerp(this._cA, lerpRate);
    };

    lerpColorWithNight(this.skyUniforms.topColor.value, currZone.skyTop, nextZone.skyTop, 0x050819, 0x3a1c4d, 0.9);
    lerpColorWithNight(this.skyUniforms.horizonColor.value, currZone.skyHorizon, nextZone.skyHorizon, 0x102044, 0xf26b3a, 0.85);
    lerpColorWithNight(this.skyUniforms.bottomColor.value, currZone.skyBottom, nextZone.skyBottom, 0x070d1f, 0x702c2b, 0.88);
    lerpColorWithNight(this.scene.fog.color, currZone.fogColor, nextZone.fogColor, 0x0c1730, 0x9b4635, 0.82);
    lerpColorWithNight(this.sunLight.color, currZone.sunColor, nextZone.sunColor, 0x93c5fd, 0xffaa64, 0.65);
    lerpColorWithNight(this.hemiLight.color, currZone.hemiSky, nextZone.hemiSky, 0x264470, 0xd47e5c, 0.72);
    lerpColorWithNight(this.hemiLight.groundColor, currZone.hemiGround, nextZone.hemiGround, 0x0c1220, 0x3d2224, 0.72);
    lerpColorWithNight(this.rimLight.color, currZone.rimColor, nextZone.rimColor, 0xffbe55, 0xff7b36, 0.5);
    lerpColorWithNight(this.outerGroundMat.color, currZone.groundColor, nextZone.groundColor, 0x0b1526, null, 0.68);
    lerpColorWithNight(this.ambientMat.color, currZone.particleColor, nextZone.particleColor, 0xffe49e, null, 0.4);

    // Sun & Moon positions + Twinkling Stars
    this.sunOrb.position.set(Math.cos(this.dayTime * Math.PI * 2) * 58, Math.max(-18, sunHeight * 44 + 14), -12);
    this.sunOrb.material.opacity = THREE.MathUtils.clamp(1 - this.nightFactor * 1.1, 0, 0.92);
    this.moonOrb.position.set(-Math.cos(this.dayTime * Math.PI * 2) * 58, Math.max(-18, -sunHeight * 44 + 16), -14);
    this.moonOrb.material.opacity = THREE.MathUtils.clamp(this.nightFactor * 1.15 - 0.1, 0, 0.95);
    this.starsMat.opacity = THREE.MathUtils.clamp(this.nightFactor * 0.95 - 0.08 + Math.sin(time * 2.5) * 0.05, 0, 0.95);

    this.scene.fog.near = THREE.MathUtils.lerp(this.scene.fog.near, THREE.MathUtils.lerp(currZone.fogNear, nextZone.fogNear, smoothT), lerpRate);
    this.scene.fog.far = THREE.MathUtils.lerp(this.scene.fog.far, THREE.MathUtils.lerp(currZone.fogFar, nextZone.fogFar, smoothT), lerpRate);

    const sunTarget = THREE.MathUtils.lerp(currZone.sunIntensity, nextZone.sunIntensity, smoothT) * (1 - this.nightFactor * 0.52);
    const hemiTarget = THREE.MathUtils.lerp(currZone.hemiIntensity, nextZone.hemiIntensity, smoothT) * (1 - this.nightFactor * 0.35);
    const rimTarget = THREE.MathUtils.lerp(currZone.rimIntensity, nextZone.rimIntensity, smoothT) * (1 + this.nightFactor * 0.25);
    this.sunLight.intensity = THREE.MathUtils.lerp(this.sunLight.intensity, sunTarget, lerpRate);
    this.hemiLight.intensity = THREE.MathUtils.lerp(this.hemiLight.intensity, hemiTarget, lerpRate);
    this.rimLight.intensity = THREE.MathUtils.lerp(this.rimLight.intensity, rimTarget, lerpRate);

    // Spawn famous pass-through Indian monuments (first one is INDIA GATE at ~55m!)
    if (distanceMeters >= this.nextLandmarkDist && distanceMeters > 8) {
      const lm = LANDMARKS[this.landmarkCycleIdx % LANDMARKS.length];
      this.landmarkCycleIdx += 1;
      this._spawnLandmark(lm, -225);
      this.nextLandmarkDist = distanceMeters + GAME_CONFIG.LANDMARK_INTERVAL;
    }

    // Move & detect passing right UNDER famous landmarks
    for (let i = this.activeLandmarks.length - 1; i >= 0; i--) {
      const lm = this.activeLandmarks[i];
      const prevZ = lm.mesh.position.z;
      lm.mesh.position.z += forwardSpeed * dt;
      if (!lm.passed && prevZ < 0 && lm.mesh.position.z >= 0) {
        lm.passed = true;
        this.passedLandmarkQueue.push(lm.data);
      }
      if (lm.mesh.position.z > GAME_CONFIG.DESPAWN_Z + 12) {
        this.scene.remove(lm.mesh);
        this.activeLandmarks.splice(i, 1);
      }
    }

    // Raise Taj silhouette gracefully when approaching/in Agra
    const wantTaj = ZONE_ORDER[zoneIdx] === 'agra' || (ZONE_ORDER[nextZoneIdx] === 'agra' && smoothT > 0.25);
    const tajTargetY = wantTaj ? -1.5 : -42;
    this.tajGroup.position.y = THREE.MathUtils.lerp(this.tajGroup.position.y, tajTargetY, Math.min(1, dt * 1.4));

    // Stream track chunks forward toward +Z
    let minZ = Infinity;
    for (const chunk of this.chunks) {
      chunk.position.z += forwardSpeed * dt;
      if (chunk.position.z < minZ) minZ = chunk.position.z;
    }

    // Recycle chunks that passed behind the camera using exact lookahead distance
    // so new zone geometry rolls right under the player's feet at the zone boundary!
    for (let i = 0; i < this.chunks.length; i++) {
      const chunk = this.chunks[i];
      if (chunk.position.z > GAME_CONFIG.DESPAWN_Z) {
        // Purge recycled chunk's child references from ambient arrays
        chunk.traverse((obj) => {
          const dIdx = this.floatingDiyas.indexOf(obj);
          if (dIdx !== -1) this.floatingDiyas.splice(dIdx, 1);
          const cIdx = this.trafficCars.indexOf(obj);
          if (cIdx !== -1) this.trafficCars.splice(cIdx, 1);
        });
        this.scene.remove(chunk);
        const newZ = minZ - GAME_CONFIG.CHUNK_LENGTH;
        minZ = newZ;
        const futureDistance = distanceMeters + Math.max(0, -newZ) * GAME_CONFIG.METERS_PER_UNIT;
        const fStateIdx = (this.startStateIdx + Math.floor(futureDistance / GAME_CONFIG.ZONE_LENGTH)) % totalStates;
        const spawnZoneId = INDIAN_STATES[fStateIdx].biome;
        this.chunks[i] = this._buildChunkForZone(spawnZoneId, newZ);
      }
    }

    // Bobbing Varanasi diyas
    for (const d of this.floatingDiyas) {
      d.position.y = -1.56 + Math.sin(time * 2.4 + d.userData.phase) * 0.09;
    }

    // Passing Mumbai traffic cars
    for (const car of this.trafficCars) {
      car.position.z -= car.userData.speed * dt;
      if (car.position.z < -GAME_CONFIG.CHUNK_LENGTH * 0.5) {
        car.position.z = GAME_CONFIG.CHUNK_LENGTH * 0.5;
      }
    }

    // Ambient particles flow past player
    const attr = this.ambientPoints.geometry.attributes.position;
    for (let i = 0; i < attr.count; i++) {
      let z = attr.getZ(i) + forwardSpeed * 0.85 * dt;
      let y = attr.getY(i) + Math.sin(time * 1.4 + i) * dt * 0.35;
      if (z > 18) {
        z = -125 - Math.random() * 20;
        y = 0.8 + Math.random() * 11;
      }
      attr.setY(i, y);
      attr.setZ(i, z);
    }
    attr.needsUpdate = true;
  }
}
