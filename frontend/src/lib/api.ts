/**
 * Cliente HTTP. Adjunta el JWT (Bearer) desde localStorage y normaliza la
 * respuesta de la API. Ante un 401 en endpoints protegidos limpia la sesion y
 * emite 'auth:expired', que escucha el AuthProvider.
 *
 * En desarrollo las rutas son relativas y Vite proxea /api hacia el backend
 * Next.js (ver vite.config.ts). En produccion se puede fijar VITE_API_URL.
 */

export interface DetalleValidacion {
  campo: string;
  mensaje: string;
}

export interface ApiResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error: string | null;
  detalles?: DetalleValidacion[];
}

interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
}

/** Forma de los errores que devuelve lib/http.ts del backend. */
interface ApiErrorBody {
  error?: string;
  detalles?: DetalleValidacion[];
}

const TOKEN_KEY = "mundial.token";
const BASE_URL = import.meta.env.VITE_API_URL ?? "";

export const AUTH_EXPIRED_EVENT = "auth:expired";

export const tokenStore = {
  get: (): string | null =>
    typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export async function api<T = unknown>(
  path: string,
  opts: ApiOptions = {}
): Promise<ApiResult<T>> {
  const token = tokenStore.get();
  // En login/register un 401 es una credencial mala, no una sesion caducada.
  const isAuthEntry = path.includes("/auth/login") || path.includes("/auth/register");

  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method: opts.method ?? "GET",
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      signal: opts.signal,
    });
  } catch {
    return {
      ok: false,
      status: 0,
      data: null,
      error: "No se pudo conectar con el servidor",
    };
  }

  let json: unknown = null;
  if (res.status !== 204) {
    try {
      json = await res.json();
    } catch {
      json = null;
    }
  }

  if (res.status === 401 && !isAuthEntry && typeof window !== "undefined") {
    tokenStore.clear();
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
  }

  if (!res.ok) {
    const body = (json ?? {}) as ApiErrorBody;
    return {
      ok: false,
      status: res.status,
      data: null,
      error: body.error ?? "Ocurrio un error",
      detalles: body.detalles,
    };
  }

  return { ok: true, status: res.status, data: json as T, error: null };
}

/**
 * Variante que lanza en caso de error. La usan los hooks de TanStack Query,
 * que gestionan el estado de error por su cuenta.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly detalles?: DetalleValidacion[]
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiOrThrow<T>(path: string, opts: ApiOptions = {}): Promise<T> {
  const r = await api<T>(path, opts);
  if (!r.ok) throw new ApiError(r.error ?? "Ocurrio un error", r.status, r.detalles);
  return r.data as T;
}
