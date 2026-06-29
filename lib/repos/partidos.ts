import { db } from "@/lib/db";
import type { Fase, Estado } from "@/lib/validation";

/**
 * Repositorio de partidos. Las consultas hacen JOIN con 'selecciones' para
 * devolver tambien los nombres de los equipos (mas util para el front/Postman).
 */

export interface Partido {
  id: number;
  seleccion_local_id: number;
  seleccion_visitante_id: number;
  fecha: string;
  estadio: string | null;
  fase: Fase;
  goles_local: number | null;
  goles_visitante: number | null;
  estado: Estado;
  created_at: string;
  // Provenientes del JOIN
  local: string;
  visitante: string;
}

export interface CreatePartidoData {
  seleccion_local_id: number;
  seleccion_visitante_id: number;
  fecha: string;
  estadio?: string | null;
  fase: Fase;
  goles_local?: number | null;
  goles_visitante?: number | null;
  estado?: Estado;
}

export type UpdatePartidoData = Partial<CreatePartidoData>;

const SELECT_BASE = `
  SELECT p.*, l.nombre AS local, v.nombre AS visitante
  FROM partidos p
  JOIN selecciones l ON l.id = p.seleccion_local_id
  JOIN selecciones v ON v.id = p.seleccion_visitante_id
`;

export function listPartidos(): Partido[] {
  return db.prepare(`${SELECT_BASE} ORDER BY p.fecha`).all() as Partido[];
}

export function findPartidoById(id: number): Partido | undefined {
  return db.prepare(`${SELECT_BASE} WHERE p.id = ?`).get(id) as Partido | undefined;
}

export function listPartidosByFase(fase: Fase): Partido[] {
  return db
    .prepare(`${SELECT_BASE} WHERE p.fase = ? ORDER BY p.fecha`)
    .all(fase) as Partido[];
}

export function createPartido(data: CreatePartidoData): Partido {
  const info = db
    .prepare(
      `INSERT INTO partidos
        (seleccion_local_id, seleccion_visitante_id, fecha, estadio, fase,
         goles_local, goles_visitante, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.seleccion_local_id,
      data.seleccion_visitante_id,
      data.fecha,
      data.estadio ?? null,
      data.fase,
      data.goles_local ?? null,
      data.goles_visitante ?? null,
      data.estado ?? "PROGRAMADO"
    );

  return findPartidoById(Number(info.lastInsertRowid))!;
}

export function updatePartido(
  id: number,
  data: UpdatePartidoData
): Partido | undefined {
  const sets: string[] = [];
  const vals: unknown[] = [];

  const push = (col: string, val: unknown) => {
    sets.push(`${col} = ?`);
    vals.push(val);
  };

  if (data.seleccion_local_id !== undefined) push("seleccion_local_id", data.seleccion_local_id);
  if (data.seleccion_visitante_id !== undefined) push("seleccion_visitante_id", data.seleccion_visitante_id);
  if (data.fecha !== undefined) push("fecha", data.fecha);
  if (data.estadio !== undefined) push("estadio", data.estadio);
  if (data.fase !== undefined) push("fase", data.fase);
  if (data.goles_local !== undefined) push("goles_local", data.goles_local);
  if (data.goles_visitante !== undefined) push("goles_visitante", data.goles_visitante);
  if (data.estado !== undefined) push("estado", data.estado);

  if (sets.length === 0) return findPartidoById(id);

  vals.push(id);
  db.prepare(`UPDATE partidos SET ${sets.join(", ")} WHERE id = ?`).run(...vals);

  return findPartidoById(id);
}

/**
 * Registra el resultado de un partido: fija los marcadores y cambia
 * automaticamente el estado a FINALIZADO (regla de negocio).
 */
export function registrarResultado(
  id: number,
  golesLocal: number,
  golesVisitante: number
): Partido | undefined {
  db.prepare(
    `UPDATE partidos
       SET goles_local = ?, goles_visitante = ?, estado = 'FINALIZADO'
     WHERE id = ?`
  ).run(golesLocal, golesVisitante, id);

  return findPartidoById(id);
}

export function deletePartido(id: number): boolean {
  const info = db.prepare("DELETE FROM partidos WHERE id = ?").run(id);
  return info.changes > 0;
}
