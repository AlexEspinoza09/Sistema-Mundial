import { useRef } from "react";
import { cn } from "@/lib/cn";

/**
 * Selector de grupo. Nodo 59:7060: pestana activa en blanco con texto negro,
 * inactivas con borde rgba(255,255,255,0.2); Inter Bold 11px, tracking 1.1px.
 *
 * Implementa el patron ARIA de pestanas completo (incluida la navegacion con
 * flechas). El panel anterior ponia role="tablist" sobre botones sueltos, que
 * anuncia una semantica que no existia.
 */
interface GroupTabsProps {
  grupos: string[];
  activo: string;
  onChange: (grupo: string) => void;
  panelId: string;
}

export const tabId = (grupo: string) => `tab-grupo-${grupo}`;

export function GroupTabs({ grupos, activo, onChange, panelId }: GroupTabsProps) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  function onKeyDown(e: React.KeyboardEvent) {
    const i = grupos.indexOf(activo);
    let siguiente: number | null = null;

    if (e.key === "ArrowRight") siguiente = (i + 1) % grupos.length;
    else if (e.key === "ArrowLeft") siguiente = (i - 1 + grupos.length) % grupos.length;
    else if (e.key === "Home") siguiente = 0;
    else if (e.key === "End") siguiente = grupos.length - 1;
    if (siguiente === null) return;

    e.preventDefault();
    const destino = grupos[siguiente];
    onChange(destino);
    refs.current[destino]?.focus();
  }

  return (
    <div role="tablist" aria-label="Grupo" onKeyDown={onKeyDown} className="flex flex-wrap gap-2">
      {grupos.map((g) => {
        const activa = g === activo;
        return (
          <button
            key={g}
            ref={(el) => {
              refs.current[g] = el;
            }}
            type="button"
            role="tab"
            id={tabId(g)}
            aria-selected={activa}
            aria-controls={panelId}
            tabIndex={activa ? 0 : -1}
            onClick={() => onChange(g)}
            className={cn(
              "px-8 py-[9px] text-[11px] leading-4 font-bold tracking-[1.1px] uppercase",
              "border transition-colors",
              activa
                ? "border-white bg-white text-black"
                : "border-white/20 text-muted hover:border-white/40 hover:text-white"
            )}
          >
            Grupo {g}
          </button>
        );
      })}
    </div>
  );
}
