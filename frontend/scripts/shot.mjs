/**
 * Captura pantallas del frontend para revisarlas.
 * Uso: node shot.mjs <ruta> <nombre> [ancho] [alto]
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const [
  ,
  ,
  ruta = "/panel/posiciones",
  nombre = "shot",
  ancho = "1440",
  alto = "900",
  // Opcional: texto de un boton a pulsar antes de capturar (para ver modales).
  pulsar = "",
] = process.argv;

const API = "http://localhost:3000";
const APP = "http://localhost:5173";
const OUT = "C:/Users/USER/AppData/Local/Temp/claude/c--laragon-www-Sistema-Mundial/13b24226-5111-4221-8019-6cdb44b7f0ae/scratchpad/shots";
mkdirSync(OUT, { recursive: true });

// Sesion via API para no depender del formulario en cada captura.
// El propio login se captura sin sesion, claro.
const necesitaSesion = !ruta.startsWith("/login");
let token = null;

if (necesitaSesion) {
  const res = await fetch(`${API}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@mundial.com", password: "Admin1234" }),
  });
  ({ token } = await res.json());
  if (!token) throw new Error("No se obtuvo token");
}

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: Number(ancho), height: Number(alto) },
  deviceScaleFactor: 2,
});

const errores = [];
page.on("console", (m) => {
  if (m.type() === "error") errores.push(m.text());
});
page.on("pageerror", (e) => errores.push(`PAGEERROR: ${e.message}`));

if (token) {
  await page.addInitScript((t) => localStorage.setItem("mundial.token", t), token);
}
await page.goto(`${APP}${ruta}`, { waitUntil: "networkidle" });
await page.waitForTimeout(700);

if (pulsar) {
  await page.getByRole("button", { name: pulsar }).first().click();
  await page.waitForTimeout(500);
}

const archivo = `${OUT}/${nombre}.png`;
await page.screenshot({ path: archivo, fullPage: false });
console.log("guardada:", archivo);

if (errores.length) {
  console.log("\nERRORES DE CONSOLA:");
  errores.forEach((e) => console.log(" -", e));
} else {
  console.log("sin errores de consola");
}

await browser.close();
