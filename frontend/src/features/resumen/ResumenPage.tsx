import { useMemo } from "react";

import { useAuth } from "@/lib/auth";
import { usePartidos, useSelecciones } from "@/lib/queries";
import { ResumenHero } from "./ResumenHero";
import { ProximoPartido } from "./ProximoPartido";
import { ResultadosRecientes } from "./ResultadosRecientes";
import { Metricas, type Metrica } from "./Metricas";

/**
 * Pantalla de inicio. Nodo 12:1507.
 *
 * Es la unica del panel con tema claro; asi lo define el Figma. Todo se
 * calcula en el cliente a partir de /api/partidos y /api/selecciones.
 *
 * Los estados de carga y error se escriben aqui en vez de reutilizar los de
 * components/ui/States: aquellos estan pensados para fondo oscuro y sobre
 * blanco quedarian invisibles (el esqueleto) o sin contraste (el texto).
 */

function SkeletonClaro({ className }: { className?: string }) {
  return <div className={`motion-safe:animate-pulse bg-black/[0.06] ${className ?? ""}`} aria-hidden />;
}
export function ResumenPage() {
  const { user } = useAuth();
  const partidos = usePartidos();
  const selecciones = useSelecciones();

  const datos = useMemo(() => {
    const todos = partidos.data ?? [];

    const finalizados = todos.filter((p) => p.estado === "FINALIZADO");
    const programados = todos.filter((p) => p.estado === "PROGRAMADO");
    const enJuego = todos.filter((p) => p.estado === "EN_JUEGO");

    // La API devuelve los partidos ordenados por fecha ascendente.
    const proximo = enJuego[0] ?? programados[0] ?? null;
    const recientes = finalizados.slice(-3).reverse();

    const metricas: Metrica[] = [
      { etiqueta: "Selecciones", valor: selecciones.data?.length ?? 0 },
      { etiqueta: "Partidos totales", valor: todos.length },
      { etiqueta: "Finalizados", valor: finalizados.length },
      { etiqueta: "Programados", valor: programados.length },
    ];

    return { proximo, recientes, metricas };
  }, [partidos.data, selecciones.data]);

  const cargando = partidos.isPending || selecciones.isPending;
  const fallo = partidos.isError || selecciones.isError;

  return (
    <div className="bg-panel">
      <ResumenHero nombre={user?.nombre ?? ""} />

      <div className="container-app pb-16">
        {cargando ? (
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 lg:grid-cols-3">
              <SkeletonClaro className="h-[360px] lg:col-span-2" />
              <SkeletonClaro className="h-[360px]" />
            </div>
            <SkeletonClaro className="h-[176px]" />
          </div>
        ) : fallo ? (
          <div className="grid place-items-center gap-3 border border-black bg-white px-5 py-16 text-center">
            <p className="text-[24px] leading-8 font-extrabold tracking-[-0.5px] text-brick uppercase">
              No se pudo cargar el resumen
            </p>
            <p className="max-w-[42ch] text-[15px] leading-6 text-warm-muted">
              Revisa que el servidor esté disponible.
            </p>
            <button
              type="button"
              onClick={() => {
                partidos.refetch();
                selecciones.refetch();
              }}
              className="mt-2 border border-black px-6 py-3 text-[14px] leading-4 tracking-[1.4px] text-black uppercase transition-colors hover:bg-paper-alt"
            >
              Reintentar
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <ProximoPartido partido={datos.proximo} />
              </div>
              <ResultadosRecientes partidos={datos.recientes} />
            </div>

            <Metricas metricas={datos.metricas} />
          </div>
        )}
      </div>
    </div>
  );
}
