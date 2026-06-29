import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { requireAuth, requireAdmin } from "@/lib/guard";
import { updatePartidoSchema } from "@/lib/validation";
import {
  findPartidoById,
  updatePartido,
  deletePartido,
} from "@/lib/repos/partidos";
import { findSeleccionById } from "@/lib/repos/selecciones";
import {
  ok,
  noContent,
  notFound,
  badRequest,
  fromZodError,
  parseJsonBody,
  parseIdParam,
} from "@/lib/http";
import { isForeignKeyViolation, isCheckViolation } from "@/lib/sqlite-errors";

type Ctx = { params: Promise<{ id: string }> };

// GET /api/partidos/{id}  (cualquier usuario autenticado)
export async function GET(req: NextRequest, ctx: Ctx) {
  const auth = await requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  const { id: raw } = await ctx.params;
  const id = parseIdParam(raw);
  if (id instanceof NextResponse) return id;

  const partido = findPartidoById(id);
  if (!partido) return notFound("Partido no encontrado");

  return ok({ partido });
}

// PUT /api/partidos/{id}  (solo ADMIN)
export async function PUT(req: NextRequest, ctx: Ctx) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const { id: raw } = await ctx.params;
  const id = parseIdParam(raw);
  if (id instanceof NextResponse) return id;

  if (!findPartidoById(id)) return notFound("Partido no encontrado");

  const body = await parseJsonBody(req);
  if (body === null) return badRequest("El cuerpo debe ser JSON valido");

  const parsed = updatePartidoSchema.safeParse(body);
  if (!parsed.success) return fromZodError(parsed.error);

  const data = parsed.data;

  // Si se cambian las selecciones, validar que existan
  if (data.seleccion_local_id !== undefined && !findSeleccionById(data.seleccion_local_id)) {
    return badRequest("La seleccion local no existe");
  }
  if (data.seleccion_visitante_id !== undefined && !findSeleccionById(data.seleccion_visitante_id)) {
    return badRequest("La seleccion visitante no existe");
  }

  try {
    const partido = updatePartido(id, data);
    return ok({ partido });
  } catch (e) {
    if (isForeignKeyViolation(e)) return badRequest("Alguna seleccion no existe");
    if (isCheckViolation(e)) return badRequest("Los datos del partido violan una restriccion");
    throw e;
  }
}

// DELETE /api/partidos/{id}  (solo ADMIN)
export async function DELETE(req: NextRequest, ctx: Ctx) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const { id: raw } = await ctx.params;
  const id = parseIdParam(raw);
  if (id instanceof NextResponse) return id;

  if (!findPartidoById(id)) return notFound("Partido no encontrado");

  deletePartido(id);
  return noContent();
}
