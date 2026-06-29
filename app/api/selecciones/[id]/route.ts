import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { requireAuth, requireAdmin } from "@/lib/guard";
import { updateSeleccionSchema } from "@/lib/validation";
import {
  findSeleccionById,
  updateSeleccion,
  deleteSeleccion,
  existsByNombre,
} from "@/lib/repos/selecciones";
import {
  ok,
  noContent,
  conflict,
  notFound,
  badRequest,
  fromZodError,
  parseJsonBody,
  parseIdParam,
} from "@/lib/http";
import { isUniqueViolation, isForeignKeyViolation } from "@/lib/sqlite-errors";

type Ctx = { params: Promise<{ id: string }> };

// GET /api/selecciones/{id}  (cualquier usuario autenticado)
export async function GET(req: NextRequest, ctx: Ctx) {
  const auth = await requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  const { id: raw } = await ctx.params;
  const id = parseIdParam(raw);
  if (id instanceof NextResponse) return id;

  const seleccion = findSeleccionById(id);
  if (!seleccion) return notFound("Seleccion no encontrada");

  return ok({ seleccion });
}

// PUT /api/selecciones/{id}  (solo ADMIN)
export async function PUT(req: NextRequest, ctx: Ctx) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const { id: raw } = await ctx.params;
  const id = parseIdParam(raw);
  if (id instanceof NextResponse) return id;

  if (!findSeleccionById(id)) return notFound("Seleccion no encontrada");

  const body = await parseJsonBody(req);
  if (body === null) return badRequest("El cuerpo debe ser JSON valido");

  const parsed = updateSeleccionSchema.safeParse(body);
  if (!parsed.success) return fromZodError(parsed.error);

  // Validacion: nombre unico (excluyendo la propia seleccion)
  if (parsed.data.nombre !== undefined && existsByNombre(parsed.data.nombre, id)) {
    return conflict("Ya existe otra seleccion con ese nombre");
  }

  try {
    const seleccion = updateSeleccion(id, parsed.data);
    return ok({ seleccion });
  } catch (e) {
    if (isUniqueViolation(e)) {
      return conflict("Ya existe otra seleccion con ese nombre");
    }
    throw e;
  }
}

// DELETE /api/selecciones/{id}  (solo ADMIN)
export async function DELETE(req: NextRequest, ctx: Ctx) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const { id: raw } = await ctx.params;
  const id = parseIdParam(raw);
  if (id instanceof NextResponse) return id;

  if (!findSeleccionById(id)) return notFound("Seleccion no encontrada");

  try {
    deleteSeleccion(id);
    return noContent();
  } catch (e) {
    // FK RESTRICT: la seleccion esta referenciada por partidos
    if (isForeignKeyViolation(e)) {
      return conflict(
        "No se puede eliminar: la seleccion tiene partidos asociados"
      );
    }
    throw e;
  }
}
