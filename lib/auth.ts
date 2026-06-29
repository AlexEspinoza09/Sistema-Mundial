import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { randomUUID } from "node:crypto";

/**
 * Primitivas de autenticacion:
 *  - Hash de contrasenas con bcrypt.
 *  - Firma / verificacion de JWT con 'jose' (HS256).
 */

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? "8h";

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Falta la variable de entorno JWT_SECRET");
  }
  return new TextEncoder().encode(secret);
}

// -------------------- Contrasenas --------------------

const SALT_ROUNDS = 10;

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

// -------------------- JWT --------------------

export type Rol = "ADMIN" | "CONSULTA";

export interface TokenClaims extends JWTPayload {
  sub: string; // id del usuario
  rol: Rol;
  jti: string; // id unico del token (para denylist / logout)
}

export interface SignedToken {
  token: string;
  jti: string;
  exp: number; // timestamp UNIX (segundos)
}

/**
 * Firma un JWT para un usuario. Devuelve tambien el jti y el exp para
 * poder registrarlo en la denylist al hacer logout.
 */
export async function signToken(userId: number, rol: Rol): Promise<SignedToken> {
  const jti = randomUUID();

  const token = await new SignJWT({ rol })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .setJti(jti)
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRES_IN)
    .sign(getSecret());

  // Decodifica el exp ya calculado por jose
  const { payload } = await jwtVerify(token, getSecret());

  return { token, jti, exp: payload.exp ?? 0 };
}

/**
 * Verifica la firma y vigencia del token. Devuelve los claims o null si es invalido.
 */
export async function verifyToken(token: string): Promise<TokenClaims | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (!payload.sub || !payload.jti || typeof payload.rol !== "string") {
      return null;
    }
    return payload as TokenClaims;
  } catch {
    return null;
  }
}
