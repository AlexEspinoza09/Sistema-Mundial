import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/guard";
import { revokeToken } from "@/lib/repos/tokens";
import { ok } from "@/lib/http";

// POST /api/auth/logout  (requiere token valido)
export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  // Invalida el token actual agregando su jti a la denylist.
  revokeToken(auth.claims.jti, auth.claims.exp ?? 0);

  return ok({ mensaje: "Sesion cerrada correctamente" });
}
