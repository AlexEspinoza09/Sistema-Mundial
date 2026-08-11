import { cn } from "@/lib/cn";
import { teamCode, teamHue } from "@/lib/teams";
import { Flag } from "@/components/ui/Flag";
import type { Seleccion } from "@/types";

/**
 * Tarjeta de seleccion, estilo cromo. Reconstruida del nodo 59:5816, que vino
 * rasterizado: foto de fondo muy atenuada, codigo del equipo como marca de
 * agua, distintivo de ranking arriba a la derecha, nombre en Anton y una ficha
 * con continente, grupo y entrenador.
 *
 * El diseno usa una foto distinta por seleccion; como no existen esos assets,
 * el fondo se compone con la imagen comun del torneo mas un tinte estable
 * derivado del nombre, de modo que cada equipo siga siendo reconocible.
 */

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

function Dato({ etiqueta, valor, destacado }: { etiqueta: string; valor: string; destacado?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/10 py-2.5 last:border-b-0">
      <span className="text-[11px] leading-4 font-bold tracking-[0.8px] text-muted uppercase">
        {etiqueta}
      </span>
      <span
        className={cn(
          "truncate text-[13px] leading-4 font-bold uppercase",
          destacado ? "text-brick" : "text-white"
        )}
      >
        {valor}
      </span>
    </div>
  );
}

interface Props {
  seleccion: Seleccion;
  isAdmin: boolean;
  onEditar: (s: Seleccion) => void;
  onEliminar: (s: Seleccion) => void;
}

export function SeleccionCard({ seleccion: s, isAdmin, onEditar, onEliminar }: Props) {
  const codigo = teamCode(s.nombre);
  const hue = teamHue(s.nombre);

  return (
    <article className="relative flex h-[520px] w-[320px] shrink-0 snap-start flex-col overflow-hidden border border-line bg-ink">
      {/* Fondo: foto comun + tinte propio del equipo */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20"
        style={{ backgroundImage: "url(/img/partidos-bg.png)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: `linear-gradient(180deg, hsl(${hue} 40% 22% / 0.75) 0%, rgba(10,10,10,0.92) 62%, #0a0a0a 100%)`,
        }}
      />

      {/* Marca de agua con el codigo */}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-2 left-3 font-display text-[150px] leading-none text-white/[0.06] select-none"
      >
        {codigo}
      </span>

      {/* Ranking */}
      <div className="relative flex justify-end p-4">
        <div className="bg-brick px-4 py-2 text-right">
          <p className="text-[10px] leading-3 font-bold tracking-[1.1px] text-white/80 uppercase">
            Ranking
          </p>
          <p className="font-display text-[26px] leading-7 text-white">#{s.ranking_fifa}</p>
        </div>
      </div>

      <div className="relative mt-auto flex flex-col gap-4 p-5">
        <div className="flex items-center gap-3">
          <Flag nombre={s.nombre} size="md" />
          <h3 className="truncate font-display text-[34px] leading-9 text-white uppercase" title={s.nombre}>
            {s.nombre}
          </h3>
        </div>

        <div className="border border-white/10 bg-black/40 px-4 py-1">
          <Dato etiqueta="Continente" valor={s.continente} />
          <Dato etiqueta="Grupo" valor={s.grupo} destacado />
          <Dato etiqueta="Entrenador" valor={s.entrenador ?? "—"} />
        </div>

        {isAdmin && (
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => onEditar(s)}
              aria-label={`Editar ${s.nombre}`}
              title="Editar"
              className="grid size-9 place-items-center border border-white/15 bg-black/50 text-muted transition-colors hover:border-white/40 hover:text-white"
            >
              <IconLapiz />
            </button>
            <button
              type="button"
              onClick={() => onEliminar(s)}
              aria-label={`Eliminar ${s.nombre}`}
              title="Eliminar"
              className="grid size-9 place-items-center border border-white/15 bg-black/50 text-muted transition-colors hover:border-brick hover:text-brick"
            >
              <IconPapelera />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
