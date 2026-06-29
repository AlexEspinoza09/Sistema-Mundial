import { db } from "@/lib/db";
import type { Rol } from "@/lib/auth";

/**
 * Repositorio de usuarios: encapsula el acceso a la tabla 'usuarios'.
 */

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
  created_at: string;
}

/** Igual que Usuario pero incluye el hash de la contrasena (uso interno). */
export interface UsuarioConPassword extends Usuario {
  password: string;
}

const COLUMNAS_PUBLICAS = "id, nombre, email, rol, created_at";

export function existsByEmail(email: string): boolean {
  const row = db.prepare("SELECT 1 FROM usuarios WHERE email = ?").get(email);
  return row !== undefined;
}

export function findByEmail(email: string): UsuarioConPassword | undefined {
  return db.prepare("SELECT * FROM usuarios WHERE email = ?").get(email) as
    | UsuarioConPassword
    | undefined;
}

export function findById(id: number): Usuario | undefined {
  return db
    .prepare(`SELECT ${COLUMNAS_PUBLICAS} FROM usuarios WHERE id = ?`)
    .get(id) as Usuario | undefined;
}

export function createUsuario(data: {
  nombre: string;
  email: string;
  password: string; // ya hasheada
  rol: Rol;
}): Usuario {
  const info = db
    .prepare(
      "INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)"
    )
    .run(data.nombre, data.email, data.password, data.rol);

  return findById(Number(info.lastInsertRowid))!;
}
