import { cn } from "@/lib/cn";

/**
 * Rejilla de metricas. Nodos 15:2031 y 15:2046.
 *
 *   celda     padding 32px, separadas por borde negro
 *   etiqueta  Inter 16px, tracking 1.6px, mayusculas, #4c4546
 *   valor     Inter ExtraBold 48px, tracking -0.96px
 *   ultima    invertida: fondo negro, etiqueta #dadada y valor en terracota
 */
export interface Metrica {
  etiqueta: string;
  valor: number;
}

export function Metricas({ metricas }: { metricas: Metrica[] }) {
  return (
    <div className="grid grid-cols-2 border border-black lg:grid-cols-4">
      {metricas.map((m, i) => {
        const invertida = i === metricas.length - 1;

        return (
          <div
            key={m.etiqueta}
            className={cn(
              "flex flex-col justify-between gap-8 p-8",
              // Separadores internos sin doblar el borde exterior.
              i % 2 === 0 && "border-r border-black",
              i < 2 && "border-b border-black lg:border-b-0",
              "lg:border-r lg:last:border-r-0",
              invertida ? "bg-black" : "bg-white"
            )}
          >
            <p
              className={cn(
                "text-[16px] leading-6 tracking-[1.6px] uppercase",
                invertida ? "text-[#dadada]" : "text-warm-muted"
              )}
            >
              {m.etiqueta}
            </p>
            <p
              className={cn(
                "text-[48px] leading-[48px] font-extrabold tracking-[-0.96px]",
                invertida ? "text-brick" : "text-black"
              )}
            >
              {m.valor}
            </p>
          </div>
        );
      })}
    </div>
  );
}
