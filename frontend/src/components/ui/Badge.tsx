import { cn } from "@/lib/cn";
import type { Estado, Fase, Rol } from "@/types";

/**
 * Indicador de estado. En el diseno, EN_JUEGO se muestra como "EN VIVO"
 * con un punto rojo pulsante (nodo 59:5699).
 */
export function EstadoBadge({ estado, className }: { estado: Estado; className?: string }) {
  const conf: Record<Estado, { texto: string; color: string; punto: boolean }> = {
    PROGRAMADO: { texto: "Programado", color: "text-muted", punto: false },
    EN_JUEGO: { texto: "En vivo", color: "text-brick", punto: true },
    FINALIZADO: { texto: "Finalizado", color: "text-soft", punto: false },
  };
  const { texto, color, punto } = conf[estado];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-sans text-[11px] font-bold uppercase tracking-[0.8px]",
        color,
        className
      )}
    >
      {punto && (
        <span className="size-1.5 shrink-0 rounded-full bg-current motion-safe:animate-pulse" />
      )}
      {texto}
    </span>
  );
}

/** Eyebrow de fase: "GRUPO A • J3" en el diseno, aqui solo la fase. */
export function FaseBadge({ fase, className }: { fase: Fase; className?: string }) {
  return (
    <span
      className={cn(
        "font-sans text-[11px] font-bold uppercase tracking-[0.8px] text-muted",
        className
      )}
    >
      {fase}
    </span>
  );
}

export function RolBadge({ rol, className }: { rol: Rol; className?: string }) {
  return (
    <span
      className={cn(
        "font-sans text-[11px] font-bold uppercase tracking-[1px]",
        rol === "ADMIN" ? "text-brick" : "text-muted",
        className
      )}
    >
      {rol}
    </span>
  );
}

/** Contador junto a un titulo: el recuadro "14 EN TOTAL" del nodo 59:5699. */
export function CountBadge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center bg-elev px-3 py-1",
        "font-mono text-[12px] tracking-[1px] text-white",
        className
      )}
    >
      {children}
    </span>
  );
}
