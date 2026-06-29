import { db } from "@/lib/db";

/**
 * Repositorio de la denylist de tokens JWT.
 * Permite invalidar un token concreto (logout) por su 'jti'.
 */

/** Registra un token como revocado. 'exp' es el timestamp UNIX de expiracion. */
export function revokeToken(jti: string, exp: number): void {
  db.prepare("INSERT OR IGNORE INTO token_denylist (jti, exp) VALUES (?, ?)").run(
    jti,
    exp
  );
}

/** Indica si un token (por su jti) fue revocado. */
export function isTokenRevoked(jti: string): boolean {
  const row = db.prepare("SELECT 1 FROM token_denylist WHERE jti = ?").get(jti);
  return row !== undefined;
}

/** Limpia de la denylist los tokens que ya expiraron (mantenimiento opcional). */
export function cleanupExpiredTokens(): number {
  const now = Math.floor(Date.now() / 1000);
  const info = db.prepare("DELETE FROM token_denylist WHERE exp < ?").run(now);
  return info.changes;
}
