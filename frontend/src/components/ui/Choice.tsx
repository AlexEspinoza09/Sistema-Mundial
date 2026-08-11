import { cn } from "@/lib/cn";

/**
 * Selectores de opcion de los modales.
 *
 * ChoiceGroup  filas FASE y ESTADO del nodo 70:8006: pastillas rectangulares
 *              de px-17 py-9, activa con fondo #8b322c.
 * Segmented    conmutador ESTADO DEL PARTIDO del nodo 73:8820: dos mitades
 *              dentro de una caja con borde, la activa con fondo #8b322c.
 *
 * Ambos usan radiogroup en vez de botones sueltos: son opciones excluyentes,
 * y asi el lector de pantalla anuncia "1 de 5" y las flechas navegan solas.
 */

interface ChoiceGroupProps<T extends string> {
  opciones: readonly T[];
  valor: T;
  onChange: (v: T) => void;
  etiqueta: string;
  /** Texto a mostrar; por defecto la propia opcion. */
  formato?: (v: T) => string;
  className?: string;
}

export function ChoiceGroup<T extends string>({
  opciones,
  valor,
  onChange,
  etiqueta,
  formato = (v) => v,
  className,
}: ChoiceGroupProps<T>) {
  function onKeyDown(e: React.KeyboardEvent) {
    const i = opciones.indexOf(valor);
    let sig: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") sig = (i + 1) % opciones.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
      sig = (i - 1 + opciones.length) % opciones.length;
    if (sig === null) return;
    e.preventDefault();
    onChange(opciones[sig]);
  }

  return (
    <div
      role="radiogroup"
      aria-label={etiqueta}
      onKeyDown={onKeyDown}
      className={cn("flex flex-wrap gap-2", className)}
    >
      {opciones.map((o) => {
        const activa = o === valor;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={activa}
            tabIndex={activa ? 0 : -1}
            onClick={() => onChange(o)}
            className={cn(
              "px-[17px] py-[9px] text-[14px] leading-4 font-bold tracking-[0.7px] uppercase",
              "border transition-colors",
              activa
                ? "border-dialog-accent bg-dialog-accent text-dialog-text"
                : "border-dialog-line/40 text-dialog-text/70 hover:border-dialog-line hover:text-dialog-text"
            )}
          >
            {formato(o)}
          </button>
        );
      })}
    </div>
  );
}

interface SegmentedProps<T extends string> {
  opciones: readonly [T, T];
  valor: T;
  onChange: (v: T) => void;
  etiqueta: string;
  formato?: (v: T) => string;
}

export function Segmented<T extends string>({
  opciones,
  valor,
  onChange,
  etiqueta,
  formato = (v) => v,
}: SegmentedProps<T>) {
  function onKeyDown(e: React.KeyboardEvent) {
    if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    onChange(valor === opciones[0] ? opciones[1] : opciones[0]);
  }

  return (
    <div
      role="radiogroup"
      aria-label={etiqueta}
      onKeyDown={onKeyDown}
      className="flex w-full max-w-[512px] border border-dialog-line bg-dialog-field p-px"
    >
      {opciones.map((o, i) => {
        const activa = o === valor;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={activa}
            tabIndex={activa ? 0 : -1}
            onClick={() => onChange(o)}
            className={cn(
              "flex-1 px-2 py-3 text-[14px] leading-4 font-bold tracking-[0.7px] uppercase",
              "transition-colors",
              i === 0 && "border-r border-dialog-line",
              activa
                ? "bg-dialog-accent text-dialog-text"
                : "text-dialog-label hover:bg-white/5"
            )}
          >
            {formato(o)}
          </button>
        );
      })}
    </div>
  );
}
