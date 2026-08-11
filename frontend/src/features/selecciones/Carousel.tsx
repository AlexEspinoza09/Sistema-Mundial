import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Carrusel horizontal con scroll-snap. El diseno (nodo 59:5816) muestra tres
 * tarjetas y unos puntos de paginacion.
 *
 * Se apoya en el scroll nativo, asi que sigue funcionando con rueda, gesto
 * tactil y teclado aunque el JS de las flechas falle. Los puntos son botones
 * reales, no adornos.
 */
interface CarouselProps {
  children: ReactNode[];
  /** Etiqueta accesible de la region. */
  label: string;
}

export function Carousel({ children, label }: CarouselProps) {
  const pistaRef = useRef<HTMLDivElement>(null);
  const [activo, setActivo] = useState(0);
  const [limites, setLimites] = useState({ inicio: true, fin: false });

  const medir = useCallback(() => {
    const pista = pistaRef.current;
    if (!pista) return;

    const { scrollLeft, scrollWidth, clientWidth } = pista;
    setLimites({
      inicio: scrollLeft <= 2,
      fin: scrollLeft + clientWidth >= scrollWidth - 2,
    });

    const primera = pista.firstElementChild as HTMLElement | null;
    if (!primera) return;
    const paso = primera.offsetWidth + 16; // ancho de tarjeta + gap
    setActivo(Math.round(scrollLeft / paso));
  }, []);

  useEffect(() => {
    const pista = pistaRef.current;
    if (!pista) return;
    medir();
    pista.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    return () => {
      pista.removeEventListener("scroll", medir);
      window.removeEventListener("resize", medir);
    };
  }, [medir, children.length]);

  function irA(indice: number) {
    const pista = pistaRef.current;
    const primera = pista?.firstElementChild as HTMLElement | null;
    if (!pista || !primera) return;
    pista.scrollTo({ left: indice * (primera.offsetWidth + 16), behavior: "smooth" });
  }

  function desplazar(direccion: -1 | 1) {
    const pista = pistaRef.current;
    const primera = pista?.firstElementChild as HTMLElement | null;
    if (!pista || !primera) return;
    pista.scrollBy({ left: direccion * (primera.offsetWidth + 16), behavior: "smooth" });
  }

  const flecha =
    "grid size-10 place-items-center border border-line text-muted transition-colors " +
    "hover:border-soft hover:text-white disabled:opacity-30 disabled:pointer-events-none";

  return (
    <section aria-roledescription="carrusel" aria-label={label} className="flex flex-col gap-4">
      <div
        ref={pistaRef}
        tabIndex={0}
        className={cn(
          "flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2",
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "focus-visible:outline-2 focus-visible:outline-brick"
        )}
      >
        {children}
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Página del carrusel">
          {children.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === activo}
              aria-label={`Ir a la tarjeta ${i + 1}`}
              onClick={() => irA(i)}
              className={cn(
                "h-2 transition-all",
                i === activo ? "w-6 bg-brick" : "w-2 bg-white/25 hover:bg-white/50"
              )}
            />
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => desplazar(-1)}
            disabled={limites.inicio}
            aria-label="Anterior"
            className={flecha}
          >
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" aria-hidden>
              <path d="M10 2.5L4.5 8l5.5 5.5" strokeWidth="1.5" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => desplazar(1)}
            disabled={limites.fin}
            aria-label="Siguiente"
            className={flecha}
          >
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" aria-hidden>
              <path d="M6 2.5L11.5 8 6 13.5" strokeWidth="1.5" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
