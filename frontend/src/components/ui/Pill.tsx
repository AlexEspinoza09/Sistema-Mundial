import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface PillProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  /**
   * El filtro de fases de la pantalla Partidos usa pastillas redondas;
   * los selectores de FASE y ESTADO dentro de los modales, rectangulares.
   */
  shape?: "round" | "square";
}

export function Pill({
  active = false,
  shape = "round",
  className,
  type = "button",
  children,
  ...rest
}: PillProps) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={cn(
        "inline-flex h-[34px] items-center justify-center px-4",
        "font-sans text-[12px] font-bold uppercase tracking-[0.6px]",
        "border transition-colors duration-150",
        shape === "round" ? "rounded-full" : "rounded-none",
        active
          ? "border-transparent bg-brick text-white"
          : "border-line bg-transparent text-muted hover:border-soft hover:text-white",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
