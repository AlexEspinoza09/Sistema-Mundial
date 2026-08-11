import { fmtFechaLarga, fmtHora } from "@/lib/format";
import type { Partido } from "@/types";

/**
 * Tarjeta del proximo encuentro. Nodo 15:2057.
 *
 *   marco    #f9f9f9 con borde negro, padding 33px, foto al 10% en multiply
 *   etiqueta caja negra, Inter 16px, tracking 0.8px
 *   fecha    a la derecha; la hora en terracota
 *   titulo   Inter ExtraBold 64px, tracking -3.2px, con el "VS" en terracota
 */
export function ProximoPartido({ partido }: { partido: Partido | null }) {
  const etiqueta =
    partido === null
      ? "Sin partidos programados"
      : partido.estado === "EN_JUEGO"
        ? "En juego ahora"
        : `Próximo partido: ${partido.fase}`;

  return (
    <article className="relative flex h-full min-h-[360px] flex-col justify-between overflow-hidden border border-black bg-panel p-8">
      <img
        src="/img/proximo-partido.png"
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full object-cover opacity-10 mix-blend-multiply"
      />

      <header className="relative flex items-start justify-between gap-4">
        <span className="bg-black px-3 py-1 text-[16px] leading-6 tracking-[0.8px] text-white uppercase">
          {etiqueta}
        </span>

        {partido && (
          <div className="text-right">
            <p className="text-[16px] leading-6 tracking-[0.8px] text-black uppercase">
              {fmtFechaLarga(partido.fecha)}
            </p>
            <p className="text-[16px] leading-6 tracking-[0.8px] text-brick uppercase">
              {fmtHora(partido.fecha)}
            </p>
          </div>
        )}
      </header>

      <div className="relative mt-12">
        {partido ? (
          <h2 className="font-sans text-[clamp(2.25rem,5vw,4rem)] leading-[1] font-extrabold tracking-[-0.05em] text-black uppercase">
            <span className="block">{partido.local}</span>
            <span className="block">
              <span className="text-brick">VS</span> {partido.visitante}
            </span>
          </h2>
        ) : (
          <p className="max-w-[42ch] text-[18px] leading-7 text-warm-muted">
            Cuando programes un partido aparecerá aquí, con su fecha y su fase.
          </p>
        )}

        {partido?.estadio && (
          <p className="mt-4 text-[16px] leading-6 tracking-[0.8px] text-warm-muted uppercase">
            {partido.estadio}
          </p>
        )}
      </div>
    </article>
  );
}
