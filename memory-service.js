/**
 * Zentrale Konfiguration — EINZIGE Stelle für Magic Numbers.
 * WARUM hier? Damit Balancing-Änderungen nur an einer Stelle nötig sind.
 */

// --- Bedürfnis-Grenzen (0–100) ---
export const NEEDS = {
  MAX: 100,
  MIN: 0,
  WARNING_THRESHOLD: 30,  // Ab hier wird das Pet unglücklich
  CRITICAL_THRESHOLD: 15, // Ab hier droht Krankheit
};

// --- Bedürfnis-Decay pro Minute ---
export const DECAY_RATES = {
  hunger:    0.8,
  thirst:    1.0,   // Durst sinkt schneller als Hunger
  energy:    0.5,
  happiness: 0.4,
  hygiene:   0.3,
  bladder:   1.2,   // Blase füllt sich am schnellsten
};

// --- Aktions-Effekte (wie viel eine Aktion auffüllt) ---
export const ACTION_EFFECTS = {
  feed:    { hunger: 30, bladder: -10 },
  drink:   { thirst: 35, bladder: -15 },
  toilet:  { bladder: 40, hygiene: -5 },
  sleep:   { energy: 50, hunger: -10, thirst: -10 },
  play:    { happiness: 25, energy: -15, hunger: -5 },
  wash:    { hygiene: 40, happiness: 5 },
};

// --- Stimmungs-Schwellen ---
export const MOOD_THRESHOLDS = {
  ECSTATIC: 85,
  HAPPY: 65,
  NEUTRAL: 45,
  SAD: 25,
  // Unter 25 = MISERABLE
};

// --- Lifecycle / Alter ---
export const LIFECYCLE = {
  TICK_INTERVAL_MS: 60_000,       // Jede Minute ein Tick
  SAVE_INTERVAL_MS: 30_000,       // Alle 30s speichern
  AGE_PER_TICK: 1,                // +1 Minute Alter pro Tick
  EVOLUTION_THRESHOLDS: [0, 60, 360, 1440, 4320], // Minuten → Baby, Kind, Teen, Adult, Elder
};

// --- AI / DeepSeek Config ---
export const AI_CONFIG = {
  API_URL: 'https://api.deepseek.com/chat/completions',
  MODEL: 'deepseek-chat',
  MAX_TOKENS: 300,
  TEMPERATURE: 0.9,
  // API-Key wird zur Laufzeit vom User eingegeben
  STORAGE_KEY: 'tamagotchi_deepseek_key',
};

// --- LocalStorage Keys ---
export const STORAGE_KEYS = {
  PET_STATE: 'tamagotchi_pet_state',
  MEMORY: 'tamagotchi_memory',
  CHAT_HISTORY: 'tamagotchi_chat_history',
  API_KEY: 'tamagotchi_deepseek_key',
  PET_NAME: 'tamagotchi_pet_name',
};

// --- Evolutionsstufen-Namen ---
export const EVOLUTION_STAGES = ['🥒', '🐣', '🐥', '🐔', '🦅'];
export const EVOLUTION_NAMES = ['Ei', 'Baby', 'Kind', 'Erwachsen', 'Weise'];
