import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { requireAuth, requireAdmin } from "@/lib/guard";
import { createPartidoSchema } from "@/lib/validation";
import { listPartidos, createPartido } from "@/lib/repos/partidos";
import { findSeleccionById } from "@/lib/repos/selecciones";
import { ok, created, badRequest, fromZodError, parseJsonBody } from "@/lib/http";
import { isForeignKeyViolation, isCheckViolation } from "@/lib/sqlite-errors";

// GET /api/partidos  (cualquier usuario autenticado)
export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  return ok({ partidos: listPartidos() });
}

// POST /api/partidos  (solo ADMIN)
export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const body = await parseJsonBody(req);
  if (body === null) return badRequest("El cuerpo debe ser JSON valido");

  const parsed = createPartidoSchema.safeParse(body);
  if (!parsed.success) return fromZodError(parsed.error);

  const data = parsed.data;

  // Regla de negocio: las selecciones deben existir
  if (!findSeleccionById(data.seleccion_local_id)) {
    return badRequest("La seleccion local no existe");
  }
  if (!findSeleccionById(data.seleccion_visitante_id)) {
    return badRequest("La seleccion visitante no existe");
  }

  try {
    const partido = createPartido(data);
    return created({ partido });
  } catch (e) {
    if (isForeignKeyViolation(e)) return badRequest("Alguna seleccion no existe");
    if (isCheckViolation(e)) return badRequest("Los datos del partido violan una restriccion");
    throw e;
  }
}
