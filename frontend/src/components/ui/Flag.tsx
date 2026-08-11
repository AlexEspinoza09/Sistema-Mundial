import { cn } from "@/lib/cn";
import { teamCode, teamFlagSrc, teamHue } from "@/lib/teams";

/**
 * Bandera de una seleccion. Medidas del nodo 59:7095 de Figma:
 * 24x16, radio 2px, borde #4b5563 sobre fondo #374151.
 *
 * Los emoji de bandera no se renderizan en Windows, asi que se sirven los SVG
 * de public/flags (ver scripts/sync-flags.mjs). Si el nombre no esta en el
 * mapa se pinta un marcador neutro con el codigo de 3 letras.
 */

const SIZES = {
  sm: "w-6 h-4", // 24x16 - tabla de posiciones
  md: "w-9 h-6", // 36x24 - tarjetas de partido
  lg: "w-12 h-8", // 48x32 - hero
} as const;

interface FlagProps {
  nombre: string;
  size?: keyof typeof SIZES;
  className?: string;
}

export function Flag({ nombre, size = "sm", className }: FlagProps) {
  const src = teamFlagSrc(nombre);
  const base = cn(
    "shrink-0 rounded-[2px] border border-faint bg-slate-cell",
    SIZES[size],
    className
  );

  if (!src) {
    // Sin bandera conocida: bloque de color estable derivado del nombre.
    return (
      <span
        className={cn(base, "grid place-items-center overflow-hidden")}
        style={{ backgroundColor: `hsl(${teamHue(nombre)} 45% 28%)` }}
        role="img"
        aria-label={nombre}
      >
        <span className="font-mono text-[8px] leading-none font-medium text-white/80">
          {teamCode(nombre)}
        </span>
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={nombre}
      loading="lazy"
      decoding="async"
      className={cn(base, "object-cover")}
    />
  );
}
