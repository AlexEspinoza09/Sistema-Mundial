import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./Button";

/** Indicador de carga. */
export function Loading({ label = "Cargando...", className }: { label?: string; className?: string }) {
  return (
    <div className={cn("grid place-items-center gap-3 px-5 py-16 text-muted", className)}>
      <span
        className="size-6 rounded-full border-2 border-line border-t-brick motion-safe:animate-spin"
        aria-hidden
      />
      <span className="font-sans text-[14px]">{label}</span>
      <span className="sr-only" role="status">
        {label}
      </span>
    </div>
  );
}

/**
 * Esqueletos de carga: evitan el salto de layout que producia el spinner
 * suelto del frontend anterior.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("motion-safe:animate-pulse rounded-none bg-white/[0.06]", className)}
      aria-hidden
    />
  );
}

export function Empty({
  title,
  hint,
  action,
  className,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid place-items-center gap-2 px-5 py-16 text-center", className)}>
      <p className="font-display text-[24px] uppercase tracking-[-0.01em] text-white">{title}</p>
      {hint && <p className="max-w-[42ch] text-[14px] text-muted">{hint}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "No se pudo cargar",
  detail,
  onRetry,
  className,
}: {
  title?: string;
  detail?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div className={cn("grid place-items-center gap-2 px-5 py-16 text-center", className)}>
      <p className="font-display text-[24px] uppercase tracking-[-0.01em] text-brick">{title}</p>
      {detail && <p className="max-w-[42ch] text-[14px] text-muted">{detail}</p>}
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  );
}
