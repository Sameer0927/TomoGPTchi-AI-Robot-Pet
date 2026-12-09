import { NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/authServer";
import {
  getEmotionalWeather,
  getPetEmotion,
  isValidAccessory,
  isValidChassisColor,
  isValidVisorStyle,
  normalizeCustomization,
  VALID_ACCESSORIES,
  VALID_CHASSIS_COLORS,
  VALID_VISOR_STYLES,
  type PetCustomization,
  type PetRecord,
} from "@/lib/petLogic";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const MAX_CUSTOM_NAME_LENGTH = 24;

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

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Request body must be a JSON object." },
      { status: 400 }
    );
  }

  const payload = body as { name?: unknown; customization?: unknown };
  const hasName = payload.name !== undefined;
  const hasCustomization = payload.customization !== undefined;

  if (!hasName && !hasCustomization) {
    return NextResponse.json(
      { error: "Provide at least 'name' or 'customization' to update." },
      { status: 400 }
    );
  }

  let validatedName: string | undefined;
  if (hasName) {
    if (typeof payload.name !== "string") {
      return NextResponse.json(
        { error: "Pet name must be a string." },
        { status: 400 }
      );
    }
    const trimmed = payload.name.trim();
    if (trimmed.length === 0 || trimmed.length > MAX_CUSTOM_NAME_LENGTH) {
      return NextResponse.json(
        {
          error: `Pet name must be between 1 and ${MAX_CUSTOM_NAME_LENGTH} characters.`,
        },
        { status: 400 }
      );
    }
    validatedName = trimmed;
  }

  let partialCustom: Partial<PetCustomization> | undefined;
  if (hasCustomization) {
    if (
      !payload.customization ||
      typeof payload.customization !== "object" ||
      Array.isArray(payload.customization)
    ) {
      return NextResponse.json(
        { error: "customization must be an object." },
        { status: 400 }
      );
    }

    const customObj = payload.customization as Record<string, unknown>;
    partialCustom = {};

    if (customObj.chassis !== undefined) {
      if (!isValidChassisColor(customObj.chassis)) {
        return NextResponse.json(
          {
            error: `Invalid chassis color. Expected one of: ${VALID_CHASSIS_COLORS.join(", ")}.`,
          },
          { status: 400 }
        );
      }
      partialCustom.chassis = customObj.chassis;
    }

    if (customObj.visor !== undefined) {
      if (!isValidVisorStyle(customObj.visor)) {
        return NextResponse.json(
          {
            error: `Invalid visor style. Expected one of: ${VALID_VISOR_STYLES.join(", ")}.`,
          },
          { status: 400 }
        );
      }
      partialCustom.visor = customObj.visor;
    }

    if (customObj.accessory !== undefined) {
      if (!isValidAccessory(customObj.accessory)) {
        return NextResponse.json(
          {
            error: `Invalid accessory. Expected one of: ${VALID_ACCESSORIES.join(", ")}.`,
          },
          { status: 400 }
        );
      }
      partialCustom.accessory = customObj.accessory;
    }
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

    const currentCustomization = normalizeCustomization(petRow.customization);
    const nextCustomization: PetCustomization | undefined = partialCustom
      ? {
          chassis: partialCustom.chassis ?? currentCustomization.chassis,
          visor: partialCustom.visor ?? currentCustomization.visor,
          accessory: partialCustom.accessory ?? currentCustomization.accessory,
        }
      : undefined;

    const updatePayload: {
      name?: string;
      customization?: PetCustomization;
    } = {};
    if (validatedName !== undefined) {
      updatePayload.name = validatedName;
    }
    if (nextCustomization !== undefined) {
      updatePayload.customization = nextCustomization;
    }

    const { data: updatedPet, error: updateError } = await supabaseAdmin
      .from("pets")
      .update(updatePayload)
      .eq("id", petRow.id)
      .eq("user_id", auth.user.id)
      .select("*")
      .single<PetRecord>();

    if (updateError || !updatedPet) {
      return NextResponse.json(
        { error: updateError?.message ?? "Failed to save customization." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      pet: updatedPet,
      emotion: getPetEmotion(updatedPet),
      weather: getEmotionalWeather(updatedPet),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save customization.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
