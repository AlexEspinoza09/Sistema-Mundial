/**
 * Tipos del dominio. Reflejan exactamente lo que devuelve la API REST de
 * Next.js (app/api/*), que es compartida con la app movil: no la modificamos.
 */

export const FASES = ["GRUPOS", "OCTAVOS", "CUARTOS", "SEMIFINAL", "FINAL"] as const;
export const ESTADOS = ["PROGRAMADO", "EN_JUEGO", "FINALIZADO"] as const;

export type Fase = (typeof FASES)[number];
export type Estado = (typeof ESTADOS)[number];
export type Rol = "ADMIN" | "CONSULTA";

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
  created_at?: string;
}

export interface Seleccion {
  id: number;
  nombre: string;
  continente: string;
  grupo: string;
  ranking_fifa: number;
  entrenador: string | null;
  created_at?: string;
}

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
  created_at?: string;
  /** Provenientes del JOIN con selecciones */
  local: string;
  visitante: string;
}

/** Fila de la tabla de posiciones (GET /api/grupos/{grupo}/tabla) */
export interface FilaTabla {
  posicion: number;
  seleccion_id: number;
  nombre: string;
  PJ: number;
  PG: number;
  PE: number;
  PP: number;
  GF: number;
  GC: number;
  DG: number;
  PTS: number;
}

/* -------------------- Payloads de escritura -------------------- */

export interface SeleccionPayload {
  nombre: string;
  continente: string;
  grupo: string;
  ranking_fifa: number;
  entrenador: string | null;
}

export interface PartidoPayload {
  seleccion_local_id: number;
  seleccion_visitante_id: number;
  fecha: string;
  estadio: string | null;
  fase: Fase;
  estado: Estado;
}
