import { cn } from "@/lib/cn";
import { fmtDG } from "@/lib/format";
import { teamCode } from "@/lib/teams";
import { Flag } from "@/components/ui/Flag";
import type { FilaTabla } from "@/types";

/**
 * Tabla de clasificacion. Medidas exactas del nodo 59:7067:
 *
 *   cabecera  #111, borde inferior #2a2a2a, Inter Bold 11px tracking 0.55px
 *   columnas  POS 56 | SELECCION flexible | 6 x 48 | DG 64 | PTS 64
 *   celdas    JetBrains Mono Medium 14px tracking 0.28px
 *   PTS       columna destacada con fondo #1a1a1a, 16px en blanco
 *   top 2     fondo rgba(129,35,19,0.05) y borde izquierdo 2px #812313
 */

const COLUMNAS_STAT = [
  { clave: "PJ", titulo: "PJ" },
  { clave: "PG", titulo: "PG" },
  { clave: "PE", titulo: "PE" },
  { clave: "PP", titulo: "PP" },
  { clave: "GF", titulo: "GF" },
  { clave: "GC", titulo: "GC" },
] as const;

const TH = "px-3 py-3 text-[11px] leading-4 font-bold tracking-[0.55px] text-muted";
const TD_STAT = "px-3 py-[18px] text-center font-mono text-[14px] tracking-[0.28px]";

export function StandingsTable({ filas }: { filas: FilaTabla[] }) {
  return (
    <div className="overflow-x-auto border border-line">
      <table className="w-full min-w-[860px] table-fixed border-collapse">
        <caption className="sr-only">
          Clasificación del grupo: posición, selección, partidos jugados, ganados, empatados,
          perdidos, goles a favor, en contra, diferencia y puntos.
        </caption>

        <colgroup>
          <col className="w-[56px]" />
          <col />
          {COLUMNAS_STAT.map((c) => (
            <col key={c.clave} className="w-[48px]" />
          ))}
          <col className="w-[64px]" />
          <col className="w-[64px]" />
        </colgroup>

        <thead>
          <tr className="border-b border-line bg-[#111]">
            <th scope="col" className={cn(TH, "text-center")}>
              POS
            </th>
            <th scope="col" className={cn(TH, "text-left")}>
              SELECCIÓN
            </th>
            {COLUMNAS_STAT.map((c) => (
              <th key={c.clave} scope="col" className={cn(TH, "text-center")}>
                {c.titulo}
              </th>
            ))}
            <th scope="col" className={cn(TH, "text-center")}>
              DG
            </th>
            <th scope="col" className={cn(TH, "bg-elev text-center text-white")}>
              PTS
            </th>
          </tr>
        </thead>

        <tbody>
          {filas.map((f) => {
            const clasificado = f.posicion <= 2;

            return (
              <tr
                key={f.seleccion_id}
                className={cn(
                  "border-b border-l-2 border-b-line",
                  clasificado ? "border-l-brick bg-brick/5" : "border-l-transparent"
                )}
              >
                <td className={cn(TD_STAT, "text-muted")}>{f.posicion}</td>

                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Flag nombre={f.nombre} size="sm" />
                    <span className="text-[14px] leading-5 font-semibold text-white">
                      {teamCode(f.nombre)}
                    </span>
                    {/* El diseno deja esta columna casi vacia (756px para 3 letras);
                        el nombre completo aprovecha el espacio sin romper la jerarquia. */}
                    <span className="truncate text-[14px] leading-5 text-muted">{f.nombre}</span>
                  </div>
                </td>

                {COLUMNAS_STAT.map((c) => {
                  const valor = f[c.clave];
                  return (
                    <td
                      key={c.clave}
                      className={cn(TD_STAT, valor === 0 ? "text-faint" : "text-soft")}
                    >
                      {valor}
                    </td>
                  );
                })}

                <td
                  className={cn(TD_STAT, f.DG > 0 ? "text-brick" : "text-muted")}
                >
                  {fmtDG(f.DG)}
                </td>

                <td
                  className={cn(
                    "bg-elev px-4 py-4 text-center font-mono text-[16px] leading-6",
                    "tracking-[0.28px] text-white"
                  )}
                >
                  {f.PTS}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
