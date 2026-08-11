import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import { PageHero } from "@/components/layout/PageHero";
import { Empty, ErrorState, Skeleton } from "@/components/ui/States";
import { useSelecciones, useTabla } from "@/lib/queries";
import { GroupTabs, tabId } from "./GroupTabs";
import { StandingsTable } from "./StandingsTable";
import { InsightCards } from "./InsightCards";

const PANEL_ID = "panel-clasificacion";

/**
 * Clasificacion por grupo. Nodo 59:7029, la pantalla mejor especificada
 * del archivo de Figma (vino con la tabla entera en capas).
 *
 * Los grupos se derivan de /api/selecciones, igual que hacia el panel
 * anterior: el backend no tiene un endpoint que los liste.
 */
export function PosicionesPage() {
  const [params, setParams] = useSearchParams();
  const selecciones = useSelecciones();

  const grupos = useMemo(() => {
    const set = new Set((selecciones.data ?? []).map((s) => s.grupo));
    return [...set].sort();
  }, [selecciones.data]);

  // El grupo vive en la URL para que la vista sea enlazable.
  const pedido = params.get("grupo");
  const grupo = pedido && grupos.includes(pedido) ? pedido : (grupos[0] ?? null);

  const tabla = useTabla(grupo);

  function elegirGrupo(g: string) {
    setParams({ grupo: g }, { replace: true });
  }

  return (
    <>
      <PageHero
        eyebrow="Clasificación"
        title="Posiciones"
        subtitle="Clasificación de la fase de grupos y rendimiento acumulado por selección."
        image="/img/posiciones-hero.png"
      />

      <div className="container-app flex flex-col gap-8 py-8">
        {selecciones.isPending ? (
          <div className="flex gap-2">
            <Skeleton className="h-[34px] w-[122px]" />
            <Skeleton className="h-[34px] w-[122px]" />
            <Skeleton className="h-[34px] w-[122px]" />
          </div>
        ) : selecciones.isError ? (
          <ErrorState
            detail="No se pudieron cargar los grupos."
            onRetry={() => selecciones.refetch()}
          />
        ) : grupos.length === 0 ? (
          <Empty
            title="Todavía no hay grupos"
            hint="Registra selecciones para que aparezca la clasificación."
          />
        ) : (
          <>
            <GroupTabs
              grupos={grupos}
              activo={grupo!}
              onChange={elegirGrupo}
              panelId={PANEL_ID}
            />

            <div
              id={PANEL_ID}
              role="tabpanel"
              aria-labelledby={tabId(grupo!)}
              tabIndex={0}
              className="flex flex-col gap-8 outline-none"
            >
              {tabla.isPending ? (
                <Skeleton className="h-[271px] w-full" />
              ) : tabla.isError ? (
                <ErrorState
                  detail={`No se pudo cargar la tabla del grupo ${grupo}.`}
                  onRetry={() => tabla.refetch()}
                />
              ) : tabla.data && tabla.data.length > 0 ? (
                <>
                  <StandingsTable filas={tabla.data} />
                  <InsightCards filas={tabla.data} grupo={grupo!} />
                </>
              ) : (
                <Empty
                  title={`Grupo ${grupo} sin datos`}
                  hint="La tabla se calcula con los partidos de fase GRUPOS ya finalizados."
                />
              )}
            </div>

            <p className="text-[13px] leading-5 text-muted-alt">
              Calculada con los partidos de fase GRUPOS finalizados. Orden: puntos, diferencia
              de goles y goles a favor. Las dos primeras posiciones clasifican.
            </p>
          </>
        )}
      </div>
    </>
  );
}
