import { z } from "zod";

/**
 * Esquemas de validacion (zod). Centralizan las "Validaciones minimas" del examen.
 * Se iran ampliando con selecciones y partidos en las siguientes fases.
 */

// -------------------- Auth --------------------

export const registerSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio"),
  email: z.string().trim().email("El email no es valido"),
  password: z
    .string()
    .min(8, "La contrasena debe tener al menos 8 caracteres"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("El email no es valido"),
  password: z.string().min(1, "La contrasena es obligatoria"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

// -------------------- Selecciones --------------------

export const createSeleccionSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio"),
  continente: z.string().trim().min(1, "El continente es obligatorio"),
  grupo: z.string().trim().min(1, "El grupo es obligatorio"),
  ranking_fifa: z
    .number({ invalid_type_error: "El ranking FIFA debe ser numerico" })
    .int("El ranking FIFA debe ser un numero entero")
    .positive("El ranking FIFA debe ser positivo"),
  entrenador: z.string().trim().min(1).optional().nullable(),
});

export const updateSeleccionSchema = createSeleccionSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Debe enviar al menos un campo para actualizar",
  });

export type CreateSeleccionInput = z.infer<typeof createSeleccionSchema>;
export type UpdateSeleccionInput = z.infer<typeof updateSeleccionSchema>;

// -------------------- Partidos --------------------

export const FASES = ["GRUPOS", "OCTAVOS", "CUARTOS", "SEMIFINAL", "FINAL"] as const;
export const ESTADOS = ["PROGRAMADO", "EN_JUEGO", "FINALIZADO"] as const;

export type Fase = (typeof FASES)[number];
export type Estado = (typeof ESTADOS)[number];

const faseEnum = z.enum(FASES, {
  errorMap: () => ({ message: `Fase invalida. Validas: ${FASES.join(", ")}` }),
});

const estadoEnum = z.enum(ESTADOS, {
  errorMap: () => ({ message: `Estado invalido. Validos: ${ESTADOS.join(", ")}` }),
});

const golesField = z
  .number({ invalid_type_error: "Los goles deben ser numericos" })
  .int("Los goles deben ser un numero entero")
  .min(0, "Los goles no pueden ser negativos");

// Campos base de un partido (sin reglas cruzadas)
const partidoBase = z.object({
  seleccion_local_id: z
    .number({ invalid_type_error: "seleccion_local_id debe ser numerico" })
    .int()
    .positive("seleccion_local_id debe ser un id valido"),
  seleccion_visitante_id: z
    .number({ invalid_type_error: "seleccion_visitante_id debe ser numerico" })
    .int()
    .positive("seleccion_visitante_id debe ser un id valido"),
  fecha: z
    .string()
    .trim()
    .min(1, "La fecha es obligatoria")
    .refine((v) => !Number.isNaN(Date.parse(v)), "La fecha no tiene un formato valido"),
  estadio: z.string().trim().min(1).optional().nullable(),
  fase: faseEnum,
  goles_local: golesField.optional().nullable(),
  goles_visitante: golesField.optional().nullable(),
  estado: estadoEnum.optional(),
});

// Regla de negocio: una seleccion no puede jugar contra si misma
const distintasSelecciones = (d: {
  seleccion_local_id?: number;
  seleccion_visitante_id?: number;
}) =>
  d.seleccion_local_id === undefined ||
  d.seleccion_visitante_id === undefined ||
  d.seleccion_local_id !== d.seleccion_visitante_id;

export const createPartidoSchema = partidoBase.refine(distintasSelecciones, {
  message: "Una seleccion no puede jugar contra si misma",
  path: ["seleccion_visitante_id"],
});

export const updatePartidoSchema = partidoBase
  .partial()
  .refine((d) => Object.keys(d).length > 0, {
    message: "Debe enviar al menos un campo para actualizar",
  })
  .refine(distintasSelecciones, {
    message: "Una seleccion no puede jugar contra si misma",
    path: ["seleccion_visitante_id"],
  });

// Registro de resultado: ambos marcadores obligatorios
export const resultadoSchema = z.object({
  goles_local: golesField,
  goles_visitante: golesField,
});

export type CreatePartidoInput = z.infer<typeof createPartidoSchema>;
export type UpdatePartidoInput = z.infer<typeof updatePartidoSchema>;
export type ResultadoInput = z.infer<typeof resultadoSchema>;
