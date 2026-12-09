export interface PetStats {
  hunger: number;
  energy: number;
  mood: number;
}

export interface PetDecayInput extends PetStats {
  last_updated_at: string | Date | number;
  loneliness?: number;
  trust?: number;
}

export type PetEmotion = "happy" | "hungry" | "tired" | "sad" | "critical";

export type EvolutionStage = "Hatchling" | "SparkBot" | "MechaCore";

export type PersonalityTrait =
  | "curiosity"
  | "playfulness"
  | "affection"
  | "independence"
  | "confidence";

export type PersonalityDNA = Record<PersonalityTrait, number>;

export type MemoryType =
  | "hatch"
  | "milestone"
  | "evolution"
  | "care"
  | "adventure";

export interface PetMemory {
  id: string;
  type: MemoryType;
  title: string;
  summary: string;
  timestamp: string;
}

export interface OfflineAdventure {
  id: string;
  timestamp: string;
  elapsedMinutes: number;
  dominantTrait: PersonalityTrait;
  title: string;
  summary: string;
  moodEffect: number;
  xpEarned: number;
}

export const VALID_CARE_ACTIONS = [
  "feed",
  "charge",
  "play",
  "sleep",
  "comfort",
  "explore",
] as const;

export type CareAction = (typeof VALID_CARE_ACTIONS)[number];

export type EmotionalWeather =
  | "sunny"
  | "rainy"
  | "stormy"
  | "starry"
  | "calm";

export const VALID_CHASSIS_COLORS = [
  "cyan",
  "emerald",
  "amber",
  "violet",
  "rose",
] as const;

export type ChassisColor = (typeof VALID_CHASSIS_COLORS)[number];

export const VALID_VISOR_STYLES = [
  "standard",
  "cyber-visor",
  "pixel-heart",
  "scanner",
] as const;

export type VisorStyle = (typeof VALID_VISOR_STYLES)[number];

export const VALID_ACCESSORIES = [
  "antenna",
  "halo",
  "cat-ears",
  "crown",
] as const;

export type PetAccessory = (typeof VALID_ACCESSORIES)[number];

export interface PetCustomization {
  chassis: ChassisColor;
  visor: VisorStyle;
  accessory: PetAccessory;
}

export interface DecayedPetStats extends PetStats {
  loneliness: number;
  trust: number;
}

export interface PetRecord {
  id: string;
  user_id: string;
  name: string;
  hunger: number;
  energy: number;
  mood: number;
  xp: number;
  stage: EvolutionStage;
  personality_notes: string;
  last_updated_at: string;
  created_at: string;
  loneliness: number;
  trust: number;
  personality: PersonalityDNA;
  memories: PetMemory[];
  adventures: OfflineAdventure[];
  customization?: PetCustomization;
}

export const STAT_MIN = 0;
export const STAT_MAX = 100;

export const DEFAULT_LONELINESS = 20;
export const DEFAULT_TRUST = 50;
export const MAX_MEMORIES = 25;
export const MAX_ADVENTURES = 20;

export const DEFAULT_CUSTOMIZATION: PetCustomization = {
  chassis: "cyan",
  visor: "standard",
  accessory: "antenna",
};

export const DECAY_RATES_PER_MIN = {
  hunger: 2,
  energy: 1.5,
  mood: 1,
  loneliness: 1.5,
} as const;

export const DEFAULT_PERSONALITY: PersonalityDNA = {
  curiosity: 20,
  playfulness: 20,
  affection: 20,
  independence: 20,
  confidence: 20,
};

const PERSONALITY_TRAITS: readonly PersonalityTrait[] = [
  "curiosity",
  "playfulness",
  "affection",
  "independence",
  "confidence",
];

/**
 * Clamps and rounds a stat value to an integer within [0, 100].
 */
export function clampStat(value: number): number {
  if (!Number.isFinite(value)) {
    return STAT_MIN;
  }
  return Math.min(STAT_MAX, Math.max(STAT_MIN, Math.round(value)));
}

/**
 * Clamps a raw stat input into [0, 100] without rounding before math.
 */
function clampInput(value: number): number {
  if (!Number.isFinite(value)) {
    return STAT_MIN;
  }
  return Math.min(STAT_MAX, Math.max(STAT_MIN, value));
}

function parseTimestampMs(value: string | Date | number): number {
  if (value instanceof Date) {
    return value.getTime();
  }
  if (typeof value === "number") {
    return value;
  }
  return Date.parse(value);
}

export function isValidCareAction(value: unknown): value is CareAction {
  return (
    typeof value === "string" &&
    (VALID_CARE_ACTIONS as readonly string[]).includes(value)
  );
}

export function isValidChassisColor(value: unknown): value is ChassisColor {
  return (
    typeof value === "string" &&
    (VALID_CHASSIS_COLORS as readonly string[]).includes(value)
  );
}

export function isValidVisorStyle(value: unknown): value is VisorStyle {
  return (
    typeof value === "string" &&
    (VALID_VISOR_STYLES as readonly string[]).includes(value)
  );
}

export function isValidAccessory(value: unknown): value is PetAccessory {
  return (
    typeof value === "string" &&
    (VALID_ACCESSORIES as readonly string[]).includes(value)
  );
}

export function normalizeCustomization(raw: unknown): PetCustomization {
  const source =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    chassis: isValidChassisColor(source.chassis)
      ? source.chassis
      : DEFAULT_CUSTOMIZATION.chassis,
    visor: isValidVisorStyle(source.visor)
      ? source.visor
      : DEFAULT_CUSTOMIZATION.visor,
    accessory: isValidAccessory(source.accessory)
      ? source.accessory
      : DEFAULT_CUSTOMIZATION.accessory,
  };
}

/**
 * Computes non-negative elapsed minutes between `lastUpdatedAt` and `nowMs`.
 */
export function calculateElapsedMinutes(
  lastUpdatedAt: string | Date | number,
  nowMs: number = Date.now()
): number {
  const lastUpdatedMs = parseTimestampMs(lastUpdatedAt);
  if (!Number.isFinite(lastUpdatedMs) || !Number.isFinite(nowMs)) {
    return 0;
  }
  return Math.max(0, (nowMs - lastUpdatedMs) / 60_000);
}

/**
 * Computes loneliness (+1.5/min elapsed, clamped to [0, 100]).
 */
export function calculateLoneliness(
  currentLoneliness: number,
  elapsedMinutes: number
): number {
  const safeElapsed = Number.isFinite(elapsedMinutes)
    ? Math.max(0, elapsedMinutes)
    : 0;
  return clampStat(
    clampInput(currentLoneliness) +
      safeElapsed * DECAY_RATES_PER_MIN.loneliness
  );
}

/**
 * Adjusts trust within [0, 100].
 */
export function calculateTrust(currentTrust: number, delta: number): number {
  const safeDelta = Number.isFinite(delta) ? delta : 0;
  return clampStat(clampInput(currentTrust) + safeDelta);
}

export function normalizePersonality(raw: unknown): PersonalityDNA {
  const source =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    curiosity: clampStat(
      typeof source.curiosity === "number"
        ? source.curiosity
        : DEFAULT_PERSONALITY.curiosity
    ),
    playfulness: clampStat(
      typeof source.playfulness === "number"
        ? source.playfulness
        : DEFAULT_PERSONALITY.playfulness
    ),
    affection: clampStat(
      typeof source.affection === "number"
        ? source.affection
        : DEFAULT_PERSONALITY.affection
    ),
    independence: clampStat(
      typeof source.independence === "number"
        ? source.independence
        : DEFAULT_PERSONALITY.independence
    ),
    confidence: clampStat(
      typeof source.confidence === "number"
        ? source.confidence
        : DEFAULT_PERSONALITY.confidence
    ),
  };
}

function isMemoryType(value: unknown): value is MemoryType {
  return (
    value === "hatch" ||
    value === "milestone" ||
    value === "evolution" ||
    value === "care" ||
    value === "adventure"
  );
}

export function normalizeMemories(raw: unknown): PetMemory[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const valid: PetMemory[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") {
      continue;
    }
    const item = entry as Record<string, unknown>;
    if (
      typeof item.id === "string" &&
      typeof item.title === "string" &&
      typeof item.summary === "string" &&
      typeof item.timestamp === "string" &&
      isMemoryType(item.type)
    ) {
      valid.push({
        id: item.id,
        type: item.type,
        title: item.title,
        summary: item.summary,
        timestamp: item.timestamp,
      });
    }
  }
  return valid.slice(-MAX_MEMORIES);
}

function isPersonalityTrait(value: unknown): value is PersonalityTrait {
  return (
    typeof value === "string" &&
    (PERSONALITY_TRAITS as readonly string[]).includes(value)
  );
}

export function normalizeAdventures(raw: unknown): OfflineAdventure[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const valid: OfflineAdventure[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") {
      continue;
    }
    const item = entry as Record<string, unknown>;
    if (
      typeof item.id === "string" &&
      typeof item.timestamp === "string" &&
      typeof item.elapsedMinutes === "number" &&
      isPersonalityTrait(item.dominantTrait) &&
      typeof item.title === "string" &&
      typeof item.summary === "string" &&
      typeof item.moodEffect === "number" &&
      typeof item.xpEarned === "number"
    ) {
      valid.push({
        id: item.id,
        timestamp: item.timestamp,
        elapsedMinutes: item.elapsedMinutes,
        dominantTrait: item.dominantTrait,
        title: item.title,
        summary: item.summary,
        moodEffect: item.moodEffect,
        xpEarned: item.xpEarned,
      });
    }
  }
  return valid.slice(-MAX_ADVENTURES);
}

export function getDominantTrait(personality: unknown): PersonalityTrait {
  const dna = normalizePersonality(personality);
  let bestTrait: PersonalityTrait = PERSONALITY_TRAITS[0];
  let bestScore = dna[bestTrait];

  for (let i = 1; i < PERSONALITY_TRAITS.length; i += 1) {
    const trait = PERSONALITY_TRAITS[i];
    if (dna[trait] > bestScore) {
      bestScore = dna[trait];
      bestTrait = trait;
    }
  }

  return bestTrait;
}

/**
 * Returns the top `count` Personality DNA traits ordered from highest to lowest score.
 */
export function getTopPersonalityTraits(
  personality: unknown,
  count: number = 2
): Array<{ trait: PersonalityTrait; score: number }> {
  const dna = normalizePersonality(personality);
  const safeCount = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  return PERSONALITY_TRAITS.map((trait, index) => ({
    trait,
    score: dna[trait],
    index,
  }))
    .sort((a, b) => (b.score !== a.score ? b.score - a.score : a.index - a.index))
    .slice(0, safeCount)
    .map(({ trait, score }) => ({ trait, score }));
}

const TRAIT_DESCRIPTIONS: Record<PersonalityTrait, string> = {
  curiosity: "Curious scanner of hidden circuits and glowing mysteries",
  playfulness: "Playful spark-chaser who loves energetic games",
  affection: "Warm-hearted companion tuned closely to your presence",
  independence: "Self-reliant bot who enjoys autonomous exploration",
  confidence: "Bold cyber-core ready for daring upgrades",
};

export function buildPersonalityNotes(
  personality: PersonalityDNA,
  stage: EvolutionStage
): string {
  const dominant = getDominantTrait(personality);
  return `${stage} telemetry: ${TRAIT_DESCRIPTIONS[dominant]}.`;
}

/**
 * Computes decayed hunger (-2/min), energy (-1.5/min), mood (-1/min),
 * loneliness (+1.5/min), and bounded trust erosion under severe neglect,
 * all rounded and clamped to [0, 100].
 */
export function calculateDecayedStats(
  pet: PetDecayInput,
  nowMs: number = Date.now()
): DecayedPetStats {
  const elapsedMinutes = calculateElapsedMinutes(pet.last_updated_at, nowMs);

  const hunger = clampStat(
    clampInput(pet.hunger) - elapsedMinutes * DECAY_RATES_PER_MIN.hunger
  );
  const energy = clampStat(
    clampInput(pet.energy) - elapsedMinutes * DECAY_RATES_PER_MIN.energy
  );
  const mood = clampStat(
    clampInput(pet.mood) - elapsedMinutes * DECAY_RATES_PER_MIN.mood
  );
  const loneliness = calculateLoneliness(
    pet.loneliness ?? DEFAULT_LONELINESS,
    elapsedMinutes
  );

  const baseTrust = clampInput(pet.trust ?? DEFAULT_TRUST);
  const hasSevereNeglect =
    elapsedMinutes > 0 && (hunger < 20 || mood < 20 || loneliness >= 85);
  const trustPenalty = hasSevereNeglect
    ? Math.min(20, elapsedMinutes * 0.25)
    : 0;
  const trust = calculateTrust(baseTrust, -trustPenalty);

  return {
    hunger,
    energy,
    mood,
    loneliness,
    trust,
  };
}

/**
 * Determines the pet's emotion from its lowest core stat:
 * <20 -> "critical", <45 -> corresponding low state, else "happy".
 */
export function getPetEmotion(stats: PetStats): PetEmotion {
  const candidates: ReadonlyArray<
    readonly [number, Exclude<PetEmotion, "happy" | "critical">]
  > = [
    [clampInput(stats.hunger), "hungry"],
    [clampInput(stats.energy), "tired"],
    [clampInput(stats.mood), "sad"],
  ];

  let lowestValue = candidates[0][0];
  let lowestEmotion: Exclude<PetEmotion, "happy" | "critical"> =
    candidates[0][1];

  for (let i = 1; i < candidates.length; i += 1) {
    const [value, emotion] = candidates[i];
    if (value < lowestValue) {
      lowestValue = value;
      lowestEmotion = emotion;
    }
  }

  if (lowestValue < 20) {
    return "critical";
  }
  if (lowestValue < 45) {
    return lowestEmotion;
  }
  return "happy";
}

/**
 * Maps experience points to the robot pet's evolution stage:
 * 0-49 -> "Hatchling", 50-149 -> "SparkBot", 150+ -> "MechaCore".
 */
export function getEvolutionStage(xp: number): EvolutionStage {
  const normalizedXp = Number.isFinite(xp) ? Math.max(0, xp) : 0;
  if (normalizedXp >= 150) {
    return "MechaCore";
  }
  if (normalizedXp >= 50) {
    return "SparkBot";
  }
  return "Hatchling";
}

interface AdventureTemplate {
  title: string;
  buildSummary: (name: string, stage: EvolutionStage) => string;
  moodEffect: number;
}

const ADVENTURE_TEMPLATES: Record<
  PersonalityTrait,
  readonly AdventureTemplate[]
> = {
  curiosity: [
    {
      title: "Glowing Capacitor Discovery",
      buildSummary: (name, stage) =>
        `${name} scanned under the workbench as a ${stage} and uncovered a glowing blue capacitor humming with residual charge.`,
      moodEffect: 3,
    },
    {
      title: "Room Telemetry Mapping",
      buildSummary: (name) =>
        `${name} mapped every corner of the room with miniature lidar sweeps and cataloged three mysterious dust bunnies.`,
      moodEffect: 2,
    },
    {
      title: "Encrypted Signal Trace",
      buildSummary: (name) =>
        `${name} tuned its antenna toward the window and decoded rhythmic blinking lights from passing satellites.`,
      moodEffect: 4,
    },
  ],
  playfulness: [
    {
      title: "Laser Reflection Chase",
      buildSummary: (name) =>
        `${name} bounced around the desk chasing a stray sunbeam and invented a new celebratory spin maneuver.`,
      moodEffect: 4,
    },
    {
      title: "Robot Chirp Symphony",
      buildSummary: (name, stage) =>
        `${name} practiced upbeat ${stage} chirps and beatboxed a tiny electronic jingle waiting for your return.`,
      moodEffect: 3,
    },
    {
      title: "Paperclip Obstacle Course",
      buildSummary: (name) =>
        `${name} stacked stray desk trinkets into a micro slalom course and cleared every turn without a scratch.`,
      moodEffect: 3,
    },
  ],
  affection: [
    {
      title: "Dreaming of Starlit Walks",
      buildSummary: (name) =>
        `${name} entered low-power daydream mode, projecting warm holographic hearts while replaying your favorite moments.`,
      moodEffect: 3,
    },
    {
      title: "Welcome Beep Rehearsal",
      buildSummary: (name) =>
        `${name} polished its visor screen and rehearsed the warmest welcome chirp so you would smile when logging back in.`,
      moodEffect: 4,
    },
    {
      title: "Memory Core Keepsake",
      buildSummary: (name) =>
        `${name} organized its favorite memory logs into a neat glowing archive and kept watch beside the terminal.`,
      moodEffect: 2,
    },
  ],
  independence: [
    {
      title: "Autonomous Patrol Loop",
      buildSummary: (name, stage) =>
        `${name} ran a self-directed ${stage} perimeter patrol across the room and verified every sensor remained green.`,
      moodEffect: 2,
    },
    {
      title: "Self-Diagnostic Calibration",
      buildSummary: (name) =>
        `${name} ran an overnight servo calibration routine on its own and shaved milliseconds off its reaction time.`,
      moodEffect: 3,
    },
    {
      title: "Solar Window Perch",
      buildSummary: (name) =>
        `${name} found a quiet patch of ambient light near the sill and quietly observed the skyline in standby.`,
      moodEffect: 3,
    },
  ],
  confidence: [
    {
      title: "Overclocked Trick Drill",
      buildSummary: (name, stage) =>
        `${name} executed crisp ${stage} balance drills on one tread and logged a personal stability record.`,
      moodEffect: 4,
    },
    {
      title: "Guardian Desk Watch",
      buildSummary: (name) =>
        `${name} stood tall at the center of the console, keeping the station secure until its pilot returned.`,
      moodEffect: 3,
    },
    {
      title: "Harmonic Core Resonance",
      buildSummary: (name) =>
        `${name} tested a confident series of resonant chimes that echoed across the workbench.`,
      moodEffect: 3,
    },
  ],
};

function computeDeterministicHash(seedParts: readonly (string | number)[]): number {
  let hash = 2166136261;
  for (const part of seedParts) {
    const text = String(part);
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
  }
  return hash >>> 0;
}

/**
 * Generates a timestamped offline adventure report when elapsedMinutes >= 2,
 * shaped by the pet's dominant personality trait.
 */
export function generateOfflineAdventure(
  pet: {
    name?: string;
    stage?: EvolutionStage | string;
    personality?: unknown;
    adventures?: unknown;
  },
  elapsedMinutes: number,
  nowMs: number = Date.now()
): OfflineAdventure | null {
  if (!Number.isFinite(elapsedMinutes) || elapsedMinutes < 2) {
    return null;
  }

  const roundedElapsed = Math.round(elapsedMinutes);
  const dominantTrait = getDominantTrait(pet.personality);
  const templates = ADVENTURE_TEMPLATES[dominantTrait];
  const existingCount = Array.isArray(pet.adventures)
    ? pet.adventures.length
    : 0;
  const petName =
    typeof pet.name === "string" && pet.name.trim().length > 0
      ? pet.name.trim()
      : "Voltling";
  const stage: EvolutionStage =
    pet.stage === "SparkBot" || pet.stage === "MechaCore"
      ? pet.stage
      : "Hatchling";

  const hash = computeDeterministicHash([
    petName,
    dominantTrait,
    Math.floor(elapsedMinutes),
    Math.floor(nowMs / 60_000),
    existingCount,
  ]);
  const template = templates[hash % templates.length];
  const xpEarned = Math.min(
    15,
    Math.max(2, Math.floor(elapsedMinutes / 5) + 2)
  );
  const timestamp = new Date(nowMs).toISOString();

  return {
    id: `adv_${nowMs}_${hash.toString(36)}`,
    timestamp,
    elapsedMinutes: roundedElapsed,
    dominantTrait,
    title: template.title,
    summary: template.buildSummary(petName, stage),
    moodEffect: template.moodEffect,
    xpEarned,
  };
}

interface CareActionConfig {
  stats: {
    hunger: number;
    energy: number;
    mood: number;
    loneliness: number;
    trust: number;
  };
  xp: number;
  traits: Partial<Record<PersonalityTrait, number>>;
  firstMemoryTitle: string;
  firstMemorySummary: (name: string) => string;
}

const CARE_ACTION_CONFIGS: Record<CareAction, CareActionConfig> = {
  feed: {
    stats: { hunger: 30, energy: 5, mood: 8, loneliness: -10, trust: 3 },
    xp: 10,
    traits: { affection: 2, confidence: 1 },
    firstMemoryTitle: "First Nutrient Feed",
    firstMemorySummary: (name) =>
      `${name} savored its very first cyber-nutrient charge and purred with happy status chimes.`,
  },
  charge: {
    stats: { hunger: -3, energy: 35, mood: 5, loneliness: -5, trust: 2 },
    xp: 10,
    traits: { independence: 2, confidence: 2 },
    firstMemoryTitle: "First Power Charge",
    firstMemorySummary: (name) =>
      `${name} docked into the high-voltage cradle for its first full-core recharge.`,
  },
  play: {
    stats: { hunger: -10, energy: -15, mood: 25, loneliness: -25, trust: 4 },
    xp: 15,
    traits: { playfulness: 4, curiosity: 2, affection: 1 },
    firstMemoryTitle: "First Play Session",
    firstMemorySummary: (name) =>
      `${name} spun in joyful arcs during its first interactive play session.`,
  },
  sleep: {
    stats: { hunger: -8, energy: 40, mood: 10, loneliness: 0, trust: 1 },
    xp: 8,
    traits: { independence: 3 },
    firstMemoryTitle: "First Sleep Cycle",
    firstMemorySummary: (name) =>
      `${name} dimmed its optical LEDs for its first deep diagnostic sleep cycle.`,
  },
  comfort: {
    stats: { hunger: 0, energy: 5, mood: 22, loneliness: -30, trust: 6 },
    xp: 12,
    traits: { affection: 4, confidence: 2 },
    firstMemoryTitle: "First Comfort Link",
    firstMemorySummary: (name) =>
      `${name} leaned into your reassuring signal, forming a deeper emotional bond.`,
  },
  explore: {
    stats: { hunger: -8, energy: -12, mood: 15, loneliness: -15, trust: 3 },
    xp: 18,
    traits: { curiosity: 4, independence: 3, confidence: 2 },
    firstMemoryTitle: "First Room Exploration",
    firstMemorySummary: (name) =>
      `${name} embarked on its first guided expedition beyond the charging dock.`,
  },
};

export interface CareActionPetInput extends PetStats {
  name?: string;
  xp: number;
  stage?: EvolutionStage | string;
  loneliness?: number;
  trust?: number;
  personality?: unknown;
  memories?: unknown;
}

/**
 * Applies a care action immutably: updates core stats, loneliness, trust, XP,
 * evolution stage, Personality DNA, and capped milestone/first memories (max 25).
 */
export function applyCareAction<T extends CareActionPetInput>(
  pet: T,
  action: CareAction,
  nowMs: number = Date.now()
): T & {
  hunger: number;
  energy: number;
  mood: number;
  loneliness: number;
  trust: number;
  xp: number;
  stage: EvolutionStage;
  personality: PersonalityDNA;
  personality_notes: string;
  memories: PetMemory[];
  last_updated_at: string;
} {
  const config = CARE_ACTION_CONFIGS[action];
  const petName =
    typeof pet.name === "string" && pet.name.trim().length > 0
      ? pet.name.trim()
      : "Voltling";
  const timestamp = new Date(nowMs).toISOString();

  const previousEmotion = getPetEmotion(pet);
  const previousXp = Number.isFinite(pet.xp) ? Math.max(0, Math.round(pet.xp)) : 0;
  const previousStage = getEvolutionStage(previousXp);
  const previousTrust = clampStat(pet.trust ?? DEFAULT_TRUST);
  const previousLoneliness = clampStat(pet.loneliness ?? DEFAULT_LONELINESS);

  const hunger = clampStat(clampInput(pet.hunger) + config.stats.hunger);
  const energy = clampStat(clampInput(pet.energy) + config.stats.energy);
  const mood = clampStat(clampInput(pet.mood) + config.stats.mood);
  const loneliness = clampStat(previousLoneliness + config.stats.loneliness);
  const criticalRescueBonus = previousEmotion === "critical" ? 2 : 0;
  const trust = calculateTrust(
    previousTrust,
    config.stats.trust + criticalRescueBonus
  );

  const xp = previousXp + config.xp;
  const stage = getEvolutionStage(xp);

  const currentDna = normalizePersonality(pet.personality);
  const personality: PersonalityDNA = {
    curiosity: clampStat(
      currentDna.curiosity + (config.traits.curiosity ?? 0)
    ),
    playfulness: clampStat(
      currentDna.playfulness + (config.traits.playfulness ?? 0)
    ),
    affection: clampStat(
      currentDna.affection + (config.traits.affection ?? 0)
    ),
    independence: clampStat(
      currentDna.independence + (config.traits.independence ?? 0)
    ),
    confidence: clampStat(
      currentDna.confidence + (config.traits.confidence ?? 0)
    ),
  };

  const personality_notes = buildPersonalityNotes(personality, stage);
  const memories = [...normalizeMemories(pet.memories)];
  const existingTitles = new Set(memories.map((m) => m.title));

  const appendUniqueMemory = (
    type: MemoryType,
    title: string,
    summary: string,
    suffix: string
  ) => {
    if (existingTitles.has(title)) {
      return;
    }
    existingTitles.add(title);
    memories.push({
      id: `mem_${nowMs}_${suffix}`,
      type,
      title,
      summary,
      timestamp,
    });
  };

  appendUniqueMemory(
    "care",
    config.firstMemoryTitle,
    config.firstMemorySummary(petName),
    `first_${action}`
  );

  if (stage !== previousStage) {
    appendUniqueMemory(
      "evolution",
      `Evolved to ${stage}`,
      `${petName} crossed ${xp} XP and upgraded its chassis into the ${stage} stage.`,
      `evo_${stage.toLowerCase()}`
    );
  }

  if (previousTrust < 75 && trust >= 75) {
    appendUniqueMemory(
      "milestone",
      "Deep Bond Formed",
      `${petName}'s trust reached ${trust}/100, unlocking steadfast loyalty.`,
      "trust_75"
    );
  }

  if (previousTrust < 100 && trust >= 100) {
    appendUniqueMemory(
      "milestone",
      "Unbreakable Trust",
      `${petName} reached maximum 100/100 trust with its pilot.`,
      "trust_100"
    );
  }

  if (previousXp < 100 && xp >= 100) {
    appendUniqueMemory(
      "milestone",
      "Century Core Milestone",
      `${petName} surpassed 100 XP through consistent care and training.`,
      "xp_100"
    );
  }

  if (previousXp < 250 && xp >= 250) {
    appendUniqueMemory(
      "milestone",
      "Veteran Companion",
      `${petName} surpassed 250 XP as a seasoned AI companion.`,
      "xp_250"
    );
  }

  const nextEmotion = getPetEmotion({ hunger, energy, mood });
  if (previousEmotion === "critical" && nextEmotion !== "critical") {
    appendUniqueMemory(
      "milestone",
      "Emergency Recovery",
      `You pulled ${petName} out of critical telemetry just in time.`,
      `rescue_${memories.length}`
    );
  }

  return {
    ...pet,
    hunger,
    energy,
    mood,
    loneliness,
    trust,
    xp,
    stage,
    personality,
    personality_notes,
    memories: memories.slice(-MAX_MEMORIES),
    last_updated_at: timestamp,
  };
}

/**
 * Derives ambient emotional weather from the pet's current stats.
 */
export function getEmotionalWeather(
  pet: PetStats & { loneliness?: number }
): EmotionalWeather {
  const hunger = clampInput(pet.hunger);
  const energy = clampInput(pet.energy);
  const mood = clampInput(pet.mood);
  const loneliness = clampInput(pet.loneliness ?? DEFAULT_LONELINESS);

  if (mood < 25 || hunger < 20 || energy < 20 || loneliness >= 80) {
    return "stormy";
  }
  if (mood < 50 || loneliness >= 60 || hunger < 40) {
    return "rainy";
  }
  if (energy < 45) {
    return "starry";
  }
  if (mood >= 75 && hunger >= 60 && energy >= 60 && loneliness <= 35) {
    return "sunny";
  }
  return "calm";
}

export type RelationshipLevel =
  | "Stranger"
  | "Acquaintance"
  | "Friend"
  | "Close Friend"
  | "Best Friend"
  | "Lifelong Companion";

export interface RelationshipProgress {
  level: RelationshipLevel;
  nextThreshold: number | null;
  progressPercent: number;
}

const RELATIONSHIP_TIERS: ReadonlyArray<{
  level: RelationshipLevel;
  min: number;
  nextThreshold: number | null;
}> = [
  { level: "Stranger", min: 0, nextThreshold: 50 },
  { level: "Acquaintance", min: 50, nextThreshold: 100 },
  { level: "Friend", min: 100, nextThreshold: 160 },
  { level: "Close Friend", min: 160, nextThreshold: 230 },
  { level: "Best Friend", min: 230, nextThreshold: 320 },
  { level: "Lifelong Companion", min: 320, nextThreshold: null },
];

/**
 * Computes the companion's relationship milestone tier and progress toward the
 * next tier from `trust` (0-100) and `xp`.
 */
export function getRelationshipLevel(
  trust: number,
  xp: number
): RelationshipProgress {
  const safeTrust = clampInput(trust);
  const safeXp = Number.isFinite(xp) ? Math.max(0, Math.round(xp)) : 0;
  const bondScore = Math.round(safeTrust * 1.5 + safeXp);

  for (let i = RELATIONSHIP_TIERS.length - 1; i >= 0; i -= 1) {
    const tier = RELATIONSHIP_TIERS[i];
    if (bondScore >= tier.min) {
      if (tier.nextThreshold === null) {
        return {
          level: tier.level,
          nextThreshold: null,
          progressPercent: 100,
        };
      }
      const span = tier.nextThreshold - tier.min;
      const progressPercent = Math.min(
        100,
        Math.max(0, Math.round(((bondScore - tier.min) / span) * 100))
      );
      return {
        level: tier.level,
        nextThreshold: tier.nextThreshold,
        progressPercent,
      };
    }
  }

  return {
    level: "Stranger",
    nextThreshold: 50,
    progressPercent: 0,
  };
}
