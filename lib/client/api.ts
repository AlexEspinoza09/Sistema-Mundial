"use client";

/**
 * Cliente HTTP del frontend. Adjunta el JWT (Bearer) desde localStorage y
 * normaliza la respuesta. Ante un 401 en endpoints protegidos, limpia la sesion
 * y emite el evento 'auth:expired' (lo escucha el AuthProvider).
 */

export interface ApiResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error: string | null;
  detalles?: { campo: string; mensaje: string }[];
}

interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
}

const TOKEN_KEY = "mundial.token";

export const tokenStore = {
  get: () => (typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY)),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export async function api<T = unknown>(path: string, opts: ApiOptions = {}): Promise<ApiResult<T>> {
  const token = tokenStore.get();
  const isAuthEntry = path.includes("/auth/login") || path.includes("/auth/register");

  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(path, {
      method: opts.method ?? "GET",
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    return { ok: false, status: 0, data: null, error: "No se pudo conectar con el servidor" };
  }

  let json: any = null;
  if (res.status !== 204) {
    try { json = await res.json(); } catch { json = null; }
  }

  if (res.status === 401 && !isAuthEntry && typeof window !== "undefined") {
    tokenStore.clear();
    window.dispatchEvent(new Event("auth:expired"));
  }

  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      data: null,
      error: json?.error ?? "Ocurrio un error",
      detalles: json?.detalles,
    };
  }

  return { ok: true, status: res.status, data: json as T, error: null };
}
