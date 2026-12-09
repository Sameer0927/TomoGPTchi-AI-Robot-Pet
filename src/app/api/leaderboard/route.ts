import { connection, NextResponse } from "next/server";
import {
  getDominantTrait,
  getEmotionalWeather,
  getEvolutionStage,
  getPetEmotion,
  type EvolutionStage,
  type PersonalityTrait,
  type PetEmotion,
  type EmotionalWeather,
} from "@/lib/petLogic";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

interface PublicPetRow {
  id: string;
  name: string;
  stage: EvolutionStage;
  mood: number;
  xp: number;
  hunger: number;
  energy: number;
  loneliness: number;
  trust: number;
  personality: unknown;
  last_updated_at: string;
  created_at: string;
}

export interface LeaderboardEntry {
  rank: number;
  id: string;
  name: string;
  stage: EvolutionStage;
  mood: number;
  xp: number;
  emotion: PetEmotion;
  weather: EmotionalWeather;
  dominantTrait: PersonalityTrait;
  created_at: string;
}

export async function GET() {
  await connection();

  try {
    const { data, error } = await supabaseAdmin
      .from("pets")
      .select(
        "id, name, stage, mood, xp, hunger, energy, loneliness, trust, personality, last_updated_at, created_at"
      )
      .order("mood", { ascending: false })
      .order("xp", { ascending: false })
      .limit(10)
      .returns<PublicPetRow[]>();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const leaderboard: LeaderboardEntry[] = (data ?? []).map((row, index) => ({
      rank: index + 1,
      id: row.id,
      name: row.name,
      stage: getEvolutionStage(row.xp),
      mood: row.mood,
      xp: row.xp,
      emotion: getPetEmotion({
        hunger: row.hunger,
        energy: row.energy,
        mood: row.mood,
      }),
      weather: getEmotionalWeather({
        hunger: row.hunger,
        energy: row.energy,
        mood: row.mood,
        loneliness: row.loneliness,
      }),
      dominantTrait: getDominantTrait(row.personality),
      created_at: row.created_at,
    }));

    return NextResponse.json({ leaderboard });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load leaderboard.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
