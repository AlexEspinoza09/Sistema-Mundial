import { db } from "@/lib/db";

/**
 * Calculo de la tabla de posiciones de un grupo.
 *
 * Considera unicamente los partidos de fase GRUPOS en estado FINALIZADO.
 * Por cada seleccion calcula: PJ, PG, PE, PP, GF, GC, DG y PTS,
 * y ordena por PTS -> DG -> GF (y nombre como desempate estable).
 */

export interface FilaTabla {
  posicion: number;
  seleccion_id: number;
  nombre: string;
  PJ: number; // partidos jugados
  PG: number; // partidos ganados
  PE: number; // partidos empatados
  PP: number; // partidos perdidos
  GF: number; // goles a favor
  GC: number; // goles en contra
  DG: number; // diferencia de goles
  PTS: number; // puntos
}

/** Indica si existe al menos una seleccion en el grupo (case-insensitive). */
export function grupoExiste(grupo: string): boolean {
  const row = db
    .prepare("SELECT 1 FROM selecciones WHERE grupo = ? COLLATE NOCASE LIMIT 1")
    .get(grupo);
  return row !== undefined;
}

interface PartidoFinalizado {
  seleccion_local_id: number;
  seleccion_visitante_id: number;
  goles_local: number | null;
  goles_visitante: number | null;
}

export function calcularTabla(grupo: string): FilaTabla[] {
  const selecciones = db
    .prepare("SELECT id, nombre FROM selecciones WHERE grupo = ? COLLATE NOCASE")
    .all(grupo) as { id: number; nombre: string }[];

  if (selecciones.length === 0) return [];

  // Inicializa una fila por seleccion (en cero)
  const tabla = new Map<number, FilaTabla>();
  for (const s of selecciones) {
    tabla.set(s.id, {
      posicion: 0,
      seleccion_id: s.id,
      nombre: s.nombre,
      PJ: 0, PG: 0, PE: 0, PP: 0, GF: 0, GC: 0, DG: 0, PTS: 0,
    });
  }

  const ids = selecciones.map((s) => s.id);
  const ph = ids.map(() => "?").join(",");

  const partidos = db
    .prepare(
      `SELECT seleccion_local_id, seleccion_visitante_id, goles_local, goles_visitante
       FROM partidos
       WHERE fase = 'GRUPOS' AND estado = 'FINALIZADO'
         AND seleccion_local_id IN (${ph})
         AND seleccion_visitante_id IN (${ph})`
    )
    .all(...ids, ...ids) as PartidoFinalizado[];

  for (const p of partidos) {
    const local = tabla.get(p.seleccion_local_id);
    const visitante = tabla.get(p.seleccion_visitante_id);
    if (!local || !visitante) continue;

    const gl = p.goles_local ?? 0;
    const gv = p.goles_visitante ?? 0;

    local.PJ++; visitante.PJ++;
    local.GF += gl; local.GC += gv;
    visitante.GF += gv; visitante.GC += gl;

    if (gl > gv) {
      local.PG++; local.PTS += 3;
      visitante.PP++;
    } else if (gl < gv) {
      visitante.PG++; visitante.PTS += 3;
      local.PP++;
    } else {
      local.PE++; local.PTS += 1;
      visitante.PE++; visitante.PTS += 1;
    }
  }

  const filas = [...tabla.values()];
  for (const f of filas) f.DG = f.GF - f.GC;

  // Orden: puntos -> diferencia de goles -> goles a favor -> nombre (desempate estable)
  filas.sort(
    (a, b) =>
      b.PTS - a.PTS ||
      b.DG - a.DG ||
      b.GF - a.GF ||
      a.nombre.localeCompare(b.nombre)
  );

  filas.forEach((f, i) => (f.posicion = i + 1));

  return filas;
}
