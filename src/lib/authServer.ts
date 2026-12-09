if (typeof window !== "undefined") {
  throw new Error(
    "authServer must only be imported and executed on the server."
  );
}

import { NextResponse } from "next/server";
import type { User } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export type AuthResult =
  | { user: User; errorResponse: null }
  | { user: null; errorResponse: NextResponse };

/**
 * Extracts and validates the Supabase Bearer access token from an incoming
 * Route Handler request using the server-side admin client.
 */
export async function authenticateRequest(
  request: Request
): Promise<AuthResult> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Missing Authorization Bearer token." },
        { status: 401 }
      ),
    };
  }

  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();

  if (!token) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Invalid Authorization header format. Expected Bearer token." },
        { status: 401 }
      ),
    };
  }

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized: invalid or expired access token." },
        { status: 401 }
      ),
    };
  }

  return { user: data.user, errorResponse: null };
}
