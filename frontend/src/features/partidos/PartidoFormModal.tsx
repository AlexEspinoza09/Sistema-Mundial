import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { ChoiceGroup } from "@/components/ui/Choice";
import { useToast } from "@/components/ui/Toast";
import { useActualizarPartido, useCrearPartido } from "@/lib/queries";
import { toDatetimeLocal } from "@/lib/format";
import { ApiError } from "@/lib/api";
import { ESTADOS, FASES, type Estado, type Fase, type Partido, type Seleccion } from "@/types";

/**
 * Alta y edicion de partido. Nodo 70:7940 (crear) y 72:8564 (editar):
 * dos filas de dos campos, luego FASE y ESTADO como grupos de pastillas.
 */

const schema = z
  .object({
    seleccion_local_id: z.string().min(1, "Selecciona el equipo local"),
    seleccion_visitante_id: z.string().min(1, "Selecciona el equipo visitante"),
    fecha: z.string().min(1, "La fecha es obligatoria"),
    estadio: z.string(),
    fase: z.enum(FASES),
    estado: z.enum(ESTADOS),
  })
  .refine((d) => d.seleccion_local_id !== d.seleccion_visitante_id, {
    message: "Una selección no puede jugar contra sí misma",
    path: ["seleccion_visitante_id"],
  });

type Campos = z.infer<typeof schema>;

const VACIO: Campos = {
  seleccion_local_id: "",
  seleccion_visitante_id: "",
  fecha: "",
  estadio: "",
  fase: "GRUPOS",
  estado: "PROGRAMADO",
};

const FORM_ID = "form-partido";

interface Props {
  open: boolean;
  onClose: () => void;
  /** null = alta; un partido = edicion. */
  partido: Partido | null;
  selecciones: Seleccion[];
}

export function PartidoFormModal({ open, onClose, partido, selecciones }: Props) {
  const toast = useToast();
  const crear = useCrearPartido();
  const actualizar = useActualizarPartido();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Campos>({ resolver: zodResolver(schema), defaultValues: VACIO });

  // Rellena al abrir: en alta limpia, en edicion carga el partido.
  useEffect(() => {
    if (!open) return;
    reset(
      partido
        ? {
            seleccion_local_id: String(partido.seleccion_local_id),
            seleccion_visitante_id: String(partido.seleccion_visitante_id),
            fecha: toDatetimeLocal(partido.fecha),
            estadio: partido.estadio ?? "",
            fase: partido.fase,
            estado: partido.estado,
          }
        : VACIO
    );
  }, [open, partido, reset]);

  const fase = watch("fase");
  const estado = watch("estado");

  async function onSubmit(datos: Campos) {
    const payload = {
      seleccion_local_id: Number(datos.seleccion_local_id),
      seleccion_visitante_id: Number(datos.seleccion_visitante_id),
      fecha: datos.fecha,
      estadio: datos.estadio.trim() || null,
      fase: datos.fase,
      estado: datos.estado,
    };

    try {
      if (partido) await actualizar.mutateAsync({ id: partido.id, payload });
      else await crear.mutateAsync(payload);

      toast.ok(partido ? "Partido actualizado" : "Partido creado");
      onClose();
    } catch (e) {
      // La API devuelve detalles por campo; se pintan donde corresponde.
      if (e instanceof ApiError && e.detalles?.length) {
        for (const d of e.detalles) {
          if (d.campo in VACIO) {
            setError(d.campo as keyof Campos, { message: d.mensaje });
          }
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
      title={partido ? "Editar partido" : "Nuevo partido"}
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
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-8">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Local" tone="dialog" error={errors.seleccion_local_id?.message}>
            {(a) => (
              <Select {...a} {...register("seleccion_local_id")} tone="dialog">
                <option value="">Selecciona...</option>
                {selecciones.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field label="Visitante" tone="dialog" error={errors.seleccion_visitante_id?.message}>
            {(a) => (
              <Select {...a} {...register("seleccion_visitante_id")} tone="dialog">
                <option value="">Selecciona...</option>
                {selecciones.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Fecha y hora" tone="dialog" error={errors.fecha?.message}>
            {(a) => (
              <Input {...a} {...register("fecha")} tone="dialog" type="datetime-local" />
            )}
          </Field>

          <Field label="Estadio (opcional)" tone="dialog" error={errors.estadio?.message}>
            {(a) => (
              <Input
                {...a}
                {...register("estadio")}
                tone="dialog"
                placeholder="Ej. Estadio Monumental"
              />
            )}
          </Field>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-[12px] leading-4 font-bold tracking-[0.6px] text-dialog-label uppercase">
            Fase
          </span>
          <ChoiceGroup
            etiqueta="Fase"
            opciones={FASES}
            valor={fase}
            onChange={(v: Fase) => setValue("fase", v, { shouldDirty: true })}
          />
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-[12px] leading-4 font-bold tracking-[0.6px] text-dialog-label uppercase">
            Estado
          </span>
          <ChoiceGroup
            etiqueta="Estado"
            opciones={ESTADOS}
            valor={estado}
            onChange={(v: Estado) => setValue("estado", v, { shouldDirty: true })}
            formato={(v) => v.replace("_", " ")}
          />
        </div>
      </form>
    </Modal>
  );
}
