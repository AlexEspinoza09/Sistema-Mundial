import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import { teamCode } from "@/lib/teams";
import type { Partido } from "@/types";

/**
 * Ultimos resultados. Nodo 15:1983.
 *
 *   marco     blanco con borde negro
 *   cabecera  #f9f9f9, borde inferior negro, Inter Bold 32px tracking -0.8px
 *   filas     separadas por #d1d1d1, codigo de 48px de ancho a cada lado
 *   pie       #f9f9f9 con enlace a Partidos
 *
 * En el diseno el marcador mas alto va en terracota y el otro en negro; en un
 * empate los dos van en terracota.
 */
function Fila({ partido }: { partido: Partido }) {
  const gl = partido.goles_local ?? 0;
  const gv = partido.goles_visitante ?? 0;

  const marcador = (valor: number, gana: boolean) => (
    <span className={cn("text-[16px] leading-6", gana ? "text-brick" : "text-black")}>
      {valor}
    </span>
  );

  return (
    <div className="flex items-center justify-between gap-3 border-b border-hairline-warm px-6 py-6 last:border-b-0">
      <div className="flex items-center gap-4">
        <span className="w-12 text-[16px] leading-6 font-bold text-black uppercase">
          {teamCode(partido.local)}
        </span>
        {marcador(gl, gl >= gv)}
      </div>

      <span aria-hidden className="h-px w-4 shrink-0 bg-hairline-warm" />

      <div className="flex items-center gap-4">
        {marcador(gv, gv >= gl)}
        <span className="w-12 text-right text-[16px] leading-6 font-bold text-black uppercase">
          {teamCode(partido.visitante)}
        </span>
      </div>
    </div>
  );
}

export function ResultadosRecientes({ partidos }: { partidos: Partido[] }) {
  return (
    <article className="flex h-full flex-col justify-between border border-black bg-white">
      <header className="border-b border-black bg-panel px-6 py-6">
        <h2 className="text-[32px] leading-10 font-bold tracking-[-0.8px] text-black uppercase">
          Resultados
          <br />
          recientes
        </h2>
      </header>

      <div className="flex-1">
        {partidos.length === 0 ? (
          <p className="px-6 py-10 text-center text-[15px] leading-6 text-warm-muted">
            Aún no hay partidos finalizados.
          </p>
        ) : (
          partidos.map((p) => <Fila key={p.id} partido={p} />)
        )}
      </div>

      <footer className="bg-panel p-4">
        <Link
          to="/panel/partidos"
          className="flex items-center justify-center gap-2 text-[12px] leading-4 font-bold tracking-[0.6px] text-black uppercase hover:underline"
        >
          Ver todos los resultados
          <img src="/icons/link-externo.svg" alt="" aria-hidden width={10.5} height={10.5} />
        </Link>
      </footer>
    </article>
  );
}
