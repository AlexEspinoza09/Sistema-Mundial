/**
 * Seed de datos demo.
 *
 *  - Crea el usuario ADMIN (el registro publico solo crea CONSULTA).
 *  - Crea un usuario CONSULTA de ejemplo.
 *  - Crea 8 selecciones (grupos A y B) y sus partidos de grupo con resultados,
 *    de modo que la tabla de posiciones tenga datos al instante.
 *
 * Uso:  npm run seed
 *
 * Es idempotente para los usuarios (no los duplica). Los datos demo de
 * selecciones/partidos solo se cargan si la tabla de selecciones esta vacia.
 */
import { db } from "../lib/db";
import { hashPassword } from "../lib/auth";
import { existsByEmail, createUsuario } from "../lib/repos/usuarios";
import { createSeleccion } from "../lib/repos/selecciones";
import { createPartido, registrarResultado } from "../lib/repos/partidos";
import type { Fase } from "../lib/validation";

const USUARIOS = [
  { nombre: "Administrador", email: "admin@mundial.com", password: "Admin1234", rol: "ADMIN" as const },
  { nombre: "Usuario Consulta", email: "consulta@mundial.com", password: "Consulta1234", rol: "CONSULTA" as const },
];

const SELECCIONES = [
  // Grupo A
  { nombre: "Argentina", continente: "Sudamerica", grupo: "A", ranking_fifa: 1, entrenador: "Lionel Scaloni" },
  { nombre: "Brasil", continente: "Sudamerica", grupo: "A", ranking_fifa: 5, entrenador: "Dorival Junior" },
  { nombre: "Mexico", continente: "Norteamerica", grupo: "A", ranking_fifa: 15, entrenador: "Javier Aguirre" },
  { nombre: "Polonia", continente: "Europa", grupo: "A", ranking_fifa: 28, entrenador: "Michal Probierz" },
  // Grupo B
  { nombre: "Francia", continente: "Europa", grupo: "B", ranking_fifa: 2, entrenador: "Didier Deschamps" },
  { nombre: "Espana", continente: "Europa", grupo: "B", ranking_fifa: 3, entrenador: "Luis de la Fuente" },
  { nombre: "Alemania", continente: "Europa", grupo: "B", ranking_fifa: 10, entrenador: "Julian Nagelsmann" },
  { nombre: "Japon", continente: "Asia", grupo: "B", ranking_fifa: 18, entrenador: "Hajime Moriyasu" },
];

// Partidos de grupo (todos FINALIZADO): [local, visitante, golesLocal, golesVisitante]
const RESULTADOS_GRUPO: [string, string, number, number][] = [
  // Grupo A
  ["Argentina", "Brasil", 2, 1],
  ["Mexico", "Polonia", 0, 0],
  ["Argentina", "Mexico", 3, 0],
  ["Brasil", "Polonia", 1, 1],
  ["Argentina", "Polonia", 1, 1],
  ["Brasil", "Mexico", 2, 0],
  // Grupo B
  ["Francia", "Alemania", 2, 0],
  ["Espana", "Japon", 1, 1],
  ["Francia", "Espana", 1, 0],
  ["Alemania", "Japon", 3, 1],
  ["Francia", "Japon", 2, 2],
  ["Espana", "Alemania", 2, 1],
];

// Partidos de eliminatoria aun PROGRAMADO: [local, visitante, fase]
const PARTIDOS_PROGRAMADOS: [string, string, Fase][] = [
  ["Argentina", "Japon", "OCTAVOS"],
  ["Francia", "Polonia", "OCTAVOS"],
];

async function seedUsuarios() {
  for (const u of USUARIOS) {
    if (existsByEmail(u.email)) {
      console.log(`  usuario '${u.email}' ya existe (omitido)`);
      continue;
    }
    const password = await hashPassword(u.password);
    createUsuario({ nombre: u.nombre, email: u.email, password, rol: u.rol });
    console.log(`  usuario creado: ${u.email} / ${u.password} (${u.rol})`);
  }
}

function seedDemo() {
  const count = db.prepare("SELECT COUNT(*) AS c FROM selecciones").get() as { c: number };
  if (count.c > 0) {
    console.log("  ya existen selecciones; se omiten los datos demo");
    return;
  }

  // Selecciones
  const idPorNombre = new Map<string, number>();
  for (const s of SELECCIONES) {
    const sel = createSeleccion(s);
    idPorNombre.set(s.nombre, sel.id);
  }
  console.log(`  ${SELECCIONES.length} selecciones creadas`);

  // Partidos de grupo con resultado (FINALIZADO)
  let fechaBase = new Date("2026-06-10T18:00:00Z").getTime();
  const unDia = 24 * 60 * 60 * 1000;

  for (const [local, visitante, gl, gv] of RESULTADOS_GRUPO) {
    const partido = createPartido({
      seleccion_local_id: idPorNombre.get(local)!,
      seleccion_visitante_id: idPorNombre.get(visitante)!,
      fecha: new Date(fechaBase).toISOString(),
      estadio: "Estadio Mundial",
      fase: "GRUPOS",
    });
    registrarResultado(partido.id, gl, gv);
    fechaBase += unDia;
  }
  console.log(`  ${RESULTADOS_GRUPO.length} partidos de grupo finalizados`);

  // Partidos programados (eliminatoria)
  for (const [local, visitante, fase] of PARTIDOS_PROGRAMADOS) {
    createPartido({
      seleccion_local_id: idPorNombre.get(local)!,
      seleccion_visitante_id: idPorNombre.get(visitante)!,
      fecha: new Date(fechaBase).toISOString(),
      estadio: "Estadio Mundial",
      fase,
    });
    fechaBase += unDia;
  }
  console.log(`  ${PARTIDOS_PROGRAMADOS.length} partidos programados (eliminatoria)`);
}

async function seed() {
  console.log("Sembrando usuarios...");
  await seedUsuarios();
  console.log("Sembrando datos demo...");
  seedDemo();
  console.log("\nSeed completado.");
}

seed()
  .then(() => {
    db.close();
    process.exit(0);
  })
  .catch((e) => {
    console.error("Error en el seed:", e);
    process.exit(1);
  });
