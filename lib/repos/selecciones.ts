import { db } from "@/lib/db";

/**
 * Repositorio de selecciones: encapsula el acceso a la tabla 'selecciones'.
 */

export interface Seleccion {
  id: number;
  nombre: string;
  continente: string;
  grupo: string;
  ranking_fifa: number;
  entrenador: string | null;
  created_at: string;
}

export interface CreateSeleccionData {
  nombre: string;
  continente: string;
  grupo: string;
  ranking_fifa: number;
  entrenador?: string | null;
}

export type UpdateSeleccionData = Partial<CreateSeleccionData>;

export function listSelecciones(): Seleccion[] {
  return db
    .prepare("SELECT * FROM selecciones ORDER BY grupo, ranking_fifa")
    .all() as Seleccion[];
}

export function findSeleccionById(id: number): Seleccion | undefined {
  return db.prepare("SELECT * FROM selecciones WHERE id = ?").get(id) as
    | Seleccion
    | undefined;
}

/** Verifica si ya existe una seleccion con ese nombre (opcionalmente excluyendo un id). */
export function existsByNombre(nombre: string, exceptId?: number): boolean {
  const row =
    exceptId !== undefined
      ? db
          .prepare("SELECT 1 FROM selecciones WHERE nombre = ? AND id <> ?")
          .get(nombre, exceptId)
      : db.prepare("SELECT 1 FROM selecciones WHERE nombre = ?").get(nombre);
  return row !== undefined;
}

export function createSeleccion(data: CreateSeleccionData): Seleccion {
  const info = db
    .prepare(
      `INSERT INTO selecciones (nombre, continente, grupo, ranking_fifa, entrenador)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      data.nombre,
      data.continente,
      data.grupo,
      data.ranking_fifa,
      data.entrenador ?? null
    );

  return findSeleccionById(Number(info.lastInsertRowid))!;
}

export function updateSeleccion(
  id: number,
  data: UpdateSeleccionData
): Seleccion | undefined {
  const sets: string[] = [];
  const vals: unknown[] = [];

  if (data.nombre !== undefined) {
    sets.push("nombre = ?");
    vals.push(data.nombre);
  }
  if (data.continente !== undefined) {
    sets.push("continente = ?");
    vals.push(data.continente);
  }
  if (data.grupo !== undefined) {
    sets.push("grupo = ?");
    vals.push(data.grupo);
  }
  if (data.ranking_fifa !== undefined) {
    sets.push("ranking_fifa = ?");
    vals.push(data.ranking_fifa);
  }
  if (data.entrenador !== undefined) {
    sets.push("entrenador = ?");
    vals.push(data.entrenador);
  }

  if (sets.length === 0) return findSeleccionById(id);

  vals.push(id);
  db.prepare(`UPDATE selecciones SET ${sets.join(", ")} WHERE id = ?`).run(...vals);

  return findSeleccionById(id);
}

export function deleteSeleccion(id: number): boolean {
  const info = db.prepare("DELETE FROM selecciones WHERE id = ?").run(id);
  return info.changes > 0;
}
