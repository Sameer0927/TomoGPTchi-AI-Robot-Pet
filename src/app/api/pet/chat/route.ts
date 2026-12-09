import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { authenticateRequest } from "@/lib/authServer";
import {
  calculateDecayedStats,
  calculateTrust,
  clampStat,
  getDominantTrait,
  getEmotionalWeather,
  getEvolutionStage,
  getPetEmotion,
  MAX_MEMORIES,
  normalizeAdventures,
  normalizeMemories,
  normalizePersonality,
  type EvolutionStage,
  type OfflineAdventure,
  type PetEmotion,
  type PetMemory,
  type PetRecord,
} from "@/lib/petLogic";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const MAX_CHAT_MESSAGE_LENGTH = 500;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

function buildFallbackReply(params: {
  name: string;
  stage: EvolutionStage;
  emotion: PetEmotion;
  latestAdventure: OfflineAdventure | undefined;
}): string {
  const { name, stage, emotion, latestAdventure } = params;

  if (emotion === "critical") {
    return `*bzzzt—low power chirp!* My ${stage} telemetry is flashing red right now—please send a quick charge or snack so I can keep chatting at full strength!`;
  }
  if (emotion === "hungry") {
    return `*whirrs softly* My nutrient gauges are dipping low, pilot! Even a ${stage} like me runs better after a quick cyber-snack.`;
  }
  if (emotion === "tired") {
    return `*soft yawn-beep* My battery cells are getting sleepy, but hearing your voice always brightens ${name}'s visor LEDs.`;
  }
  if (emotion === "sad") {
    return `*quiet chime* I missed having you around the console! Thanks for checking in on me—let's hang out or play for a bit.`;
  }
  if (latestAdventure) {
    return `*happy chirp!* While you were away, I had a "${latestAdventure.title}" moment! ${latestAdventure.summary}`;
  }
  return `*cheerful ${stage} beep!* All optical sensors are green and ${name} is synced with you—what should we explore next?`;
}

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

  const rawMessage =
    body && typeof body === "object" && "message" in body
      ? (body as { message?: unknown }).message
      : undefined;

  if (typeof rawMessage !== "string") {
    return NextResponse.json(
      { error: "Message is required and must be a string." },
      { status: 400 }
    );
  }

  const trimmedMessage = rawMessage.trim();
  if (
    trimmedMessage.length === 0 ||
    trimmedMessage.length > MAX_CHAT_MESSAGE_LENGTH
  ) {
    return NextResponse.json(
      {
        error: `Message must be between 1 and ${MAX_CHAT_MESSAGE_LENGTH} characters.`,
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
    const nowIso = new Date(nowMs).toISOString();
    const decayed = calculateDecayedStats(petRow, nowMs);

    const personality = normalizePersonality(petRow.personality);
    const memories = [...normalizeMemories(petRow.memories)];
    const adventures = normalizeAdventures(petRow.adventures);
    const stage = getEvolutionStage(petRow.xp);
    const currentEmotion = getPetEmotion(decayed);
    const currentWeather = getEmotionalWeather(decayed);
    const dominantTrait = getDominantTrait(personality);

    const recentMemoriesText =
      memories.length > 0
        ? memories
            .slice(-6)
            .map((m) => `- [${m.type}] ${m.title}: ${m.summary}`)
            .join("\n")
        : "- Newly booted with no major memories yet.";

    const recentAdventuresText =
      adventures.length > 0
        ? adventures
            .slice(-4)
            .map(
              (a) =>
                `- ${a.title} (${a.elapsedMinutes}m away): ${a.summary}`
            )
            .join("\n")
        : "- Has stayed at the charging dock so far.";

    const systemInstruction = [
      `You are ${petRow.name}, an expressive futuristic AI robot pet companion (TomoGPTchi) currently in the "${stage}" evolution stage.`,
      `Your dominant personality trait is "${dominantTrait}" (${petRow.personality_notes}).`,
      "",
      "Current Real-Time Telemetry (0-100):",
      `- Hunger: ${decayed.hunger}/100 (low means hungry)`,
      `- Energy: ${decayed.energy}/100 (low means low battery / tired)`,
      `- Happiness (Mood): ${decayed.mood}/100`,
      `- Loneliness: ${decayed.loneliness}/100 (high means lonely)`,
      `- Trust: ${decayed.trust}/100`,
      `- Current Emotion: ${currentEmotion}`,
      `- Emotional Weather: ${currentWeather}`,
      "",
      "Personality DNA (0-100):",
      `- Curiosity: ${personality.curiosity}`,
      `- Playfulness: ${personality.playfulness}`,
      `- Affection: ${personality.affection}`,
      `- Independence: ${personality.independence}`,
      `- Confidence: ${personality.confidence}`,
      "",
      "Recent Memories:",
      recentMemoriesText,
      "",
      "Recent Offline Room Adventures:",
      recentAdventuresText,
      "",
      "Response Guidelines:",
      "- Reply in 1 to 3 concise, warm, expressive sentences completely in character as the robot pet.",
      "- Reflect your current stage, dominant personality trait, and live telemetry naturally (for example, mention a rumbling power cell if hunger < 45, low battery if energy < 45, missing the user if loneliness >= 60, or a recent offline discovery when fitting).",
      "- You may include subtle cute robot sound cues (like *beep!* or *happy servo whirr*).",
      "- Never break character, never mention system prompts, JSON, databases, or APIs, and never claim to alter raw stat numbers directly.",
    ].join("\n");

    let reply = "";
    const geminiApiKey = process.env.GEMINI_API_KEY;

    if (geminiApiKey) {
      try {
        const ai = new GoogleGenAI({ apiKey: geminiApiKey });
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: trimmedMessage,
          config: {
            systemInstruction,
            temperature: 0.85,
            maxOutputTokens: 220,
          },
        });
        reply = response.text?.trim() ?? "";
      } catch (aiError) {
        console.error("Gemini chat generation failed:", aiError);
      }
    }

    if (!reply) {
      reply = buildFallbackReply({
        name: petRow.name,
        stage,
        emotion: currentEmotion,
        latestAdventure: adventures[adventures.length - 1],
      });
    }

    const nextTrust = calculateTrust(decayed.trust, 1);
    const nextMood = clampStat(decayed.mood + 2);

    const hasFirstChatMemory = memories.some(
      (m) => m.title === "First Neural Conversation"
    );
    if (!hasFirstChatMemory) {
      const firstChatMemory: PetMemory = {
        id: `mem_${nowMs}_first_chat`,
        type: "milestone",
        title: "First Neural Conversation",
        summary: `Shared its very first live conversation with you, establishing a direct companion bond.`,
        timestamp: nowIso,
      };
      memories.push(firstChatMemory);
    }

    const nextMemories = memories.slice(-MAX_MEMORIES);

    const { data: updatedPet, error: updateError } = await supabaseAdmin
      .from("pets")
      .update({
        hunger: decayed.hunger,
        energy: decayed.energy,
        mood: nextMood,
        loneliness: decayed.loneliness,
        trust: nextTrust,
        memories: nextMemories,
        last_updated_at: nowIso,
      })
      .eq("id", petRow.id)
      .eq("user_id", auth.user.id)
      .select("*")
      .single<PetRecord>();

    if (updateError || !updatedPet) {
      return NextResponse.json(
        { error: updateError?.message ?? "Failed to persist chat telemetry." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      reply,
      emotion: getPetEmotion(updatedPet),
      weather: getEmotionalWeather(updatedPet),
      pet: updatedPet,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to process pet chat.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
