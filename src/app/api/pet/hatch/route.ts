import { NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/authServer";
import {
  DEFAULT_CUSTOMIZATION,
  DEFAULT_LONELINESS,
  DEFAULT_PERSONALITY,
  DEFAULT_TRUST,
  getEmotionalWeather,
  getPetEmotion,
  type PetMemory,
  type PetRecord,
} from "@/lib/petLogic";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const MAX_PET_NAME_LENGTH = 32;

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

  const rawName =
    body && typeof body === "object" && "name" in body
      ? (body as { name?: unknown }).name
      : undefined;

  if (typeof rawName !== "string") {
    return NextResponse.json(
      { error: "Pet name is required and must be a string." },
      { status: 400 }
    );
  }

  const trimmedName = rawName.trim();
  if (trimmedName.length === 0 || trimmedName.length > MAX_PET_NAME_LENGTH) {
    return NextResponse.json(
      {
        error: `Pet name must be between 1 and ${MAX_PET_NAME_LENGTH} characters.`,
      },
      { status: 400 }
    );
  }

  try {
    const { data: existingPet, error: lookupError } = await supabaseAdmin
      .from("pets")
      .select("id")
      .eq("user_id", auth.user.id)
      .maybeSingle<{ id: string }>();

    if (lookupError) {
      return NextResponse.json(
        { error: lookupError.message },
        { status: 500 }
      );
    }

    if (existingPet) {
      return NextResponse.json(
        { error: "You already have a hatched pet." },
        { status: 409 }
      );
    }

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const hatchMemory: PetMemory = {
      id: `mem_${nowMs}_hatch`,
      type: "hatch",
      title: "First Boot / Hatch",
      summary: `${trimmedName} powered on for the first time and established its neural link with you.`,
      timestamp: nowIso,
    };

    const { data: createdPet, error: insertError } = await supabaseAdmin
      .from("pets")
      .insert({
        user_id: auth.user.id,
        name: trimmedName,
        hunger: 80,
        energy: 80,
        mood: 80,
        loneliness: DEFAULT_LONELINESS,
        trust: DEFAULT_TRUST,
        xp: 0,
        stage: "Hatchling",
        personality_notes: "Curious and newly booted.",
        personality: DEFAULT_PERSONALITY,
        memories: [hatchMemory],
        adventures: [],
        customization: DEFAULT_CUSTOMIZATION,
        last_updated_at: nowIso,
      })
      .select("*")
      .single<PetRecord>();

    if (insertError) {
      if (insertError.code === "23505") {
        return NextResponse.json(
          { error: "You already have a hatched pet." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: insertError.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        pet: createdPet,
        emotion: getPetEmotion(createdPet),
        weather: getEmotionalWeather(createdPet),
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to hatch pet.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
