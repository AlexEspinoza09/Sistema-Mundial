import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/guard";
import { FASES, type Fase } from "@/lib/validation";
import { listPartidosByFase } from "@/lib/repos/partidos";
import { ok, badRequest } from "@/lib/http";

// GET /api/partidos/fase/{fase}  (cualquier usuario autenticado)
export async function GET(req: NextRequest, ctx: { params: Promise<{ fase: string }> }) {
  const auth = await requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  const { fase: raw } = await ctx.params;
  const fase = raw.toUpperCase();

  if (!FASES.includes(fase as Fase)) {
    return badRequest(`Fase invalida. Validas: ${FASES.join(", ")}`);
  }

  return ok({ fase, partidos: listPartidosByFase(fase as Fase) });
}
