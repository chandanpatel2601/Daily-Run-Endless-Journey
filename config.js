// ============================================================
// config.js — Central registry for Daily Run: Endless Journey
// Project by Chandan Kushwaha
// All 28 Indian States, Characters, Costumes, 4 Vehicles, Skins,
// Achievements, Landmarks, Persistent Save & Audio/Music Engine.
// ============================================================
import * as THREE from 'three';

export const GAME_CONFIG = {
  // 3 lanes: left (-3.2), center (0), right (+3.2)
  LANES: [-3.2, 0, 3.2],
  LANE_WIDTH: 3.2,
  TRACK_WIDTH: 11.4,

  // Speed & distance (units ~ meters feel)
  BASE_SPEED: 24,
  MAX_SPEED: 46,
  SPEED_RAMP: 0.014, // extra speed per meter
  METERS_PER_UNIT: 0.55,

  // Player physics
  GRAVITY: 64,
  JUMP_FORCE: 20.8,
  FAST_FALL_SPEED: -44,
  SLIDE_DURATION: 0.65,
  LANE_SWITCH_SPEED: 15.5,

  // World streaming
  CHUNK_LENGTH: 26,
  VISIBLE_CHUNKS: 12,
  SPAWN_Z_OFFSET: -235,
  DESPAWN_Z: 30,

  // Zone transitions every few hundred meters (compact frequent state changes!)
  ZONE_LENGTH: 120, // meters per Indian state so states change frequently!
  ZONE_TRANSITION_LENGTH: 30, // smooth color/fog/sky blend distance

  // Day / Night cycle (seconds for full Day -> Sunset -> Night -> Dawn -> Day)
  DAY_NIGHT_CYCLE_SECONDS: 72,
  LANDMARK_INTERVAL: 115, // meters between giant pass-through monuments
  COMBINATION_BONUS: 75,

  // Scoring
  SCORE_PER_METER: 10,
  COIN_VALUE: 5,
  SMASH_BONUS: 50,
  LANDMARK_BONUS: 150,
  OBSTACLE_NEAR_PASS: 0,
};

// ============================================================
// Power-up & Special Ability Tuning
// ============================================================
export const POWERUP_CONFIG = {
  combination: {
    energyMax: 100,
    energyPerCoin: 6,
    energyPerSmash: 18,
    energyPerLandmark: 30,
    energyPerSecond: 3.5,
    cooldown: 10.0,
    pushBackDuration: 8.5,
    label: 'Combination',
  },
  bulletBike: {
    duration: 8.0,
    cooldown: 14.0,
    speedMultiplier: 2.5,
    spawnWeight: 0.25,
    label: 'Bullet Motorcycle',
  },
  scooty: {
    duration: 9.0,
    speedMultiplier: 1.85,
    spawnWeight: 0.14,
    label: 'Scooty Ride',
  },
  car: {
    duration: 7.5,
    speedMultiplier: 2.65,
    spawnWeight: 0.14,
    label: 'Express Car',
  },
  bullock_cart: {
    duration: 10.0,
    speedMultiplier: 1.55,
    spawnWeight: 0.12,
    label: 'Bullock Cart',
  },
  coinMagnet: {
    duration: 10.0,
    pullRadius: 24,
    pullSpeed: 34,
    spawnWeight: 0.19,
    label: 'Coin Magnet',
  },
  shield: {
    duration: Infinity, // lasts until 1 crash
    invulnAfterBreak: 1.5,
    spawnWeight: 0.16,
    label: 'Lotus Shield',
  },
};

// ============================================================
// Temporary Vehicles Registry (4 Distinct Indian Vehicles!)
// ============================================================
export const VEHICLES = [
  { id: 'motorcycle', name: 'Motorcycle', icon: '🏍', speedMultiplier: 2.5, duration: 8.0, color: 0x20252b, desc: 'Classic Bullet cruise & smash' },
  { id: 'scooty', name: 'Scooty', icon: '🛵', speedMultiplier: 1.85, duration: 9.0, color: 0x06b6d4, desc: 'Nimble city scooter ride' },
  { id: 'car', name: 'Car', icon: '🚗', speedMultiplier: 2.65, duration: 7.5, color: 0xf4f4f6, desc: 'Fast highway SUV smasher' },
  { id: 'bullock_cart', name: 'Bullock Cart', icon: '🐂', speedMultiplier: 1.55, duration: 10.0, color: 0x9b6b32, desc: 'Iconic Indian बैलगाड़ी ride' },
];

// ============================================================
// Vehicle Skin Collection (Free + Coin + ₹9 Premium Demo Pack)
// ============================================================
export const VEHICLE_SKINS = [
  {
    id: 'royal_classic',
    name: 'Classic',
    cost: 0,
    currency: 'coins',
    swatch: '#1f2428',
    bodyColor: 0x181c20,
    tankColor: 0x20252b,
    stripeColor: 0xf5b942,
    seatColor: 0x5b3019,
    chromeColor: 0xdde3ea,
    flameColor: 0xff7b00,
    speedMultiplier: 2.5,
    duration: 8.0,
  },
  {
    id: 'desert_storm',
    name: 'Desert',
    cost: 200,
    currency: 'coins',
    swatch: '#c8a97e',
    bodyColor: 0x9b7e57,
    tankColor: 0xc8a97e,
    stripeColor: 0x5b1d12,
    seatColor: 0x3b2314,
    chromeColor: 0xcfd6dc,
    flameColor: 0xff9f1c,
    speedMultiplier: 2.5,
    duration: 8.0,
  },
  {
    id: 'jaipur_crimson',
    name: 'Crimson',
    cost: 350,
    currency: 'coins',
    swatch: '#a4161a',
    bodyColor: 0x22171b,
    tankColor: 0xa4161a,
    stripeColor: 0xffd166,
    seatColor: 0x2b1d15,
    chromeColor: 0xe8ecf0,
    flameColor: 0xff5400,
    speedMultiplier: 2.5,
    duration: 8.0,
  },
  {
    id: 'neon_cyan',
    name: 'Neon Cyan',
    cost: 220,
    currency: 'coins',
    swatch: '#06b6d4',
    bodyColor: 0x0f172a,
    tankColor: 0x06b6d4,
    stripeColor: 0xfef08a,
    seatColor: 0x1e293b,
    chromeColor: 0xe0f2fe,
    flameColor: 0x38bdf8,
    speedMultiplier: 2.55,
    duration: 8.0,
  },
  {
    id: 'emerald_viper',
    name: 'Emerald Viper',
    cost: 280,
    currency: 'coins',
    swatch: '#10b981',
    bodyColor: 0x0b1f17,
    tankColor: 0x10b981,
    stripeColor: 0xf8fafc,
    seatColor: 0x1c2b22,
    chromeColor: 0xd1fae5,
    flameColor: 0x34d399,
    speedMultiplier: 2.55,
    duration: 8.0,
  },
  {
    id: 'royal_purple',
    name: 'Royal Purple',
    cost: 320,
    currency: 'coins',
    swatch: '#9333ea',
    bodyColor: 0x1e102e,
    tankColor: 0x7e22ce,
    stripeColor: 0xf5b942,
    seatColor: 0x2b163b,
    chromeColor: 0xf3e8ff,
    flameColor: 0xc084fc,
    speedMultiplier: 2.55,
    duration: 8.0,
  },
  {
    id: 'royal_gold_pack',
    name: 'Royal Gold Pack',
    cost: 9,
    currency: 'inr',
    premiumPack: true,
    swatch: '#fbbf24',
    bodyColor: 0x3b1e08,
    tankColor: 0xf5b942,
    stripeColor: 0xffffff,
    seatColor: 0x5c1a1b,
    chromeColor: 0xfff7d6,
    flameColor: 0x38bdf8,
    speedMultiplier: 2.6,
    duration: 8.5,
  },
];

// ============================================================
// Costumes / Outfits Registry (New Fashion Collection!)
// Applies live tint overlay to active runner!
// ============================================================
export const COSTUMES = [
  { id: 'default', name: 'Signature', cost: 0, tunic: null, scarf: null, swatch: '#94a3b8' },
  { id: 'neon_street', name: 'Neon Streetwear', cost: 100, tunic: 0x06b6d4, scarf: 0xa3e635, swatch: '#06b6d4' },
  { id: 'denim_bomber', name: 'Denim Bomber', cost: 140, tunic: 0x1d4ed8, scarf: 0xff7a18, swatch: '#2563eb' },
  { id: 'rose_gold', name: 'Rose Gold Ethnic', cost: 180, tunic: 0xf472b6, scarf: 0xfde68a, swatch: '#f472b6' },
  { id: 'sunset_hoodie', name: 'Sunset Hoodie', cost: 200, tunic: 0xf97316, scarf: 0xfff7ed, swatch: '#f97316' },
  { id: 'cyber_black', name: 'Cyber Royal Black', cost: 240, tunic: 0x111827, scarf: 0xf5b942, swatch: '#1f2937' },
  { id: 'tricolor', name: 'Tiranga Pride', cost: 160, tunic: 0xffffff, scarf: 0x16a34a, swatch: '#16a34a' },
];

// ============================================================
// Achievements Registry
// ============================================================
export const ACHIEVEMENTS = [
  { id: 'first_100m', name: 'First Steps', icon: '👟', desc: 'Run 100m in a single journey' },
  { id: 'coin_50', name: 'Coin Hunter', icon: '🪙', desc: 'Collect 50 total coins' },
  { id: 'combo_3', name: 'Combo Master', icon: '⚡', desc: 'Use Combination ability 3 times' },
  { id: 'all_vehicles', name: 'Road King', icon: '🚘', desc: 'Ride all 4 vehicles (Bike, Scooty, Car, Cart)' },
  { id: 'states_5', name: 'Bharat Explorer', icon: '🗺', desc: 'Visit 5 Indian States' },
  { id: 'landmarks_3', name: 'Monument Seeker', icon: '🏛', desc: 'Run under 3 famous monuments' },
];

// ============================================================
// Playable Characters Registry (2 Girls + 2 Boys + Personal Slot)
// Each hero has a unique REAL working Special Power (Shakti)!
// ============================================================
export const CHARACTERS = [
  {
    id: 'khushi',
    name: 'Khushi',
    gender: 'girl',
    role: 'Speed Runner • Sprint Dash',
    powerType: 'sprint',
    powerIcon: '💨',
    powerLabel: 'SPRINT',
    powerDesc: 'Fast Running Dash (2.15x speed, 6.5s)',
    cost: 0,
    swatch: '#ec4899',
    skin: 0xe3ad86,
    hair: 0x191217,
    tunic: 0xec4899, // trendy rose pink kurti-top
    pants: 0xfff7ed,
    scarf: 0xfde047, // bright yellow dupatta
    shoes: 0x831843,
    headgear: 'hair_braid',
    headgearColor: 0xfde047,
    hasCape: false,
  },
  {
    id: 'pari',
    name: 'Pari',
    gender: 'girl',
    role: 'Crowd Striker • Energy Attack',
    powerType: 'attack',
    powerIcon: '⚡',
    powerLabel: 'ATTACK',
    powerDesc: 'Blasts chasing crowd far behind (+90)',
    cost: 0,
    swatch: '#a855f7',
    skin: 0xdfa67e,
    hair: 0x140e12,
    tunic: 0x9333ea, // vibrant royal violet outfit
    pants: 0xfde68a,
    scarf: 0x38bdf8, // electric blue scarf
    shoes: 0x4c1d95,
    headgear: 'hair_bindi',
    headgearColor: 0xf5b942,
    hasCape: true,
  },
  {
    id: 'purv',
    name: 'Purv',
    gender: 'boy',
    role: 'Guardian • Royal Shield',
    powerType: 'shield',
    powerIcon: '🛡',
    powerLabel: 'SHIELD',
    powerDesc: 'Lotus Shield + clears danger + pushes back',
    cost: 0,
    swatch: '#2563eb',
    skin: 0xc98a62,
    hair: 0x181316,
    tunic: 0x1d4ed8, // modern cobalt bomber-kurta
    pants: 0xf8f3e6,
    scarf: 0xf5b942, // gold sash
    shoes: 0x1e3a8a,
    headgear: 'safa_plume',
    headgearColor: 0xf5b942,
    hasCape: false,
  },
  {
    id: 'ved',
    name: 'Ved',
    gender: 'boy',
    role: 'Magnet King • Coin Storm',
    powerType: 'magnet',
    powerIcon: '🧲',
    powerLabel: 'MAGNET',
    powerDesc: 'Coin Magnet (10s) from all 3 lanes!',
    cost: 0,
    swatch: '#10b981',
    skin: 0xd99b72,
    hair: 0x1b1518,
    tunic: 0x059669, // emerald athletic jacket
    pants: 0x1f2937,
    scarf: 0xffd166, // warm gold sash
    shoes: 0x064e3b,
    headgear: 'turban',
    headgearColor: 0xd97706,
    hasCape: false,
  },
  {
    id: 'personal_chandan',
    name: 'My Avatar',
    role: 'Personal Photo Hero (₹19)',
    powerType: 'attack',
    powerIcon: '⚡',
    powerLabel: 'COMBO',
    powerDesc: 'Combination Energy Attack + Personal Photo',
    cost: 19,
    currency: 'inr',
    isPersonal: true,
    swatch: '#ff7a18',
    skin: 0xd99b72,
    hair: 0x181316,
    tunic: 0x0f172a,
    pants: 0xe2e8f0,
    scarf: 0xff7a18,
    shoes: 0x334155,
    headgear: 'royal_crown',
    headgearColor: 0xff7a18,
    hasCape: true,
  },
];

// Backward-compatible alias for BIKES using VEHICLE_SKINS
export const BIKES = VEHICLE_SKINS;

// ============================================================
// Famous Indian Landmarks Collection (Pass-Through Monuments)
// Player literally runs underneath these giant soaring arches!
// ============================================================
export const LANDMARKS = [
  {
    id: 'india_gate',
    name: 'India Gate',
    city: 'New Delhi',
    icon: '🏛',
    accent: '#f59e0b',
    description: 'War memorial triumphal arch with the eternal Amar Jawan Jyoti flame.',
  },
  {
    id: 'hawa_mahal',
    name: 'Hawa Mahal Gate',
    city: 'Jaipur',
    icon: '🏰',
    accent: '#e06444',
    description: 'Iconic pink sandstone honeycomb arch with royal jharokha windows.',
  },
  {
    id: 'taj_darwaza',
    name: 'Taj Darwaza',
    city: 'Agra',
    icon: '🕌',
    accent: '#e2e8f0',
    description: 'Grand red sandstone & inlaid white marble gateway to the Taj Mahal.',
  },
  {
    id: 'kashi_gate',
    name: 'Kashi Torana',
    city: 'Varanasi',
    icon: '🪔',
    accent: '#fbbf24',
    description: 'Sacred golden-spired temple gateway draped in glowing marigold garlands.',
  },
  {
    id: 'gateway_india',
    name: 'Gateway of India',
    city: 'Mumbai',
    icon: '🌊',
    accent: '#38bdf8',
    description: 'Historic seaside triumphal arch overlooking the Arabian Sea.',
  },
];

// ============================================================
// ALL 28 INDIAN STATES + FAMOUS LOCATIONS REGISTRY
// Each state maps onto a rich 3D visual biome ('jaipur', 'agra', 'varanasi', 'mumbai')
// with custom color accents, famous places, and highway signage!
// ============================================================
export const INDIAN_STATES = [
  { id: 'rj', name: 'Rajasthan', biome: 'jaipur', accent: '#e06444', locations: ['Hawa Mahal (Jaipur)', 'Amer Fort', 'Jaisalmer Fort'] },
  { id: 'up', name: 'Uttar Pradesh', biome: 'agra', accent: '#e2e8f0', locations: ['Taj Mahal (Agra)', 'Kashi Vishwanath (Varanasi)', 'Fatehpur Sikri'] },
  { id: 'mh', name: 'Maharashtra', biome: 'mumbai', accent: '#38bdf8', locations: ['Marine Drive (Mumbai)', 'Gateway of India', 'Ajanta Caves'] },
  { id: 'mp', name: 'Madhya Pradesh', biome: 'jaipur', accent: '#f59e0b', locations: ['Sanchi Stupa', 'Khajuraho Temples', 'Gwalior Fort'] },
  { id: 'gj', name: 'Gujarat', biome: 'mumbai', accent: '#fb923c', locations: ['Statue of Unity', 'Rann of Kutch', 'Gir Forest'] },
  { id: 'pb', name: 'Punjab', biome: 'agra', accent: '#fbbf24', locations: ['Golden Temple (Amritsar)', 'Wagah Border', 'Anandpur Sahib'] },
  { id: 'hp', name: 'Himachal Pradesh', biome: 'agra', accent: '#60a5fa', locations: ['Shimla Ridge', 'Manali Valley', 'Spiti Monastery'] },
  { id: 'uk', name: 'Uttarakhand', biome: 'varanasi', accent: '#34d399', locations: ['Rishikesh Ganga Aarti', 'Haridwar Ghats', 'Nainital Lake'] },
  { id: 'hr', name: 'Haryana', biome: 'agra', accent: '#facc15', locations: ['Kurukshetra', 'Sultanpur Lake', 'Pinjore Gardens'] },
  { id: 'br', name: 'Bihar', biome: 'varanasi', accent: '#f97316', locations: ['Bodh Gaya', 'Nalanda Ruins', 'Rajgir Hills'] },
  { id: 'jh', name: 'Jharkhand', biome: 'varanasi', accent: '#22c55e', locations: ['Hundru Falls', 'Deoghar Temple', 'Betla Park'] },
  { id: 'wb', name: 'West Bengal', biome: 'mumbai', accent: '#f43f5e', locations: ['Howrah Bridge (Kolkata)', 'Victoria Memorial', 'Sundarbans'] },
  { id: 'od', name: 'Odisha', biome: 'varanasi', accent: '#eab308', locations: ['Konark Sun Temple', 'Puri Jagannath', 'Chilika Lake'] },
  { id: 'cg', name: 'Chhattisgarh', biome: 'jaipur', accent: '#84cc16', locations: ['Chitrakote Falls', 'Bastar Palace', 'Sirpur'] },
  { id: 'ga', name: 'Goa', biome: 'mumbai', accent: '#2dd4bf', locations: ['Baga Beach', 'Fort Aguada', 'Basilica of Bom Jesus'] },
  { id: 'ka', name: 'Karnataka', biome: 'jaipur', accent: '#ef4444', locations: ['Mysore Palace', 'Hampi Chariot', 'Jog Falls'] },
  { id: 'kl', name: 'Kerala', biome: 'mumbai', accent: '#10b981', locations: ['Alleppey Backwaters', 'Munnar Hills', 'Kochi Harbour'] },
  { id: 'tn', name: 'Tamil Nadu', biome: 'varanasi', accent: '#f59e0b', locations: ['Meenakshi Temple', 'Mahabalipuram', 'Ooty Hills'] },
  { id: 'ap', name: 'Andhra Pradesh', biome: 'varanasi', accent: '#38bdf8', locations: ['Tirupati Temple', 'Vizag Beach Road', 'Araku Valley'] },
  { id: 'ts', name: 'Telangana', biome: 'jaipur', accent: '#a855f7', locations: ['Charminar (Hyderabad)', 'Golconda Fort', 'Hussain Sagar'] },
  { id: 'as', name: 'Assam', biome: 'agra', accent: '#14b8a6', locations: ['Kaziranga Park', 'Kamakhya Temple', 'Majuli Island'] },
  { id: 'sk', name: 'Sikkim', biome: 'agra', accent: '#93c5fd', locations: ['Gangtok', 'Tsomgo Lake', 'Rumtek Monastery'] },
  { id: 'ar', name: 'Arunachal Pradesh', biome: 'agra', accent: '#67e8f9', locations: ['Tawang Monastery', 'Ziro Valley', 'Sela Pass'] },
  { id: 'ml', name: 'Meghalaya', biome: 'agra', accent: '#34d399', locations: ['Cherrapunji', 'Living Root Bridges', 'Shillong Peak'] },
  { id: 'nl', name: 'Nagaland', biome: 'jaipur', accent: '#f87171', locations: ['Kohima Heritage', 'Dzukou Valley', 'Dimapur'] },
  { id: 'mn', name: 'Manipur', biome: 'mumbai', accent: '#60a5fa', locations: ['Loktak Lake', 'Kangla Fort', 'Imphal'] },
  { id: 'mz', name: 'Mizoram', biome: 'agra', accent: '#4ade80', locations: ['Aizawl Hills', 'Phawngpui', 'Vantawng Falls'] },
  { id: 'tr', name: 'Tripura', biome: 'jaipur', accent: '#fb7185', locations: ['Ujjayanta Palace', 'Neermahal', 'Unakoti'] },
];

// ============================================================
// Famous Indian Zones Registry (4 Core 3D Visual Biomes)
// ============================================================
export const ZONE_ORDER = ['jaipur', 'agra', 'varanasi', 'mumbai'];

export const ZONES = {
  jaipur: {
    id: 'jaipur',
    name: 'Jaipur Pink City',
    shortName: 'Jaipur',
    subtitle: 'Terracotta Arches, Lanterns & Royal Palaces',
    badgeColor: '#e06444',
    skyTop: 0x3b234d,
    skyHorizon: 0xf39359,
    skyBottom: 0xd97147,
    fogColor: 0xe88b5b,
    fogNear: 58,
    fogFar: 225,
    sunColor: 0xffdfa8,
    sunIntensity: 2.1,
    hemiSky: 0xffb380,
    hemiGround: 0x7a3424,
    hemiIntensity: 1.05,
    rimColor: 0xff8c66,
    rimIntensity: 0.75,
    roadTint: 0xf2ccb2,
    curbColor: 0xc85842,
    groundColor: 0x9b4531,
    particleColor: 0xffd180,
  },
  agra: {
    id: 'agra',
    name: 'Agra',
    shortName: 'Agra',
    subtitle: 'White Marble Paths, Lush Gardens & Dome Silhouettes',
    badgeColor: '#d9edf7',
    skyTop: 0x3b72b5,
    skyHorizon: 0xffe4cf,
    skyBottom: 0xf2dfd3,
    fogColor: 0xeddcd2,
    fogNear: 68,
    fogFar: 245,
    sunColor: 0xfff7e8,
    sunIntensity: 2.25,
    hemiSky: 0xcce4ff,
    hemiGround: 0x5c8057,
    hemiIntensity: 1.2,
    rimColor: 0xfff0d4,
    rimIntensity: 0.85,
    roadTint: 0xffffff,
    curbColor: 0xe8e4dc,
    groundColor: 0x3d7d47,
    particleColor: 0xfff4d6,
  },
  varanasi: {
    id: 'varanasi',
    name: 'Varanasi Ghats',
    shortName: 'Varanasi',
    subtitle: 'Stone Steps, Warm Evening Glow & Floating Diyas',
    badgeColor: '#f59e0b',
    skyTop: 0x16143b,
    skyHorizon: 0xd96236,
    skyBottom: 0x522126,
    fogColor: 0x6f312c,
    fogNear: 50,
    fogFar: 215,
    sunColor: 0xffb35c,
    sunIntensity: 1.65,
    hemiSky: 0x8b4c5c,
    hemiGround: 0x2a1a1f,
    hemiIntensity: 0.95,
    rimColor: 0xff9a3c,
    rimIntensity: 1.15,
    roadTint: 0xd4b698,
    curbColor: 0x8c684f,
    groundColor: 0x1b2436,
    particleColor: 0xffbe55,
  },
  mumbai: {
    id: 'mumbai',
    name: 'Mumbai Marine Drive',
    shortName: 'Mumbai',
    subtitle: "Queen's Necklace Streetlights, Coastal Road & Sea Breeze",
    badgeColor: '#38bdf8',
    skyTop: 0x0d1b3e,
    skyHorizon: 0x2b5f8f,
    skyBottom: 0x142b47,
    fogColor: 0x1e3f63,
    fogNear: 55,
    fogFar: 230,
    sunColor: 0xffe6b3,
    sunIntensity: 1.45,
    hemiSky: 0x5ea3d9,
    hemiGround: 0x182534,
    hemiIntensity: 0.95,
    rimColor: 0xffb84d,
    rimIntensity: 1.1,
    roadTint: 0xc2cbd4,
    curbColor: 0x6b7684,
    groundColor: 0x10283d,
    particleColor: 0x8be9ff,
  },
};

// ============================================================
// Persistent Storage (localStorage)
// ============================================================
export const STORAGE_KEY = 'bharat_dash_save_v1';

const DEFAULT_SAVE = {
  bestScore: 0,
  bestDistance: 0,
  totalCoins: 0,
  muted: false,
  musicMuted: false,
  graphicsQuality: 'high', // 'high' | 'low'
  timeMode: 'auto', // 'auto' | 'day' | 'sunset' | 'night'
  characterId: CHARACTERS[0].id,
  costumeId: 'default',
  bikeId: VEHICLE_SKINS[0].id,
  selectedStateId: 'rj',
  selectedLocation: 'Hawa Mahal (Jaipur)',
  personalPhotoDataUrl: null,
  unlockedCharacters: ['khushi', 'pari', 'purv', 'ved'],
  unlockedCostumes: ['default'],
  unlockedBikes: ['royal_classic'],
  discoveredLandmarks: [],
  visitedStates: ['rj'],
  riddenVehicles: [],
  comboCount: 0,
  achievements: [],
};

export function loadStats() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_SAVE,
        unlockedCharacters: [...DEFAULT_SAVE.unlockedCharacters],
        unlockedCostumes: [...DEFAULT_SAVE.unlockedCostumes],
        unlockedBikes: [...DEFAULT_SAVE.unlockedBikes],
        discoveredLandmarks: [],
        visitedStates: ['rj'],
        riddenVehicles: [],
        achievements: [],
      };
    }
    const parsed = JSON.parse(raw);
    const unlockedChars = Array.isArray(parsed.unlockedCharacters)
      ? Array.from(new Set(['khushi', 'pari', 'purv', 'ved', ...parsed.unlockedCharacters]))
      : [...DEFAULT_SAVE.unlockedCharacters];
    const unlockedCostumes = Array.isArray(parsed.unlockedCostumes)
      ? Array.from(new Set(['default', ...parsed.unlockedCostumes]))
      : [...DEFAULT_SAVE.unlockedCostumes];
    const unlockedBikes = Array.isArray(parsed.unlockedBikes)
      ? Array.from(new Set(['royal_classic', ...parsed.unlockedBikes]))
      : [...DEFAULT_SAVE.unlockedBikes];
    const discoveredLandmarks = Array.isArray(parsed.discoveredLandmarks)
      ? Array.from(new Set(parsed.discoveredLandmarks))
      : [];
    const visitedStates = Array.isArray(parsed.visitedStates)
      ? Array.from(new Set(['rj', ...parsed.visitedStates]))
      : ['rj'];
    const riddenVehicles = Array.isArray(parsed.riddenVehicles)
      ? Array.from(new Set(parsed.riddenVehicles))
      : [];
    const achievements = Array.isArray(parsed.achievements)
      ? Array.from(new Set(parsed.achievements))
      : [];
    const validModes = ['auto', 'day', 'sunset', 'night'];
    return {
      bestScore: Number(parsed.bestScore) || 0,
      bestDistance: Number(parsed.bestDistance) || 0,
      totalCoins: Number(parsed.totalCoins) || 0,
      muted: Boolean(parsed.muted),
      musicMuted: Boolean(parsed.musicMuted),
      graphicsQuality: parsed.graphicsQuality === 'low' ? 'low' : 'high',
      timeMode: validModes.includes(parsed.timeMode) ? parsed.timeMode : 'auto',
      characterId: unlockedChars.includes(parsed.characterId === 'ananya' ? 'pari' : parsed.characterId) && CHARACTERS.some((c) => c.id === (parsed.characterId === 'ananya' ? 'pari' : parsed.characterId))
        ? (parsed.characterId === 'ananya' ? 'pari' : parsed.characterId)
        : CHARACTERS[0].id,
      costumeId: unlockedCostumes.includes(parsed.costumeId) && COSTUMES.some((c) => c.id === parsed.costumeId)
        ? parsed.costumeId
        : 'default',
      bikeId: unlockedBikes.includes(parsed.bikeId) && VEHICLE_SKINS.some((b) => b.id === parsed.bikeId)
        ? parsed.bikeId
        : VEHICLE_SKINS[0].id,
      selectedStateId: INDIAN_STATES.some((s) => s.id === parsed.selectedStateId)
        ? parsed.selectedStateId
        : 'rj',
      selectedLocation: typeof parsed.selectedLocation === 'string' && parsed.selectedLocation
        ? parsed.selectedLocation
        : INDIAN_STATES[0].locations[0],
      personalPhotoDataUrl: typeof parsed.personalPhotoDataUrl === 'string' ? parsed.personalPhotoDataUrl : null,
      unlockedCharacters: unlockedChars,
      unlockedCostumes,
      unlockedBikes,
      discoveredLandmarks,
      visitedStates,
      riddenVehicles,
      comboCount: Number(parsed.comboCount) || 0,
      achievements,
    };
  } catch {
    return {
      ...DEFAULT_SAVE,
      unlockedCharacters: [...DEFAULT_SAVE.unlockedCharacters],
      unlockedCostumes: [...DEFAULT_SAVE.unlockedCostumes],
      unlockedBikes: [...DEFAULT_SAVE.unlockedBikes],
      discoveredLandmarks: [],
      visitedStates: ['rj'],
      riddenVehicles: [],
      achievements: [],
    };
  }
}

export function saveStats(stats) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota/private mode errors gracefully
  }
}

export function updateRunStats(runScore, runDistance, runCoins) {
  const stats = loadStats();
  const isNewBest = runScore > stats.bestScore;
  if (runScore > stats.bestScore) stats.bestScore = Math.floor(runScore);
  if (runDistance > stats.bestDistance) stats.bestDistance = Math.floor(runDistance);
  stats.totalCoins += Math.floor(runCoins);
  saveStats(stats);
  return { stats, isNewBest };
}

// ============================================================
// Procedural CanvasTexture Utility (Shared across modules)
// ============================================================
export function createCanvasTexture(width, height, drawFn, repeatX = 1, repeatY = 1, isColor = true) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  if (isColor && 'SRGBColorSpace' in THREE) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

// ============================================================
// Lightweight Procedural Web Audio Synthesizer (Zero External Files)
// ============================================================
export class SoundManager {
  constructor(initialMuted = false, initialMusicMuted = false) {
    this.muted = initialMuted;
    this.musicMuted = initialMusicMuted;
    this.ctx = null;
    this.bikeOsc = null;
    this.bikeGain = null;
    this.bikeLfo = null;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.musicMuted && !this.musicTimer) {
      this.startMusic();
    }
  }

  setMusicMuted(muted) {
    this.musicMuted = muted;
    if (muted) this.stopMusic();
    else if (this.ctx) this.startMusic();
  }

  startMusic() {
    if (this.musicMuted || !this.ctx || this.musicTimer) return;
    // "Safar Abhi Baaki Hai" — Original 128 BPM Cinematic Indian Adventure Theme
    // Key: D Major / Bilawal-inspired heroic progression (D -> Bm -> G -> A)
    const chords = [
      [146.83, 220.00, 293.66], // D5 / D
      [123.47, 185.00, 246.94], // Bm
      [98.00,  146.83, 196.00], // G
      [110.00, 164.81, 220.00], // A
    ];
    // Heroic uplifting chorus motif (Hz)
    const chorusLead = [
      587.33, 659.25, 739.99, 880.00, 739.99, 659.25, 587.33, 440.00,
      493.88, 587.33, 659.25, 739.99, 659.25, 587.33, 554.37, 440.00,
    ];
    // 16th/8th step = ~234ms (~128 BPM eighth-notes)
    this.musicTimer = setInterval(() => {
      if (this.musicMuted || !this.ctx || this.ctx.state !== 'running') return;
      const step = this.musicStep;
      const bar = Math.floor(step / 8);
      const pos = step % 8;
      // Cycle: 0-1 soft intro -> 2-3 build -> 4-11 epic chorus
      const phase = bar % 12;
      const chord = chords[bar % 4];

      // Warm cinematic string pad chord swell on each bar
      if (pos === 0) {
        const padVol = phase < 2 ? 0.016 : phase < 4 ? 0.022 : 0.028;
        chord.forEach((f) => this._playMusicTone(f, 1.85, 'triangle', padVol));
      }

      // Energetic Dhol / Indian Percussion pattern (Dagga bass + Tilli snap)
      if (phase >= 2) {
        const intense = phase >= 4;
        if (pos === 0 || pos === 3 || (intense && pos === 6)) {
          this._playDholBass(intense ? 0.075 : 0.048); // deep dhol dagga thump
        }
        if (pos === 2 || pos === 4 || (intense && (pos === 5 || pos === 7))) {
          this._playDholSnap(intense ? 0.036 : 0.02); // crisp tilli/ghungroo hit
        }
      }

      // Uplifting Heroic Lead Synth (soft echo in intro, full soaring melody in chorus)
      if (phase >= 4) {
        const note = chorusLead[step % chorusLead.length];
        if (pos % 2 === 0 || pos === 3 || pos === 7) {
          this._playMusicTone(note, 0.34, 'sawtooth', 0.018);
          this._playMusicTone(note * 0.5, 0.28, 'sine', 0.02);
        }
      } else if (pos === 0 || pos === 4) {
        const introNote = chorusLead[step % 4];
        this._playMusicTone(introNote, 0.55, 'sine', 0.02);
      }

      this.musicStep += 1;
    }, 234);
  }

  _playDholBass(volume = 0.065) {
    if (this.musicMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.16);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  _playDholSnap(volume = 0.028) {
    if (this.musicMuted || !this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * 0.065);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1850;
    filter.Q.value = 1.6;
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.08);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  _playMusicTone(freq, duration, type = 'sine', volume = 0.025) {
    if (this.musicMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  combinationBlast() {
    if (this.muted || !this.ctx) return;
    this._playNoise(0.42, 0.22, 1200);
    this._playTone(220, 880, 0.24, 'sawtooth', 0.13);
    this._playTone(880, 140, 0.38, 'triangle', 0.15, 0.12);
    this._playTone(587.33, 1174.66, 0.35, 'sine', 0.11, 0.08);
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) this.stopBikeEngine();
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  _playTone(freq, endFreq, duration, type = 'sine', volume = 0.14, delay = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  _playNoise(duration, volume = 0.12, filterFreq = 900) {
    if (this.muted || !this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const frameCount = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.1;

    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start(now);
    source.stop(now + duration + 0.02);
  }

  coin() {
    this._playTone(987, 1318, 0.08, 'triangle', 0.11);
    this._playTone(1318, 1760, 0.12, 'sine', 0.09, 0.045);
  }

  laneSwitch() {
    this._playTone(260, 380, 0.06, 'sine', 0.05);
  }

  jump() {
    this._playTone(190, 520, 0.16, 'triangle', 0.11);
  }

  slide() {
    this._playNoise(0.18, 0.08, 650);
    this._playTone(240, 110, 0.15, 'sine', 0.06);
  }

  powerup(type) {
    if (type === 'bulletBike') {
      this._playTone(140, 420, 0.25, 'sawtooth', 0.1);
      this._playTone(320, 640, 0.22, 'triangle', 0.12, 0.1);
      this.startBikeEngine();
    } else if (type === 'coinMagnet') {
      this._playTone(520, 780, 0.14, 'sine', 0.12);
      this._playTone(780, 1040, 0.18, 'sine', 0.12, 0.08);
    } else {
      // shield
      this._playTone(440, 660, 0.18, 'triangle', 0.12);
      this._playTone(660, 990, 0.25, 'sine', 0.12, 0.09);
    }
  }

  smash() {
    this._playNoise(0.22, 0.19, 420);
    this._playTone(160, 58, 0.18, 'sawtooth', 0.14);
  }

  shieldBreak() {
    this._playNoise(0.28, 0.16, 1800);
    this._playTone(900, 260, 0.26, 'triangle', 0.14);
  }

  crash() {
    this.stopBikeEngine();
    this._playNoise(0.35, 0.24, 240);
    this._playTone(120, 38, 0.35, 'sawtooth', 0.18);
  }

  zoneChange() {
    // Warm Indian major-5th inspired chime chord
    this._playTone(392, 392, 0.45, 'triangle', 0.09, 0.0);
    this._playTone(587.33, 587.33, 0.55, 'sine', 0.08, 0.1);
    this._playTone(783.99, 783.99, 0.65, 'sine', 0.07, 0.2);
  }

  click() {
    this._playTone(520, 680, 0.055, 'triangle', 0.07);
  }

  startBikeEngine() {
    if (this.muted || !this.ctx || this.bikeOsc) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    // Royal Bullet characteristic low thump
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(56, now);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(11, now);
    lfoGain.gain.setValueAtTime(14, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.25);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    lfo.start(now);

    this.bikeOsc = osc;
    this.bikeLfo = lfo;
    this.bikeGain = gain;
  }

  stopBikeEngine() {
    if (this.bikeOsc && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.bikeGain.gain.cancelScheduledValues(now);
        this.bikeGain.gain.setTargetAtTime(0.0001, now, 0.06);
        this.bikeOsc.stop(now + 0.2);
        this.bikeLfo.stop(now + 0.2);
      } catch {
        // Ignore already-stopped oscillator
      }
    }
    this.bikeOsc = null;
    this.bikeLfo = null;
    this.bikeGain = null;
  }
}
