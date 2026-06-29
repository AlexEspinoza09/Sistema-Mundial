import Database from "better-sqlite3";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

/**
 * Conexion a SQLite mediante better-sqlite3 (sincrono, ligero y rapido).
 *
 * En desarrollo Next.js recarga los modulos en caliente; para no abrir multiples
 * conexiones guardamos la instancia en globalThis.
 */

const DB_PATH = resolve(process.env.DATABASE_PATH ?? "./data/mundial.db");
const SCHEMA_PATH = join(process.cwd(), "db", "schema.sql");

declare global {
  // eslint-disable-next-line no-var
  var __mundialDb: Database.Database | undefined;
}

function createConnection(): Database.Database {
  // Asegura que exista la carpeta contenedora (ej. ./data)
  const dir = dirname(DB_PATH);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  const db = new Database(DB_PATH);

  // Ajustes recomendados
  db.pragma("journal_mode = WAL"); // mejor concurrencia de lectura
  db.pragma("foreign_keys = ON"); // respeta las FKs definidas en el schema

  // Inicializa el esquema (idempotente gracias a IF NOT EXISTS)
  const schema = readFileSync(SCHEMA_PATH, "utf-8");
  db.exec(schema);

  return db;
}

export const db: Database.Database =
  globalThis.__mundialDb ?? (globalThis.__mundialDb = createConnection());
