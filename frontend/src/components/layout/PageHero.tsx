import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Cabecera de seccion. Medidas del nodo 59:7030 (Posiciones), que es el que
 * vino con capas y sirve de referencia para Partidos y Selecciones:
 *
 *   fondo    degradado #411b15 -> #0a0a0a, foto en mix-blend-overlay al 15%
 *   padding  64px arriba, 48px abajo
 *   eyebrow  Inter Black 14px, tracking 1.4px, mayusculas
 *   titulo   Anton 150px, tracking -1px, interlineado 102px, mayusculas
 *   bajada   Inter 16px, interlineado 26px, #9ca3af, max 576px
 *
 * El titulo se escala con clamp() porque 150px solo funciona a 1280px de ancho.
 */
interface PageHeroProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** Imagen de fondo en public/img. Se mezcla en overlay, muy tenue. */
  image?: string;
  /** Accion alineada a la derecha del titulo (ej. "+ NUEVO PARTIDO"). */
  action?: ReactNode;
  className?: string;
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  image,
  action,
  className,
}: PageHeroProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden bg-gradient-to-b from-brick-hero to-ink",
        "pb-12 pt-16",
        className
      )}
    >
      {image && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-15 mix-blend-overlay"
          style={{ backgroundImage: `url(${image})` }}
        />
      )}

      <div className="container-app relative">
        {eyebrow && (
          <p className="font-sans text-[14px] leading-5 font-black tracking-[1.4px] text-white uppercase">
            {eyebrow}
          </p>
        )}

        <div className="flex flex-wrap items-end justify-between gap-6">
          <h1
            className={cn(
              "font-display uppercase text-white",
              "text-[clamp(3.5rem,11vw,9.375rem)]",
              // Interlineado 0.68 = el ratio del diseno (102px sobre 150px).
              // Con una caja mas baja que 1em los glifos sobresalen por arriba:
              // en Anton las mayusculas llegan a ~0.714em sobre la linea base,
              // asi que el texto invade la linea anterior en (1 - 0.68) / 2 -
              // (0.76 - 0.714) = 0.114em. El padding lo absorbe y, al ir en em,
              // escala solo con el clamp.
              "leading-[0.68] tracking-[-0.01em]",
              "pt-[0.16em]"
            )}
          >
            {title}
          </h1>
          {action && <div className="pb-2">{action}</div>}
        </div>

        {subtitle && (
          <p className="mt-6 max-w-[576px] text-[16px] leading-[26px] text-muted">{subtitle}</p>
        )}
      </div>
    </section>
  );
}
