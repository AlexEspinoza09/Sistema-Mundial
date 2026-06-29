/** @type {import('next').NextConfig} */
const nextConfig = {
  // better-sqlite3 es un modulo nativo: no debe ser empaquetado por el bundler,
  // se carga como dependencia externa en el runtime de Node del servidor.
  serverExternalPackages: ["better-sqlite3"],
};

export default nextConfig;
