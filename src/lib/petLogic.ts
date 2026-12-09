export interface PetStats {
  hunger: number;
  energy: number;
  mood: number;
}

export interface PetDecayInput extends PetStats {
  last_updated_at: string | Date | number;
}

export type PetEmotion = "happy" | "hungry" | "tired" | "sad" | "critical";

export type EvolutionStage = "Hatchling" | "SparkBot" | "MechaCore";

export const STAT_MIN = 0;
export const STAT_MAX = 100;

export const DECAY_RATES_PER_MIN = {
  hunger: 2,
  energy: 1.5,
  mood: 1,
} as const;

/**
 * Clamps and rounds a stat value to an integer within [0, 100].
 */
function clampStat(value: number): number {
  if (!Number.isFinite(value)) {
    return STAT_MIN;
  }
  return Math.min(STAT_MAX, Math.max(STAT_MIN, Math.round(value)));
}

/**
 * Clamps a raw stat input into [0, 100] without rounding before decay math.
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

/**
 * Computes decayed hunger (-2/min), energy (-1.5/min), and mood (-1/min)
 * from `pet.last_updated_at` to `nowMs`, rounded and clamped to [0, 100].
 */
export function calculateDecayedStats(
  pet: PetDecayInput,
  nowMs: number = Date.now()
): PetStats {
  const lastUpdatedMs = parseTimestampMs(pet.last_updated_at);
  const elapsedMinutes =
    Number.isFinite(lastUpdatedMs) && Number.isFinite(nowMs)
      ? Math.max(0, (nowMs - lastUpdatedMs) / 60_000)
      : 0;

  return {
    hunger: clampStat(
      clampInput(pet.hunger) - elapsedMinutes * DECAY_RATES_PER_MIN.hunger
    ),
    energy: clampStat(
      clampInput(pet.energy) - elapsedMinutes * DECAY_RATES_PER_MIN.energy
    ),
    mood: clampStat(
      clampInput(pet.mood) - elapsedMinutes * DECAY_RATES_PER_MIN.mood
    ),
  };
}

/**
 * Determines the pet's emotion from its lowest stat:
 * <20 -> "critical", <45 -> corresponding low state, else "happy".
 */
export function getPetEmotion(stats: PetStats): PetEmotion {
  const candidates: ReadonlyArray<readonly [number, Exclude<PetEmotion, "happy" | "critical">]> = [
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
