import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/guard";
import { ok } from "@/lib/http";

// GET /api/auth/me  (requiere token valido)
export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  return ok({ usuario: auth.user });
}
