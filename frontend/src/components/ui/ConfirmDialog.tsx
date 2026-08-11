import type { ReactNode } from "react";
import { Modal } from "./Modal";
import { Button } from "./Button";

/**
 * Confirmacion de accion destructiva. Nodo 73:9003: pregunta en negrita,
 * parrafo explicativo debajo y dos botones en el pie.
 */
interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  question: ReactNode;
  detail?: string;
  confirmLabel?: string;
  pending?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  question,
  detail,
  confirmLabel = "Sí, eliminar",
  pending = false,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      width="sm"
      footer={
        <>
          <Button variant="dialogGhost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="dialog" onClick={onConfirm} disabled={pending}>
            {pending ? "Eliminando..." : confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-[16px] leading-6 font-semibold text-dialog-text">{question}</p>
        {detail && <p className="text-[14px] leading-6 text-dialog-label/80">{detail}</p>}
      </div>
    </Modal>
  );
}
