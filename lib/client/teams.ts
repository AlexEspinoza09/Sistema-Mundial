/**
 * Utilidades visuales para las selecciones: un "crest" (escudo) generado a
 * partir del nombre, con un color estable por equipo y un codigo de 3 letras.
 */

export function teamCode(nombre: string): string {
  const limpio = nombre.replace(/[^a-zA-ZÀ-ſ ]/g, "").trim();
  const palabras = limpio.split(/\s+/);
  if (palabras.length >= 2) {
    return (palabras[0][0] + palabras[1][0] + (palabras[0][1] ?? "")).toUpperCase().slice(0, 3);
  }
  return limpio.slice(0, 3).toUpperCase();
}

/** Color estable derivado del nombre (degradado para el escudo). */
export function teamGradient(nombre: string): string {
  let h = 0;
  for (let i = 0; i < nombre.length; i++) h = (h * 31 + nombre.charCodeAt(i)) % 360;
  const h2 = (h + 38) % 360;
  return `linear-gradient(145deg, hsl(${h} 70% 62%), hsl(${h2} 72% 48%))`;
}
