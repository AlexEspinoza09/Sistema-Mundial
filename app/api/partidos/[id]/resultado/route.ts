import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/guard";
import { resultadoSchema } from "@/lib/validation";
import { findPartidoById, registrarResultado } from "@/lib/repos/partidos";
import { ok, notFound, badRequest, fromZodError, parseJsonBody, parseIdParam } from "@/lib/http";

// PUT /api/partidos/{id}/resultado  (solo ADMIN)
// Registra el marcador y cambia el estado a FINALIZADO automaticamente.
export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const { id: raw } = await ctx.params;
  const id = parseIdParam(raw);
  if (id instanceof NextResponse) return id;

  if (!findPartidoById(id)) return notFound("Partido no encontrado");

  const body = await parseJsonBody(req);
  if (body === null) return badRequest("El cuerpo debe ser JSON valido");

  const parsed = resultadoSchema.safeParse(body);
  if (!parsed.success) return fromZodError(parsed.error);

  const partido = registrarResultado(
    id,
    parsed.data.goles_local,
    parsed.data.goles_visitante
  );

  return ok({ mensaje: "Resultado registrado, partido FINALIZADO", partido });
}
