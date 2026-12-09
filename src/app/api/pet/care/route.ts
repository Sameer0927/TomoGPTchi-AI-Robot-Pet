import { NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/authServer";
import {
  applyCareAction,
  calculateDecayedStats,
  getEmotionalWeather,
  getPetEmotion,
  isValidCareAction,
  VALID_CARE_ACTIONS,
  type PetRecord,
} from "@/lib/petLogic";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request: Request) {
  const auth = await authenticateRequest(request);
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const rawAction =
    body && typeof body === "object" && "action" in body
      ? (body as { action?: unknown }).action
      : undefined;

  if (!isValidCareAction(rawAction)) {
    return NextResponse.json(
      {
        error: `Invalid care action. Expected one of: ${VALID_CARE_ACTIONS.join(", ")}.`,
      },
      { status: 400 }
    );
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
        { error: "No pet found for this user." },
        { status: 404 }
      );
    }

    const nowMs = Date.now();
    const decayed = calculateDecayedStats(petRow, nowMs);
    const nextPet = applyCareAction(
      {
        ...petRow,
        ...decayed,
      },
      rawAction,
      nowMs
    );

    const { data: updatedPet, error: updateError } = await supabaseAdmin
      .from("pets")
      .update({
        hunger: nextPet.hunger,
        energy: nextPet.energy,
        mood: nextPet.mood,
        loneliness: nextPet.loneliness,
        trust: nextPet.trust,
        xp: nextPet.xp,
        stage: nextPet.stage,
        personality: nextPet.personality,
        personality_notes: nextPet.personality_notes,
        memories: nextPet.memories,
        last_updated_at: nextPet.last_updated_at,
      })
      .eq("id", petRow.id)
      .eq("user_id", auth.user.id)
      .select("*")
      .single<PetRecord>();

    if (updateError || !updatedPet) {
      return NextResponse.json(
        { error: updateError?.message ?? "Failed to apply care action." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      pet: updatedPet,
      action: rawAction,
      emotion: getPetEmotion(updatedPet),
      weather: getEmotionalWeather(updatedPet),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to apply care action.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
