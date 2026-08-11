import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

/**
 * El backend sigue siendo el Next.js de la raiz del repo (app/api/*).
 * En desarrollo proxeamos /api hacia el para evitar CORS y poder usar
 * rutas relativas en el cliente, igual que hacia el frontend anterior.
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = env.VITE_API_PROXY_TARGET ?? "http://localhost:3000";

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      port: 5173,
      // Por defecto Vite ata solo el loopback IPv6 ([::1]) en Windows, y las
      // herramientas que reenvian puertos (Live Share, tuneles) se conectan
      // por IPv4, con lo que no encuentran nada. Atando 127.0.0.1 funcionan
      // ambas: el navegador local cae a IPv4 si ::1 falla.
      // Para exponerlo tambien en la red local: npm run dev -- --host
      host: env.VITE_HOST ?? "127.0.0.1",
      proxy: {
        "/api": {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
    // Vite no reutiliza server.proxy al servir un build: necesita el suyo.
    // Sin esto, `npm run preview` responderia 404 a todas las llamadas a /api.
    preview: {
      port: 4173,
      host: env.VITE_HOST ?? "127.0.0.1",
      proxy: {
        "/api": {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
  };
});
