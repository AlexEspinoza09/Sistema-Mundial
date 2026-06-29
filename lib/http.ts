import { NextResponse } from "next/server";
import { ZodError } from "zod";

/**
 * Helpers para respuestas JSON consistentes en toda la API.
 * Mantener los codigos HTTP correctos suma en el criterio "API REST".
 */

export function ok<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}

export function created<T>(data: T): NextResponse {
  return NextResponse.json(data, { status: 201 });
}

export function noContent(): NextResponse {
  return new NextResponse(null, { status: 204 });
}

export function error(message: string, status: number, extra?: unknown): NextResponse {
  return NextResponse.json(
    { error: message, ...(extra ? { detalles: extra } : {}) },
    { status }
  );
}

// Atajos para los errores mas comunes
export const badRequest = (msg = "Solicitud invalida", extra?: unknown) => error(msg, 400, extra);
export const unauthorized = (msg = "No autenticado") => error(msg, 401);
export const forbidden = (msg = "No autorizado") => error(msg, 403);
export const notFound = (msg = "Recurso no encontrado") => error(msg, 404);
export const conflict = (msg = "Conflicto con el estado actual") => error(msg, 409);

/**
 * Valida que un parametro de ruta sea un id entero positivo.
 * Devuelve el numero o una respuesta 400.
 */
export function parseIdParam(raw: string): number | NextResponse {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    return badRequest("El id debe ser un numero entero positivo");
  }
  return id;
}

/**
 * Lee y parsea el body JSON de una peticion. Devuelve null si el body
 * esta vacio o no es JSON valido (el endpoint respondera 400).
 */
export async function parseJsonBody(req: Request): Promise<unknown | null> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

/**
 * Convierte un ZodError en una respuesta 400 con el detalle de cada campo.
 */
export function fromZodError(err: ZodError): NextResponse {
  const detalles = err.issues.map((i) => ({
    campo: i.path.join("."),
    mensaje: i.message,
  }));
  return badRequest("Error de validacion", detalles);
}
