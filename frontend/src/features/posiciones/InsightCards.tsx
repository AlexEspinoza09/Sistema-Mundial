import { useMemo } from "react";
import { cn } from "@/lib/cn";
import { fmtDG } from "@/lib/format";
import { teamCode } from "@/lib/teams";
import type { FilaTabla } from "@/types";

/**
 * Tarjetas de resumen del grupo. Nodo 59:7179.
 *
 *   tarjeta   #111, borde #2a2a2a, radio 2px, padding 25px, alto 128px
 *   icono     marca de agua al 10% anclada arriba a la derecha
 *   titulo    Inter Bold 11px tracking 1.1px mayusculas #6b7280
 *   valor     Inter Bold 24px tracking -0.24px mayusculas blanco
 *   dato      JetBrains Mono Medium 20px tracking 0.4px #812313
 *
 * Todo se calcula en el cliente a partir de /api/grupos/{grupo}/tabla:
 * el backend no expone estos agregados y no hace falta que lo haga.
 */

interface CardProps {
  titulo: string;
  icono: string;
  iconoAlto: number;
  valor: string;
  dato: string;
  datoClase?: string;
}

function InsightCard({ titulo, icono, iconoAlto, valor, dato, datoClase }: CardProps) {
  return (
    <div className="relative flex h-[128px] flex-col justify-between overflow-hidden rounded-[2px] border border-line bg-[#111] p-[25px]">
      <img
        src={icono}
        alt=""
        aria-hidden
        width={54}
        height={iconoAlto}
        className="pointer-events-none absolute top-0 right-0"
      />

      <h3 className="text-[11px] leading-4 font-bold tracking-[1.1px] text-muted-alt uppercase">
        {titulo}
      </h3>

      <div className="flex items-end justify-between gap-3">
        <p className="truncate text-[24px] leading-8 font-bold tracking-[-0.24px] text-white uppercase">
          {valor}
        </p>
        <p className={cn("shrink-0 font-mono tracking-[0.4px]", datoClase)}>{dato}</p>
      </div>
    </div>
  );
}

export function InsightCards({ filas, grupo }: { filas: FilaTabla[]; grupo: string }) {
  const insights = useMemo(() => {
    if (filas.length === 0) return null;

    // Mejor diferencia: mayor DG; a igualdad, mas puntos.
    const mejor = [...filas].sort((a, b) => b.DG - a.DG || b.PTS - a.PTS)[0];
    const golesTotales = filas.reduce((suma, f) => suma + f.GF, 0);
    const eliminados = filas.filter((f) => f.posicion > 2);

    return { mejor, golesTotales, eliminados };
  }, [filas]);

  if (!insights) return null;

  const { mejor, golesTotales, eliminados } = insights;

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <InsightCard
        titulo="Mejor diferencia"
        icono="/icons/insight-dg.svg"
        iconoAlto={46}
        valor={teamCode(mejor.nombre)}
        dato={`${fmtDG(mejor.DG)} DG`}
        datoClase="text-[20px] leading-7 text-brick"
      />

      <InsightCard
        titulo="Goles totales"
        icono="/icons/insight-goles.svg"
        iconoAlto={58}
        valor={`Grupo ${grupo}`}
        dato={`${golesTotales} GL`}
        datoClase="text-[20px] leading-7 text-brick"
      />

      <InsightCard
        titulo={eliminados.length === 1 ? "Eliminado" : "Eliminados"}
        icono="/icons/insight-eliminado.svg"
        iconoAlto={58}
        valor={
          eliminados.length > 0
            ? eliminados.map((f) => teamCode(f.nombre)).join(" ")
            : "Ninguno"
        }
        dato={eliminados.length > 0 ? "Fase de Grupos" : "—"}
        datoClase="text-[14px] leading-5 text-muted-alt"
      />
    </div>
  );
}
