import paises from "@/data/paises.json";

/**
 * Identidad visual de las selecciones.
 *
 * El backend es compartido con la app movil y no lo tocamos: la tabla
 * `selecciones` solo guarda el nombre. Por eso el codigo de 3 letras y la
 * bandera se resuelven aqui, en el cliente, a partir del nombre.
 *
 * El diseno de Figma usa codigos derivados del nombre en espanol
 * (Argentina->ARG, Alemania->ALE, Japon->JAP), que es exactamente las tres
 * primeras letras sin acentos. En src/data/paises.json solo se declaran el
 * codigo ISO (para la bandera) y las excepciones de ese codigo de 3 letras.
 *
 * Ese mismo JSON lo lee scripts/sync-flags.mjs para copiar a public/flags
 * unicamente las banderas necesarias.
 */

interface Pais {
  iso: string;
  codigo?: string;
}

const PAISES = paises as Record<string, Pais>;

/** Marcas diacriticas que deja `normalize("NFD")` al descomponer los acentos. */
const DIACRITICOS = /\p{Diacritic}/gu;

/**
 * Quita acentos y normaliza. Lo usa la busqueda de selecciones para que
 * "espana" encuentre "España" y viceversa.
 */
export function normalizar(nombre: string): string {
  return nombre.normalize("NFD").replace(DIACRITICOS, "").toLowerCase().trim();
}

/** Clave de busqueda: normalizada y sin espacios ("Costa Rica" -> "costarica"). */
function clave(nombre: string): string {
  return normalizar(nombre).replace(/\s+/g, "");
}

/**
 * Codigo de 3 letras de la seleccion. Por defecto son las tres primeras
 * letras del nombre sin acentos, tal como en el diseno.
 */
export function teamCode(nombre: string): string {
  const declarado = PAISES[clave(nombre)]?.codigo;
  if (declarado) return declarado;

  const palabras = normalizar(nombre)
    .replace(/[^a-z\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);

  if (palabras.length === 0) return "???";

  // Si la primera palabra no da para 3 letras ("Cabo Verde"), se completa
  // con las siguientes: siempre devolvemos un codigo de 3 caracteres.
  return palabras.join("").slice(0, 3).toUpperCase();
}

/**
 * Ruta de la bandera en public/flags, o null si la seleccion no esta en el
 * mapa. En ese caso se pinta un marcador neutro, nunca una bandera erronea.
 */
export function teamFlagSrc(nombre: string): string | null {
  const iso = PAISES[clave(nombre)]?.iso;
  return iso ? `/flags/${iso}.svg` : null;
}

/**
 * Color estable derivado del nombre. Se usa como relleno del marcador neutro
 * cuando no hay bandera conocida, para que las selecciones sigan siendo
 * distinguibles de un vistazo.
 */
export function teamHue(nombre: string): number {
  let h = 0;
  for (let i = 0; i < nombre.length; i++) h = (h * 31 + nombre.charCodeAt(i)) % 360;
  return h;
}
