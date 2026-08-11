import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type Tone = "dark" | "light" | "dialog";

/* ------------------------------------------------------------------ */
/*  Campo: etiqueta + control + mensaje de error                       */
/* ------------------------------------------------------------------ */

interface FieldProps {
  label: string;
  /** Texto de error. La clase .field-error del proyecto anterior nunca se usaba. */
  error?: string;
  hint?: string;
  tone?: Tone;
  className?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
}

export function Field({ label, error, hint, tone = "dark", className, children }: FieldProps) {
  const id = useId();
  const msgId = `${id}-msg`;
  const hasMsg = Boolean(error ?? hint);

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label
        htmlFor={id}
        className={cn(
          "font-sans",
          tone === "dark" && "text-[12px] font-bold tracking-[1px] text-muted uppercase",
          // Nodo 70:7953: 12px, tracking 0.6px, mayusculas.
          tone === "dialog" &&
            "text-[12px] font-bold tracking-[0.6px] text-dialog-label uppercase",
          tone === "light" && "text-[14px] font-semibold text-ink-strong"
        )}
      >
        {label}
      </label>

      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby": hasMsg ? msgId : undefined,
      })}

      {hasMsg && (
        <p
          id={msgId}
          className={cn(
            "text-[12.5px]",
            error
              ? tone === "dialog"
                ? "text-dialog-accent-hover"
                : "text-brick"
              : tone === "light"
                ? "text-muted-alt"
                : "text-muted"
          )}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Controles                                                          */
/* ------------------------------------------------------------------ */

const CONTROL_BASE =
  "w-full font-sans text-[14px] transition-colors duration-150 outline-none disabled:opacity-50";

const CONTROL_TONE: Record<Tone, string> = {
  dark: "h-[50px] rounded-none border border-line bg-white/[0.03] px-4 text-white placeholder:text-faint focus:border-brick",
  light:
    "h-[54px] rounded-none border border-soft bg-white px-4 text-ink-strong placeholder:text-muted shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] focus:border-brick",
  // Nodo 70:7955: fondo #201f1f, borde calido, alto 50px, texto 16px.
  dialog:
    "h-[50px] rounded-none border border-dialog-line/40 bg-dialog-field px-[17px] text-[16px] text-dialog-text placeholder:text-dialog-label/50 focus:border-dialog-accent",
};

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  tone?: Tone;
  /** Reserva espacio a la izquierda para un icono superpuesto (login). */
  withIcon?: boolean;
}

export function Input({ tone = "dark", withIcon = false, className, ...rest }: InputProps) {
  return (
    <input
      className={cn(CONTROL_BASE, CONTROL_TONE[tone], withIcon && "pl-[45px]", className)}
      {...rest}
    />
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  tone?: Tone;
}

/** El chevron es un SVG embebido, para no depender de assets externos. */
const CHEVRON =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' fill='none' stroke='%239ca3af' stroke-width='1.5'%3E%3Cpath d='M1 1l4 4 4-4'/%3E%3C/svg%3E\")";

export function Select({ tone = "dark", className, children, ...rest }: SelectProps) {
  return (
    <select
      className={cn(CONTROL_BASE, CONTROL_TONE[tone], "appearance-none pr-10", className)}
      style={{
        backgroundImage: CHEVRON,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 16px center",
      }}
      {...rest}
    >
      {children}
    </select>
  );
}
