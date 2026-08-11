import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline" | "ghost" | "danger" | "dialog" | "dialogGhost";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  /** Ocupa todo el ancho disponible (boton de submit del login). */
  block?: boolean;
  children: ReactNode;
}

/**
 * Los botones del diseno son rectangulares (sin radio), en mayusculas,
 * con tracking amplio. Medidas tomadas de los nodos 5:357 y 70:8038.
 */
const VARIANTS: Record<Variant, string> = {
  primary: "bg-brick text-white border border-transparent hover:bg-brick-hover",
  outline: "bg-transparent text-white border border-line hover:border-soft hover:bg-white/5",
  ghost: "bg-transparent text-muted border border-transparent hover:text-white hover:bg-white/5",
  danger: "bg-transparent text-brick border border-brick/60 hover:bg-brick/15",
  // Pie de los modales (nodos 70:8038 y 73:8854).
  dialog:
    "bg-dialog-accent text-dialog-text border border-transparent hover:bg-dialog-accent-hover",
  dialogGhost:
    "bg-transparent text-dialog-text border border-dialog-line hover:bg-white/5",
};

const SIZES: Record<Size, string> = {
  sm: "h-[34px] px-4 text-[12px] tracking-[0.6px]",
  md: "h-[42px] px-5 text-[13px] tracking-[0.7px]",
  lg: "h-[50px] px-[17px] text-[14px] tracking-[0.35px]",
};

export function Button({
  variant = "primary",
  size = "md",
  block = false,
  className,
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-sans font-bold uppercase",
        "transition-colors duration-150",
        "disabled:opacity-50 disabled:pointer-events-none",
        VARIANTS[variant],
        SIZES[size],
        block && "w-full",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Boton cuadrado solo-icono: las acciones del pie de la tarjeta de partido. */
export function IconButton({
  className,
  type = "button",
  label,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; children: ReactNode }) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "inline-grid size-8 place-items-center text-muted",
        "transition-colors duration-150 hover:text-white",
        "disabled:opacity-40 disabled:pointer-events-none",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
