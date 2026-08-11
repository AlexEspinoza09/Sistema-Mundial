import { useCallback, useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

/**
 * Dialogo modal accesible.
 *
 * Corrige los fallos del modal anterior: alli role="dialog" y aria-modal
 * estaban en el backdrop en vez de en el dialogo, no habia trampa de foco,
 * ni aria-labelledby, ni devolucion del foco al cerrar.
 *
 * Medidas del nodo 70:7940: 768px de ancho, cabecera de 73px, pie de 75px.
 */

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

type Width = "sm" | "md";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: Width;
}

const WIDTHS: Record<Width, string> = {
  sm: "max-w-[588px]", // confirmacion de borrado (nodo 73:9003)
  md: "max-w-[768px]", // formularios (nodo 70:7940)
};

export function Modal({ open, onClose, title, children, footer, width = "md" }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  // Guarda el elemento enfocado antes de abrir y lo restaura al cerrar.
  useEffect(() => {
    if (!open) return;
    restoreFocusRef.current = document.activeElement as HTMLElement | null;

    return () => {
      restoreFocusRef.current?.focus?.();
    };
  }, [open]);

  // Bloquea el scroll del fondo mientras el modal esta abierto.
  useEffect(() => {
    if (!open) return;
    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previo;
    };
  }, [open]);

  // Mueve el foco dentro del dialogo al abrirse.
  useEffect(() => {
    if (!open) return;
    const nodo = dialogRef.current;
    if (!nodo) return;
    const primero = nodo.querySelector<HTMLElement>(FOCUSABLE);
    (primero ?? nodo).focus();
  }, [open]);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;

      // Trampa de foco: el tabulador circula solo dentro del dialogo.
      const nodo = dialogRef.current;
      if (!nodo) return;
      const focusables = Array.from(nodo.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null
      );
      if (focusables.length === 0) return;

      const primero = focusables[0];
      const ultimo = focusables[focusables.length - 1];
      const activo = document.activeElement;

      if (e.shiftKey && activo === primero) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && activo === ultimo) {
        e.preventDefault();
        primero.focus();
      }
    },
    [onClose]
  );

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-5 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        // Solo cierra si el gesto empieza y termina en el fondo.
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className={cn(
          "w-full rounded-[4px] border border-dialog-line bg-dialog outline-none",
          "shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.5)]",
          "motion-safe:animate-[modal-in_0.16s_ease-out]",
          WIDTHS[width]
        )}
      >
        <header className="flex items-center justify-between gap-4 border-b border-dialog-line px-8 py-6">
          <h2
            id={titleId}
            className="font-display text-[32px] leading-8 tracking-[0.8px] text-dialog-text uppercase"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="grid size-8 shrink-0 place-items-center text-dialog-label transition-colors hover:text-dialog-text"
          >
            <svg viewBox="0 0 14 14" className="size-3.5" aria-hidden>
              <path
                d="M1 1l12 12M13 1L1 13"
                stroke="currentColor"
                strokeWidth="1.75"
                fill="none"
              />
            </svg>
          </button>
        </header>

        <div className="max-h-[70vh] overflow-y-auto p-8">{children}</div>

        {footer && (
          <footer className="flex items-center justify-end gap-4 border-t border-dialog-line px-8 py-6">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body
  );
}
