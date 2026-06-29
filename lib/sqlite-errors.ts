/**
 * Helpers para identificar violaciones de constraints de SQLite (better-sqlite3
 * lanza errores con la propiedad 'code', p. ej. 'SQLITE_CONSTRAINT_UNIQUE').
 */

interface SqliteError {
  code: string;
  message: string;
}

export function isSqliteError(e: unknown): e is SqliteError {
  return (
    typeof e === "object" &&
    e !== null &&
    "code" in e &&
    typeof (e as { code: unknown }).code === "string"
  );
}

export function isUniqueViolation(e: unknown): boolean {
  return isSqliteError(e) && e.code.startsWith("SQLITE_CONSTRAINT_UNIQUE");
}

export function isForeignKeyViolation(e: unknown): boolean {
  // Segun el modo de enforcement (RESTRICT), SQLite puede devolver el codigo
  // SQLITE_CONSTRAINT_FOREIGNKEY o SQLITE_CONSTRAINT_TRIGGER; en ambos casos el
  // mensaje es "FOREIGN KEY constraint failed".
  return (
    isSqliteError(e) &&
    (e.code === "SQLITE_CONSTRAINT_FOREIGNKEY" ||
      e.message.includes("FOREIGN KEY constraint failed"))
  );
}

export function isCheckViolation(e: unknown): boolean {
  return isSqliteError(e) && e.code === "SQLITE_CONSTRAINT_CHECK";
}
