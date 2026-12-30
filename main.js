// ============================================================
// main.js — Daily Run: Endless Journey (by Chandan Kushwaha)
// Orchestrator for 28 Indian States, 4 Temporary Vehicles,
// Combination Energy Ability, 3-Enemy Chase Squad, Shop & UI.
// ============================================================
import * as THREE from 'three';
import {
  GAME_CONFIG,
  CHARACTERS,
  COSTUMES,
  VEHICLES,
  VEHICLE_SKINS,
  INDIAN_STATES,
  LANDMARKS,
  ACHIEVEMENTS,
  POWERUP_CONFIG,
  SoundManager,
  loadStats,
  saveStats,
  updateRunStats,
} from './config.js?v=theme4';
import { PlayerController, PursuerController } from './player.js?v=theme4';
import { MapManager } from './maps.js?v=theme4';
import { ObstacleManager } from './obstacles.js?v=theme4';
import { PowerupManager } from './powerups.js?v=theme4';

const STATE = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAMEOVER: 'GAMEOVER',
};

class DailyRunApp {
  constructor() {
    this.save = loadStats();
    this.sound = new SoundManager(this.save.muted, this.save.musicMuted);

    this.state = STATE.MENU;
    this.score = 0;
    this.distance = 0;
    this.coins = 0;
    this.smashedCount = 0;
    this.baseSpeed = GAME_CONFIG.BASE_SPEED;
    this.currentSpeed = GAME_CONFIG.BASE_SPEED;

    // Ability timers
    this.bikeCooldown = 0;
    this.carCooldown = 0;
    this.comboEnergy = POWERUP_CONFIG.combination.energyMax; // Starts full so player can try Hero Power immediately!
    this.comboCooldown = 0;

    this.elapsed = 0;
    this.shakeIntensity = 0;
    this.exhaustTimer = 0;
    this.zoneBannerTimer = 0;
    this.lastFrameTime = performance.now();
    this.collectionTab = 'runners';
    this.pendingPayment = null;

    this._cacheDom();
    this._initThree();

    // Core Modular Systems
    this.maps = new MapManager(this.scene);
    this.maps.setStartState(this.save.selectedStateId);
    this.maps.setTimeMode(this.save.timeMode || 'auto');

    this.player = new PlayerController(this.scene, this.save.characterId, this.save.bikeId);
    this.player.setCostume(this.save.costumeId || 'default');
    if (this.save.personalPhotoDataUrl) {
      this.player.setPersonalPhoto(this.save.personalPhotoDataUrl);
    }

    this.pursuer = new PursuerController(this.scene);
    this.obstacles = new ObstacleManager(this.scene);
    this.powerups = new PowerupManager(this.scene);

    this._applyGraphicsQuality();
    this._refreshMenuStats();
    this._syncMuteIcon();
    this._syncTimeIcon();
    this._bindEvents();

    requestAnimationFrame((t) => this._loop(t));
  }

  _cacheDom() {
    this.canvas = document.getElementById('game-canvas');
    this.hud = document.getElementById('hud');
    this.menuScreen = document.getElementById('menu-screen');
    this.pauseScreen = document.getElementById('pause-screen');
    this.gameoverScreen = document.getElementById('gameover-screen');
    this.collectionScreen = document.getElementById('collection-screen');
    this.statesScreen = document.getElementById('states-screen');
    this.achScreen = document.getElementById('achievements-screen');
    this.settingsScreen = document.getElementById('settings-screen');
    this.paymentScreen = document.getElementById('payment-screen');
    this.creditsScreen = document.getElementById('credits-screen');
    this.speedLines = document.getElementById('speed-lines');
    this.screenFlash = document.getElementById('screen-flash');

    this.elZoneDot = document.getElementById('zone-dot');
    this.elHudStateSub = document.getElementById('hud-state-sub');
    this.elZoneName = document.getElementById('zone-name');
    this.elScore = document.getElementById('hud-score');
    this.elDist = document.getElementById('hud-distance');
    this.elCoins = document.getElementById('hud-coins');

    this.elPuBike = document.getElementById('pu-bike');
    this.elPuBikeIcon = document.getElementById('pu-bike-icon');
    this.elPuBikeTitle = document.getElementById('pu-bike-title');
    this.elPuBikeBar = document.getElementById('pu-bike-bar');
    this.elPuBikeTime = document.getElementById('pu-bike-time');
    this.elPuMagnet = document.getElementById('pu-magnet');
    this.elPuMagnetBar = document.getElementById('pu-magnet-bar');
    this.elPuMagnetTime = document.getElementById('pu-magnet-time');
    this.elPuShield = document.getElementById('pu-shield');

    this.elZoneBanner = document.getElementById('zone-banner');
    this.elZoneBannerTitle = document.getElementById('zone-banner-title');
    this.elZoneBannerSub = document.getElementById('zone-banner-sub');
    this.elToastLayer = document.getElementById('toast-layer');

    this.btnTime = document.getElementById('btn-time');
    this.btnMute = document.getElementById('btn-mute');
    this.btnPause = document.getElementById('btn-pause');
    this.btnPlay = document.getElementById('btn-play');
    this.btnResume = document.getElementById('btn-resume');
    this.btnRestartPause = document.getElementById('btn-restart-pause');
    this.btnMenuPause = document.getElementById('btn-menu-pause');
    this.btnRetry = document.getElementById('btn-retry');
    this.btnMenu = document.getElementById('btn-menu');

    this.btnBike = document.getElementById('btn-bike');
    this.elBikeBtnState = document.getElementById('bike-btn-state');
    this.elBikeBtnBar = document.getElementById('bike-btn-bar');

    this.btnCar = document.getElementById('btn-car');
    this.elCarBtnState = document.getElementById('car-btn-state');
    this.elCarBtnBar = document.getElementById('car-btn-bar');

    this.btnCombo = document.getElementById('btn-combo');
    this.elComboBtnIcon = document.getElementById('combo-btn-icon');
    this.elComboBtnLabel = document.getElementById('combo-btn-label');
    this.elComboBtnState = document.getElementById('combo-btn-state');
    this.elComboBtnBar = document.getElementById('combo-btn-bar');

    this.elColCoins = document.getElementById('col-coins');
    this.elColGrid = document.getElementById('collection-grid');
    this.elStatesGrid = document.getElementById('states-grid');
    this.elAchGrid = document.getElementById('ach-grid');
    this.photoInput = document.getElementById('personal-photo-input');
  }

  _initThree() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      62,
      window.innerWidth / window.innerHeight,
      0.2,
      360
    );
    this.camera.position.set(0, 5.6, 11.2);
    this.camera.lookAt(0, 1.7, -12);
  }

  _applyGraphicsQuality() {
    const high = this.save.graphicsQuality !== 'low';
    this.renderer.setPixelRatio(high ? Math.min(window.devicePixelRatio || 1, 2) : 1);
    this.renderer.shadowMap.enabled = high;
  }

  // ----------------------------------------------------------
  // Menu Stats, Icons & Settings Helpers
  // ----------------------------------------------------------
  _refreshMenuStats() {
    this.save = loadStats();
    document.getElementById('menu-best-score').textContent = this.save.bestScore.toLocaleString();
    document.getElementById('menu-best-dist').textContent = `${this.save.bestDistance}m`;
    document.getElementById('menu-total-coins').textContent = `₹${this.save.totalCoins.toLocaleString()}`;
    const st = INDIAN_STATES.find((s) => s.id === this.save.selectedStateId) || INDIAN_STATES[0];
    document.getElementById('menu-state-label').textContent = `📍 ${st.name} — ${this.save.selectedLocation || st.locations[0]}`;
  }

  _syncMuteIcon() {
    this.btnMute.textContent = this.sound.muted ? '🔇' : '🔊';
  }

  _syncTimeIcon() {
    const mode = this.save.timeMode || 'auto';
    const map = {
      auto: { icon: '🌗', title: 'Time: Auto Cycle (T)' },
      day: { icon: '☀️', title: 'Time: Day (T)' },
      sunset: { icon: '🌇', title: 'Time: Sunset (T)' },
      night: { icon: '🌙', title: 'Time: Night (T)' },
    };
    const info = map[mode] || map.auto;
    this.btnTime.textContent = info.icon;
    this.btnTime.title = info.title;
  }

  _syncSettingsLabels() {
    document.getElementById('set-sfx-val').textContent = this.save.muted ? 'OFF' : 'ON';
    document.getElementById('set-music-val').textContent = this.save.musicMuted ? 'OFF' : 'ON';
    document.getElementById('set-time-val').textContent = (this.save.timeMode || 'auto').toUpperCase();
    document.getElementById('set-gfx-val').textContent = (this.save.graphicsQuality || 'high').toUpperCase();
  }

  cycleTimeMode() {
    this.sound.unlock();
    this.sound.click();
    const order = ['auto', 'day', 'sunset', 'night'];
    const curr = order.indexOf(this.save.timeMode || 'auto');
    const next = order[(curr + 1) % order.length];
    this.save.timeMode = next;
    saveStats(this.save);
    this.maps.setTimeMode(next);
    this._syncTimeIcon();
    this._syncSettingsLabels();
    const labels = { auto: 'AUTO DAY/NIGHT', day: 'DAY MODE', sunset: 'GOLDEN SUNSET', night: 'STARRY NIGHT' };
    this._showToast(labels[next], '#ffe066');
  }

  // ----------------------------------------------------------
  // Achievements Check
  // ----------------------------------------------------------
  _checkAchievements() {
    const unlock = (id) => {
      if (this.save.achievements.includes(id)) return;
      this.save.achievements.push(id);
      saveStats(this.save);
      const a = ACHIEVEMENTS.find((x) => x.id === id);
      if (a) this._showToast(`🏆 ${a.name.toUpperCase()}!`, '#fde047');
    };
    if (this.distance >= 100) unlock('first_100m');
    if (this.save.totalCoins + this.coins >= 50) unlock('coin_50');
    if (this.save.comboCount >= 3) unlock('combo_3');
    if (this.save.riddenVehicles.length >= 4) unlock('all_vehicles');
    if (this.save.visitedStates.length >= 5) unlock('states_5');
    if (this.save.discoveredLandmarks.length >= 3) unlock('landmarks_3');
  }

  // ----------------------------------------------------------
  // Shop / Collection (Characters, Costumes, Vehicle Skins, Landmarks)
  // ----------------------------------------------------------
  openCollection(tab = 'runners') {
    this.sound.unlock();
    this.sound.click();
    this.save = loadStats();
    this.collectionTab = tab;
    this.collectionScreen.classList.remove('hidden');
    this._renderCollection();
  }

  closeCollection() {
    this.sound.click();
    this.collectionScreen.classList.add('hidden');
    this._refreshMenuStats();
  }

  _openDemoPayment(title, desc, onConfirm) {
    this.pendingPayment = onConfirm;
    document.getElementById('pay-title').textContent = title;
    document.getElementById('pay-desc').textContent = desc;
    this.paymentScreen.classList.remove('hidden');
  }

  _renderCollection() {
    this.elColCoins.textContent = this.save.totalCoins.toLocaleString();
    document.querySelectorAll('.col-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === this.collectionTab);
    });
    this.elColGrid.innerHTML = '';

    if (this.collectionTab === 'runners') {
      CHARACTERS.forEach((char) => {
        const unlocked = this.save.unlockedCharacters.includes(char.id);
        const equipped = this.save.characterId === char.id;
        const isInr = char.currency === 'inr';
        const card = document.createElement('div');
        card.className = `col-item ${equipped ? 'equipped' : ''} ${!unlocked ? 'locked' : ''}`;
        const photoThumb = char.isPersonal && this.save.personalPhotoDataUrl
          ? `<img src="${this.save.personalPhotoDataUrl}" alt="Avatar" style="width:100%;height:100%;border-radius:8px;object-fit:cover;" />`
          : unlocked ? '🏃' : isInr ? '⭐' : '🔒';
        card.innerHTML = `
          <div class="col-item-head">
            <div class="col-swatch" style="background:${char.swatch}">${photoThumb}</div>
            <div>
              <div class="col-item-title">${char.name}</div>
              <div class="col-item-sub">${char.role || 'Runner'}</div>
            </div>
          </div>
          ${char.isPersonal && unlocked ? '<button type="button" class="col-action-btn upload-photo-btn">📷 UPLOAD PHOTO</button>' : ''}
          <button type="button" class="col-action-btn main-act ${equipped ? 'equipped' : !unlocked ? 'buy' : ''}">
            ${equipped ? 'EQUIPPED' : unlocked ? 'EQUIP' : isInr ? `UNLOCK ₹${char.cost} (PREMIUM)` : `UNLOCK ₹${char.cost}`}
          </button>
        `;
        const upBtn = card.querySelector('.upload-photo-btn');
        if (upBtn) {
          upBtn.addEventListener('click', () => this.photoInput.click());
        }
        const btn = card.querySelector('.main-act');
        if (equipped) {
          btn.disabled = true;
        } else if (unlocked) {
          btn.addEventListener('click', () => {
            this.sound.click();
            this.save.characterId = char.id;
            saveStats(this.save);
            this.player.setCharacter(char.id);
            this._renderCollection();
          });
        } else if (isInr) {
          btn.addEventListener('click', () => {
            this._openDemoPayment(
              `${char.name} — ₹${char.cost}`,
              'Personal 3D Hero slot with local photo upload medallion. (Sandbox unlock preview — connect official merchant payment backend for live ₹19 checkout.)',
              () => {
                if (!this.save.unlockedCharacters.includes(char.id)) {
                  this.save.unlockedCharacters.push(char.id);
                }
                this.save.characterId = char.id;
                saveStats(this.save);
                this.player.setCharacter(char.id);
                this.sound.powerup('shield');
                this._renderCollection();
              }
            );
          });
        } else {
          btn.disabled = this.save.totalCoins < char.cost;
          btn.addEventListener('click', () => {
            if (this.save.totalCoins < char.cost) return;
            this.save.totalCoins -= char.cost;
            this.save.unlockedCharacters.push(char.id);
            this.save.characterId = char.id;
            saveStats(this.save);
            this.player.setCharacter(char.id);
            this.sound.powerup('shield');
            this._renderCollection();
          });
        }
        this.elColGrid.appendChild(card);
      });
    } else if (this.collectionTab === 'costumes') {
      COSTUMES.forEach((cos) => {
        const unlocked = this.save.unlockedCostumes.includes(cos.id);
        const equipped = this.save.costumeId === cos.id;
        const card = document.createElement('div');
        card.className = `col-item ${equipped ? 'equipped' : ''} ${!unlocked ? 'locked' : ''}`;
        card.innerHTML = `
          <div class="col-item-head">
            <div class="col-swatch" style="background:${cos.swatch}">${unlocked ? '👕' : '🔒'}</div>
            <div>
              <div class="col-item-title">${cos.name}</div>
              <div class="col-item-sub">Outfit Style</div>
            </div>
          </div>
          <button type="button" class="col-action-btn ${equipped ? 'equipped' : !unlocked ? 'buy' : ''}">
            ${equipped ? 'EQUIPPED' : unlocked ? 'EQUIP' : `UNLOCK ₹${cos.cost}`}
          </button>
        `;
        const btn = card.querySelector('button');
        if (equipped) btn.disabled = true;
        else if (unlocked) {
          btn.addEventListener('click', () => {
            this.sound.click();
            this.save.costumeId = cos.id;
            saveStats(this.save);
            this.player.setCostume(cos.id);
            this._renderCollection();
          });
        } else {
          btn.disabled = this.save.totalCoins < cos.cost;
          btn.addEventListener('click', () => {
            if (this.save.totalCoins < cos.cost) return;
            this.save.totalCoins -= cos.cost;
            this.save.unlockedCostumes.push(cos.id);
            this.save.costumeId = cos.id;
            saveStats(this.save);
            this.player.setCostume(cos.id);
            this.sound.powerup('coinMagnet');
            this._renderCollection();
          });
        }
        this.elColGrid.appendChild(card);
      });
    } else if (this.collectionTab === 'bikes') {
      VEHICLE_SKINS.forEach((skin) => {
        const unlocked = this.save.unlockedBikes.includes(skin.id);
        const equipped = this.save.bikeId === skin.id;
        const isInr = skin.currency === 'inr';
        const card = document.createElement('div');
        card.className = `col-item ${equipped ? 'equipped' : ''} ${!unlocked ? 'locked' : ''}`;
        card.innerHTML = `
          <div class="col-item-head">
            <div class="col-swatch" style="background:${skin.swatch}">${unlocked ? '🏍' : isInr ? '👑' : '🔒'}</div>
            <div>
              <div class="col-item-title">${skin.name}</div>
              <div class="col-item-sub">Bike • Scooty • Car</div>
            </div>
          </div>
          <button type="button" class="col-action-btn ${equipped ? 'equipped' : !unlocked ? 'buy' : ''}">
            ${equipped ? 'EQUIPPED' : unlocked ? 'EQUIP' : isInr ? `UNLOCK ₹${skin.cost} (PACK)` : `UNLOCK ₹${skin.cost}`}
          </button>
        `;
        const btn = card.querySelector('button');
        if (equipped) btn.disabled = true;
        else if (unlocked) {
          btn.addEventListener('click', () => {
            this.sound.click();
            this.save.bikeId = skin.id;
            saveStats(this.save);
            this.player.setBike(skin.id);
            this._renderCollection();
          });
        } else if (isInr) {
          btn.addEventListener('click', () => {
            this._openDemoPayment(
              `${skin.name} — ₹${skin.cost}`,
              'Premium gold skin pack for Motorcycle, Scooty & Car. (Sandbox unlock preview — connect official merchant payment backend for live ₹9 checkout.)',
              () => {
                if (!this.save.unlockedBikes.includes(skin.id)) {
                  this.save.unlockedBikes.push(skin.id);
                }
                this.save.bikeId = skin.id;
                saveStats(this.save);
                this.player.setBike(skin.id);
                this.sound.powerup('bulletBike');
                this._renderCollection();
              }
            );
          });
        } else {
          btn.disabled = this.save.totalCoins < skin.cost;
          btn.addEventListener('click', () => {
            if (this.save.totalCoins < skin.cost) return;
            this.save.totalCoins -= skin.cost;
            this.save.unlockedBikes.push(skin.id);
            this.save.bikeId = skin.id;
            saveStats(this.save);
            this.player.setBike(skin.id);
            this.sound.powerup('bulletBike');
            this._renderCollection();
          });
        }
        this.elColGrid.appendChild(card);
      });
    } else {
      LANDMARKS.forEach((lm) => {
        const found = this.save.discoveredLandmarks.includes(lm.id);
        const card = document.createElement('div');
        card.className = `col-item ${found ? 'equipped' : 'locked'}`;
        card.innerHTML = `
          <div class="col-item-head">
            <div class="col-swatch" style="background:${found ? lm.accent : '#2a2433'}">${found ? lm.icon : '❓'}</div>
            <div>
              <div class="col-item-title">${lm.name}</div>
              <div class="col-item-sub">${lm.city}</div>
            </div>
          </div>
          <div class="col-item-desc">${lm.description}</div>
          <span class="col-badge ${found ? 'found' : 'missing'}">${found ? '★ DISCOVERED' : 'RUN UNDER TO UNLOCK'}</span>
        `;
        this.elColGrid.appendChild(card);
      });
    }
  }

  // ----------------------------------------------------------
  // All 28 Indian States & Famous Locations Picker
  // ----------------------------------------------------------
  openStatesScreen() {
    this.sound.unlock();
    this.sound.click();
    this.elStatesGrid.innerHTML = '';
    INDIAN_STATES.forEach((st) => {
      const isSelected = this.save.selectedStateId === st.id;
      const visited = this.save.visitedStates.includes(st.id);
      const card = document.createElement('div');
      card.className = `state-card ${isSelected ? 'selected' : ''}`;
      card.innerHTML = `
        <div class="state-card-title">
          <span>${st.name}</span>
          <span style="font-size:0.7rem;color:${visited ? '#34d399' : '#94a3b8'}">${visited ? '✓' : '•'}</span>
        </div>
        <div class="state-loc-chips">
          ${st.locations.map((loc) => `<button type="button" class="loc-chip ${isSelected && this.save.selectedLocation === loc ? 'active' : ''}" data-loc="${loc}">${loc}</button>`).join('')}
        </div>
      `;
      card.addEventListener('click', (e) => {
        const locBtn = e.target.closest('.loc-chip');
        const chosenLoc = locBtn ? locBtn.dataset.loc : st.locations[0];
        this.sound.click();
        this.save.selectedStateId = st.id;
        this.save.selectedLocation = chosenLoc;
        if (!this.save.visitedStates.includes(st.id)) {
          this.save.visitedStates.push(st.id);
        }
        saveStats(this.save);
        this.maps.setStartState(st.id);
        this.maps.reset();
        this.statesScreen.classList.add('hidden');
        this._refreshMenuStats();
      });
      this.elStatesGrid.appendChild(card);
    });
    this.statesScreen.classList.remove('hidden');
  }

  openAchievementsScreen() {
    this.sound.unlock();
    this.sound.click();
    this.save = loadStats();
    this.elAchGrid.innerHTML = '';
    ACHIEVEMENTS.forEach((ach) => {
      const unlocked = this.save.achievements.includes(ach.id);
      const card = document.createElement('div');
      card.className = `col-item ${unlocked ? 'equipped' : 'locked'}`;
      card.innerHTML = `
        <div class="col-item-head">
          <div class="col-swatch" style="background:${unlocked ? '#f5b942' : '#2a2433'}">${unlocked ? ach.icon : '🔒'}</div>
          <div>
            <div class="col-item-title">${ach.name}</div>
            <div class="col-item-sub">${unlocked ? 'UNLOCKED' : 'LOCKED'}</div>
          </div>
        </div>
        <div class="col-item-desc">${ach.desc}</div>
      `;
      this.elAchGrid.appendChild(card);
    });
    this.achScreen.classList.remove('hidden');
  }

  // ----------------------------------------------------------
  // Controls & Event Binding
  // ----------------------------------------------------------
  _bindEvents() {
    window.addEventListener('resize', () => this._onResize());

    this.btnPlay.addEventListener('click', () => this.startGame());
    this.btnRetry.addEventListener('click', () => this.startGame());
    this.btnRestartPause.addEventListener('click', () => this.startGame());
    this.btnResume.addEventListener('click', () => this.togglePause(false));
    this.btnPause.addEventListener('click', () => this.togglePause());
    this.btnMenu.addEventListener('click', () => this.returnToMenu());
    this.btnMenuPause.addEventListener('click', () => this.returnToMenu());

    // Menu navigation
    document.getElementById('btn-selected-state').addEventListener('click', () => this.openStatesScreen());
    document.getElementById('btn-nav-chars').addEventListener('click', () => this.openCollection('runners'));
    document.getElementById('btn-nav-states').addEventListener('click', () => this.openStatesScreen());
    document.getElementById('btn-nav-shop').addEventListener('click', () => this.openCollection('bikes'));
    document.getElementById('btn-nav-ach').addEventListener('click', () => this.openAchievementsScreen());
    document.getElementById('btn-nav-settings').addEventListener('click', () => {
      this._syncSettingsLabels();
      this.settingsScreen.classList.remove('hidden');
    });
    document.getElementById('btn-nav-exit').addEventListener('click', () => this.creditsScreen.classList.remove('hidden'));

    document.getElementById('btn-close-collection').addEventListener('click', () => this.closeCollection());
    document.getElementById('btn-close-states').addEventListener('click', () => this.statesScreen.classList.add('hidden'));
    document.getElementById('btn-close-ach').addEventListener('click', () => this.achScreen.classList.add('hidden'));
    document.getElementById('btn-close-settings').addEventListener('click', () => this.settingsScreen.classList.add('hidden'));
    document.getElementById('btn-close-credits').addEventListener('click', () => this.creditsScreen.classList.add('hidden'));

    // Collection tabs
    document.querySelectorAll('.col-tab').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        this.sound.click();
        this.collectionTab = tabBtn.dataset.tab;
        this._renderCollection();
      });
    });

    // Personal Photo Uploader
    this.photoInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        this.save.personalPhotoDataUrl = dataUrl;
        saveStats(this.save);
        this.player.setPersonalPhoto(dataUrl);
        this._renderCollection();
        this._showToast('📷 PERSONAL PHOTO UPDATED!', '#fde047');
      };
      reader.readAsDataURL(file);
    });

    // Sandbox Demo Payment Modal buttons
    document.getElementById('btn-confirm-demo-pay').addEventListener('click', () => {
      const fn = this.pendingPayment;
      this.pendingPayment = null;
      this.paymentScreen.classList.add('hidden');
      if (fn) fn();
    });
    document.getElementById('btn-cancel-pay').addEventListener('click', () => {
      this.pendingPayment = null;
      this.paymentScreen.classList.add('hidden');
    });

    // Settings toggles
    document.getElementById('set-sfx').addEventListener('click', () => {
      this.save.muted = this.sound.toggleMute();
      saveStats(this.save);
      this._syncMuteIcon();
      this._syncSettingsLabels();
    });
    document.getElementById('set-music').addEventListener('click', () => {
      this.save.musicMuted = !this.save.musicMuted;
      this.sound.setMusicMuted(this.save.musicMuted);
      saveStats(this.save);
      this._syncSettingsLabels();
    });
    document.getElementById('set-time').addEventListener('click', () => this.cycleTimeMode());
    document.getElementById('set-gfx').addEventListener('click', () => {
      this.save.graphicsQuality = this.save.graphicsQuality === 'high' ? 'low' : 'high';
      saveStats(this.save);
      this._applyGraphicsQuality();
      this._syncSettingsLabels();
    });
    document.getElementById('set-reset').addEventListener('click', () => {
      localStorage.removeItem('bharat_dash_save_v1');
      this.save = loadStats();
      this.player.setCharacter(this.save.characterId);
      this.player.setCostume('default');
      this.player.setBike(this.save.bikeId);
      this._refreshMenuStats();
      this._syncSettingsLabels();
      this._showToast('Progress Reset', '#f87171');
    });

    this.btnTime.addEventListener('click', (e) => {
      e.stopPropagation();
      this.cycleTimeMode();
    });
    this.btnMute.addEventListener('click', () => {
      this.sound.unlock();
      this.save.muted = this.sound.toggleMute();
      saveStats(this.save);
      this._syncMuteIcon();
    });

    // Mobile buttons
    const bindTouchBtn = (id, action) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this._handleAction(action);
      });
    };
    bindTouchBtn('tc-left', 'left');
    bindTouchBtn('tc-right', 'right');
    bindTouchBtn('tc-jump', 'jump');
    bindTouchBtn('tc-slide', 'slide');

    // Ability buttons (click + touch)
    this.btnBike.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.activateBike(false);
    });
    this.btnBike.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); });

    this.btnCombo.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.activateCombination();
    });
    this.btnCombo.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); });

    this.btnCar.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.activateCar(false);
    });
    this.btnCar.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); });

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (this.state === STATE.MENU || this.state === STATE.GAMEOVER) {
        if (e.code === 'Space' || e.code === 'Enter') {
          if (
            this.collectionScreen.classList.contains('hidden') &&
            this.statesScreen.classList.contains('hidden') &&
            this.achScreen.classList.contains('hidden') &&
            this.settingsScreen.classList.contains('hidden') &&
            this.paymentScreen.classList.contains('hidden') &&
            this.creditsScreen.classList.contains('hidden')
          ) {
            this.startGame();
          }
        }
        return;
      }
      if (e.code === 'KeyM') {
        this.save.muted = this.sound.toggleMute();
        saveStats(this.save);
        this._syncMuteIcon();
        return;
      }
      if (e.code === 'KeyT') {
        this.cycleTimeMode();
        return;
      }
      if (e.code === 'KeyP' || e.code === 'Escape') {
        this.togglePause();
        return;
      }
      if (this.state !== STATE.PLAYING) return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this._handleAction('left');
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') this._handleAction('right');
      else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') this._handleAction('jump');
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') this._handleAction('slide');
      else if (e.code === 'KeyB') this.activateBike(false);
      else if (e.code === 'KeyC') this.activateCar(false);
      else if (e.code === 'KeyE') this.activateCombination();
    });

    // Touch Swipes
    let touchStartX = 0;
    let touchStartY = 0;
    let swipeHandled = false;
    this.canvas.addEventListener('touchstart', (e) => {
      if (this.state !== STATE.PLAYING) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      swipeHandled = false;
    }, { passive: true });
    this.canvas.addEventListener('touchmove', (e) => {
      if (this.state !== STATE.PLAYING || swipeHandled) return;
      const dx = e.touches[0].clientX - touchStartX;
      const dy = e.touches[0].clientY - touchStartY;
      if (Math.abs(dx) < 28 && Math.abs(dy) < 28) return;
      swipeHandled = true;
      if (Math.abs(dx) > Math.abs(dy)) this._handleAction(dx > 0 ? 'right' : 'left');
      else this._handleAction(dy < 0 ? 'jump' : 'slide');
    }, { passive: true });
  }

  _handleAction(action) {
    if (this.state !== STATE.PLAYING) return;
    this.sound.unlock();
    if (action === 'left' && this.player.moveLeft()) this.sound.laneSwitch();
    else if (action === 'right' && this.player.moveRight()) this.sound.laneSwitch();
    else if (action === 'jump' && this.player.jump()) {
      this.sound.jump();
      this.powerups.spawnBurst(this.player.getPosition(), 0xf5e1c0, 6, 4, 8);
    } else if (action === 'slide' && this.player.slide()) this.sound.slide();
  }

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.fov = w < h ? 72 : 62;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  // ----------------------------------------------------------
  // Hero Unique Special Power / Combination [E]
  // Khushi: Sprint Dash | Pari: Crowd Attack | Purv: Shield | Ved: Magnet
  // ----------------------------------------------------------
  activateCombination() {
    if (this.state !== STATE.PLAYING) return false;
    if (this.comboCooldown > 0 || this.comboEnergy < POWERUP_CONFIG.combination.energyMax) {
      return false;
    }
    this.sound.unlock();
    const hero = this.player.characterConfig;
    const powerType = hero.powerType || 'attack';

    this.comboEnergy = 0;
    this.comboCooldown = POWERUP_CONFIG.combination.cooldown;

    if (powerType === 'sprint') {
      // Khushi: High-speed running dash leaving enemies behind!
      this.sound.powerup('bulletBike');
      this.player.activateSprint(6.5);
      this.pursuer.pushBack(7.5);
      this.powerups.spawnBurst(this.player.getPosition(), 0xf472b6, 20, 12, 8);
      this.shakeIntensity = 0.4;
      this._flashScreen('rgba(244, 114, 182, 0.28)');
      this._showToast(`💨 ${hero.name.toUpperCase()} SPRINT DASH!`, '#f9a8d4');
    } else if (powerType === 'shield') {
      // Purv: Invincible Royal Shield!
      this.sound.powerup('shield');
      this.player.activateShield();
      this.pursuer.pushBack(6.0);
      this.obstacles.clearNearby(this.player.getPosition().z, 18);
      this.powerups.spawnBurst(this.player.getPosition(), 0x38bdf8, 22, 12, 10);
      this._flashScreen('rgba(56, 189, 248, 0.3)');
      this._showToast(`🛡 ${hero.name.toUpperCase()} ROYAL SHIELD!`, '#7dd3fc');
    } else if (powerType === 'magnet') {
      // Ved: Coin Magnet Storm from all 3 lanes!
      this.sound.powerup('coinMagnet');
      this.player.activateMagnet(10.0);
      this.pursuer.pushBack(6.0);
      this.powerups.spawnBurst(this.player.getPosition(), 0x10b981, 20, 12, 8);
      this._flashScreen('rgba(16, 185, 129, 0.26)');
      this._showToast(`🧲 ${hero.name.toUpperCase()} MAGNET STORM!`, '#6ee7b7');
    } else {
      // Pari / My Avatar: Energy Attack blasting chasing crowd far behind!
      this.sound.combinationBlast();
      this.score += 90;
      this.elScore.textContent = Math.floor(this.score).toLocaleString();
      this.player.triggerCombinationWave();
      this.pursuer.pushBack(9.5);
      this.obstacles.clearNearby(this.player.getPosition().z, 20);
      this.powerups.spawnBurst(this.player.getPosition(), 0x38bdf8, 24, 14, 10);
      this.powerups.spawnBurst(this.player.getPosition(), 0xffd166, 20, 12, 8);
      this.shakeIntensity = 0.72;
      this._flashScreen('rgba(168, 85, 247, 0.34)');
      this._showToast(`⚡ ${hero.name.toUpperCase()} ATTACK! +90`, '#e9d5ff');
    }

    this.save.comboCount = (this.save.comboCount || 0) + 1;
    saveStats(this.save);
    this._checkAchievements();
    this._updateHud();
    return true;
  }

  activateCar(fromPickup = false) {
    if (!fromPickup && (this.player.isRidingBike() || this.carCooldown > 0)) return false;
    return this.activateVehicle('car', fromPickup);
  }

  // ----------------------------------------------------------
  // Temporary Vehicles (Motorcycle, Scooty, Car, Bullock Cart)
  // ----------------------------------------------------------
  activateVehicle(type = 'motorcycle', fromPickup = false) {
    if (this.state !== STATE.PLAYING) return false;
    if (!fromPickup && type === 'motorcycle' && (this.player.isRidingBike() || this.bikeCooldown > 0)) {
      return false;
    }

    this.sound.unlock();
    const vCfg = VEHICLES.find((v) => v.id === type) || VEHICLES[0];
    this.player.activateVehicle(vCfg.id, vCfg.duration);
    this.pursuer.pushBack(vCfg.duration);
    if (vCfg.id === 'motorcycle') this.bikeCooldown = 0;
    if (vCfg.id === 'car') this.carCooldown = 0;

    if (!this.save.riddenVehicles.includes(vCfg.id)) {
      this.save.riddenVehicles.push(vCfg.id);
      saveStats(this.save);
      this._checkAchievements();
    }

    this.sound.powerup('bulletBike');
    this._flashScreen('rgba(255, 145, 0, 0.28)');
    this._showToast(`${vCfg.icon} ${vCfg.name.toUpperCase()} ${vCfg.speedMultiplier}x!`, '#ff9f1c');
    this.shakeIntensity = 0.35;
    this._updateHud();
    return true;
  }

  activateBike(fromPickup = false) {
    return this.activateVehicle('motorcycle', fromPickup);
  }

  // ----------------------------------------------------------
  // Game State Transitions
  // ----------------------------------------------------------
  startGame() {
    this.sound.unlock();
    this.sound.click();
    this.sound.stopBikeEngine();

    this.state = STATE.PLAYING;
    this.score = 0;
    this.distance = 0;
    this.coins = 0;
    this.smashedCount = 0;
    this.bikeCooldown = 0;
    this.carCooldown = 0;
    this.comboEnergy = POWERUP_CONFIG.combination.energyMax;
    this.comboCooldown = 0;
    this.baseSpeed = GAME_CONFIG.BASE_SPEED;
    this.currentSpeed = GAME_CONFIG.BASE_SPEED;
    this.shakeIntensity = 0;

    this.maps.setStartState(this.save.selectedStateId);
    this.player.reset();
    this.player.charGroup.rotation.y = 0; // face forward down highway during run!
    this.pursuer.group.visible = true;
    this.pursuer.shadowMesh.visible = true;
    this.pursuer.reset();
    this.maps.reset();
    this.obstacles.reset();
    this.powerups.reset();

    this.menuScreen.classList.add('hidden');
    this.pauseScreen.classList.add('hidden');
    this.gameoverScreen.classList.add('hidden');
    this.hud.classList.remove('hidden');
    this.speedLines.classList.add('hidden');

    this._onResize();
    this._updateHud();
    const st = this.maps.getCurrentState();
    this._updateStateBadge(st);
    this._showZoneBanner({
      name: st.name,
      subtitle: st.locations.join(' • '),
    });
  }

  togglePause(forceState) {
    if (this.state === STATE.PLAYING && forceState !== false) {
      this.state = STATE.PAUSED;
      this.sound.stopBikeEngine();
      this.pauseScreen.classList.remove('hidden');
      this.speedLines.classList.add('hidden');
    } else if (this.state === STATE.PAUSED && forceState !== true) {
      this.state = STATE.PLAYING;
      this.pauseScreen.classList.add('hidden');
      this.lastFrameTime = performance.now();
      if (this.player.isRidingBike()) this.sound.startBikeEngine();
    }
  }

  returnToMenu() {
    this.sound.click();
    this.sound.stopBikeEngine();
    this.state = STATE.MENU;
    this.hud.classList.add('hidden');
    this.pauseScreen.classList.add('hidden');
    this.gameoverScreen.classList.add('hidden');
    this.speedLines.classList.add('hidden');
    this.menuScreen.classList.remove('hidden');
    this.player.reset();
    this.pursuer.reset();
    this.obstacles.reset();
    this.powerups.reset();
    this._refreshMenuStats();
  }

  _triggerGameOver() {
    this.state = STATE.GAMEOVER;
    this.sound.crash();
    this.pursuer.triggerCatch();
    this.shakeIntensity = 0.85;
    this._flashScreen('rgba(255, 70, 50, 0.42)');
    this.speedLines.classList.add('hidden');
    this.powerups.spawnBurst(this.player.getPosition(), 0xff9f1c, 22, 12, 20);

    const finalScore = Math.floor(this.score);
    const finalDist = Math.floor(this.distance);
    const { stats, isNewBest } = updateRunStats(finalScore, finalDist, this.coins);
    this.save = stats;
    this._checkAchievements();

    const st = this.maps.getCurrentState();
    document.getElementById('gameover-zone').textContent = `Stopped in ${st.name}`;
    document.getElementById('go-score').textContent = finalScore.toLocaleString();
    document.getElementById('go-distance').textContent = `${finalDist}m`;
    document.getElementById('go-coins').textContent = `₹${this.coins}`;
    document.getElementById('go-smashed').textContent = `${this.smashedCount}`;
    document.getElementById('go-best-score').textContent = stats.bestScore.toLocaleString();
    document.getElementById('go-best-dist').textContent = `${stats.bestDistance}m`;
    document.getElementById('go-total-coins').textContent = `₹${stats.totalCoins.toLocaleString()}`;
    document.getElementById('new-best-badge').classList.toggle('hidden', !isNewBest);

    this.gameoverScreen.classList.remove('hidden');
    this.hud.classList.add('hidden');
  }

  _flashScreen(color) {
    this.screenFlash.style.background = color;
    this.screenFlash.style.opacity = '1';
    requestAnimationFrame(() => { this.screenFlash.style.opacity = '0'; });
  }

  _showToast(text, color = '#ffd166') {
    const el = document.createElement('div');
    el.className = 'float-toast';
    el.textContent = text;
    el.style.color = color;
    this.elToastLayer.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  _updateStateBadge(st) {
    this.elHudStateSub.textContent = st.name.toUpperCase();
    this.elZoneName.textContent = st.locations[0] || st.name;
    this.elZoneDot.style.background = st.accent || '#f5b942';
    this.elZoneDot.style.boxShadow = `0 0 12px ${st.accent || '#f5b942'}`;
  }

  _showZoneBanner(info) {
    this.elZoneBannerTitle.textContent = info.name;
    this.elZoneBannerSub.textContent = info.subtitle;
    this.elZoneBanner.classList.remove('hidden');
    this.elZoneBanner.style.animation = 'none';
    void this.elZoneBanner.offsetWidth;
    this.elZoneBanner.style.animation = '';
    clearTimeout(this.zoneBannerTimer);
    this.zoneBannerTimer = setTimeout(() => this.elZoneBanner.classList.add('hidden'), 3150);
  }

  // ----------------------------------------------------------
  // Main Frame Loop
  // ----------------------------------------------------------
  _loop(now) {
    requestAnimationFrame((t) => this._loop(t));
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;
    this.elapsed += dt;

    if (this.state === STATE.PAUSED) {
      this.renderer.render(this.scene, this.camera);
      return;
    }

    if (this.state === STATE.MENU) {
      const previewSpeed = 14;
      this.maps.update(dt, previewSpeed, 0, this.elapsed);
      this.player.update(dt, previewSpeed, this.elapsed, false);
      // Show Anime character face, eyes & hair front-on during menu!
      this.player.charGroup.rotation.y = Math.PI;
      this.pursuer.group.visible = false;
      this.pursuer.shadowMesh.visible = false;
      const angle = Math.sin(this.elapsed * 0.4) * 0.35;
      this.camera.position.set(Math.sin(angle) * 4.8, 3.0, 5.4 + Math.cos(angle) * 0.8);
      this.camera.lookAt(0, 1.85, 0);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    if (this.state === STATE.PLAYING) {
      this.baseSpeed = Math.min(GAME_CONFIG.MAX_SPEED, GAME_CONFIG.BASE_SPEED + this.distance * GAME_CONFIG.SPEED_RAMP);
      const speedMult = this.player.getSpeedMultiplier();
      this.currentSpeed = THREE.MathUtils.lerp(this.currentSpeed, this.baseSpeed * speedMult, Math.min(1, dt * 6.5));

      const deltaMeters = this.currentSpeed * dt * GAME_CONFIG.METERS_PER_UNIT;
      this.distance += deltaMeters;
      this.score += deltaMeters * GAME_CONFIG.SCORE_PER_METER * (this.player.isRidingBike() ? 1.5 : 1);

      // Recharge Combination Energy & cooldown
      if (this.comboCooldown > 0) this.comboCooldown = Math.max(0, this.comboCooldown - dt);
      if (this.comboEnergy < POWERUP_CONFIG.combination.energyMax) {
        this.comboEnergy = Math.min(POWERUP_CONFIG.combination.energyMax, this.comboEnergy + POWERUP_CONFIG.combination.energyPerSecond * dt);
      }

      // World + Day/Night + 28 States + Landmarks
      this.maps.update(dt, this.currentSpeed, this.distance, this.elapsed);
      this.player.setNightIntensity(this.maps.getNightFactor());

      const newZone = this.maps.consumeZoneTransitionEvent();
      if (newZone) {
        if (newZone.stateObj) {
          this._updateStateBadge(newZone.stateObj);
          if (!this.save.visitedStates.includes(newZone.stateObj.id)) {
            this.save.visitedStates.push(newZone.stateObj.id);
            saveStats(this.save);
            this._checkAchievements();
          }
        }
        this._showZoneBanner(newZone);
        this.sound.zoneChange();
      }

      const passedLandmark = this.maps.consumePassedLandmark();
      if (passedLandmark) {
        this.score += GAME_CONFIG.LANDMARK_BONUS;
        this.comboEnergy = Math.min(POWERUP_CONFIG.combination.energyMax, this.comboEnergy + POWERUP_CONFIG.combination.energyPerLandmark);
        this.elScore.textContent = Math.floor(this.score).toLocaleString();
        const isNewStamp = !this.save.discoveredLandmarks.includes(passedLandmark.id);
        if (isNewStamp) {
          this.save.discoveredLandmarks.push(passedLandmark.id);
          saveStats(this.save);
          this._checkAchievements();
        }
        this.sound.zoneChange();
        this._flashScreen('rgba(255, 224, 130, 0.28)');
        this._showToast(
          isNewStamp
            ? `${passedLandmark.icon} ${passedLandmark.name.toUpperCase()} UNLOCKED! +${GAME_CONFIG.LANDMARK_BONUS}`
            : `${passedLandmark.icon} ${passedLandmark.name.toUpperCase()}! +${GAME_CONFIG.LANDMARK_BONUS}`,
          '#ffe066'
        );
      }

      const wasBike = this.player.isRidingBike();
      const prevVehicle = this.player.getActiveVehicleType();
      this.player.update(dt, this.currentSpeed, this.elapsed, true);
      if (wasBike && !this.player.isRidingBike()) {
        this.sound.stopBikeEngine();
        if (prevVehicle === 'car') this.carCooldown = 16.0;
        else this.bikeCooldown = POWERUP_CONFIG.bulletBike.cooldown;
      } else if (!this.player.isRidingBike()) {
        if (this.bikeCooldown > 0) this.bikeCooldown = Math.max(0, this.bikeCooldown - dt);
        if (this.carCooldown > 0) this.carCooldown = Math.max(0, this.carCooldown - dt);
      }

      this.pursuer.update(dt, this.player.getPosition(), this.currentSpeed, this.elapsed, this.player.isRidingBike(), true);

      if (this.player.getActiveVehicleType() === 'motorcycle') {
        this.exhaustTimer -= dt;
        if (this.exhaustTimer <= 0) {
          this.powerups.spawnExhaust(this.player.getExhaustWorldPosition(), this.player.bikeConfig.flameColor);
          this.exhaustTimer = 0.04;
        }
      }

      this.obstacles.update(dt, this.currentSpeed, this.distance, this.elapsed, true);
      const hint = this.obstacles.consumeSpawnPatternHint();
      if (hint) this.powerups.spawnCoinsForPattern(hint);

      this.powerups.update(
        dt,
        this.currentSpeed,
        this.player.getPosition(),
        this.player.isMagnetActive(),
        this.elapsed,
        true,
        () => {
          this.coins += 1;
          this.score += GAME_CONFIG.COIN_VALUE;
          this.comboEnergy = Math.min(POWERUP_CONFIG.combination.energyMax, this.comboEnergy + POWERUP_CONFIG.combination.energyPerCoin);
          this.elCoins.textContent = `${this.coins}`;
          this.elScore.textContent = Math.floor(this.score).toLocaleString();
          this.sound.coin();
        },
        (type) => {
          if (type === 'bulletBike') this.activateVehicle('motorcycle', true);
          else if (type === 'scooty') this.activateVehicle('scooty', true);
          else if (type === 'car') this.activateVehicle('car', true);
          else if (type === 'bullock_cart') this.activateVehicle('bullock_cart', true);
          else if (type === 'coinMagnet') {
            this.sound.powerup(type);
            this.player.activateMagnet(POWERUP_CONFIG.coinMagnet.duration);
            this.pursuer.pushBack(6.5);
            this._flashScreen('rgba(56, 189, 248, 0.22)');
            this._showToast('🧲 COIN MAGNET (10s)!', '#38bdf8');
          } else {
            this.sound.powerup(type);
            this.player.activateShield();
            this.pursuer.pushBack(5.5);
            this._flashScreen('rgba(165, 243, 252, 0.26)');
            this._showToast('🛡 LOTUS SHIELD READY!', '#a5f3fc');
          }
        }
      );

      // Obstacle Collisions
      if (!this.player.isInvulnerable()) {
        const result = this.obstacles.checkCollisions(this.player.getBoundingBox(), this.player.isRidingBike());
        if (result.hit) {
          if (result.smashed) {
            this.smashedCount += 1;
            this.score += GAME_CONFIG.SMASH_BONUS;
            this.comboEnergy = Math.min(POWERUP_CONFIG.combination.energyMax, this.comboEnergy + POWERUP_CONFIG.combination.energyPerSmash);
            this.shakeIntensity = 0.42;
            this.sound.smash();
            this.powerups.spawnDebris(result.pos, result.debrisColors, 18);
            this._showToast(`+${GAME_CONFIG.SMASH_BONUS} SMASH!`, '#ffd166');
          } else if (this.player.hasShield()) {
            this.player.consumeShield();
            this.pursuer.pushBack(4.5);
            this.obstacles.clearNearby(this.player.getPosition().z, 22);
            this.shakeIntensity = 0.55;
            this.sound.shieldBreak();
            this._flashScreen('rgba(56, 189, 248, 0.42)');
            this.powerups.spawnBurst(this.player.getPosition(), 0x38bdf8, 22, 12, 14);
            this._showToast('🛡 SHIELD SAVED YOU!', '#7dd3fc');
          } else if (this.player.isRidingBike()) {
            this.player.endBike(true);
            this.bikeCooldown = POWERUP_CONFIG.bulletBike.cooldown;
            this.sound.stopBikeEngine();
            this.sound.smash();
            this.shakeIntensity = 0.65;
            this.powerups.spawnDebris(result.pos, result.debrisColors, 16);
            this._flashScreen('rgba(255, 180, 60, 0.34)');
            this._showToast('VEHICLE DEFLECTED!', '#fbbf24');
          } else {
            this._triggerGameOver();
          }
        }
      }

      // Dynamic Chase Camera
      const px = this.player.getPosition().x;
      const py = this.player.getPosition().y;
      const targetCamX = px * 0.56;
      const targetCamY = 5.6 + py * 0.42;
      const targetCamZ = this.player.isRidingBike() ? 12.2 : 11.2;

      this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, targetCamX, Math.min(1, dt * 8));
      this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetCamY, Math.min(1, dt * 7));
      this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, targetCamZ, Math.min(1, dt * 5));

      const baseFov = window.innerWidth < window.innerHeight ? 72 : 62;
      const targetFov = baseFov + (this.player.isRidingBike() ? 11 : 0);
      if (Math.abs(this.camera.fov - targetFov) > 0.05) {
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, Math.min(1, dt * 6));
        this.camera.updateProjectionMatrix();
      }

      if (this.shakeIntensity > 0) {
        this.camera.position.x += (Math.random() - 0.5) * this.shakeIntensity;
        this.camera.position.y += (Math.random() - 0.5) * this.shakeIntensity;
        this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 2.4);
      }

      this.camera.lookAt(px * 0.28, 1.7 + py * 0.25, -12);
      this.speedLines.classList.toggle('hidden', !(this.player.isRidingBike() || this.player.isSprinting()));
      this._updateHud();
    } else if (this.state === STATE.GAMEOVER) {
      this.pursuer.update(dt, this.player.getPosition(), 0, this.elapsed, false, false);
      this.powerups.update(dt, 0, this.player.getPosition(), false, this.elapsed, false);
      if (this.shakeIntensity > 0) {
        this.camera.position.x += (Math.random() - 0.5) * this.shakeIntensity;
        this.camera.position.y += (Math.random() - 0.5) * this.shakeIntensity;
        this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 2.5);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  _updateHud() {
    this.elScore.textContent = Math.floor(this.score).toLocaleString();
    this.elDist.textContent = `${Math.floor(this.distance)}m`;
    this.elCoins.textContent = `${this.coins}`;

    // Active Vehicle Bar
    if (this.player.isRidingBike()) {
      const vt = this.player.getActiveVehicleType() || 'motorcycle';
      const vCfg = VEHICLES.find((v) => v.id === vt) || VEHICLES[0];
      this.elPuBike.classList.remove('hidden');
      this.elPuBikeIcon.textContent = vCfg.icon;
      this.elPuBikeTitle.textContent = `${vCfg.name.toUpperCase()} ${vCfg.speedMultiplier}x`;
      const pct = (this.player.bikeTimer / this.player.bikeDuration) * 100;
      this.elPuBikeBar.style.width = `${Math.max(0, pct)}%`;
      this.elPuBikeTime.textContent = `${this.player.bikeTimer.toFixed(1)}s`;
    } else {
      this.elPuBike.classList.add('hidden');
    }

    // Magnet Bar
    if (this.player.isMagnetActive()) {
      this.elPuMagnet.classList.remove('hidden');
      const pct = (this.player.magnetTimer / this.player.magnetDuration) * 100;
      this.elPuMagnetBar.style.width = `${Math.max(0, pct)}%`;
      this.elPuMagnetTime.textContent = `${this.player.magnetTimer.toFixed(1)}s`;
    } else {
      this.elPuMagnet.classList.add('hidden');
    }

    this.elPuShield.classList.toggle('hidden', !this.player.hasShield());

    // Hero Unique Power Button (Khushi: SPRINT / Pari: ATTACK / Purv: SHIELD / Ved: MAGNET)
    const hero = this.player.characterConfig;
    if (this.elComboBtnIcon) this.elComboBtnIcon.textContent = hero.powerIcon || '⚡';
    if (this.elComboBtnLabel) this.elComboBtnLabel.textContent = hero.powerLabel || 'POWER';

    const energyPct = (this.comboEnergy / POWERUP_CONFIG.combination.energyMax) * 100;
    if (this.comboCooldown > 0) {
      this.btnCombo.classList.remove('active');
      this.btnCombo.classList.add('cooldown');
      this.elComboBtnState.textContent = `CD ${this.comboCooldown.toFixed(1)}s`;
      const cdPct = ((POWERUP_CONFIG.combination.cooldown - this.comboCooldown) / POWERUP_CONFIG.combination.cooldown) * 100;
      this.elComboBtnBar.style.width = `${Math.max(0, Math.min(100, cdPct))}%`;
    } else if (this.comboEnergy >= POWERUP_CONFIG.combination.energyMax) {
      this.btnCombo.classList.add('active');
      this.btnCombo.classList.remove('cooldown');
      this.elComboBtnState.textContent = 'READY [E]';
      this.elComboBtnBar.style.width = '100%';
    } else {
      this.btnCombo.classList.remove('active');
      this.btnCombo.classList.add('cooldown');
      this.elComboBtnState.textContent = `${Math.floor(energyPct)}%`;
      this.elComboBtnBar.style.width = `${Math.max(0, Math.min(100, energyPct))}%`;
    }

    // Bullet Bike Button
    if (this.player.getActiveVehicleType() === 'motorcycle') {
      const pct = (this.player.bikeTimer / this.player.bikeDuration) * 100;
      this.btnBike.classList.add('active');
      this.btnBike.classList.remove('cooldown');
      this.elBikeBtnState.textContent = `ACTIVE ${this.player.bikeTimer.toFixed(1)}s`;
      this.elBikeBtnBar.style.width = `${Math.max(0, pct)}%`;
    } else if (this.bikeCooldown > 0) {
      const totalCd = POWERUP_CONFIG.bulletBike.cooldown;
      const pct = ((totalCd - this.bikeCooldown) / totalCd) * 100;
      this.btnBike.classList.remove('active');
      this.btnBike.classList.add('cooldown');
      this.elBikeBtnState.textContent = `CD ${this.bikeCooldown.toFixed(1)}s`;
      this.elBikeBtnBar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    } else {
      this.btnBike.classList.remove('active', 'cooldown');
      this.elBikeBtnState.textContent = 'READY [B]';
      this.elBikeBtnBar.style.width = '100%';
    }

    // Highway Car Button
    if (this.btnCar) {
      if (this.player.getActiveVehicleType() === 'car') {
        const pct = (this.player.bikeTimer / this.player.bikeDuration) * 100;
        this.btnCar.classList.add('active');
        this.btnCar.classList.remove('cooldown');
        this.elCarBtnState.textContent = `ACTIVE ${this.player.bikeTimer.toFixed(1)}s`;
        this.elCarBtnBar.style.width = `${Math.max(0, pct)}%`;
      } else if (this.carCooldown > 0) {
        const pct = ((16.0 - this.carCooldown) / 16.0) * 100;
        this.btnCar.classList.remove('active');
        this.btnCar.classList.add('cooldown');
        this.elCarBtnState.textContent = `CD ${this.carCooldown.toFixed(1)}s`;
        this.elCarBtnBar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
      } else {
        this.btnCar.classList.remove('active', 'cooldown');
        this.elCarBtnState.textContent = 'READY [C]';
        this.elCarBtnBar.style.width = '100%';
      }
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__bharatDash = new DailyRunApp();
});
