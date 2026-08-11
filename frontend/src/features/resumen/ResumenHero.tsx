import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";

/**
 * Hero de bienvenida. Nodo 15:1971.
 *
 *   titulo   Inter Black 120px, tracking -6px, mayusculas; "HOLA," en negro y
 *            el nombre en terracota
 *   bajada   Inter 18px, #4c4546, interlineado 28px
 *   botones  px-33 py-17, Inter 16px, tracking 1.6px, borde negro
 *
 * La foto va a la derecha con dos mascaras de degradado que la funden con el
 * fondo claro (nodo 15:1966).
 */

const BOTON =
  "inline-flex items-center justify-center border border-black px-8 py-4 " +
  "text-[16px] leading-6 tracking-[1.6px] uppercase transition-colors";

/**
 * El diseno usa 120px para "ADMIN.", de seis letras. Un nombre real puede ser
 * mucho mas largo ("Administrador" son trece) y a ese tamano se desbordaria
 * sobre la foto, asi que el maximo del clamp baja segun la longitud.
 */
function tamanoTitulo(nombre: string): string {
  if (nombre.length <= 7) return "7.5rem"; // 120px, el del diseno
  if (nombre.length <= 10) return "5.5rem";
  if (nombre.length <= 14) return "4rem";
  return "3rem";
}

export function ResumenHero({ nombre }: { nombre: string }) {
  const primerNombre = nombre.trim().split(/\s+/)[0] || "";

  return (
    <section className="relative overflow-hidden bg-panel">
      {/* Foto + mascaras que la disuelven hacia la izquierda y hacia arriba */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[70%]">
        <img
          src="/img/resumen-hero.png"
          alt=""
          className="size-full object-cover object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-panel from-[22%] via-panel/80 via-[36%] to-transparent to-[90%]" />
        <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent via-[33%] to-transparent" />
      </div>

      <div className="container-app relative py-16 lg:py-24">
        <h1
          style={{ "--titulo": tamanoTitulo(primerNombre) } as React.CSSProperties}
          className={cn(
            "font-sans font-black uppercase",
            "text-[clamp(2.25rem,8vw,var(--titulo))]",
            "leading-[1] tracking-[-0.05em]",
            "lg:max-w-[60%]"
          )}
        >
          <span className="block text-black">Hola,</span>
          <span className="block text-brick">{primerNombre}.</span>
        </h1>

        <p className="mt-4 max-w-[672px] text-[18px] leading-7 text-warm-muted">
          Administra selecciones, programa partidos, registra resultados y sigue la
          clasificación de cada grupo en tiempo real.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link to="/panel/partidos" className={cn(BOTON, "bg-brick text-white hover:bg-brick-hover")}>
            Ver partidos
          </Link>
          <Link
            to="/panel/posiciones"
            className={cn(BOTON, "bg-white text-black hover:bg-paper-alt")}
          >
            Tabla de posiciones
          </Link>
        </div>
      </div>
    </section>
  );
}
