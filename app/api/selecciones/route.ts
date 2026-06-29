import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { requireAuth, requireAdmin } from "@/lib/guard";
import { createSeleccionSchema } from "@/lib/validation";
import { listSelecciones, createSeleccion, existsByNombre } from "@/lib/repos/selecciones";
import { ok, created, conflict, badRequest, fromZodError, parseJsonBody } from "@/lib/http";
import { isUniqueViolation } from "@/lib/sqlite-errors";

// GET /api/selecciones  (cualquier usuario autenticado)
export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  return ok({ selecciones: listSelecciones() });
}

// POST /api/selecciones  (solo ADMIN)
export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const body = await parseJsonBody(req);
  if (body === null) return badRequest("El cuerpo debe ser JSON valido");

  const parsed = createSeleccionSchema.safeParse(body);
  if (!parsed.success) return fromZodError(parsed.error);

  // Validacion: nombre de seleccion unico
  if (existsByNombre(parsed.data.nombre)) {
    return conflict("Ya existe una seleccion con ese nombre");
  }

  try {
    const seleccion = createSeleccion(parsed.data);
    return created({ seleccion });
  } catch (e) {
    if (isUniqueViolation(e)) {
      return conflict("Ya existe una seleccion con ese nombre");
    }
    throw e;
  }
}
