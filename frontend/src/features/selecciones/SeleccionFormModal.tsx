import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { useActualizarSeleccion, useCrearSeleccion } from "@/lib/queries";
import { ApiError } from "@/lib/api";
import type { Seleccion } from "@/types";

/**
 * Alta y edicion de seleccion.
 *
 * El Figma no trae modales para selecciones (solo para partidos), asi que
 * este reutiliza el lenguaje del nodo 70:7940: misma cabecera Anton, mismos
 * campos sobre #201f1f y mismo pie.
 *
 * Refleja createSeleccionSchema de lib/validation.ts del backend.
 */
const schema = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio"),
  continente: z.string().trim().min(1, "El continente es obligatorio"),
  grupo: z.string().trim().min(1, "El grupo es obligatorio"),
  ranking_fifa: z
    .string()
    .min(1, "El ranking FIFA es obligatorio")
    .refine((v) => /^\d+$/.test(v) && Number(v) > 0, "Debe ser un número entero positivo"),
  entrenador: z.string(),
});

type Campos = z.infer<typeof schema>;

const VACIO: Campos = {
  nombre: "",
  continente: "",
  grupo: "",
  ranking_fifa: "",
  entrenador: "",
};

const FORM_ID = "form-seleccion";

interface Props {
  open: boolean;
  onClose: () => void;
  /** null = alta; una seleccion = edicion. */
  seleccion: Seleccion | null;
}

export function SeleccionFormModal({ open, onClose, seleccion }: Props) {
  const toast = useToast();
  const crear = useCrearSeleccion();
  const actualizar = useActualizarSeleccion();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Campos>({ resolver: zodResolver(schema), defaultValues: VACIO });

  useEffect(() => {
    if (!open) return;
    reset(
      seleccion
        ? {
            nombre: seleccion.nombre,
            continente: seleccion.continente,
            grupo: seleccion.grupo,
            ranking_fifa: String(seleccion.ranking_fifa),
            entrenador: seleccion.entrenador ?? "",
          }
        : VACIO
    );
  }, [open, seleccion, reset]);

  async function onSubmit(datos: Campos) {
    const payload = {
      nombre: datos.nombre.trim(),
      continente: datos.continente.trim(),
      grupo: datos.grupo.trim().toUpperCase(),
      ranking_fifa: Number(datos.ranking_fifa),
      entrenador: datos.entrenador.trim() || null,
    };

    try {
      if (seleccion) await actualizar.mutateAsync({ id: seleccion.id, payload });
      else await crear.mutateAsync(payload);

      toast.ok(seleccion ? "Selección actualizada" : "Selección creada", payload.nombre);
      onClose();
    } catch (e) {
      if (e instanceof ApiError && e.detalles?.length) {
        for (const d of e.detalles) {
          if (d.campo in VACIO) setError(d.campo as keyof Campos, { message: d.mensaje });
        }
        toast.err("Revisa los campos marcados");
      } else {
        toast.err(e instanceof Error ? e.message : "No se pudo guardar");
      }
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={seleccion ? "Editar selección" : "Nueva selección"}
      footer={
        <>
          <Button variant="dialogGhost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="dialog" type="submit" form={FORM_ID} disabled={isSubmitting}>
            {isSubmitting ? "Guardando..." : "Guardar"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
        <Field label="Nombre" tone="dialog" error={errors.nombre?.message}>
          {(a) => (
            <Input {...a} {...register("nombre")} tone="dialog" placeholder="Ej. Argentina" />
          )}
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Continente" tone="dialog" error={errors.continente?.message}>
            {(a) => (
              <Input
                {...a}
                {...register("continente")}
                tone="dialog"
                placeholder="Ej. Sudamerica"
              />
            )}
          </Field>

          <Field label="Grupo" tone="dialog" error={errors.grupo?.message}>
            {(a) => (
              <Input {...a} {...register("grupo")} tone="dialog" placeholder="Ej. A" maxLength={4} />
            )}
          </Field>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Ranking FIFA" tone="dialog" error={errors.ranking_fifa?.message}>
            {(a) => (
              <Input
                {...a}
                {...register("ranking_fifa")}
                tone="dialog"
                type="number"
                min={1}
                placeholder="1"
              />
            )}
          </Field>

          <Field
            label="Entrenador (opcional)"
            tone="dialog"
            error={errors.entrenador?.message}
          >
            {(a) => (
              <Input
                {...a}
                {...register("entrenador")}
                tone="dialog"
                placeholder="Ej. Lionel Scaloni"
              />
            )}
          </Field>
        </div>
      </form>
    </Modal>
  );
}
