import { NextResponse } from "next/server";
import { verifyToken, type TokenClaims } from "@/lib/auth";
import { isTokenRevoked } from "@/lib/repos/tokens";
import { findById, type Usuario } from "@/lib/repos/usuarios";
import { unauthorized, forbidden } from "@/lib/http";

/**
 * Guards de autenticacion y autorizacion reutilizables por todos los endpoints.
 *
 * Patron de uso en un route handler:
 *
 *   const auth = await requireAuth(req);
 *   if (auth instanceof NextResponse) return auth;   // 401
 *   const { user } = auth;                            // usuario autenticado
 */

export interface AuthContext {
  user: Usuario;
  claims: TokenClaims;
}

/** Extrae el token del header 'Authorization: Bearer <token>'. */
function extractBearer(req: Request): string | null {
  const header = req.headers.get("authorization") ?? req.headers.get("Authorization");
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return null;
  return token.trim();
}

/**
 * Exige un token JWT valido y vigente. Verifica firma, expiracion, denylist
 * y que el usuario aun exista. Devuelve el contexto o una respuesta 401.
 */
export async function requireAuth(req: Request): Promise<AuthContext | NextResponse> {
  const token = extractBearer(req);
  if (!token) {
    return unauthorized("Falta el token de autenticacion (Authorization: Bearer)");
  }

  const claims = await verifyToken(token);
  if (!claims) {
    return unauthorized("Token invalido o expirado");
  }

  if (isTokenRevoked(claims.jti)) {
    return unauthorized("Token revocado (la sesion fue cerrada)");
  }

  const user = findById(Number(claims.sub));
  if (!user) {
    return unauthorized("El usuario del token ya no existe");
  }

  return { user, claims };
}

/**
 * Exige un token valido Y rol ADMIN. Devuelve 401 si no esta autenticado
 * o 403 si esta autenticado pero no es ADMIN.
 */
export async function requireAdmin(req: Request): Promise<AuthContext | NextResponse> {
  const auth = await requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  if (auth.user.rol !== "ADMIN") {
    return forbidden("Acceso denegado: se requiere rol ADMIN");
  }

  return auth;
}
