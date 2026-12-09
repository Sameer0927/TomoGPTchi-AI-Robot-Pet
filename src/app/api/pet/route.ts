import { NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/authServer";
import {
  buildPersonalityNotes,
  calculateDecayedStats,
  calculateElapsedMinutes,
  clampStat,
  generateOfflineAdventure,
  getEmotionalWeather,
  getEvolutionStage,
  getPetEmotion,
  MAX_ADVENTURES,
  MAX_MEMORIES,
  normalizeAdventures,
  normalizeMemories,
  normalizePersonality,
  type PetMemory,
  type PetRecord,
} from "@/lib/petLogic";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET(request: Request) {
  const auth = await authenticateRequest(request);
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const { data: petRow, error: fetchError } = await supabaseAdmin
      .from("pets")
      .select("*")
      .eq("user_id", auth.user.id)
      .maybeSingle<PetRecord>();

    if (fetchError) {
      return NextResponse.json(
        { error: fetchError.message },
        { status: 500 }
      );
    }

    if (!petRow) {
      return NextResponse.json(
        { error: "No pet found for this user.", pet: null },
        { status: 404 }
      );
    }

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const personality = normalizePersonality(petRow.personality);
    const memories = [...normalizeMemories(petRow.memories)];
    const adventures = [...normalizeAdventures(petRow.adventures)];

    const elapsedMinutes = calculateElapsedMinutes(
      petRow.last_updated_at,
      nowMs
    );
    const decayed = calculateDecayedStats(petRow, nowMs);
    const offlineReport = generateOfflineAdventure(
      {
        name: petRow.name,
        stage: petRow.stage,
        personality,
        adventures,
      },
      elapsedMinutes,
      nowMs
    );

    const previousXp = Number.isFinite(petRow.xp)
      ? Math.max(0, Math.round(petRow.xp))
      : 0;
    const previousStage = getEvolutionStage(previousXp);

    let nextMood = decayed.mood;
    let nextXp = previousXp;
    let nextAdventures = adventures;

    if (offlineReport) {
      nextMood = clampStat(decayed.mood + offlineReport.moodEffect);
      nextXp = previousXp + offlineReport.xpEarned;
      nextAdventures = [...adventures, offlineReport].slice(-MAX_ADVENTURES);

      const hasAdventureMemory = memories.some(
        (m) => m.type === "adventure"
      );
      if (!hasAdventureMemory) {
        const firstAdventureMemory: PetMemory = {
          id: `mem_${nowMs}_first_adv`,
          type: "adventure",
          title: `First Solo Adventure: ${offlineReport.title}`,
          summary: offlineReport.summary,
          timestamp: nowIso,
        };
        memories.push(firstAdventureMemory);
      }
    }

    const nextStage = getEvolutionStage(nextXp);
    if (nextStage !== previousStage) {
      const evoTitle = `Evolved to ${nextStage}`;
      if (!memories.some((m) => m.title === evoTitle)) {
        memories.push({
          id: `mem_${nowMs}_evo_${nextStage.toLowerCase()}`,
          type: "evolution",
          title: evoTitle,
          summary: `${petRow.name} crossed ${nextXp} XP and upgraded into the ${nextStage} stage.`,
          timestamp: nowIso,
        });
      }
    }

    const nextMemories = memories.slice(-MAX_MEMORIES);
    const personality_notes = buildPersonalityNotes(personality, nextStage);

    const { data: updatedPet, error: updateError } = await supabaseAdmin
      .from("pets")
      .update({
        hunger: decayed.hunger,
        energy: decayed.energy,
        mood: nextMood,
        loneliness: decayed.loneliness,
        trust: decayed.trust,
        xp: nextXp,
        stage: nextStage,
        personality,
        personality_notes,
        memories: nextMemories,
        adventures: nextAdventures,
        last_updated_at: nowIso,
      })
      .eq("id", petRow.id)
      .eq("user_id", auth.user.id)
      .select("*")
      .single<PetRecord>();

    if (updateError || !updatedPet) {
      return NextResponse.json(
        { error: updateError?.message ?? "Failed to update pet telemetry." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      pet: updatedPet,
      emotion: getPetEmotion(updatedPet),
      weather: getEmotionalWeather(updatedPet),
      offlineReport,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load pet telemetry.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
