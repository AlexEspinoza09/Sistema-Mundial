import { cn } from "@/lib/cn";
import { fmtFecha } from "@/lib/format";
import { teamCode } from "@/lib/teams";
import { Flag } from "@/components/ui/Flag";
import { EstadoBadge } from "@/components/ui/Badge";
import { IconButton } from "@/components/ui/Button";
import type { Partido } from "@/types";

/**
 * Tarjeta de partido. Reconstruida a partir del screenshot del nodo 59:5678,
 * que vino rasterizado, usando la retícula y la tipografía medidas en las
 * pantallas que sí traen capas.
 *
 * El diseno rotula "GRUPO A - J3": el grupo se deriva de la seleccion local,
 * pero la jornada no existe en el esquema y se omite.
 */

function IconBalon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" aria-hidden>
      <circle cx="8" cy="8" r="6.5" strokeWidth="1.3" />
      <path d="M8 4.2l2.6 1.9-1 3.1H6.4l-1-3.1z" strokeWidth="1.2" />
    </svg>
  );
}

function IconLapiz() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" aria-hidden>
      <path d="M11.2 2.3l2.5 2.5-8 8-3.2.7.7-3.2z" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

function IconPapelera() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" aria-hidden>
      <path d="M2.8 4.3h10.4M6.2 4.3V2.8h3.6v1.5M4.3 4.3l.6 8.9h6.2l.6-8.9" strokeWidth="1.3" />
    </svg>
  );
}

interface MatchCardProps {
  partido: Partido;
  /** Grupo de la seleccion local, para el rotulo superior en fase GRUPOS. */
  grupoLocal?: string;
  isAdmin: boolean;
  onResultado: (p: Partido) => void;
  onEditar: (p: Partido) => void;
  onEliminar: (p: Partido) => void;
}

export function MatchCard({
  partido: p,
  grupoLocal,
  isAdmin,
  onResultado,
  onEditar,
  onEliminar,
}: MatchCardProps) {
  const jugado = p.goles_local !== null && p.goles_visitante !== null;
  const rotulo = p.fase === "GRUPOS" && grupoLocal ? `Grupo ${grupoLocal}` : p.fase;

  return (
    <article className="flex flex-col border border-line bg-white/[0.02] transition-colors hover:border-faint">
      <header className="flex items-center justify-between gap-3 px-4 py-3">
        <span className="text-[11px] leading-4 font-bold tracking-[0.8px] text-muted uppercase">
          {rotulo}
        </span>
        <EstadoBadge estado={p.estado} />
      </header>

      <div className="flex items-center justify-center gap-3 px-4 py-5">
        {/* Local. En el diseno las banderas van por fuera y los codigos
            pegados al marcador: [bandera] LOC 2 : 1 VIS [bandera] */}
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2.5">
          <Flag nombre={p.local} size="md" />
          <span
            className="truncate text-[22px] leading-none font-bold text-white"
            title={p.local}
          >
            {teamCode(p.local)}
          </span>
        </div>

        {/* Marcador */}
        <div className="shrink-0 text-center">
          {jugado ? (
            <p className="font-mono text-[30px] leading-none font-medium tracking-[-0.5px] text-white tabular-nums">
              {p.goles_local}
              <span className="mx-2 text-muted">:</span>
              {p.goles_visitante}
            </p>
          ) : (
            <p className="font-display text-[18px] leading-none tracking-[1px] text-muted">VS</p>
          )}
        </div>

        {/* Visitante */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span
            className="truncate text-[22px] leading-none font-bold text-white"
            title={p.visitante}
          >
            {teamCode(p.visitante)}
          </span>
          <Flag nombre={p.visitante} size="md" />
        </div>
      </div>

      <footer
        className={cn(
          "flex items-center justify-between gap-3 border-t border-line px-4 py-2.5",
          !isAdmin && "justify-end"
        )}
      >
        {isAdmin && (
          <div className="flex items-center gap-1">
            <IconButton label={`Registrar resultado de ${p.local} contra ${p.visitante}`} onClick={() => onResultado(p)}>
              <IconBalon />
            </IconButton>
            <IconButton label={`Editar ${p.local} contra ${p.visitante}`} onClick={() => onEditar(p)}>
              <IconLapiz />
            </IconButton>
            <IconButton
              label={`Eliminar ${p.local} contra ${p.visitante}`}
              onClick={() => onEliminar(p)}
              className="hover:text-brick"
            >
              <IconPapelera />
            </IconButton>
          </div>
        )}

        <span className="truncate text-[11px] leading-4 font-bold tracking-[0.8px] text-muted uppercase">
          {p.estadio ?? fmtFecha(p.fecha)}
        </span>
      </footer>
    </article>
  );
}
