/** Utilidades de formato compartidas. Antes estaban duplicadas en cada pagina. */

/** "22 jun, 13:00" — formato corto para tarjetas y listados. */
export function fmtFecha(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("es", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * "22 JUNIO" — el formato del hero de la pantalla de Resumen.
 * El locale espanol intercala "de" ("22 de junio"), que el diseno no lleva.
 */
export function fmtFechaLarga(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d
    .toLocaleDateString("es", { day: "numeric", month: "long" })
    .replace(/\s+de\s+/g, " ")
    .toUpperCase();
}

/** "13:00 HRS" — el formato de hora del hero. */
export function fmtHora(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit", hour12: false })} HRS`;
}

/**
 * Convierte un ISO del backend al valor que espera <input type="datetime-local">.
 * Reemplaza el `slice(0, 16)` del frontend anterior, que fallaba cuando la
 * fecha venia con zona horaria o con espacio en vez de "T".
 */
export function toDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

/** Diferencia de goles con signo explicito: +5, -1, 0. */
export function fmtDG(dg: number): string {
  return dg > 0 ? `+${dg}` : String(dg);
}
