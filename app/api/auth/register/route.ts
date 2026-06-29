import type { NextRequest } from "next/server";
import { registerSchema } from "@/lib/validation";
import { createUsuario, existsByEmail } from "@/lib/repos/usuarios";
import { hashPassword } from "@/lib/auth";
import { created, conflict, badRequest, fromZodError, parseJsonBody } from "@/lib/http";

// POST /api/auth/register  (publico)
export async function POST(req: NextRequest) {
  const body = await parseJsonBody(req);
  if (body === null) return badRequest("El cuerpo debe ser JSON valido");

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return fromZodError(parsed.error);

  const { nombre, email, password } = parsed.data;

  // Validacion: email unico
  if (existsByEmail(email)) {
    return conflict("El email ya esta registrado");
  }

  const hash = await hashPassword(password);

  // El registro publico siempre crea usuarios CONSULTA.
  const usuario = createUsuario({ nombre, email, password: hash, rol: "CONSULTA" });

  return created({ mensaje: "Usuario registrado correctamente", usuario });
}
