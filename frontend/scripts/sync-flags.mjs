/**
 * Copia a public/flags solo las banderas de los paises declarados en
 * src/data/paises.json.
 *
 * Importar "flag-icons/css/flag-icons.min.css" mete las ~500 banderas del
 * mundo en el bundle (453 kB de CSS). Un Mundial tiene 48 selecciones como
 * mucho, asi que el paquete se usa unicamente como origen de los SVG en
 * tiempo de build y las banderas se sirven como archivos estaticos.
 *
 * Uso: npm run sync:flags
 */
import { copyFile, mkdir, readFile, readdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const origen = join(raiz, "node_modules", "flag-icons", "flags", "4x3");
const destino = join(raiz, "public", "flags");

if (!existsSync(origen)) {
  console.error(
    `No se encontro ${origen}.\nInstala las dependencias antes: npm install`
  );
  process.exit(1);
}

const paises = JSON.parse(await readFile(join(raiz, "src", "data", "paises.json"), "utf8"));
const isos = [...new Set(Object.values(paises).map((p) => p.iso))].sort();

// Se regenera entero para que al quitar un pais su bandera no quede huerfana.
await rm(destino, { recursive: true, force: true });
await mkdir(destino, { recursive: true });

const faltantes = [];
let copiadas = 0;

for (const iso of isos) {
  const archivo = `${iso}.svg`;
  if (!existsSync(join(origen, archivo))) {
    faltantes.push(iso);
    continue;
  }
  await copyFile(join(origen, archivo), join(destino, archivo));
  copiadas++;
}

const total = (await readdir(origen)).filter((f) => f.endsWith(".svg")).length;
console.log(`Banderas copiadas: ${copiadas}/${isos.length} (el paquete trae ${total})`);

if (faltantes.length > 0) {
  console.error(`\nSin archivo en flag-icons: ${faltantes.join(", ")}`);
  console.error("Revisa el codigo ISO en src/data/paises.json");
  process.exit(1);
}
