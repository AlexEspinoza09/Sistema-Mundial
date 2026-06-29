import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/guard";
import { calcularTabla, grupoExiste } from "@/lib/repos/tabla";
import { ok, notFound } from "@/lib/http";

// GET /api/grupos/{grupo}/tabla  (cualquier usuario autenticado)
export async function GET(req: NextRequest, ctx: { params: Promise<{ grupo: string }> }) {
  const auth = await requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  const { grupo } = await ctx.params;

  if (!grupoExiste(grupo)) {
    return notFound(`No hay selecciones registradas en el grupo '${grupo}'`);
  }

  return ok({ grupo, tabla: calcularTabla(grupo) });
}
