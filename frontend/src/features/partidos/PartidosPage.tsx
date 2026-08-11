import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { PageHero } from "@/components/layout/PageHero";
import { Button } from "@/components/ui/Button";
import { CountBadge } from "@/components/ui/Badge";
import { Pill } from "@/components/ui/Pill";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Empty, ErrorState, Skeleton } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/lib/auth";
import { useEliminarPartido, usePartidos, useSelecciones } from "@/lib/queries";
import { FASES, type Fase, type Partido } from "@/types";
import { MatchCard } from "./MatchCard";
import { PartidoFormModal } from "./PartidoFormModal";
import { ResultadoModal } from "./ResultadoModal";

const FILTROS = ["TODAS", ...FASES] as const;
type Filtro = (typeof FILTROS)[number];

/**
 * Calendario de partidos. Nodo 59:5678, que vino rasterizado: reconstruido
 * con la retícula y la tipografía medidas en las pantallas con capas.
 */
export function PartidosPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();

  const partidos = usePartidos();
  const selecciones = useSelecciones();
  const eliminar = useEliminarPartido();

  const [formOpen, setFormOpen] = useState(false);
  const [editando, setEditando] = useState<Partido | null>(null);
  const [resultadoDe, setResultadoDe] = useState<Partido | null>(null);
  const [borrando, setBorrando] = useState<Partido | null>(null);

  const pedido = params.get("fase") as Filtro | null;
  const filtro: Filtro = pedido && FILTROS.includes(pedido) ? pedido : "TODAS";

  // Grupo de cada seleccion, para el rotulo "Grupo A" de las tarjetas.
  const grupoPorId = useMemo(() => {
    const m = new Map<number, string>();
    for (const s of selecciones.data ?? []) m.set(s.id, s.grupo);
    return m;
  }, [selecciones.data]);

  const visibles = useMemo(() => {
    const todos = partidos.data ?? [];
    return filtro === "TODAS" ? todos : todos.filter((p) => p.fase === (filtro as Fase));
  }, [partidos.data, filtro]);

  const total = partidos.data?.length ?? 0;
  const pocasSelecciones = (selecciones.data?.length ?? 0) < 2;

  function abrirAlta() {
    setEditando(null);
    setFormOpen(true);
  }

  function abrirEdicion(p: Partido) {
    setEditando(p);
    setFormOpen(true);
  }

  async function confirmarBorrado() {
    if (!borrando) return;
    try {
      await eliminar.mutateAsync(borrando.id);
      toast.ok("Partido eliminado", `${borrando.local} vs ${borrando.visitante}`);
      setBorrando(null);
    } catch (e) {
      toast.err(e instanceof Error ? e.message : "No se pudo eliminar");
      setBorrando(null);
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Calendario"
        title="Partidos"
        subtitle="Programación del torneo, resultados y estado de cada encuentro."
        image="/img/partidos-bg.png"
        action={
          isAdmin && (
            <Button
              size="lg"
              onClick={abrirAlta}
              disabled={pocasSelecciones}
              title={pocasSelecciones ? "Crea al menos 2 selecciones primero" : undefined}
            >
              + Nuevo partido
            </Button>
          )
        }
      />

      <div className="container-app flex flex-col gap-8 py-8">
        {!partidos.isPending && !partidos.isError && (
          <div className="flex items-center gap-3">
            <CountBadge>{total} en total</CountBadge>
            {filtro !== "TODAS" && (
              <span className="text-[13px] text-muted">
                {visibles.length} en {filtro.toLowerCase()}
              </span>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2 border-b border-line pb-6">
          {FILTROS.map((f) => (
            <Pill
              key={f}
              active={filtro === f}
              onClick={() => setParams(f === "TODAS" ? {} : { fase: f }, { replace: true })}
            >
              {f}
            </Pill>
          ))}
        </div>

        {partidos.isPending ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-[180px]" />
            ))}
          </div>
        ) : partidos.isError ? (
          <ErrorState
            detail="No se pudieron cargar los partidos."
            onRetry={() => partidos.refetch()}
          />
        ) : visibles.length === 0 ? (
          <Empty
            title={filtro === "TODAS" ? "Todavía no hay partidos" : `Sin partidos en ${filtro}`}
            hint={
              isAdmin && filtro === "TODAS"
                ? pocasSelecciones
                  ? "Necesitas al menos dos selecciones para programar un partido."
                  : "Programa el primero con el botón de arriba."
                : undefined
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visibles.map((p) => (
              <MatchCard
                key={p.id}
                partido={p}
                grupoLocal={grupoPorId.get(p.seleccion_local_id)}
                isAdmin={isAdmin}
                onResultado={setResultadoDe}
                onEditar={abrirEdicion}
                onEliminar={setBorrando}
              />
            ))}
          </div>
        )}

        {!isAdmin && !partidos.isPending && (
          <p className="text-[13px] leading-5 text-muted-alt">
            Tu rol es CONSULTA: puedes ver la información pero no modificarla.
          </p>
        )}
      </div>

      <PartidoFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        partido={editando}
        selecciones={selecciones.data ?? []}
      />

      <ResultadoModal
        open={resultadoDe !== null}
        onClose={() => setResultadoDe(null)}
        partido={resultadoDe}
      />

      <ConfirmDialog
        open={borrando !== null}
        onClose={() => setBorrando(null)}
        onConfirm={confirmarBorrado}
        pending={eliminar.isPending}
        title="Eliminar partido"
        question={`¿Eliminar el partido ${borrando?.local} vs ${borrando?.visitante}?`}
        detail="Esta acción no se puede deshacer. Los datos estadísticos y el registro del encuentro serán eliminados permanentemente del sistema."
      />
    </>
  );
}
