import type { NextRequest } from "next/server";
import { loginSchema } from "@/lib/validation";
import { findByEmail } from "@/lib/repos/usuarios";
import { verifyPassword, signToken } from "@/lib/auth";
import { ok, unauthorized, badRequest, fromZodError, parseJsonBody } from "@/lib/http";

// POST /api/auth/login  (publico)
export async function POST(req: NextRequest) {
  const body = await parseJsonBody(req);
  if (body === null) return badRequest("El cuerpo debe ser JSON valido");

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return fromZodError(parsed.error);

  const { email, password } = parsed.data;

  const usuario = findByEmail(email);
  // Mismo mensaje para email inexistente o password incorrecta (no filtrar info).
  if (!usuario) return unauthorized("Credenciales invalidas");

  const passwordOk = await verifyPassword(password, usuario.password);
  if (!passwordOk) return unauthorized("Credenciales invalidas");

  const { token, exp } = await signToken(usuario.id, usuario.rol);

  return ok({
    token,
    tipo: "Bearer",
    expira_en: exp,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
    },
  });
}
