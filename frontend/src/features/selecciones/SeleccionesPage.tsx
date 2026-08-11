import { useMemo, useState } from "react";

import { PageHero } from "@/components/layout/PageHero";
import { Button } from "@/components/ui/Button";
import { CountBadge } from "@/components/ui/Badge";
import { Pill } from "@/components/ui/Pill";
import { Input } from "@/components/ui/Field";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Empty, ErrorState, Skeleton } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/lib/auth";
import { useEliminarSeleccion, useSelecciones } from "@/lib/queries";
import { normalizar } from "@/lib/teams";
import type { Seleccion } from "@/types";
import { SeleccionCard } from "./SeleccionCard";
import { Carousel } from "./Carousel";
import { SeleccionFormModal } from "./SeleccionFormModal";

const TODOS = "TODOS";

/**
 * Plantel de selecciones. Nodo 59:5816, rasterizado: reconstruido con el
 * sistema medido en las pantallas con capas.
 *
 * El diseno es un carrusel de tres tarjetas con puntos. Con hasta 32
 * selecciones eso obliga a paginar mucho, asi que se le suman buscador y
 * filtro por grupo para llegar a cualquiera de un salto.
 */
export function SeleccionesPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();

  const selecciones = useSelecciones();
  const eliminar = useEliminarSeleccion();

  const [busqueda, setBusqueda] = useState("");
  const [grupo, setGrupo] = useState<string>(TODOS);
  const [formOpen, setFormOpen] = useState(false);
  const [editando, setEditando] = useState<Seleccion | null>(null);
  const [borrando, setBorrando] = useState<Seleccion | null>(null);

  const grupos = useMemo(() => {
    const set = new Set((selecciones.data ?? []).map((s) => s.grupo));
    return [TODOS, ...[...set].sort()];
  }, [selecciones.data]);

  const visibles = useMemo(() => {
    const q = normalizar(busqueda);
    return (selecciones.data ?? [])
      .filter((s) => (grupo === TODOS ? true : s.grupo === grupo))
      .filter((s) => {
        if (!q) return true;
        // Busca por nombre, continente y entrenador, sin depender de acentos.
        return [s.nombre, s.continente, s.entrenador ?? ""].some((campo) =>
          normalizar(campo).includes(q)
        );
      })
      .sort((a, b) => a.ranking_fifa - b.ranking_fifa);
  }, [selecciones.data, busqueda, grupo]);

  const total = selecciones.data?.length ?? 0;

  function abrirAlta() {
    setEditando(null);
    setFormOpen(true);
  }

  function abrirEdicion(s: Seleccion) {
    setEditando(s);
    setFormOpen(true);
  }

  async function confirmarBorrado() {
    if (!borrando) return;
    try {
      await eliminar.mutateAsync(borrando.id);
      toast.ok("Selección eliminada", borrando.nombre);
      setBorrando(null);
    } catch (e) {
      toast.err(e instanceof Error ? e.message : "No se pudo eliminar");
      setBorrando(null);
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Equipos"
        title="Selecciones"
        subtitle="Plantel de selecciones registradas, su grupo, ranking FIFA y cuerpo técnico."
        image="/img/partidos-bg.png"
        action={
          isAdmin && (
            <Button size="lg" onClick={abrirAlta}>
              + Nueva selección
            </Button>
          )
        }
      />

      <div className="container-app flex flex-col gap-8 py-8">
        {/* Barra de herramientas */}
        <div className="flex flex-col gap-4 border-b border-line pb-6">
          <div className="flex flex-wrap items-center gap-3">
            {!selecciones.isPending && !selecciones.isError && (
              <CountBadge>{total} registradas</CountBadge>
            )}
            <div className="ml-auto w-full sm:w-[280px]">
              <label htmlFor="buscar-seleccion" className="sr-only">
                Buscar selección
              </label>
              <Input
                id="buscar-seleccion"
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre, continente o DT"
                className="h-[42px] text-[14px]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {grupos.map((g) => (
              <Pill key={g} active={grupo === g} onClick={() => setGrupo(g)}>
                {g === TODOS ? "Todos" : `Grupo ${g}`}
              </Pill>
            ))}
          </div>
        </div>

        {selecciones.isPending ? (
          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-[520px] w-[320px] shrink-0" />
            ))}
          </div>
        ) : selecciones.isError ? (
          <ErrorState
            detail="No se pudieron cargar las selecciones."
            onRetry={() => selecciones.refetch()}
          />
        ) : total === 0 ? (
          <Empty
            title="Todavía no hay selecciones"
            hint={isAdmin ? "Crea la primera con el botón de arriba." : undefined}
          />
        ) : visibles.length === 0 ? (
          <Empty
            title="Sin resultados"
            hint="Prueba con otro nombre o cambia el filtro de grupo."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setBusqueda("");
                  setGrupo(TODOS);
                }}
              >
                Limpiar filtros
              </Button>
            }
          />
        ) : (
          <Carousel label="Selecciones">
            {visibles.map((s) => (
              <SeleccionCard
                key={s.id}
                seleccion={s}
                isAdmin={isAdmin}
                onEditar={abrirEdicion}
                onEliminar={setBorrando}
              />
            ))}
          </Carousel>
        )}

        {!isAdmin && !selecciones.isPending && (
          <p className="text-[13px] leading-5 text-muted-alt">
            Tu rol es CONSULTA: puedes ver la información pero no modificarla.
          </p>
        )}
      </div>

      <SeleccionFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        seleccion={editando}
      />

      <ConfirmDialog
        open={borrando !== null}
        onClose={() => setBorrando(null)}
        onConfirm={confirmarBorrado}
        pending={eliminar.isPending}
        title="Eliminar selección"
        question={`¿Eliminar ${borrando?.nombre}?`}
        detail="Esta acción no se puede deshacer. Si la selección tiene partidos asociados, el servidor rechazará el borrado."
      />
    </>
  );
}
