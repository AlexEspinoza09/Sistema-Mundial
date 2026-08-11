import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiOrThrow } from "./api";
import type {
  FilaTabla,
  Partido,
  PartidoPayload,
  Seleccion,
  SeleccionPayload,
} from "@/types";

/**
 * Capa de datos sobre TanStack Query.
 *
 * En el frontend anterior cada pagina repetia useState/useEffect/loading y
 * /api/selecciones se pedia por separado desde cuatro pantallas distintas.
 * Aqui la cache se comparte y las mutaciones invalidan lo que corresponde.
 */

export const keys = {
  selecciones: ["selecciones"] as const,
  partidos: ["partidos"] as const,
  tabla: (grupo: string) => ["tabla", grupo] as const,
};

/* -------------------------- Selecciones -------------------------- */

export function useSelecciones() {
  return useQuery({
    queryKey: keys.selecciones,
    queryFn: async () => {
      const d = await apiOrThrow<{ selecciones: Seleccion[] }>("/api/selecciones");
      return d.selecciones;
    },
  });
}

export function useCrearSeleccion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: SeleccionPayload) =>
      apiOrThrow<{ seleccion: Seleccion }>("/api/selecciones", {
        method: "POST",
        body: payload,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.selecciones });
      // El grupo de la seleccion afecta a la tabla de posiciones.
      qc.invalidateQueries({ queryKey: ["tabla"] });
    },
  });
}

export function useActualizarSeleccion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: SeleccionPayload }) =>
      apiOrThrow<{ seleccion: Seleccion }>(`/api/selecciones/${id}`, {
        method: "PUT",
        body: payload,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.selecciones });
      qc.invalidateQueries({ queryKey: keys.partidos });
      qc.invalidateQueries({ queryKey: ["tabla"] });
    },
  });
}

export function useEliminarSeleccion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiOrThrow(`/api/selecciones/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.selecciones });
      qc.invalidateQueries({ queryKey: ["tabla"] });
    },
  });
}

/* ---------------------------- Partidos ---------------------------- */

export function usePartidos() {
  return useQuery({
    queryKey: keys.partidos,
    queryFn: async () => {
      const d = await apiOrThrow<{ partidos: Partido[] }>("/api/partidos");
      return d.partidos;
    },
  });
}

export function useCrearPartido() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: PartidoPayload) =>
      apiOrThrow<{ partido: Partido }>("/api/partidos", { method: "POST", body: payload }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.partidos });
      qc.invalidateQueries({ queryKey: ["tabla"] });
    },
  });
}

export function useActualizarPartido() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<PartidoPayload> }) =>
      apiOrThrow<{ partido: Partido }>(`/api/partidos/${id}`, {
        method: "PUT",
        body: payload,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.partidos });
      qc.invalidateQueries({ queryKey: ["tabla"] });
    },
  });
}

export function useEliminarPartido() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiOrThrow(`/api/partidos/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.partidos });
      qc.invalidateQueries({ queryKey: ["tabla"] });
    },
  });
}

/**
 * Registro de marcador.
 *
 * El modal del diseno permite elegir entre EN JUEGO y FINALIZADO, y cada caso
 * usa un endpoint distinto de la API existente (no hay cambios en el backend):
 *
 *  - FINALIZADO -> PUT /api/partidos/{id}/resultado, que ademas fija el estado.
 *  - EN_JUEGO   -> PUT /api/partidos/{id} con goles y estado, que el
 *                  repositorio ya soporta (lib/repos/partidos.ts).
 */
export function useRegistrarResultado() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      goles_local,
      goles_visitante,
      finalizar,
    }: {
      id: number;
      goles_local: number;
      goles_visitante: number;
      finalizar: boolean;
    }) => {
      if (finalizar) {
        return apiOrThrow(`/api/partidos/${id}/resultado`, {
          method: "PUT",
          body: { goles_local, goles_visitante },
        });
      }
      return apiOrThrow(`/api/partidos/${id}`, {
        method: "PUT",
        body: { goles_local, goles_visitante, estado: "EN_JUEGO" },
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.partidos });
      qc.invalidateQueries({ queryKey: ["tabla"] });
    },
  });
}

/* --------------------------- Posiciones --------------------------- */

export function useTabla(grupo: string | null) {
  return useQuery({
    queryKey: keys.tabla(grupo ?? ""),
    enabled: Boolean(grupo),
    queryFn: async () => {
      const d = await apiOrThrow<{ tabla: FilaTabla[] }>(
        `/api/grupos/${encodeURIComponent(grupo!)}/tabla`
      );
      return d.tabla;
    },
  });
}
