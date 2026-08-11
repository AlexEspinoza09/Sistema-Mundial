import { useEffect, useState } from "react";

import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/Choice";
import { useToast } from "@/components/ui/Toast";
import { useRegistrarResultado } from "@/lib/queries";
import { cn } from "@/lib/cn";
import type { Partido } from "@/types";

/**
 * Registro de marcador. Nodo 73:8807.
 *
 * El conmutador EN JUEGO / FINALIZADO decide el endpoint, sin tocar el backend:
 *   FINALIZADO -> PUT /api/partidos/{id}/resultado (fija el estado)
 *   EN JUEGO   -> PUT /api/partidos/{id} con goles + estado
 *
 * Los marcadores son inputs de 129px de alto con Anton a 84px (nodo 73:8834).
 */

type Modo = "EN_JUEGO" | "FINALIZADO";

function GolInput({
  label,
  value,
  onChange,
  id,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  id: string;
}) {
  return (
    <div className="flex flex-1 flex-col gap-2">
      <label
        htmlFor={id}
        className="truncate text-[14px] leading-4 font-bold tracking-[0.7px] text-dialog-label uppercase"
      >
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        max={99}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-[129px] w-full border border-dialog-line bg-dialog-field px-4",
          "text-center font-display text-[84px] leading-none tracking-[-1.68px] text-dialog-text",
          "outline-none focus:border-dialog-accent",
          // Oculta las flechas del input numerico, que romperian la tipografia.
          "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        )}
      />
    </div>
  );
}

interface Props {
  open: boolean;
  onClose: () => void;
  partido: Partido | null;
}

export function ResultadoModal({ open, onClose, partido }: Props) {
  const toast = useToast();
  const registrar = useRegistrarResultado();

  const [modo, setModo] = useState<Modo>("FINALIZADO");
  const [local, setLocal] = useState("");
  const [visitante, setVisitante] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !partido) return;
    setModo(partido.estado === "EN_JUEGO" ? "EN_JUEGO" : "FINALIZADO");
    setLocal(partido.goles_local !== null ? String(partido.goles_local) : "0");
    setVisitante(partido.goles_visitante !== null ? String(partido.goles_visitante) : "0");
    setError(null);
  }, [open, partido]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!partido) return;

    const gl = Number(local);
    const gv = Number(visitante);

    if (!Number.isInteger(gl) || !Number.isInteger(gv) || gl < 0 || gv < 0) {
      setError("Los goles deben ser números enteros no negativos.");
      return;
    }

    setError(null);

    try {
      await registrar.mutateAsync({
        id: partido.id,
        goles_local: gl,
        goles_visitante: gv,
        finalizar: modo === "FINALIZADO",
      });
      toast.ok(
        "Resultado registrado",
        modo === "FINALIZADO" ? "El partido queda FINALIZADO" : "El partido sigue EN JUEGO"
      );
      onClose();
    } catch (err) {
      toast.err(err instanceof Error ? err.message : "No se pudo registrar el resultado");
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Registrar resultado"
      footer={
        <>
          <Button variant="dialogGhost" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="dialog"
            type="submit"
            form="form-resultado"
            disabled={registrar.isPending}
          >
            {registrar.isPending ? "Registrando..." : "Registrar"}
          </Button>
        </>
      }
    >
      {partido && (
        <form id="form-resultado" onSubmit={onSubmit} className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <span className="text-[14px] leading-4 font-bold tracking-[0.7px] text-dialog-label uppercase">
              Estado del partido
            </span>
            <Segmented
              etiqueta="Estado del partido"
              opciones={["EN_JUEGO", "FINALIZADO"] as const}
              valor={modo}
              onChange={setModo}
              formato={(v) => v.replace("_", " ")}
            />
          </div>

          <div className="flex flex-col gap-3">
            <span className="text-[14px] leading-4 font-bold tracking-[0.7px] text-dialog-label uppercase">
              Marcador
            </span>
            <div className="flex gap-6">
              <GolInput
                id="goles-local"
                label={`Local: ${partido.local}`}
                value={local}
                onChange={setLocal}
              />
              <GolInput
                id="goles-visitante"
                label={`Visitante: ${partido.visitante}`}
                value={visitante}
                onChange={setVisitante}
              />
            </div>
            {error && (
              <p role="alert" className="text-[12.5px] text-dialog-accent-hover">
                {error}
              </p>
            )}
          </div>
        </form>
      )}
    </Modal>
  );
}
